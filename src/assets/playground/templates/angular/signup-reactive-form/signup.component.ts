import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { noSpaces, passwordsMatch } from './validators';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <h1>Create an account</h1>
    <form [formGroup]="form" (ngSubmit)="onSubmit()" novalidate>
      <label>
        Username
        <input formControlName="username" autocomplete="off" />
      </label>
      <small class="error" *ngIf="username.touched && username.errors as errs">
        <span *ngIf="errs['required']">Pick a username.</span>
        <span *ngIf="errs['minlength']">At least {{ errs['minlength'].requiredLength }} characters (you have {{ errs['minlength'].actualLength }}).</span>
        <span *ngIf="errs['noSpaces']">No spaces please.</span>
      </small>

      <label>
        Email
        <input formControlName="email" type="email" />
      </label>
      <small class="error" *ngIf="email.touched && email.invalid">That does not look like an email.</small>

      <label>
        Password
        <input formControlName="password" type="password" />
      </label>
      <small class="error" *ngIf="password.touched && password.errors?.['minlength']">Minimum 8 characters.</small>

      <label>
        Repeat password
        <input formControlName="confirm" type="password" />
      </label>
      <small class="error" *ngIf="form.errors?.['mismatch'] && confirm.touched">Passwords differ.</small>

      <label class="inline">
        <input type="checkbox" formControlName="terms" /> I accept the terms
      </label>

      <button type="submit">Sign up</button>
      <button type="button" (click)="form.reset()">Reset</button>
    </form>

    <p class="meta">Status: {{ form.status }} | valid controls: {{ validCount }} of 5</p>
    <p class="done" *ngIf="created">{{ created }}</p>
  `
})
export class SignupComponent {
  created = '';
  // inject() in a field initialiser is the safest way to use a service from another field initialiser.
  private fb = inject(FormBuilder);

  form = this.fb.group(
    {
      username: ['', [Validators.required, Validators.minLength(4), noSpaces]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(8)]],
      confirm: ['', Validators.required],
      terms: [false, Validators.requiredTrue]
    },
    { validators: passwordsMatch }
  );

  constructor() {
    // valueChanges is a plain Observable, handy for logging or live previews.
    this.form.get('username')?.valueChanges.subscribe((v) => console.log('username ->', v));
  }

  get username() { return this.form.controls['username']; }
  get email() { return this.form.controls['email']; }
  get password() { return this.form.controls['password']; }
  get confirm() { return this.form.controls['confirm']; }

  get validCount(): number {
    return Object.values(this.form.controls).filter((c) => c.valid).length;
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      console.warn('form is invalid', this.form.errors);
      return;
    }
    const { username, email } = this.form.getRawValue();
    this.created = `Welcome, ${username}! A confirmation mail goes to ${email}.`;
  }
}
