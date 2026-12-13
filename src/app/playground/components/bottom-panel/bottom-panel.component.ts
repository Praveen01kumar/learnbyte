import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { DiagnosticSeverity, PanelTab } from '../../enums/playground.enums';
import { IDiagnostic } from '../../interfaces/diagnostic.interface';
import { PlaygroundStore } from '../../services/playground-store.service';
import { ConsoleComponent } from '../console/console.component';
import { HttpClientComponent } from '../http-client/http-client.component';
import { PreviewComponent } from '../preview/preview.component';
import { ProblemsComponent } from '../problems/problems.component';

interface IPanelTabView { id: PanelTab; label: string; }

@Component({
  selector: 'pg-bottom-panel',
  standalone: true,
  imports: [CommonModule, ConsoleComponent, ProblemsComponent, PreviewComponent, HttpClientComponent],
  templateUrl: './bottom-panel.component.html',
  styleUrls: ['./bottom-panel.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class BottomPanelComponent {
  readonly PanelTab = PanelTab;
  readonly tabs: IPanelTabView[] = [
    { id: PanelTab.Console, label: 'Console' },
    { id: PanelTab.Problems, label: 'Problems' },
    { id: PanelTab.Preview, label: 'Preview' },
    { id: PanelTab.HttpClient, label: 'HTTP Client' }
  ];

  constructor(public readonly store: PlaygroundStore) { }

  trackTab(_: number, tab: IPanelTabView): PanelTab { return tab.id; }

  problemCount(list: IDiagnostic[]): number {
    return list.filter(d => d.severity === DiagnosticSeverity.Error || d.severity === DiagnosticSeverity.Warning).length;
  }

  onKey(event: KeyboardEvent, index: number): void {
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') { return; }
    const next = this.tabs[(index + (event.key === 'ArrowRight' ? 1 : this.tabs.length - 1)) % this.tabs.length];
    this.store.setPanelTab(next.id);
  }
}
