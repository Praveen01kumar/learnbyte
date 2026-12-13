import { Injectable, OnDestroy } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { RUNTIME_PATH } from '../const/playground-paths.const';
import { IDiagnostic } from '../interfaces/diagnostic.interface';
import {
  ITsCompletionDetail, ITsCompletionResult, ITsFile, ITsQuickInfo, ITsSignature, ITsTextEdit, ITsTranspileResult,
  ITsWorkerReply, TsReplyPayload, TsRequestArgs
} from '../interfaces/ts-worker.interface';

interface IPendingRequest {
  resolve: (reply: ITsWorkerReply<TsReplyPayload>) => void;
}

/**
 * Owns the TypeScript language worker. The compiler (about 8 MB) is fetched lazily and only once;
 * every request is answered off the main thread so typing never stutters.
 */
@Injectable({ providedIn: 'root' })
export class TypeScriptWorkerService implements OnDestroy {
  readonly ready$ = new BehaviorSubject<boolean>(false);
  readonly failed$ = new BehaviorSubject<boolean>(false);
  readonly version$ = new BehaviorSubject<string>('');

  private worker: Worker | null = null;
  private nextId = 1;
  private readonly pending = new Map<number, IPendingRequest>();
  private lastSyncKey = '';

  start(): void {
    if (this.worker || typeof Worker === 'undefined') { return; }
    try {
      const url = new URL(`${RUNTIME_PATH}/ts-worker.js`, document.baseURI).href;
      const worker = new Worker(url);
      worker.onmessage = (event: MessageEvent<ITsWorkerReply<TsReplyPayload>>) => this.onReply(event.data);
      worker.onerror = () => { this.failed$.next(true); this.flushPending(); };
      this.worker = worker;
    } catch {
      this.failed$.next(true);
    }
  }

  get isReady(): boolean { return this.ready$.value; }

  sync(files: ITsFile[], types: string[]): void {
    const key = JSON.stringify([types, files.map(f => [f.path, f.text.length, this.hash(f.text)])]);
    if (key === this.lastSyncKey) { return; }
    this.lastSyncKey = key;
    this.post('sync', { files, types });
  }

  diagnostics(file: string): Promise<IDiagnostic[]> {
    return this.request<IDiagnostic[]>('diagnostics', { file }, []);
  }

  completions(file: string, pos: number): Promise<ITsCompletionResult> {
    return this.request<ITsCompletionResult>('completions', { file, pos }, { items: [] });
  }

  completionDetail(file: string, pos: number, name: string): Promise<ITsCompletionDetail | null> {
    return this.request<ITsCompletionDetail | null>('completionDetail', { file, pos, name }, null);
  }

  quickInfo(file: string, pos: number): Promise<ITsQuickInfo | null> {
    return this.request<ITsQuickInfo | null>('quickinfo', { file, pos }, null);
  }

  signature(file: string, pos: number): Promise<ITsSignature | null> {
    return this.request<ITsSignature | null>('signature', { file, pos }, null);
  }

  format(file: string, tabSize: number): Promise<ITsTextEdit[]> {
    return this.request<ITsTextEdit[]>('format', { file, tabSize }, []);
  }

  transpile(file: string, text: string): Promise<ITsTranspileResult> {
    return this.request<ITsTranspileResult>('transpile', { file, text }, { code: '', map: null, diagnostics: [] }, 60000);
  }

  ngOnDestroy(): void {
    this.worker?.terminate();
    this.worker = null;
  }

  private request<T extends TsReplyPayload>(op: string, args: TsRequestArgs, fallback: T, timeoutMs = 20000): Promise<T> {
    this.start();
    if (!this.worker || this.failed$.value) { return Promise.resolve(fallback); }
    const id = this.nextId++;
    return new Promise<T>(resolve => {
      const timer = setTimeout(() => { this.pending.delete(id); resolve(fallback); }, timeoutMs);
      this.pending.set(id, {
        resolve: reply => {
          clearTimeout(timer);
          resolve(reply.ok && reply.result !== undefined ? reply.result as T : fallback);
        }
      });
      this.worker?.postMessage({ id, op, ...args });
    });
  }

  private post(op: string, args: TsRequestArgs): void {
    this.start();
    this.worker?.postMessage({ id: this.nextId++, op, ...args });
  }

  private onReply(reply: ITsWorkerReply<TsReplyPayload>): void {
    if (reply.id === 0) {
      this.version$.next(reply.version ?? '');
      this.ready$.next(true);
      return;
    }
    const entry = this.pending.get(reply.id);
    if (entry) {
      this.pending.delete(reply.id);
      entry.resolve(reply);
    }
  }

  private flushPending(): void {
    this.pending.forEach(p => p.resolve({ id: 0, ok: false }));
    this.pending.clear();
  }

  private hash(text: string): number {
    let h = 5381;
    for (let i = 0; i < text.length; i++) { h = ((h << 5) + h + text.charCodeAt(i)) | 0; }
    return h;
  }
}
