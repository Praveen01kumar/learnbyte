import { Directive, ElementRef, EventEmitter, Input, NgZone, OnDestroy, OnInit, Output } from '@angular/core';

/**
 * Emits `inView` once when the host element gets near the viewport, then disconnects.
 * The observer runs outside NgZone so scrolling does not trigger change detection;
 * only the single emit re-enters the zone.
 */
@Directive({
  selector: '[appInView]',
  standalone: true
})
export class InViewDirective implements OnInit, OnDestroy {
  /** Distance around the viewport at which the element counts as "in view". */
  @Input() inViewRootMargin = '300px';
  /** Fraction of the element that must be visible (0 to 1). */
  @Input() inViewThreshold = 0;
  @Output() readonly inView = new EventEmitter<void>();

  private observer?: IntersectionObserver;

  constructor(private readonly host: ElementRef<HTMLElement>, private readonly zone: NgZone) { }

  ngOnInit(): void {
    if (typeof IntersectionObserver === 'undefined') {
      this.inView.emit();
      return;
    }
    this.zone.runOutsideAngular(() => {
      this.observer = new IntersectionObserver(entries => {
        if (entries.some(entry => entry.isIntersecting)) {
          this.disconnect();
          this.zone.run(() => this.inView.emit());
        }
      }, { rootMargin: this.inViewRootMargin, threshold: this.inViewThreshold });
      this.observer.observe(this.host.nativeElement);
    });
  }

  ngOnDestroy(): void {
    this.disconnect();
  }

  private disconnect(): void {
    this.observer?.disconnect();
    this.observer = undefined;
  }
}
