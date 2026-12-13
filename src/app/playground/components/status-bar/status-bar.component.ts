import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { DiagnosticSeverity, PanelTab, RunStatus } from '../../enums/playground.enums';
import { IDiagnostic } from '../../interfaces/diagnostic.interface';
import { PlaygroundStore } from '../../services/playground-store.service';
import { TypeScriptWorkerService } from '../../services/typescript-worker.service';
import { languageOf } from '../../utils/language.util';

@Component({
  selector: 'pg-status-bar',
  standalone: true,
  imports: [CommonModule, MatIconModule],
  templateUrl: './status-bar.component.html',
  styleUrls: ['./status-bar.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class StatusBarComponent {
  readonly RunStatus = RunStatus;
  readonly PanelTab = PanelTab;
  readonly Severity = DiagnosticSeverity;

  constructor(public readonly store: PlaygroundStore, public readonly ts: TypeScriptWorkerService) { }

  count(list: IDiagnostic[], severity: DiagnosticSeverity): number { return list.filter(d => d.severity === severity).length; }
  language(path: string): string { return path ? languageOf(path) : ''; }

  statusText(status: RunStatus, ms: number | null, code: number | null): string {
    switch (status) {
      case RunStatus.Compiling: return 'Compiling…';
      case RunStatus.Running: return 'Running…';
      case RunStatus.Listening: return 'Server listening';
      case RunStatus.Finished: return `Finished${code ? ' with exit code ' + code : ''}${ms !== null ? ' in ' + ms + ' ms' : ''}`;
      case RunStatus.Failed: return `Failed${ms !== null ? ' after ' + ms + ' ms' : ''}`;
      case RunStatus.Stopped: return 'Stopped';
      default: return 'Ready';
    }
  }
}
