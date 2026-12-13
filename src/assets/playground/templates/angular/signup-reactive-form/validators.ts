import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

// Custom sync validator: returns null when fine, or an error object when not.
export function noSpaces(control: AbstractControl): ValidationErrors | null {
  const value = String(control.value ?? '');
  return /\s/.test(value) ? { noSpaces: true } : null;
}

// Cross-field validator, attached to the whole group instead of one control.
export const passwordsMatch: ValidatorFn = (group: AbstractControl): ValidationErrors | null => {
  const password = group.get('password')?.value;
  const confirm = group.get('confirm')?.value;
  return password && confirm && password !== confirm ? { mismatch: true } : null;
};
