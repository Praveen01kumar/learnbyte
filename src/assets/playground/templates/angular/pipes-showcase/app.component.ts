import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TimeAgoPipe } from './time-ago.pipe';

interface Order {
  id: string;
  customer: string;
  total: number;
  placed: Date;
  discount: number;
}

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, TimeAgoPipe],
  template: `
    <h1>{{ 'order desk' | titlecase }}</h1>
    <table>
      <thead><tr><th>#</th><th>Customer</th><th>Total</th><th>Discount</th><th>Placed</th><th>Age</th></tr></thead>
      <tbody>
        <tr *ngFor="let o of orders; trackBy: byId">
          <td>{{ o.id | uppercase }}</td>
          <td>{{ o.customer | titlecase }}</td>
          <td class="num">{{ o.total | currency:'EUR':'symbol':'1.2-2' }}</td>
          <td class="num">{{ o.discount | percent:'1.0-1' }}</td>
          <td>{{ o.placed | date:'MMM d, y, HH:mm' }}</td>
          <td>{{ o.placed | timeAgo:now }}</td>
        </tr>
      </tbody>
    </table>

    <p>Big number: {{ 1234567.891 | number:'1.1-2' }}</p>
    <p>First 11 characters: {{ sentence | slice:0:11 }}...</p>
    <p>Chained: {{ sentence | lowercase | slice:4:9 | uppercase }}</p>
    <ul>
      <li *ngFor="let kv of settings | keyvalue">{{ kv.key }} = {{ kv.value }}</li>
    </ul>
    <pre>{{ orders[0] | json }}</pre>
  `,
  styles: [`
    table { border-collapse: collapse; }
    th, td { padding: 4px 10px; border-bottom: 1px solid #e5e7eb; text-align: left; }
    .num { text-align: right; }
  `]
})
export class AppComponent {
  now = new Date(2024, 4, 20, 12, 0, 0).getTime();
  sentence = 'Hello Angular pipes world';
  settings = { currency: 'EUR', locale: 'en-US', rounding: 'half-up' };

  orders: Order[] = [
    { id: 'a-1042', customer: 'maria sanchez', total: 1234.5, placed: new Date(2024, 4, 20, 11, 20), discount: 0.125, },
    { id: 'a-1043', customer: 'o\'brien & sons', total: 89, placed: new Date(2024, 4, 18, 9, 5), discount: 0 }
  ];

  byId(_i: number, o: Order): string {
    return o.id;
  }
}
