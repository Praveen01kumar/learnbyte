import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

interface Booking {
  guest: string;
  email: string;
  nights: number;
  room: string;
  breakfast: boolean;
}

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <h1>Book a room</h1>
    <!-- #bookingForm="ngForm" gives the template a handle on the whole form -->
    <form #bookingForm="ngForm" (ngSubmit)="submit(bookingForm.value)" novalidate>
      <label>
        Guest name
        <input name="guest" [(ngModel)]="model.guest" required minlength="3" #guest="ngModel" />
      </label>
      <div class="error" *ngIf="guest.invalid && (guest.dirty || guest.touched)">
        <span *ngIf="guest.errors?.['required']">Name is required.</span>
        <span *ngIf="guest.errors?.['minlength']">Use at least 3 characters.</span>
      </div>

      <label>
        Email
        <input name="email" type="email" [(ngModel)]="model.email" required email #email="ngModel" />
      </label>
      <div class="error" *ngIf="email.invalid && email.touched">Enter a valid email address.</div>

      <label>
        Nights
        <input name="nights" type="number" min="1" max="14" [(ngModel)]="model.nights" required />
      </label>

      <label>
        Room type
        <select name="room" [(ngModel)]="model.room">
          <option *ngFor="let r of rooms" [value]="r">{{ r }}</option>
        </select>
      </label>

      <label class="inline">
        <input type="checkbox" name="breakfast" [(ngModel)]="model.breakfast" /> Include breakfast
      </label>

      <button type="submit" [disabled]="bookingForm.invalid">Confirm booking</button>
      <button type="button" (click)="bookingForm.resetForm({ nights: 1, room: 'Single' })">Clear</button>
    </form>

    <p class="status">
      Form is <strong>{{ bookingForm.valid ? 'valid' : 'invalid' }}</strong>,
      {{ bookingForm.dirty ? 'edited' : 'untouched' }}.
    </p>
    <pre class="live">{{ model | json }}</pre>
    <p *ngIf="confirmation" class="ok">{{ confirmation }}</p>
  `
})
export class AppComponent {
  rooms = ['Single', 'Double', 'Suite'];
  confirmation = '';
  model: Booking = { guest: '', email: '', nights: 1, room: 'Single', breakfast: false };

  submit(value: Booking): void {
    this.confirmation = `Thanks ${value.guest}, ${value.nights} night(s) in a ${value.room} room${value.breakfast ? ' with breakfast' : ''}.`;
    console.log('submitted', value);
  }
}
