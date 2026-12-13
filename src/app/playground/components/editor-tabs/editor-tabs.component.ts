import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { PlaygroundStore } from '../../services/playground-store.service';
import { fileIcon } from '../../utils/language.util';

@Component({
  selector: 'pg-editor-tabs',
  standalone: true,
  imports: [CommonModule, MatIconModule],
  templateUrl: './editor-tabs.component.html',
  styleUrls: ['./editor-tabs.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class EditorTabsComponent {
  constructor(public readonly store: PlaygroundStore) { }

  trackPath(_: number, path: string): string { return path; }
  icon(path: string): string { return fileIcon(path); }
  baseName(path: string): string { return path.slice(path.lastIndexOf('/') + 1); }

  onAuxClick(event: MouseEvent, path: string): void {
    if (event.button === 1) { event.preventDefault(); this.store.closeFile(path); }
  }
}
