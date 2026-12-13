import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { DiagnosticSeverity } from '../../enums/playground.enums';
import { IDiagnostic } from '../../interfaces/diagnostic.interface';
import { PlaygroundStore } from '../../services/playground-store.service';

@Component({
  selector: 'pg-problems',
  standalone: true,
  imports: [CommonModule, MatIconModule],
  templateUrl: './problems.component.html',
  styleUrls: ['./problems.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ProblemsComponent {
  readonly Severity = DiagnosticSeverity;
  constructor(public readonly store: PlaygroundStore) { }

  trackDiag(index: number, d: IDiagnostic): string { return `${d.file}:${d.start}:${d.code}:${index}`; }

  icon(severity: DiagnosticSeverity): string {
    return severity === DiagnosticSeverity.Error ? 'error' : severity === DiagnosticSeverity.Warning ? 'warning' : 'info';
  }

  go(d: IDiagnostic): void { this.store.revealPosition(d.file, d.line, d.col); }
}
