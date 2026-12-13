import { DiagnosticSeverity } from '../enums/playground.enums';

export interface IDiagnostic {
  file: string;
  start: number;
  length: number;
  line: number;
  col: number;
  endLine: number;
  endCol: number;
  message: string;
  code: number;
  severity: DiagnosticSeverity;
}
