import { CommonModule } from '@angular/common';
import { AfterViewChecked, ChangeDetectionStrategy, Component, ElementRef, ViewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { LogLevel } from '../../enums/playground.enums';
import { IConsoleEntry } from '../../interfaces/console.interface';
import { PlaygroundStore } from '../../services/playground-store.service';

@Component({
  selector: 'pg-console',
  standalone: true,
  imports: [CommonModule, FormsModule, MatIconModule, MatTooltipModule],
  templateUrl: './console.component.html',
  styleUrls: ['./console.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ConsoleComponent implements AfterViewChecked {
  @ViewChild('scroller') scroller?: ElementRef<HTMLElement>;
  @ViewChild('stdinInput') stdinInput?: ElementRef<HTMLInputElement>;

  readonly LogLevel = LogLevel;
  stdinText = '';
  private lastCount = 0;
  private wasWaiting = false;

  constructor(public readonly store: PlaygroundStore) { }

  trackEntry(_: number, entry: IConsoleEntry): number { return entry.id; }

  ngAfterViewChecked(): void {
    const el = this.scroller?.nativeElement;
    if (!el) { return; }
    const count = this.store.consoleEntries$.value.length;
    const last = this.store.consoleEntries$.value[count - 1];
    const marker = count + (last ? last.text.length : 0);
    if (marker !== this.lastCount) {
      this.lastCount = marker;
      el.scrollTop = el.scrollHeight;
    }
    const waiting = this.store.stdinWaiting$.value;
    if (waiting && !this.wasWaiting) { setTimeout(() => this.stdinInput?.nativeElement.focus()); }
    this.wasWaiting = waiting;
  }

  submit(): void {
    const text = this.stdinText;
    this.stdinText = '';
    this.store.submitStdin(text);
  }
}
