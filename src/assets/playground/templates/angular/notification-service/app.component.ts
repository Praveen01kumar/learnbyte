import { Component } from '@angular/core';
import { SavePanelComponent } from './save-panel.component';
import { ToastListComponent } from './toast-list.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [SavePanelComponent, ToastListComponent],
  template: `
    <h1>Shared service demo</h1>
    <app-save-panel></app-save-panel>
    <app-toast-list></app-toast-list>
  `
})
export class AppComponent {}
