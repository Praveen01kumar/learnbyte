import { EditorLanguage } from '../enums/playground.enums';

const EXTENSION_LANGUAGE: Record<string, EditorLanguage> = {
  js: EditorLanguage.JavaScript, mjs: EditorLanguage.JavaScript, cjs: EditorLanguage.JavaScript, jsx: EditorLanguage.JavaScript,
  ts: EditorLanguage.TypeScript, mts: EditorLanguage.TypeScript, cts: EditorLanguage.TypeScript, tsx: EditorLanguage.TypeScript,
  json: EditorLanguage.Json, css: EditorLanguage.Css, html: EditorLanguage.Markup, htm: EditorLanguage.Markup, svg: EditorLanguage.Markup,
  md: EditorLanguage.Markdown
};

export function extensionOf(path: string): string {
  const name = path.slice(path.lastIndexOf('/') + 1);
  const dot = name.lastIndexOf('.');
  return dot <= 0 ? '' : name.slice(dot + 1).toLowerCase();
}

export function languageOf(path: string): EditorLanguage {
  return EXTENSION_LANGUAGE[extensionOf(path)] ?? EditorLanguage.Plain;
}

export function isTypeScriptFile(path: string): boolean {
  return languageOf(path) === EditorLanguage.TypeScript;
}

export function isScriptFile(path: string): boolean {
  const lang = languageOf(path);
  return lang === EditorLanguage.JavaScript || lang === EditorLanguage.TypeScript;
}

export function prismLanguageOf(language: EditorLanguage): string {
  switch (language) {
    case EditorLanguage.JavaScript: return 'javascript';
    case EditorLanguage.TypeScript: return 'typescript';
    case EditorLanguage.Json: return 'json';
    case EditorLanguage.Css: return 'css';
    case EditorLanguage.Markup: return 'markup';
    default: return 'plain';
  }
}

/** True when plain JavaScript contains ES module syntax and therefore needs transpiling to CommonJS. */
export function usesModuleSyntax(source: string): boolean {
  return /^\s*(import\s+[\w{*'"]|export\s+(default|const|let|var|function|class|async|\{|\*))/m.test(source);
}

export function fileIcon(path: string): string {
  switch (extensionOf(path)) {
    case 'ts': case 'mts': case 'cts': return 'TS';
    case 'js': case 'mjs': case 'cjs': return 'JS';
    case 'json': return '{}';
    case 'html': case 'htm': return '<>';
    case 'css': return '#';
    case 'md': return 'M';
    case 'env': return '⚙';
    default: return '≡';
  }
}
