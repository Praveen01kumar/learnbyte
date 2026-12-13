import { HttpInterceptorFn } from '@angular/common/http';

// Adds a header to every outgoing request. Requests are immutable,
// so we clone() with the change instead of editing the original.
export const authHeaderInterceptor: HttpInterceptorFn = (req, next) => {
  const withHeader = req.clone({ setHeaders: { 'X-Demo-Client': 'playground' } });
  console.log(`-> ${withHeader.method} ${withHeader.urlWithParams}`);
  return next(withHeader);
};
