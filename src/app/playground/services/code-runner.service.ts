import { Injectable, NgZone, OnDestroy } from '@angular/core';
import { Subject, firstValueFrom } from 'rxjs';
import {
  HEARTBEAT_CHECK_MS, HEARTBEAT_TIMEOUT_MS, RUNTIME_PATH
} from '../const/playground-paths.const';
import { DiagnosticSeverity, EditorLanguage, LogLevel, RunMode, RunStatus } from '../enums/playground.enums';
import { IDiagnostic } from '../interfaces/diagnostic.interface';
import { IHttpRequestSpec, IHttpResponseView } from '../interfaces/http-client.interface';
import { CompiledFiles, RunnerEvent } from '../interfaces/runner.interface';
import { IFrameEnvelope, SandboxMessage } from '../interfaces/sandbox-message.interface';
import { IPlaygroundProject } from '../interfaces/template.interface';
import { buildFrameDocument } from '../utils/frame-document.util';
import { extensionOf, isTypeScriptFile, languageOf, usesModuleSyntax } from '../utils/language.util';
import { PlaygroundContentService } from './playground-content.service';
import { TypeScriptWorkerService } from './typescript-worker.service';

interface IPendingHttp {
  resolve: (view: IHttpResponseView) => void;
  reject: (error: Error) => void;
  timer: ReturnType<typeof setTimeout>;
}

/**
 * Compiles the project (TypeScript to CommonJS) and runs it either in a dedicated Web Worker
 * (console programs, killable on infinite loops) or in a sandboxed iframe (pages that need the DOM).
 */
@Injectable({ providedIn: 'root' })
export class CodeRunnerService implements OnDestroy {
  readonly events$ = new Subject<RunnerEvent>();

  private worker: Worker | null = null;
  private runId = 0;
  private activeMode: RunMode = RunMode.Worker;
  private lastBeat = 0;
  private watchdog: ReturnType<typeof setInterval> | null = null;
  private httpId = 1;
  private readonly pendingHttp = new Map<number, IPendingHttp>();
  private readonly onWindowMessage = (event: MessageEvent<IFrameEnvelope & SandboxMessage>): void => this.handleFrameMessage(event.data);

  constructor(private readonly ts: TypeScriptWorkerService, private readonly zone: NgZone, private readonly content: PlaygroundContentService) {
    this.zone.runOutsideAngular(() => window.addEventListener('message', this.onWindowMessage));
  }

  ngOnDestroy(): void {
    window.removeEventListener('message', this.onWindowMessage);
    this.teardown();
  }

  async run(project: IPlaygroundProject): Promise<void> {
    this.teardown();
    const runId = ++this.runId;
    this.activeMode = project.mode;
    this.emit({ kind: 'status', status: RunStatus.Compiling });

    const compiled = await this.compile(project, runId);
    if (!compiled || runId !== this.runId) {
      return;
    }
    if (project.mode === RunMode.Frame) {
      await this.runInFrame(project, compiled, runId);
    } else {
      this.runInWorker(project, compiled, runId);
    }
  }

  stop(announce = true): void {
    const wasRunning = this.worker !== null || this.activeMode === RunMode.Frame;
    this.runId++;
    this.teardown();
    if (this.activeMode === RunMode.Frame) {
      this.emit({ kind: 'frame-clear' });
    }
    this.emit({ kind: 'status', status: RunStatus.Stopped });
    if (announce && wasRunning) {
      this.emit({ kind: 'log', level: LogLevel.System, text: 'Process stopped.', partial: false });
    }
  }

  sendStdin(text: string): void {
    this.worker?.postMessage({ type: 'stdin', text });
  }

  endStdin(): void {
    this.worker?.postMessage({ type: 'stdin-end' });
  }

  httpRequest(spec: IHttpRequestSpec): Promise<IHttpResponseView> {
    if (!this.worker) {
      return Promise.reject(new Error('Nothing is running. Press Run first so a server is listening.'));
    }
    const id = this.httpId++;
    return new Promise<IHttpResponseView>((resolve, reject) => {
      const timer = setTimeout(() => {
        this.pendingHttp.delete(id);
        reject(new Error('The request timed out after 15 seconds.'));
      }, 15000);
      this.pendingHttp.set(id, { resolve, reject, timer });
      this.worker?.postMessage({ type: 'http-request', id, method: spec.method, url: spec.url, headers: spec.headers, body: spec.body });
    });
  }

  private emit(event: RunnerEvent): void {
    this.zone.run(() => this.events$.next(event));
  }

  private teardown(): void {
    if (this.watchdog) { clearInterval(this.watchdog); this.watchdog = null; }
    this.worker?.terminate();
    this.worker = null;
    this.pendingHttp.forEach(p => { clearTimeout(p.timer); p.reject(new Error('The program stopped.')); });
    this.pendingHttp.clear();
  }

  /* ------------------------------------------------------------ compile */

  private async compile(project: IPlaygroundProject, runId: number): Promise<CompiledFiles | null> {
    const compiled: CompiledFiles = {};
    const blocking: IDiagnostic[] = [];
    const needsCompiler = project.files.some(f => isTypeScriptFile(f.path)
      || (languageOf(f.path) === EditorLanguage.JavaScript && usesModuleSyntax(f.content)));
    if (needsCompiler && this.ts.failed$.value) {
      this.emit({ kind: 'log', level: LogLevel.Error, text: 'The TypeScript compiler could not be loaded, so this project cannot be compiled. Check your connection and reload the page.', partial: false });
      this.emit({ kind: 'status', status: RunStatus.Failed, code: 1 });
      return null;
    }
    for (const file of project.files) {
      const lang = languageOf(file.path);
      const isTs = isTypeScriptFile(file.path);
      const isModuleJs = lang === EditorLanguage.JavaScript && usesModuleSyntax(file.content);
      if (isTs || isModuleJs) {
        const result = await this.ts.transpile(file.path, file.content);
        if (runId !== this.runId) { return null; }
        compiled[file.path] = { code: result.code, source: file.content, map: result.map };
        result.diagnostics.filter(d => d.severity === DiagnosticSeverity.Error).forEach(d => blocking.push({ ...d, file: file.path }));
      } else {
        compiled[file.path] = { code: file.content, source: file.content };
      }
    }
    if (blocking.length) {
      this.emit({ kind: 'diagnostics', diagnostics: blocking });
      blocking.slice(0, 8).forEach(d => this.emit({
        kind: 'log', level: LogLevel.Error, partial: false,
        text: `${d.file}:${d.line}:${d.col} - error TS${d.code}: ${d.message}`
      }));
      this.emit({ kind: 'log', level: LogLevel.System, text: `Fix ${blocking.length === 1 ? 'the syntax error' : 'the ' + blocking.length + ' syntax errors'} above and run again.`, partial: false });
      this.emit({ kind: 'status', status: RunStatus.Failed, code: 1 });
      return null;
    }
    return compiled;
  }

  /* ------------------------------------------------------------ worker mode */

  private runInWorker(project: IPlaygroundProject, compiled: CompiledFiles, runId: number): void {
    const url = new URL(`${RUNTIME_PATH}/worker.js`, document.baseURI).href;
    let worker: Worker;
    try {
      worker = new Worker(url);
    } catch (error) {
      this.emit({ kind: 'log', level: LogLevel.Error, text: `Could not start the sandbox: ${(error as Error).message}`, partial: false });
      this.emit({ kind: 'status', status: RunStatus.Failed, code: 1 });
      return;
    }
    this.worker = worker;
    this.lastBeat = Date.now();
    worker.onmessage = (event: MessageEvent<SandboxMessage>) => {
      if (runId === this.runId) { this.handleMessage(event.data, runId); }
    };
    worker.onerror = (event: ErrorEvent) => {
      if (runId !== this.runId) { return; }
      this.emit({ kind: 'log', level: LogLevel.Error, text: `Sandbox error: ${event.message}`, partial: false });
      this.emit({ kind: 'status', status: RunStatus.Failed, code: 1 });
      this.teardown();
    };
    this.zone.runOutsideAngular(() => {
      this.watchdog = setInterval(() => {
        if (runId !== this.runId || !this.worker) { return; }
        if (Date.now() - this.lastBeat > HEARTBEAT_TIMEOUT_MS) {
          this.teardown();
          this.emit({ kind: 'log', level: LogLevel.Error, partial: false, text: `Execution timed out: the program stopped responding for ${Math.round(HEARTBEAT_TIMEOUT_MS / 1000)} seconds, which usually means an infinite loop. It was stopped.` });
          this.emit({ kind: 'status', status: RunStatus.Failed, code: 1 });
        }
      }, HEARTBEAT_CHECK_MS);
    });
    worker.postMessage({
      type: 'run',
      libs: project.libs,
      payload: { files: compiled, entry: project.entry, options: { entry: project.entry } }
    });
  }

  /* ------------------------------------------------------------ frame mode */

  private async runInFrame(project: IPlaygroundProject, compiled: CompiledFiles, runId: number): Promise<void> {
    const htmlFile = project.files.find(f => extensionOf(f.path) === 'html');
    const css = project.files.filter(f => extensionOf(f.path) === 'css').map(f => f.content).join('\n');
    const scriptFiles: CompiledFiles = {};
    Object.keys(compiled).forEach(path => {
      const lang = languageOf(path);
      if (lang === EditorLanguage.JavaScript || lang === EditorLanguage.TypeScript || path.endsWith('.json')) {
        scriptFiles[path] = compiled[path];
      }
    });
    let coreSource: string;
    let libSources: string[];
    try {
      coreSource = await firstValueFrom(this.content.getRuntimeSource('core'));
      libSources = await Promise.all(project.libs.map(lib => firstValueFrom(this.content.getRuntimeSource(lib))));
    } catch {
      this.emit({ kind: 'log', level: LogLevel.Error, text: 'Could not load the preview runtime. Check your connection and try again.', partial: false });
      this.emit({ kind: 'status', status: RunStatus.Failed, code: 1 });
      return;
    }
    if (runId !== this.runId) { return; }
    const html = buildFrameDocument({
      runId, entry: project.entry, libs: project.libs, files: scriptFiles,
      bodyHtml: htmlFile ? htmlFile.content : '', css, coreSource, libSources
    });
    this.emit({ kind: 'frame', runId, html });
  }

  private handleFrameMessage(data: IFrameEnvelope & SandboxMessage): void {
    if (!data || data.__pg !== true || data.runId !== this.runId || this.activeMode !== RunMode.Frame) { return; }
    this.zone.run(() => this.handleMessage(data, data.runId));
  }

  /* ------------------------------------------------------------ messages */

  private handleMessage(message: SandboxMessage, runId: number): void {
    switch (message.type) {
      case 'hb':
        this.lastBeat = Date.now();
        break;
      case 'ready':
        break;
      case 'log':
        this.lastBeat = Date.now();
        this.emit({ kind: 'log', level: message.level, text: message.text, partial: !!message.partial });
        break;
      case 'clear':
        this.emit({ kind: 'clear' });
        break;
      case 'stdin-wait':
        this.emit({ kind: 'stdin-wait' });
        break;
      case 'status':
        this.handleStatus(message, runId);
        break;
      case 'http-response': {
        const pending = this.pendingHttp.get(message.id);
        if (!pending) { break; }
        clearTimeout(pending.timer);
        this.pendingHttp.delete(message.id);
        if (message.error) { pending.reject(new Error(message.error)); } else {
          pending.resolve({
            status: message.status ?? 0, statusText: message.statusText ?? '', headers: message.headers ?? {},
            body: message.body ?? '', size: message.size ?? 0, ms: message.ms ?? 0
          });
        }
        break;
      }
    }
  }

  private handleStatus(message: Extract<SandboxMessage, { type: 'status' }>, runId: number): void {
    if (message.state === 'running') {
      this.emit({ kind: 'status', status: RunStatus.Running });
    } else if (message.state === 'listening') {
      this.emit({ kind: 'status', status: message.ports && message.ports.length ? RunStatus.Listening : RunStatus.Running, ports: message.ports ?? [] });
    } else {
      const failed = (message.code ?? 0) !== 0;
      if (this.activeMode === RunMode.Worker) {
        const worker = this.worker;
        // let queued log messages drain before the worker goes away
        setTimeout(() => { if (runId === this.runId && this.worker === worker) { this.teardown(); } }, 60);
      }
      this.emit({ kind: 'status', status: failed ? RunStatus.Failed : RunStatus.Finished, code: message.code ?? 0, ms: message.ms });
    }
  }
}
