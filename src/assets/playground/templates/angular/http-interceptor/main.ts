import { bootstrapApplication } from '@angular/platform-browser';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { AppComponent } from './app.component';
import { mockApiInterceptor } from './mock-api.interceptor';
import { authHeaderInterceptor } from './auth-header.interceptor';

// Interceptors run in the order listed: auth header first, then the mock "server".
bootstrapApplication(AppComponent, {
  providers: [provideHttpClient(withInterceptors([authHeaderInterceptor, mockApiInterceptor]))]
}).catch((err) => console.error(err));
