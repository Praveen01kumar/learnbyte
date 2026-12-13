import { Component } from '@angular/core';
import { NotificationService } from './notification.service';

// This component only *produces* messages. It has no idea who displays them.
@Component({
  selector: 'app-save-panel',
  standalone: true,
  template: `
    <fieldset>
      <legend>Document actions</legend>
      <button type="button" (click)="save()">Save draft</button>
      <button type="button" (click)="publish()">Publish</button>
      <button type="button" (click)="fail()">Simulate a failure</button>
    </fieldset>
  `
})
export class SavePanelComponent {
  private saves = 0;

  // Classic constructor injection: Angular reads the parameter type
  // (emitted as metadata by TypeScript) and supplies the singleton.
  constructor(private readonly notifier: NotificationService) {}

  save(): void {
    this.saves++;
    this.notifier.push(`Draft saved (${this.saves} so far)`, 'success');
  }

  publish(): void {
    this.notifier.push('Published to the staging site');
  }

  fail(): void {
    this.notifier.push('Upload failed: connection reset', 'error');
  }
}
