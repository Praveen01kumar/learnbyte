import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MAX_FONT_SIZE, MIN_FONT_SIZE } from '../../const/editor.const';
import { EditorTheme, RunStatus, TemplateLevel } from '../../enums/playground.enums';
import { IPlaygroundTemplateMeta } from '../../interfaces/template.interface';
import { PlaygroundStore } from '../../services/playground-store.service';

interface ITemplateGroup {
  level: TemplateLevel;
  label: string;
  items: IPlaygroundTemplateMeta[];
}

@Component({
  selector: 'pg-toolbar',
  standalone: true,
  imports: [CommonModule, MatIconModule, MatTooltipModule],
  templateUrl: './toolbar.component.html',
  styleUrls: ['./toolbar.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ToolbarComponent {
  readonly RunStatus = RunStatus;
  readonly EditorTheme = EditorTheme;
  readonly minFont = MIN_FONT_SIZE;
  readonly maxFont = MAX_FONT_SIZE;

  constructor(public readonly store: PlaygroundStore) { }

  groupTemplates(templates: IPlaygroundTemplateMeta[]): ITemplateGroup[] {
    const order: [TemplateLevel, string][] = [
      [TemplateLevel.Beginner, 'Beginner'], [TemplateLevel.Intermediate, 'Intermediate'], [TemplateLevel.Advanced, 'Advanced']
    ];
    return order
      .map(([level, label]) => ({ level, label, items: templates.filter(t => t.level === level) }))
      .filter(g => g.items.length);
  }

  isBusy(status: RunStatus | null): boolean {
    return status === RunStatus.Compiling || status === RunStatus.Running || status === RunStatus.Listening;
  }

  onSubject(event: Event): void {
    void this.store.selectSubject((event.target as HTMLSelectElement).value);
  }

  onTemplate(event: Event): void {
    void this.store.selectTemplate((event.target as HTMLSelectElement).value);
  }

  toggleTheme(current: EditorTheme): void {
    this.store.updateSettings({ theme: current === EditorTheme.Dark ? EditorTheme.Light : EditorTheme.Dark });
  }

  zoom(delta: number, size: number): void {
    this.store.updateSettings({ fontSize: size + delta });
  }

  toggleSidebar(open: boolean): void {
    this.store.updateSettings({ sidebarOpen: !open });
  }

  resetTemplate(): void {
    if (window.confirm('Restore this template to its original code? Your edits to it will be lost.')) {
      void this.store.resetTemplate();
    }
  }
}
