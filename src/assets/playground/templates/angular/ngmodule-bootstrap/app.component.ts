import { Component } from '@angular/core';
import { Employee, StaffService } from './staff.service';

@Component({
  selector: 'app-root',
  template: `
    <h1>Staff directory</h1>
    <input [(ngModel)]="query" placeholder="Filter by name or team" />
    <ul>
      <li *ngFor="let p of results" [appHighlight]="'#bfdbfe'">
        <app-badge [name]="p.name"></app-badge>{{ p.name }} <em>({{ p.team }})</em>
      </li>
    </ul>
    <p *ngIf="results.length === 0">Nobody matches "{{ query }}".</p>
  `
})
export class AppComponent {
  query = '';

  constructor(private staff: StaffService) {}

  get results(): Employee[] {
    return this.staff.find(this.query);
  }
}
