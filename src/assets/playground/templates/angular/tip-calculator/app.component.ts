import { Component } from '@angular/core';

@Component({
  selector: 'app-root',
  standalone: true,
  template: `
    <main class="card">
      <h1>{{ title }}</h1>

      <label>
        Bill amount
        <input type="number" min="0" [value]="bill" (input)="onBill($event)" />
      </label>

      <label>
        Tip: {{ tipPercent }}%
        <input type="range" min="0" max="30" step="5" [value]="tipPercent" (input)="onTip($event)" />
      </label>

      <label>
        Split between
        <input type="number" min="1" [value]="people" (input)="onPeople($event)" />
      </label>

      <p class="line">Tip: <strong>{{ tipAmount.toFixed(2) }}</strong></p>
      <p class="line">Total: <strong>{{ total.toFixed(2) }}</strong></p>
      <p class="line big" [class.cheap]="perPerson < 10">
        Each person pays {{ perPerson.toFixed(2) }}
      </p>

      <button type="button" (click)="reset()" [disabled]="bill === 0">Reset</button>
      <p class="hint" [hidden]="bill > 0">Type a bill amount to start.</p>
    </main>
  `
})
export class AppComponent {
  title = 'Dinner split';
  bill = 0;
  tipPercent = 10;
  people = 1;

  // Getters are re-evaluated on every change-detection pass,
  // so the totals always match the three inputs above.
  get tipAmount(): number {
    return (this.bill * this.tipPercent) / 100;
  }

  get total(): number {
    return this.bill + this.tipAmount;
  }

  get perPerson(): number {
    return this.total / Math.max(1, this.people);
  }

  onBill(event: Event): void {
    this.bill = Number((event.target as HTMLInputElement).value) || 0;
  }

  onTip(event: Event): void {
    this.tipPercent = Number((event.target as HTMLInputElement).value);
  }

  onPeople(event: Event): void {
    this.people = Math.max(1, Number((event.target as HTMLInputElement).value) || 1);
  }

  reset(): void {
    this.bill = 0;
    this.tipPercent = 10;
    this.people = 1;
    console.log('calculator reset');
  }
}
