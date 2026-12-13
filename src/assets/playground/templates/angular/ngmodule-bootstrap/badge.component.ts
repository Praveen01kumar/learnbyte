import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-badge',
  template: `<span class="badge">{{ name | initials }}</span>`,
  styles: ['.badge { display: inline-block; width: 28px; height: 28px; line-height: 28px; text-align: center; border-radius: 50%; background: #4f46e5; color: #fff; font-size: .75rem; margin-right: 8px; }']
})
export class BadgeComponent {
  @Input() name = '';
}
