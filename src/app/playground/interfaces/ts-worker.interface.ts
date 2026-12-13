import { DiagnosticSeverity } from '../enums/playground.enums';
import { IDiagnostic } from './diagnostic.interface';

export interface ITsFile {
  path: string;
  text: string;
}

export interface ITsCompletionEntry {
  name: string;
  kind: string;
  sortText: string;
  insertText?: string;
  replaceStart?: number;
  replaceLength?: number;
  optional: boolean;
  deprecated: boolean;
}

export interface ITsCompletionResult {
  items: ITsCompletionEntry[];
  isMemberCompletion?: boolean;
  isNewIdentifierLocation?: boolean;
}

export interface ITsQuickInfo {
  text: string;
  documentation: string;
  start: number;
  length: number;
}

export interface ITsSignature {
  prefix: string;
  suffix: string;
  separator: string;
  params: string[];
  activeParam: number;
  documentation: string;
  count: number;
  index: number;
}

export interface ITsTextEdit {
  start: number;
  length: number;
  text: string;
}

export interface ITsTranspileResult {
  code: string;
  map: string | null;
  diagnostics: IDiagnostic[];
}

export interface ITsCompletionDetail {
  signature: string;
  documentation: string;
}

export type TsSeverityName = DiagnosticSeverity | 'hint';

export interface ITsWorkerReply<T> {
  id: number;
  ok: boolean;
  result?: T;
  error?: string;
  version?: string;
}

export type TsReplyPayload =
  | string
  | boolean
  | null
  | IDiagnostic[]
  | ITsCompletionResult
  | ITsCompletionDetail
  | ITsQuickInfo
  | ITsSignature
  | ITsTextEdit[]
  | ITsTranspileResult;

export type TsRequestArgs = Record<string, string | number | boolean | string[] | ITsFile[] | undefined>;
