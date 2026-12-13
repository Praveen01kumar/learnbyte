import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, ChangeDetectorRef, Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { IHttpHistoryItem, IHttpRequestSpec, IHttpResponseView } from '../../interfaces/http-client.interface';
import { PlaygroundStore } from '../../services/playground-store.service';

@Component({
  selector: 'pg-http-client',
  standalone: true,
  imports: [CommonModule, FormsModule, MatIconModule],
  templateUrl: './http-client.component.html',
  styleUrls: ['./http-client.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class HttpClientComponent {
  readonly methods = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'HEAD', 'OPTIONS'];
  method = 'GET';
  url = 'http://localhost:3000/';
  headersText = 'Accept: application/json';
  body = '';
  sending = false;
  error = '';
  response: IHttpResponseView | null = null;
  history: IHttpHistoryItem[] = [];
  private nextId = 1;

  constructor(public readonly store: PlaygroundStore, private readonly cdr: ChangeDetectorRef) { }

  trackHistory(_: number, item: IHttpHistoryItem): number { return item.id; }
  trackPort(_: number, port: number): number { return port; }

  get hasBody(): boolean { return this.method !== 'GET' && this.method !== 'HEAD'; }

  usePort(port: number): void {
    try {
      const u = new URL(this.url);
      u.port = String(port);
      this.url = u.toString();
    } catch { this.url = `http://localhost:${port}/`; }
  }

  prettyBody(res: IHttpResponseView): string {
    const type = Object.entries(res.headers).find(([k]) => k.toLowerCase() === 'content-type')?.[1] ?? '';
    if (type.includes('json')) {
      try { return JSON.stringify(JSON.parse(res.body), null, 2); } catch { return res.body; }
    }
    return res.body;
  }

  headerList(res: IHttpResponseView): { key: string; value: string }[] {
    return Object.entries(res.headers).map(([key, value]) => ({ key, value }));
  }

  private parseHeaders(): Record<string, string> {
    const headers: Record<string, string> = {};
    this.headersText.split('\n').forEach(line => {
      const i = line.indexOf(':');
      if (i > 0) { headers[line.slice(0, i).trim()] = line.slice(i + 1).trim(); }
    });
    if (this.hasBody && this.body && !Object.keys(headers).some(k => k.toLowerCase() === 'content-type')) {
      headers['Content-Type'] = this.body.trim().startsWith('{') || this.body.trim().startsWith('[') ? 'application/json' : 'text/plain';
    }
    return headers;
  }

  async send(): Promise<void> {
    const spec: IHttpRequestSpec = { method: this.method, url: this.url.trim(), headers: this.parseHeaders(), body: this.hasBody ? this.body : '' };
    this.sending = true; this.error = ''; this.cdr.markForCheck();
    const started = performance.now();
    try {
      this.response = await this.store.sendHttp(spec);
      this.history = [{ id: this.nextId++, spec, status: this.response.status, error: null, ms: this.response.ms }, ...this.history].slice(0, 12);
    } catch (e) {
      this.response = null;
      this.error = e instanceof Error ? e.message : 'The request failed';
      this.history = [{ id: this.nextId++, spec, status: null, error: this.error, ms: Math.round(performance.now() - started) }, ...this.history].slice(0, 12);
    } finally {
      this.sending = false; this.cdr.markForCheck();
    }
  }

  replay(item: IHttpHistoryItem): void {
    this.method = item.spec.method; this.url = item.spec.url; this.body = item.spec.body;
    this.headersText = Object.entries(item.spec.headers).map(([k, v]) => `${k}: ${v}`).join('\n');
  }
}
