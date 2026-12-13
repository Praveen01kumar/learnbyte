import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CartItemComponent, CartLine } from './cart-item.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, CartItemComponent],
  template: `
    <section class="cart">
      <h1>Your basket</h1>
      <app-cart-item
        *ngFor="let line of lines; trackBy: bySku"
        [line]="line"
        (qtyChange)="changeQty($event)"
        (remove)="removeLine($event)"></app-cart-item>

      <p *ngIf="lines.length === 0" class="empty">The basket is empty.</p>

      <div class="totals" *ngIf="lines.length > 0">
        <div>Items: {{ itemCount }}</div>
        <div>Shipping: {{ shipping | currency }}</div>
        <div class="grand">Total: {{ grandTotal | currency }}</div>
      </div>
      <button type="button" (click)="addMug()">Add a mug</button>
      <p class="log">Last action: {{ lastAction }}</p>
    </section>
  `,
  styles: [`
    .cart { max-width: 480px; margin: 0 auto; font-family: system-ui, sans-serif; }
    .totals { margin: 14px 0; text-align: right; }
    .grand { font-size: 1.2rem; font-weight: 700; }
    .log { color: #6b7280; font-size: .85rem; }
  `]
})
export class CartComponent {
  lastAction = 'nothing yet';
  lines: CartLine[] = [
    { sku: 'tea-01', name: 'Loose leaf tea (250 g)', price: 8.5, qty: 2 },
    { sku: 'pot-07', name: 'Cast iron teapot', price: 34, qty: 1 }
  ];

  get itemCount(): number {
    return this.lines.reduce((n, l) => n + l.qty, 0);
  }

  get shipping(): number {
    return this.subtotal > 50 ? 0 : 4.99;
  }

  get grandTotal(): number {
    return this.subtotal + this.shipping;
  }

  private get subtotal(): number {
    return this.lines.reduce((sum, l) => sum + l.price * l.qty, 0);
  }

  bySku(_i: number, line: CartLine): string {
    return line.sku;
  }

  changeQty(e: { sku: string; delta: number }): void {
    const line = this.lines.find((l) => l.sku === e.sku);
    if (line) {
      line.qty += e.delta;
      this.lastAction = `${line.name}: quantity ${line.qty}`;
    }
  }

  removeLine(sku: string): void {
    this.lines = this.lines.filter((l) => l.sku !== sku);
    this.lastAction = `removed ${sku}`;
  }

  addMug(): void {
    if (!this.lines.some((l) => l.sku === 'mug-03')) {
      this.lines = [...this.lines, { sku: 'mug-03', name: 'Stoneware mug', price: 12, qty: 1 }];
      this.lastAction = 'added a mug';
    }
  }
}
