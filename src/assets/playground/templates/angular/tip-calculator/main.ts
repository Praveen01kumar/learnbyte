import { bootstrapApplication } from '@angular/platform-browser';
import { AppComponent } from './app.component';

// Starts the app: Angular finds <app-root> in the page (or creates it)
// and renders AppComponent inside it.
bootstrapApplication(AppComponent).catch((err) => console.error(err));
