import { Directive, ElementRef, HostBinding, HostListener, Input } from '@angular/core';

// Attribute directive: changes the host element without needing a template.
@Directive({ selector: '[appHighlight]' })
export class HighlightDirective {
  @Input('appHighlight') color = '#fde68a';
  @HostBinding('style.backgroundColor') background = '';

  constructor(private el: ElementRef<HTMLElement>) {}

  @HostListener('mouseenter') onEnter(): void {
    this.background = this.color;
  }

  @HostListener('mouseleave') onLeave(): void {
    this.background = '';
  }
}
