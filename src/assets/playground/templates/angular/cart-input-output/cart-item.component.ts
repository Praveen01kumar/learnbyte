import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';

export interface CartLine {
  sku: string;
  name: string;
  price: number;
  qty: number;
}

// A "dumb" child: data comes in through @Input, user intent goes out through @Output.
// It never changes the cart itself, the parent decides what to do.
@Component({
  selector: 'app-cart-item',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="row">
      <span class="name">{{ line.name }}</span>
      <span class="price">{{ line.price | currency }}</span>
      <button type="button" (click)="qtyChange.emit({ sku: line.sku, delta: -1 })" [disabled]="line.qty <= 1">-</button>
      <span class="qty">{{ line.qty }}</span>
      <button type="button" (click)="qtyChange.emit({ sku: line.sku, delta: 1 })">+</button>
      <strong class="sub">{{ line.price * line.qty | currency }}</strong>
      <button type="button" class="remove" (click)="remove.emit(line.sku)">x</button>
    </div>
  `,
  styles: [`
    .row { display: flex; align-items: center; gap: 8px; padding: 6px 0; border-bottom: 1px solid #e5e7eb; }
    .name { flex: 1; }
    .qty { min-width: 20px; text-align: center; }
    .sub { min-width: 70px; text-align: right; }
    .remove { color: #b91c1c; }
  `]
})
export class CartItemComponent {
  // `required: true` makes Angular complain when the parent forgets to bind it.
  @Input({ required: true }) line!: CartLine;
  @Output() qtyChange = new EventEmitter<{ sku: string; delta: number }>();
  @Output() remove = new EventEmitter<string>();
}
