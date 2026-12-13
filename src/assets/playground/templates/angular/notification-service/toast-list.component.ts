import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NotificationService } from './notification.service';

@Component({
  selector: 'app-toast-list',
  standalone: true,
  imports: [CommonModule],
  template: `
    <ul class="toasts">
      <li *ngFor="let n of notifications.notices$ | async; trackBy: byId" [ngClass]="n.kind">
        {{ n.text }}
        <button type="button" (click)="notifications.dismiss(n.id)" aria-label="Dismiss">x</button>
      </li>
    </ul>
  `,
  styles: [`
    .toasts { list-style: none; padding: 0; margin: 16px 0; }
    li { padding: 8px 12px; margin-bottom: 6px; border-radius: 6px; background: #e0e7ff; display: flex; justify-content: space-between; }
    li.success { background: #dcfce7; }
    li.error { background: #fee2e2; }
  `]
})
export class ToastListComponent {
  // inject() works in field initialisers, so no constructor is needed.
  notifications = inject(NotificationService);

  byId(_i: number, n: { id: number }): number {
    return n.id;
  }
}
