import { Injectable, OnDestroy } from '@angular/core';
import { BehaviorSubject, Subject, Subscription, firstValueFrom } from 'rxjs';
import { DEFAULT_EDITOR_SETTINGS, MAX_FONT_SIZE, MIN_FONT_SIZE } from '../const/editor.const';
import { MAX_CONSOLE_ENTRIES } from '../const/playground-paths.const';
import { DEFAULT_SUBJECT_ID, PLAYGROUND_SUBJECTS } from '../const/playground-subjects.const';
import { DiagnosticSeverity, EditorLanguage, LogLevel, PanelTab, RunMode, RunStatus } from '../enums/playground.enums';
import { IConsoleEntry } from '../interfaces/console.interface';
import { IDiagnostic } from '../interfaces/diagnostic.interface';
import { IEditorSettings, ICursorPosition, IRevealRequest } from '../interfaces/editor.interface';
import { IHttpRequestSpec, IHttpResponseView } from '../interfaces/http-client.interface';
import { RunnerEvent } from '../interfaces/runner.interface';
import { IPlaygroundSubject } from '../interfaces/subject.interface';
import { IPlaygroundFile, IPlaygroundTemplateMeta, IStoredProject } from '../interfaces/template.interface';
import { extensionOf, isScriptFile, languageOf } from '../utils/language.util';
import { CodeRunnerService } from './code-runner.service';
import { PlaygroundContentService } from './playground-content.service';
import { PlaygroundStorageService } from './playground-storage.service';
import { TypeScriptWorkerService } from './typescript-worker.service';

export interface IFrameDocument {
  runId: number;
  html: string;
}

export interface IRunInfo {
  ms: number | null;
  code: number | null;
  ports: number[];
}

/** Single source of truth for the playground page. Provided by the page component, so each visit starts fresh. */
@Injectable()
export class PlaygroundStore implements OnDestroy {
  readonly subjects: IPlaygroundSubject[] = PLAYGROUND_SUBJECTS;

  readonly subject$ = new BehaviorSubject<IPlaygroundSubject>(PLAYGROUND_SUBJECTS[0]);
  readonly templates$ = new BehaviorSubject<IPlaygroundTemplateMeta[]>([]);
  readonly template$ = new BehaviorSubject<IPlaygroundTemplateMeta | null>(null);
  readonly files$ = new BehaviorSubject<IPlaygroundFile[]>([]);
  readonly openPaths$ = new BehaviorSubject<string[]>([]);
  readonly activePath$ = new BehaviorSubject<string>('');
  readonly entry$ = new BehaviorSubject<string>('');
  readonly loading$ = new BehaviorSubject<boolean>(true);
  readonly settings$ = new BehaviorSubject<IEditorSettings>(DEFAULT_EDITOR_SETTINGS);
  readonly consoleEntries$ = new BehaviorSubject<IConsoleEntry[]>([]);
  readonly status$ = new BehaviorSubject<RunStatus>(RunStatus.Idle);
  readonly runInfo$ = new BehaviorSubject<IRunInfo>({ ms: null, code: null, ports: [] });
  readonly diagnostics$ = new BehaviorSubject<IDiagnostic[]>([]);
  readonly panelTab$ = new BehaviorSubject<PanelTab>(PanelTab.Console);
  readonly cursor$ = new BehaviorSubject<ICursorPosition>({ line: 1, col: 1, selected: 0 });
  readonly stdinWaiting$ = new BehaviorSubject<boolean>(false);
  readonly frame$ = new BehaviorSubject<IFrameDocument | null>(null);
  readonly reveal$ = new Subject<IRevealRequest>();
  readonly toast$ = new Subject<string>();
  readonly modifiedFromTemplate$ = new BehaviorSubject<boolean>(false);

  private readonly subscriptions = new Subscription();
  private entryId = 1;
  private revealToken = 1;
  private diagnosticsTimer: ReturnType<typeof setTimeout> | null = null;
  private saveTimer: ReturnType<typeof setTimeout> | null = null;
  private pristine = new Map<string, string>();
  private loadToken = 0;

  constructor(
    private readonly content: PlaygroundContentService,
    private readonly runner: CodeRunnerService,
    private readonly ts: TypeScriptWorkerService,
    private readonly storage: PlaygroundStorageService
  ) {
    this.settings$.next({ ...DEFAULT_EDITOR_SETTINGS, ...this.storage.read<Partial<IEditorSettings>>('settings', {}) });
    this.subscriptions.add(this.runner.events$.subscribe(event => this.onRunnerEvent(event)));
    this.ts.start();
  }

  ngOnDestroy(): void {
    this.subscriptions.unsubscribe();
    this.flushSave();
    this.runner.stop(false);
    if (this.diagnosticsTimer) { clearTimeout(this.diagnosticsTimer); }
  }

  get subject(): IPlaygroundSubject { return this.subject$.value; }
  get files(): IPlaygroundFile[] { return this.files$.value; }
  get isBusy(): boolean {
    const s = this.status$.value;
    return s === RunStatus.Compiling || s === RunStatus.Running || s === RunStatus.Listening;
  }

  /* ------------------------------------------------------------ subjects and templates */

  async init(subjectId: string | null, templateId: string | null): Promise<void> {
    const last = this.storage.read<{ subject: string; template: string } | null>('last', null);
    const wanted = subjectId ?? last?.subject ?? DEFAULT_SUBJECT_ID;
    const wantedTemplate = templateId ?? (last && last.subject === wanted ? last.template : null);
    await this.selectSubject(wanted, wantedTemplate);
  }

  async selectSubject(subjectId: string, templateId: string | null = null): Promise<void> {
    const subject = this.subjects.find(s => s.id === subjectId) ?? this.subjects[0];
    if (this.isBusy) { this.runner.stop(false); this.status$.next(RunStatus.Idle); }
    this.flushSave();
    this.subject$.next(subject);
    this.loading$.next(true);
    const manifest = await firstValueFrom(this.content.getManifest(subject.id));
    this.templates$.next(manifest.templates);
    const meta = manifest.templates.find(t => t.id === templateId) ?? manifest.templates[0] ?? null;
    if (meta) {
      await this.loadTemplate(meta);
    } else {
      this.files$.next([]); this.openPaths$.next([]); this.activePath$.next(''); this.entry$.next('');
      this.template$.next(null);
      this.loading$.next(false);
    }
  }

  async selectTemplate(templateId: string): Promise<void> {
    const meta = this.templates$.value.find(t => t.id === templateId);
    if (!meta) { return; }
    if (this.isBusy) { this.runner.stop(false); this.status$.next(RunStatus.Idle); }
    this.flushSave();
    this.loading$.next(true);
    await this.loadTemplate(meta);
  }

  async resetTemplate(): Promise<void> {
    const meta = this.template$.value;
    if (!meta) { return; }
    this.storage.remove(this.projectKey(meta));
    if (this.isBusy) { this.runner.stop(false); }
    this.loading$.next(true);
    await this.loadTemplate(meta);
    this.toast$.next('Template restored to its original code');
  }

  private async loadTemplate(meta: IPlaygroundTemplateMeta): Promise<void> {
    const token = ++this.loadToken;
    const original = await firstValueFrom(this.content.getTemplateFiles(this.subject.id, meta));
    if (token !== this.loadToken) { return; }
    this.pristine = new Map(original.map(f => [f.path, f.content]));
    const stored = this.storage.read<IStoredProject | null>(this.projectKey(meta), null);
    const files = stored && stored.files.length ? stored.files : original.map(f => ({ ...f }));
    const entry = stored?.entry && files.some(f => f.path === stored.entry) ? stored.entry : meta.entry;
    const open = (stored?.openPaths ?? []).filter(p => files.some(f => f.path === p));
    const firstPath = meta.files[0] ?? files[0]?.path ?? '';
    const openPaths = open.length ? open : (firstPath ? [firstPath] : []);
    const active = stored && openPaths.includes(stored.activePath) ? stored.activePath : openPaths[0] ?? '';

    this.template$.next(meta);
    this.files$.next(files);
    this.entry$.next(entry);
    this.openPaths$.next(openPaths);
    this.activePath$.next(active);
    this.consoleEntries$.next([]);
    this.diagnostics$.next([]);
    this.frame$.next(null);
    this.status$.next(RunStatus.Idle);
    this.runInfo$.next({ ms: null, code: null, ports: [] });
    this.stdinWaiting$.next(false);
    this.panelTab$.next(meta.mode === RunMode.Frame ? PanelTab.Preview : PanelTab.Console);
    this.recomputeModified();
    this.loading$.next(false);
    this.storage.write('last', { subject: this.subject.id, template: meta.id });
    this.syncCompiler();
    this.scheduleDiagnostics(150);
  }

  private projectKey(meta: IPlaygroundTemplateMeta): string {
    return `proj:${this.subject.id}:${meta.id}`;
  }

  /* ------------------------------------------------------------ files */

  updateFile(path: string, content: string): void {
    const files = this.files$.value;
    const index = files.findIndex(f => f.path === path);
    if (index === -1 || files[index].content === content) { return; }
    const next = files.slice();
    next[index] = { path, content };
    this.files$.next(next);
    this.recomputeModified();
    this.scheduleSave();
    this.syncCompiler();
    this.scheduleDiagnostics();
  }

  openFile(path: string): void {
    if (!this.openPaths$.value.includes(path)) { this.openPaths$.next([...this.openPaths$.value, path]); }
    this.activePath$.next(path);
    this.scheduleSave();
  }

  closeFile(path: string): void {
    const open = this.openPaths$.value;
    const index = open.indexOf(path);
    if (index === -1) { return; }
    const next = open.filter(p => p !== path);
    this.openPaths$.next(next);
    if (this.activePath$.value === path) { this.activePath$.next(next[Math.min(index, next.length - 1)] ?? ''); }
    this.scheduleSave();
  }

  addFile(rawName: string): string | null {
    const name = this.cleanPath(rawName);
    if (!name) { return 'Enter a file name, for example utils/math.js'; }
    if (this.files$.value.some(f => f.path === name)) { return `${name} already exists`; }
    this.files$.next([...this.files$.value, { path: name, content: '' }]);
    this.openFile(name);
    this.syncCompiler();
    return null;
  }

  renameFile(oldPath: string, rawName: string): string | null {
    const name = this.cleanPath(rawName);
    if (!name) { return 'Enter a file name'; }
    if (name === oldPath) { return null; }
    if (this.files$.value.some(f => f.path === name)) { return `${name} already exists`; }
    this.files$.next(this.files$.value.map(f => f.path === oldPath ? { ...f, path: name } : f));
    this.openPaths$.next(this.openPaths$.value.map(p => p === oldPath ? name : p));
    if (this.activePath$.value === oldPath) { this.activePath$.next(name); }
    if (this.entry$.value === oldPath) { this.entry$.next(name); }
    this.scheduleSave();
    this.syncCompiler();
    return null;
  }

  deleteFile(path: string): void {
    const files = this.files$.value.filter(f => f.path !== path);
    this.closeFile(path);
    this.files$.next(files);
    if (this.entry$.value === path) { this.entry$.next(files.find(f => isScriptFile(f.path))?.path ?? files[0]?.path ?? ''); }
    this.recomputeModified();
    this.scheduleSave();
    this.syncCompiler();
    this.scheduleDiagnostics();
  }

  setEntry(path: string): void {
    this.entry$.next(path);
    this.scheduleSave();
  }

  private cleanPath(raw: string): string {
    return raw.trim().replace(/\\/g, '/').replace(/^\/+/, '').replace(/\/{2,}/g, '/');
  }

  private recomputeModified(): void {
    const files = this.files$.value;
    const changed = files.length !== this.pristine.size
      || files.some(f => this.pristine.get(f.path) !== f.content);
    this.modifiedFromTemplate$.next(changed);
  }

  /* ------------------------------------------------------------ editor helpers */

  setCursor(position: ICursorPosition): void {
    const cur = this.cursor$.value;
    if (cur.line !== position.line || cur.col !== position.col || cur.selected !== position.selected) { this.cursor$.next(position); }
  }

  revealPosition(path: string, line: number, col: number): void {
    this.openFile(path);
    this.reveal$.next({ path, line, col, token: this.revealToken++ });
  }

  async formatActiveFile(): Promise<void> {
    const path = this.activePath$.value;
    const file = this.files$.value.find(f => f.path === path);
    if (!file) { return; }
    const lang = languageOf(path);
    const tab = this.settings$.value.tabSize;
    if (lang === EditorLanguage.Json) {
      try {
        this.updateFile(path, JSON.stringify(JSON.parse(file.content), null, tab) + '\n');
        this.toast$.next('Formatted');
      } catch {
        this.toast$.next('Could not format: the JSON has a syntax error');
      }
      return;
    }
    if (!isScriptFile(path)) { this.toast$.next('Formatting is available for JavaScript, TypeScript and JSON'); return; }
    this.syncCompiler();
    const edits = await this.ts.format(path, tab);
    if (!edits.length) { this.toast$.next('Nothing to format'); return; }
    let text = file.content;
    [...edits].sort((a, b) => b.start - a.start).forEach(e => { text = text.slice(0, e.start) + e.text + text.slice(e.start + e.length); });
    this.updateFile(path, text);
    this.toast$.next('Formatted');
  }

  updateSettings(patch: Partial<IEditorSettings>): void {
    const next = { ...this.settings$.value, ...patch };
    next.fontSize = Math.min(MAX_FONT_SIZE, Math.max(MIN_FONT_SIZE, next.fontSize));
    this.settings$.next(next);
    this.storage.write('settings', next);
  }

  setPanelTab(tab: PanelTab): void { this.panelTab$.next(tab); }

  /* ------------------------------------------------------------ language service */

  syncCompiler(): void {
    const files = this.files$.value.filter(f => isScriptFile(f.path) || extensionOf(f.path) === 'json').map(f => ({ path: f.path, text: f.content }));
    this.ts.sync(files, this.subject.types);
  }

  private scheduleDiagnostics(delay = 550): void {
    if (this.diagnosticsTimer) { clearTimeout(this.diagnosticsTimer); }
    this.diagnosticsTimer = setTimeout(() => void this.refreshDiagnostics(), delay);
  }

  private async refreshDiagnostics(): Promise<void> {
    const targets = this.files$.value.filter(f => isScriptFile(f.path)).slice(0, 30);
    if (!targets.length) { this.diagnostics$.next([]); return; }
    this.syncCompiler();
    const results = await Promise.all(targets.map(async f => (await this.ts.diagnostics(f.path)).map(d => ({ ...d, file: f.path }))));
    this.diagnostics$.next(results.flat());
  }

  /* ------------------------------------------------------------ running */

  async run(): Promise<void> {
    const meta = this.template$.value;
    if (!meta || this.loading$.value) { return; }
    if (this.isBusy) { this.runner.stop(false); }
    if (this.settings$.value.clearConsoleOnRun) { this.consoleEntries$.next([]); }
    this.stdinWaiting$.next(false);
    this.runInfo$.next({ ms: null, code: null, ports: [] });
    this.panelTab$.next(meta.mode === RunMode.Frame ? PanelTab.Preview : PanelTab.Console);
    this.flushSave();
    await this.runner.run({
      subjectId: this.subject.id, templateId: meta.id, mode: meta.mode, entry: this.entry$.value,
      libs: meta.libs, files: this.files$.value
    });
  }

  stop(): void { this.runner.stop(); }

  submitStdin(text: string): void {
    this.appendConsole({ kind: 'log', level: LogLevel.Input, text, partial: false });
    this.stdinWaiting$.next(false);
    this.runner.sendStdin(text);
  }

  endStdin(): void {
    this.stdinWaiting$.next(false);
    this.runner.endStdin();
  }

  clearConsole(): void { this.consoleEntries$.next([]); }

  sendHttp(spec: IHttpRequestSpec): Promise<IHttpResponseView> {
    return this.runner.httpRequest(spec);
  }

  private onRunnerEvent(event: RunnerEvent): void {
    switch (event.kind) {
      case 'log': this.appendConsole(event); break;
      case 'clear': this.consoleEntries$.next([]); break;
      case 'stdin-wait': this.stdinWaiting$.next(true); break;
      case 'frame': this.frame$.next({ runId: event.runId, html: event.html }); break;
      case 'frame-clear': this.frame$.next(null); break;
      case 'diagnostics': this.diagnostics$.next(event.diagnostics); this.panelTab$.next(PanelTab.Problems); break;
      case 'status': this.applyStatus(event); break;
    }
  }

  private applyStatus(event: Extract<RunnerEvent, { kind: 'status' }>): void {
    this.status$.next(event.status);
    const info = this.runInfo$.value;
    this.runInfo$.next({
      ms: event.ms ?? info.ms,
      code: event.code ?? info.code,
      ports: event.ports ?? (event.status === RunStatus.Listening ? info.ports : [])
    });
    if (event.status !== RunStatus.Running && event.status !== RunStatus.Listening) { this.stdinWaiting$.next(false); }
  }

  private appendConsole(event: Extract<RunnerEvent, { kind: 'log' }>): void {
    const list = this.consoleEntries$.value;
    if (list.length >= MAX_CONSOLE_ENTRIES) {
      if (list.length === MAX_CONSOLE_ENTRIES) {
        this.consoleEntries$.next([...list, { id: this.entryId++, level: LogLevel.System, text: `Output limit reached (${MAX_CONSOLE_ENTRIES} lines). Further output is hidden.`, partial: false }]);
      }
      return;
    }
    const last = list[list.length - 1];
    // typed input continues the prompt line (a question written without a newline)
    if (last && last.partial && event.level === LogLevel.Input) {
      const merged = list.slice(0, -1);
      merged.push({ ...last, text: last.text + event.text, partial: false });
      this.consoleEntries$.next(merged);
      return;
    }
    // text written with process.stdout.write continues on the same line as the next write
    if (last && last.partial && last.level === event.level) {
      const merged = list.slice(0, -1);
      merged.push({ ...last, text: last.text + event.text, partial: event.partial });
      this.consoleEntries$.next(merged);
      return;
    }
    this.consoleEntries$.next([...list, { id: this.entryId++, level: event.level, text: event.text, partial: event.partial }]);
  }

  /* ------------------------------------------------------------ persistence */

  private scheduleSave(): void {
    if (this.saveTimer) { clearTimeout(this.saveTimer); }
    this.saveTimer = setTimeout(() => this.flushSave(), 600);
  }

  private flushSave(): void {
    if (this.saveTimer) { clearTimeout(this.saveTimer); this.saveTimer = null; }
    const meta = this.template$.value;
    if (!meta || this.loading$.value) { return; }
    const project: IStoredProject = {
      files: this.files$.value, entry: this.entry$.value, openPaths: this.openPaths$.value, activePath: this.activePath$.value
    };
    this.storage.write(this.projectKey(meta), project);
  }

  errorCount(diagnostics: IDiagnostic[]): number {
    return diagnostics.filter(d => d.severity === DiagnosticSeverity.Error).length;
  }
}
