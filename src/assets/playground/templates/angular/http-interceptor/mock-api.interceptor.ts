import { HttpErrorResponse, HttpEvent, HttpInterceptorFn, HttpRequest, HttpResponse } from '@angular/common/http';
import { Observable, delay, of, throwError } from 'rxjs';

const PARCELS = [
  { id: 101, destination: 'Rotterdam', weightKg: 2.4, status: 'in transit' },
  { id: 102, destination: 'Lisbon', weightKg: 0.8, status: 'delivered' },
  { id: 103, destination: 'Gdansk', weightKg: 11.2, status: 'at depot' }
];

// Stands in for a backend, so this template works without internet.
// It answers directly and never calls next(), so nothing leaves the browser.
export const mockApiInterceptor: HttpInterceptorFn = (req: HttpRequest<unknown>): Observable<HttpEvent<unknown>> => {
  const url = new URL(req.url, 'http://mock.local');
  const ok = (body: unknown) => of(new HttpResponse({ status: 200, body })).pipe(delay(250));

  if (req.method === 'GET' && url.pathname === '/api/parcels') {
    return ok(PARCELS);
  }
  const single = /^\/api\/parcels\/(\d+)$/.exec(url.pathname);
  if (req.method === 'GET' && single) {
    const found = PARCELS.find((p) => p.id === Number(single[1]));
    return found
      ? ok(found)
      : throwError(() => new HttpErrorResponse({ status: 404, statusText: 'Not Found', url: req.url, error: 'No such parcel' }));
  }
  return throwError(() => new HttpErrorResponse({ status: 500, statusText: 'Mock has no route', url: req.url }));
};
