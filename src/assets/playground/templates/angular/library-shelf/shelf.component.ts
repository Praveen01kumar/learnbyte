import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Book, BookStatus } from './book.model';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule],
  template: `
    <section class="shelf">
      <h1>Library shelf</h1>

      <div class="filters">
        <button *ngFor="let f of filters" type="button"
                [class.on]="f === filter" (click)="filter = f">{{ f }}</button>
      </div>

      <ul *ngIf="visible.length > 0; else empty">
        <li *ngFor="let book of visible; trackBy: trackById; let i = index; let last = last"
            [ngClass]="'status-' + book.status">
          <span class="num">{{ i + 1 }}.</span>
          <span class="title">{{ book.title }}</span>
          <em>by {{ book.author }}</em>
          <span [ngSwitch]="book.status" class="tag">
            <ng-container *ngSwitchCase="'available'">on the shelf</ng-container>
            <ng-container *ngSwitchCase="'borrowed'">checked out</ng-container>
            <ng-container *ngSwitchDefault>on hold</ng-container>
          </span>
          <button type="button" (click)="toggle(book)">
            {{ book.status === 'available' ? 'Borrow' : 'Return' }}
          </button>
          <hr *ngIf="!last" />
        </li>
      </ul>
      <ng-template #empty><p class="empty">Nothing here for "{{ filter }}".</p></ng-template>

      <form (submit)="add(titleBox.value, authorBox.value); titleBox.value = ''; authorBox.value = ''">
        <input #titleBox placeholder="Title" />
        <input #authorBox placeholder="Author" />
        <button type="submit">Add book</button>
      </form>
      <p class="count">{{ books.length }} books on the shelf</p>
    </section>
  `,
  styles: [`
    .shelf { max-width: 520px; margin: 0 auto; font-family: system-ui, sans-serif; }
    ul { list-style: none; padding: 0; }
    li { padding: 4px 0; }
    .num { color: #9ca3af; margin-right: 6px; }
    .tag { margin: 0 8px; font-size: .8rem; color: #6b7280; }
    .status-borrowed .title { text-decoration: line-through; }
    .filters button.on { background: #1d4ed8; color: #fff; }
    .empty { color: #b45309; }
    form { margin-top: 12px; display: flex; gap: 6px; }
    hr { border: 0; border-top: 1px dashed #e5e7eb; }
  `]
})
export class ShelfComponent {
  filters: Array<BookStatus | 'all'> = ['all', 'available', 'borrowed'];
  filter: BookStatus | 'all' = 'all';
  private nextId = 4;

  books: Book[] = [
    { id: 1, title: 'The Pragmatic Gardener', author: 'M. Ortega', status: 'available' },
    { id: 2, title: 'Tide Tables for Beginners', author: 'J. Whitlock', status: 'borrowed' },
    { id: 3, title: 'Soups of the Baltic', author: 'L. Aaltonen', status: 'available' }
  ];

  get visible(): Book[] {
    return this.filter === 'all' ? this.books : this.books.filter((b) => b.status === this.filter);
  }

  // trackBy tells Angular "same id = same row", so the DOM node for a book is
  // reused when the array is rebuilt or filtered instead of recreated.
  trackById(_index: number, book: Book): number {
    return book.id;
  }

  toggle(book: Book): void {
    book.status = book.status === 'available' ? 'borrowed' : 'available';
  }

  add(title: string, author: string): void {
    if (!title.trim()) {
      return;
    }
    // Replace the array (immutable style); trackBy keeps the old rows alive.
    this.books = [...this.books, { id: this.nextId++, title: title.trim(), author: author.trim() || 'Unknown', status: 'available' }];
  }
}
