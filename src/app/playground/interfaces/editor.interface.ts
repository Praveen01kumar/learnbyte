import { EditorTheme } from '../enums/playground.enums';

export interface IEditorSettings {
  theme: EditorTheme;
  fontSize: number;
  tabSize: number;
  autoClosePairs: boolean;
  clearConsoleOnRun: boolean;
  panelHeight: number;
  sidebarWidth: number;
  sidebarOpen: boolean;
}

export interface ICursorPosition {
  line: number;
  col: number;
  selected: number;
}

export interface IEditResult {
  from: number;
  to: number;
  insert: string;
  selStart: number;
  selEnd: number;
}

export interface IBracketMatch {
  open: number;
  close: number;
}

export interface ICompletionItem {
  label: string;
  /** TypeScript ScriptElementKind or 'snippet' | 'word' | 'keyword'. */
  kind: string;
  insertText: string;
  detail?: string;
  sortKey: string;
  replaceStart?: number;
  replaceLength?: number;
  deprecated?: boolean;
}

export interface ISignatureHint {
  prefix: string;
  suffix: string;
  separator: string;
  params: string[];
  activeParam: number;
  documentation: string;
}

export interface IHoverInfo {
  text: string;
  documentation: string;
  x: number;
  y: number;
  isDiagnostic: boolean;
}

export interface IRevealRequest {
  path: string;
  line: number;
  col: number;
  token: number;
}

export interface ICompletionRequest {
  items: ICompletionItem[];
  index: number;
  x: number;
  y: number;
  visible: boolean;
}

export interface IFindState {
  open: boolean;
  query: string;
  replace: string;
  matchCase: boolean;
  regex: boolean;
  total: number;
  current: number;
}

export interface ISnippet {
  label: string;
  detail: string;
  body: string;
}
