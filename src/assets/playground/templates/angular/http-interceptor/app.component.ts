import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { catchError, of } from 'rxjs';

interface Parcel {
  id: number;
  destination: string;
  weightKg: number;
  status: string;
}

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule],
  template: `
    <h1>Parcel tracker</h1>
    <button type="button" (click)="load()">Load all parcels</button>
    <button type="button" (click)="lookup(102)">Find #102</button>
    <button type="button" (click)="lookup(999)">Find #999 (missing)</button>

    <p *ngIf="busy">Waiting for the (mock) server...</p>
    <p class="error" *ngIf="message">{{ message }}</p>

    <table *ngIf="parcels.length > 0">
      <tr *ngFor="let p of parcels">
        <td>#{{ p.id }}</td><td>{{ p.destination }}</td><td>{{ p.weightKg | number:'1.1-1' }} kg</td><td>{{ p.status }}</td>
      </tr>
    </table>
  `,
  styles: [`
    button { margin-right: 6px; padding: 5px 10px; cursor: pointer; }
    td { padding: 4px 12px 4px 0; }
    .error { color: #b91c1c; }
  `]
})
export class AppComponent {
  busy = false;
  message = '';
  parcels: Parcel[] = [];

  constructor(private http: HttpClient) {}

  load(): void {
    this.begin();
    this.http.get<Parcel[]>('/api/parcels').pipe(catchError((e) => this.fail(e))).subscribe((list) => this.show(list));
  }

  lookup(id: number): void {
    this.begin();
    this.http.get<Parcel>(`/api/parcels/${id}`).pipe(catchError((e) => this.fail(e))).subscribe((p) => this.show(Array.isArray(p) ? p : [p]));
  }

  private begin(): void {
    this.busy = true;
    this.message = '';
  }

  private show(list: Parcel[]): void {
    this.busy = false;
    this.parcels = list;
  }

  private fail(err: HttpErrorResponse) {
    this.message = `Request failed: ${err.status} ${err.statusText}`;
    console.error(this.message);
    return of([] as Parcel[]);
  }
}
