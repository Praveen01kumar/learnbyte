import 'prismjs';
import 'prismjs/components/prism-markup';
import 'prismjs/components/prism-css';
import 'prismjs/components/prism-javascript';
import 'prismjs/components/prism-typescript';
import 'prismjs/components/prism-json';

import { EditorLanguage } from '../enums/playground.enums';
import { prismLanguageOf } from './language.util';

interface IPrismApi {
  languages: Record<string, object>;
  highlight(text: string, grammar: object, language: string): string;
}

declare const Prism: IPrismApi;

const ESCAPES: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;' };

export function escapeHtml(text: string): string {
  return text.replace(/[&<>]/g, ch => ESCAPES[ch]);
}

/** Returns highlighted HTML for the editor's backdrop layer. Falls back to escaped text for unknown languages. */
export function highlightCode(text: string, language: EditorLanguage): string {
  const name = prismLanguageOf(language);
  const grammar = Prism.languages[name];
  if (!grammar) { return escapeHtml(text); }
  try {
    return Prism.highlight(text, grammar, name);
  } catch {
    return escapeHtml(text);
  }
}
