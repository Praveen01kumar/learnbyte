import { CommonModule } from '@angular/common';
import { AfterViewInit, ChangeDetectionStrategy, Component, ElementRef, OnDestroy, ViewChild } from '@angular/core';
import { Subscription } from 'rxjs';
import { RunMode } from '../../enums/playground.enums';
import { PlaygroundStore } from '../../services/playground-store.service';

@Component({
  selector: 'pg-preview',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './preview.component.html',
  styleUrls: ['./preview.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class PreviewComponent implements AfterViewInit, OnDestroy {
  @ViewChild('frame') frame?: ElementRef<HTMLIFrameElement>;
  readonly RunMode = RunMode;
  private sub = new Subscription();

  constructor(public readonly store: PlaygroundStore) { }

  ngAfterViewInit(): void {
    this.sub.add(this.store.frame$.subscribe(doc => {
      const el = this.frame?.nativeElement;
      if (!el) { return; }
      // srcdoc is assigned directly: a bound srcdoc would be sanitised and the scripts stripped
      el.srcdoc = doc ? doc.html : '';
    }));
  }

  ngOnDestroy(): void { this.sub.unsubscribe(); }
}
