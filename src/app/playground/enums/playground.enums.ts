export enum RunMode {
  Worker = 'worker',
  Frame = 'frame'
}

export enum LogLevel {
  Log = 'log',
  Info = 'info',
  Debug = 'debug',
  Warn = 'warn',
  Error = 'error',
  System = 'system',
  Input = 'input'
}

export enum RunStatus {
  Idle = 'idle',
  Compiling = 'compiling',
  Running = 'running',
  Listening = 'listening',
  Finished = 'finished',
  Failed = 'failed',
  Stopped = 'stopped'
}

export enum PanelTab {
  Console = 'console',
  Problems = 'problems',
  Preview = 'preview',
  HttpClient = 'http'
}

export enum EditorTheme {
  Dark = 'dark',
  Light = 'light'
}

export enum DiagnosticSeverity {
  Error = 'error',
  Warning = 'warning',
  Info = 'info',
  Hint = 'hint'
}

export enum EditorLanguage {
  JavaScript = 'javascript',
  TypeScript = 'typescript',
  Json = 'json',
  Css = 'css',
  Markup = 'markup',
  Markdown = 'markdown',
  Plain = 'plain'
}

export enum TemplateLevel {
  Beginner = 'beginner',
  Intermediate = 'intermediate',
  Advanced = 'advanced'
}
