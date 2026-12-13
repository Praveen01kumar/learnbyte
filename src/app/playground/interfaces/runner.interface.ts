import { LogLevel, RunStatus } from '../enums/playground.enums';
import { IDiagnostic } from './diagnostic.interface';

export interface ICompiledFile {
  code: string;
  source: string;
  map?: string | null;
}

export type CompiledFiles = Record<string, ICompiledFile>;

export interface IRunnerLogEvent { kind: 'log'; level: LogLevel; text: string; partial: boolean }
export interface IRunnerClearEvent { kind: 'clear' }
export interface IRunnerStatusEvent { kind: 'status'; status: RunStatus; code?: number; ms?: number; ports?: number[] }
export interface IRunnerStdinEvent { kind: 'stdin-wait' }
export interface IRunnerFrameEvent { kind: 'frame'; runId: number; html: string }
export interface IRunnerFrameClearEvent { kind: 'frame-clear' }
export interface IRunnerDiagnosticsEvent { kind: 'diagnostics'; diagnostics: IDiagnostic[] }

export type RunnerEvent =
  | IRunnerLogEvent
  | IRunnerClearEvent
  | IRunnerStatusEvent
  | IRunnerStdinEvent
  | IRunnerFrameEvent
  | IRunnerFrameClearEvent
  | IRunnerDiagnosticsEvent;
