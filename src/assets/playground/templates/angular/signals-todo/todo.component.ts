import { Component, computed, effect, signal } from '@angular/core';
import { CommonModule } from '@angular/common';

interface Task {
  id: number;
  label: string;
  done: boolean;
}

type Filter = 'all' | 'open' | 'done';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule],
  template: `
    <h1>Chores</h1>
    <form (submit)="add(box.value); box.value = ''; box.focus()">
      <input #box placeholder="What needs doing?" />
      <button type="submit">Add</button>
    </form>

    <div class="filters">
      <button *ngFor="let f of filters" type="button" [class.on]="filter() === f" (click)="filter.set(f)">{{ f }}</button>
    </div>

    <ul>
      <li *ngFor="let t of visible(); trackBy: byId" [class.done]="t.done">
        <label>
          <input type="checkbox" [checked]="t.done" (change)="toggle(t.id)" />
          {{ t.label }}
        </label>
        <button type="button" (click)="remove(t.id)" aria-label="Delete">x</button>
      </li>
    </ul>

    <p>{{ remaining() }} left of {{ tasks().length }}</p>
    <p class="progress">Progress: {{ percent() }}%</p>
    <button type="button" (click)="clearDone()" [disabled]="remaining() === tasks().length">Clear completed</button>
  `,
  styles: [`
    ul { list-style: none; padding: 0; }
    li { display: flex; justify-content: space-between; padding: 4px 0; }
    li.done label { text-decoration: line-through; color: #9ca3af; }
    .filters button.on { background: #1d4ed8; color: #fff; }
  `]
})
export class TodoComponent {
  private nextId = 4;
  filters: Filter[] = ['all', 'open', 'done'];

  // Writable signals hold the state...
  tasks = signal<Task[]>([
    { id: 1, label: 'Water the ferns', done: true },
    { id: 2, label: 'Renew library card', done: false },
    { id: 3, label: 'Back up photos', done: false }
  ]);
  filter = signal<Filter>('all');

  // ...computed signals derive from them and recalculate only when a dependency changes.
  visible = computed(() => {
    const f = this.filter();
    return this.tasks().filter((t) => (f === 'all' ? true : f === 'done' ? t.done : !t.done));
  });
  remaining = computed(() => this.tasks().filter((t) => !t.done).length);
  percent = computed(() => {
    const total = this.tasks().length;
    return total === 0 ? 0 : Math.round(((total - this.remaining()) / total) * 100);
  });

  constructor() {
    // effect() runs once now and again whenever a signal it read changes.
    effect(() => console.log(`tasks: ${this.tasks().length}, open: ${this.remaining()}, filter: ${this.filter()}`));
  }

  add(label: string): void {
    const text = label.trim();
    if (text) {
      this.tasks.update((list) => [...list, { id: this.nextId++, label: text, done: false }]);
    }
  }

  toggle(id: number): void {
    this.tasks.update((list) => list.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));
  }

  remove(id: number): void {
    this.tasks.update((list) => list.filter((t) => t.id !== id));
  }

  clearDone(): void {
    this.tasks.update((list) => list.filter((t) => !t.done));
  }

  byId(_i: number, t: Task): number {
    return t.id;
  }
}
