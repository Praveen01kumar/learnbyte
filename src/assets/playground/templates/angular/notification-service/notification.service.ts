import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export interface Notice {
  id: number;
  text: string;
  kind: 'info' | 'success' | 'error';
}

// providedIn: 'root' = one shared instance for the whole app.
// Every component that asks for NotificationService gets this same object.
@Injectable({ providedIn: 'root' })
export class NotificationService {
  private nextId = 1;
  private readonly store = new BehaviorSubject<Notice[]>([]);

  readonly notices$ = this.store.asObservable();

  push(text: string, kind: Notice['kind'] = 'info'): void {
    const notice: Notice = { id: this.nextId++, text, kind };
    this.store.next([...this.store.value, notice]);
    console.log(`[notify] ${kind}: ${text}`);
    setTimeout(() => this.dismiss(notice.id), 4000);
  }

  dismiss(id: number): void {
    this.store.next(this.store.value.filter((n) => n.id !== id));
  }
}
