import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, ChangeDetectorRef, Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { IPlaygroundFile } from '../../interfaces/template.interface';
import { PlaygroundStore } from '../../services/playground-store.service';
import { fileIcon, isScriptFile } from '../../utils/language.util';

@Component({
  selector: 'pg-explorer',
  standalone: true,
  imports: [CommonModule, FormsModule, MatIconModule, MatTooltipModule],
  templateUrl: './explorer.component.html',
  styleUrls: ['./explorer.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ExplorerComponent {
  adding = false;
  newName = '';
  renaming: string | null = null;
  renameValue = '';
  error = '';

  constructor(public readonly store: PlaygroundStore, private readonly cdr: ChangeDetectorRef) { }

  trackPath(_: number, file: IPlaygroundFile): string { return file.path; }
  icon(path: string): string { return fileIcon(path); }
  canBeEntry(path: string): boolean { return isScriptFile(path); }

  startAdd(): void {
    this.adding = true; this.newName = ''; this.error = '';
    setTimeout(() => (document.querySelector('.pg-explorer .pg-new-input') as HTMLInputElement | null)?.focus());
  }

  commitAdd(): void {
    if (!this.newName.trim()) { this.adding = false; return; }
    const problem = this.store.addFile(this.newName);
    if (problem) { this.error = problem; this.cdr.markForCheck(); return; }
    this.adding = false; this.error = '';
  }

  cancelAdd(): void { this.adding = false; this.error = ''; }

  startRename(path: string): void {
    this.renaming = path; this.renameValue = path; this.error = '';
    setTimeout(() => (document.querySelector('.pg-explorer .pg-rename-input') as HTMLInputElement | null)?.select());
  }

  commitRename(): void {
    if (this.renaming === null) { return; }
    const problem = this.store.renameFile(this.renaming, this.renameValue);
    if (problem) { this.error = problem; this.cdr.markForCheck(); return; }
    this.renaming = null; this.error = '';
  }

  cancelRename(): void { this.renaming = null; this.error = ''; }

  remove(path: string): void {
    if (window.confirm(`Delete ${path}?`)) { this.store.deleteFile(path); }
  }
}
