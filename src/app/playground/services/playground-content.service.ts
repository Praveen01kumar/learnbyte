import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, catchError, forkJoin, map, of, shareReplay } from 'rxjs';
import { PLAYGROUND_ASSET_ROOT, RUNTIME_PATH, TEMPLATE_PATH, WORKER_LIBS_VENDOR } from '../const/playground-paths.const';
import { IPlaygroundFile, IPlaygroundManifest, IPlaygroundTemplateMeta } from '../interfaces/template.interface';

/** Loads template manifests and starter files from assets so none of it lands in the main bundle. */
@Injectable({ providedIn: 'root' })
export class PlaygroundContentService {
  private readonly manifests = new Map<string, Observable<IPlaygroundManifest>>();
  private readonly templateFiles = new Map<string, Observable<IPlaygroundFile[]>>();
  private readonly runtimeSources = new Map<string, Observable<string>>();

  constructor(private readonly http: HttpClient) { }

  getManifest(subjectId: string): Observable<IPlaygroundManifest> {
    let cached = this.manifests.get(subjectId);
    if (!cached) {
      cached = this.http.get<IPlaygroundManifest>(`${TEMPLATE_PATH}/${subjectId}/manifest.json`).pipe(
        catchError(() => of<IPlaygroundManifest>({ templates: [] })),
        shareReplay(1)
      );
      this.manifests.set(subjectId, cached);
    }
    return cached;
  }

  /** Source text of a runtime library, cached. The preview iframe inlines it because a sandboxed frame has an opaque origin. */
  getRuntimeSource(name: string): Observable<string> {
    let cached = this.runtimeSources.get(name);
    if (!cached) {
      const url = WORKER_LIBS_VENDOR.includes(name) ? `${PLAYGROUND_ASSET_ROOT}/vendor/${name}.js` : `${RUNTIME_PATH}/${name}.js`;
      cached = this.http.get(url, { responseType: 'text' }).pipe(
        map(text => text.replace(/\/\/# sourceMappingURL=.*$/gm, '')),
        shareReplay(1)
      );
      this.runtimeSources.set(name, cached);
    }
    return cached;
  }

  getTemplateFiles(subjectId: string, template: IPlaygroundTemplateMeta): Observable<IPlaygroundFile[]> {
    const key = `${subjectId}/${template.id}`;
    let cached = this.templateFiles.get(key);
    if (!cached) {
      const requests = template.files.map(path =>
        this.http.get(`${TEMPLATE_PATH}/${subjectId}/${template.id}/${path}`, { responseType: 'text' }).pipe(
          map((content): IPlaygroundFile => ({ path, content })),
          catchError(() => of<IPlaygroundFile>({ path, content: `// Could not load ${path}\n` }))
        )
      );
      cached = (requests.length ? forkJoin(requests) : of<IPlaygroundFile[]>([])).pipe(shareReplay(1));
      this.templateFiles.set(key, cached);
    }
    return cached;
  }
}
