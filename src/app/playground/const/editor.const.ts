import { EditorTheme } from '../enums/playground.enums';
import { IEditorSettings, ISnippet } from '../interfaces/editor.interface';

export const DEFAULT_EDITOR_SETTINGS: IEditorSettings = {
  theme: EditorTheme.Dark,
  fontSize: 14,
  tabSize: 2,
  autoClosePairs: true,
  clearConsoleOnRun: true,
  panelHeight: 280,
  sidebarWidth: 250,
  sidebarOpen: true
};

export const MIN_FONT_SIZE = 10;
export const MAX_FONT_SIZE = 24;
export const LINE_HEIGHT_RATIO = 1.55;
export const EDITOR_PADDING_X = 12;
export const EDITOR_PADDING_Y = 8;

export const OPEN_TO_CLOSE: Record<string, string> = { '(': ')', '[': ']', '{': '}' };
export const CLOSE_TO_OPEN: Record<string, string> = { ')': '(', ']': '[', '}': '{' };
export const QUOTES: string[] = ['"', '\'', '`'];

export const JS_KEYWORDS: string[] = [
  'async', 'await', 'break', 'case', 'catch', 'class', 'const', 'continue', 'debugger', 'default', 'delete', 'do', 'else',
  'export', 'extends', 'false', 'finally', 'for', 'from', 'function', 'if', 'import', 'in', 'instanceof', 'let', 'new', 'null',
  'of', 'return', 'static', 'super', 'switch', 'this', 'throw', 'true', 'try', 'typeof', 'undefined', 'var', 'void', 'while',
  'yield', 'console', 'Promise', 'Array', 'Object', 'JSON', 'Math', 'Date', 'Map', 'Set', 'Symbol', 'require', 'module', 'exports'
];

export const TS_KEYWORDS: string[] = [
  'abstract', 'as', 'declare', 'enum', 'implements', 'interface', 'keyof', 'namespace', 'never', 'private', 'protected', 'public',
  'readonly', 'satisfies', 'type', 'unknown', 'infer', 'is', 'asserts', 'override', 'string', 'number', 'boolean', 'any'
];

/** `$0` marks where the caret lands after the snippet is inserted. */
export const SCRIPT_SNIPPETS: ISnippet[] = [
  { label: 'log', detail: 'console.log()', body: 'console.log($0);' },
  { label: 'fn', detail: 'function declaration', body: 'function $0() {\n  \n}' },
  { label: 'afn', detail: 'async function', body: 'async function $0() {\n  \n}' },
  { label: 'arrow', detail: 'arrow function', body: 'const $0 = () => {\n  \n};' },
  { label: 'for', detail: 'for loop', body: 'for (let i = 0; i < $0; i++) {\n  \n}' },
  { label: 'forof', detail: 'for...of loop', body: 'for (const item of $0) {\n  \n}' },
  { label: 'forin', detail: 'for...in loop', body: 'for (const key in $0) {\n  \n}' },
  { label: 'if', detail: 'if statement', body: 'if ($0) {\n  \n}' },
  { label: 'ifelse', detail: 'if / else', body: 'if ($0) {\n  \n} else {\n  \n}' },
  { label: 'switch', detail: 'switch statement', body: 'switch ($0) {\n  case :\n    break;\n  default:\n    break;\n}' },
  { label: 'try', detail: 'try / catch', body: 'try {\n  $0\n} catch (error) {\n  console.error(error);\n}' },
  { label: 'class', detail: 'class declaration', body: 'class $0 {\n  constructor() {\n    \n  }\n}' },
  { label: 'promise', detail: 'new Promise', body: 'new Promise((resolve, reject) => {\n  $0\n});' },
  { label: 'settimeout', detail: 'setTimeout', body: 'setTimeout(() => {\n  $0\n}, 1000);' },
  { label: 'fetch', detail: 'fetch + json', body: 'const response = await fetch($0);\nconst data = await response.json();' },
  { label: 'import', detail: 'import statement', body: 'import { $0 } from \'\';' }
];

export const TS_SNIPPETS: ISnippet[] = [
  { label: 'interface', detail: 'interface declaration', body: 'interface $0 {\n  \n}' },
  { label: 'type', detail: 'type alias', body: 'type $0 = ;' },
  { label: 'enum', detail: 'enum declaration', body: 'enum $0 {\n  \n}' },
  { label: 'generic', detail: 'generic function', body: 'function $0<T>(value: T): T {\n  return value;\n}' }
];

export const WORD_REGEX = /[A-Za-z0-9_$]/;
