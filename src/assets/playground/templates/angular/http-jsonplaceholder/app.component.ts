import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient, HttpErrorResponse, HttpParams } from '@angular/common/http';

interface Todo {
  id: number;
  title: string;
  completed: boolean;
}

// This one talks to a real public test API, so it needs an internet connection.
@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule],
  template: `
    <h1>Todos from the network</h1>
    <button type="button" (click)="load()">Reload</button>
    <button type="button" (click)="create()">POST a new todo</button>
    <p *ngIf="loading">Loading...</p>
    <p class="error" *ngIf="error">{{ error }}</p>
    <ul>
      <li *ngFor="let t of todos; trackBy: byId" [class.done]="t.completed">
        {{ t.id }}. {{ t.title }}
      </li>
    </ul>
    <p class="status" *ngIf="lastStatus">Last response: HTTP {{ lastStatus }}</p>
  `,
  styles: ['.done { text-decoration: line-through; color: #9ca3af } .error { color: #b91c1c }']
})
export class AppComponent implements OnInit {
  private readonly baseUrl = 'https://jsonplaceholder.typicode.com/todos';
  todos: Todo[] = [];
  loading = false;
  error = '';
  lastStatus = 0;

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading = true;
    this.error = '';
    const params = new HttpParams().set('_limit', 6);
    this.http.get<Todo[]>(this.baseUrl, { params }).subscribe({
      next: (list) => { this.todos = list; this.loading = false; },
      error: (err: HttpErrorResponse) => { this.error = `Could not load: ${err.message}`; this.loading = false; }
    });
  }

  create(): void {
    // observe: 'response' gives the full HttpResponse (status, headers) instead of just the body.
    this.http.post<Todo>(this.baseUrl, { title: 'Water the plants', completed: false }, { observe: 'response' }).subscribe((res) => {
      this.lastStatus = res.status;
      if (res.body) {
        // The API does not store anything; we just show what it echoed back.
        this.todos = [res.body, ...this.todos];
      }
    });
  }

  byId(_i: number, t: Todo): number {
    return t.id;
  }
}
