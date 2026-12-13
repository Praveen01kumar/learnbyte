import { CLOSE_TO_OPEN, OPEN_TO_CLOSE, QUOTES, WORD_REGEX } from '../const/editor.const';
import { EditorLanguage } from '../enums/playground.enums';
import { IBracketMatch, IEditResult } from '../interfaces/editor.interface';

/** Pure text-editing helpers. Each returns a single replacement so the editor can apply it with one undo step. */

export function lineStart(text: string, pos: number): number {
  return text.lastIndexOf('\n', pos - 1) + 1;
}

export function lineEnd(text: string, pos: number): number {
  const i = text.indexOf('\n', pos);
  return i === -1 ? text.length : i;
}

export function indentOf(line: string): string {
  const m = /^[ \t]*/.exec(line);
  return m ? m[0] : '';
}

export function lineNumberAt(text: string, pos: number): number {
  let line = 1;
  for (let i = 0; i < pos && i < text.length; i++) if (text.charCodeAt(i) === 10) line++;
  return line;
}

export function positionToLineCol(text: string, pos: number): { line: number; col: number } {
  const start = lineStart(text, pos);
  return { line: lineNumberAt(text, pos), col: pos - start + 1 };
}

export function lineColToPosition(text: string, line: number, col: number): number {
  let pos = 0;
  for (let l = 1; l < line; l++) {
    const next = text.indexOf('\n', pos);
    if (next === -1) return text.length;
    pos = next + 1;
  }
  const end = lineEnd(text, pos);
  return Math.min(pos + Math.max(0, col - 1), end);
}

export function wordRangeAt(text: string, pos: number): { start: number; end: number } {
  let start = pos;
  let end = pos;
  while (start > 0 && WORD_REGEX.test(text[start - 1])) start--;
  while (end < text.length && WORD_REGEX.test(text[end])) end++;
  return { start, end };
}

export function computeEnter(text: string, start: number, end: number, tab: string): IEditResult {
  const ls = lineStart(text, start);
  const before = text.slice(ls, start);
  const indent = indentOf(before);
  const prevChar = text[start - 1] ?? '';
  const nextChar = text[end] ?? '';
  const opens = prevChar === '{' || prevChar === '(' || prevChar === '[' || prevChar === ':' && /\b(case|default)\b/.test(before);
  const pairClosed = OPEN_TO_CLOSE[prevChar] === nextChar && !!nextChar;
  if (pairClosed) {
    const insert = '\n' + indent + tab + '\n' + indent;
    const caret = start + 1 + indent.length + tab.length;
    return { from: start, to: end, insert, selStart: caret, selEnd: caret };
  }
  const extra = opens ? tab : '';
  const insert = '\n' + indent + extra;
  const caret = start + insert.length;
  return { from: start, to: end, insert, selStart: caret, selEnd: caret };
}

export function computeTab(text: string, start: number, end: number, shift: boolean, tab: string): IEditResult | null {
  const multiLine = text.slice(start, end).includes('\n');
  if (!shift && start === end) {
    return { from: start, to: end, insert: tab, selStart: start + tab.length, selEnd: start + tab.length };
  }
  if (!multiLine && !shift) {
    return { from: start, to: end, insert: tab, selStart: start + tab.length, selEnd: start + tab.length };
  }
  const from = lineStart(text, start);
  const to = lineEnd(text, end > start && text[end - 1] === '\n' ? end - 1 : end);
  const block = text.slice(from, to);
  const lines = block.split('\n');
  let firstDelta = 0;
  let total = 0;
  const changed = lines.map((l, idx) => {
    if (!shift) {
      if (idx === 0) firstDelta = tab.length;
      total += tab.length;
      return l.length ? tab + l : l;
    }
    const m = /^( {1,}|\t)/.exec(l);
    let remove = 0;
    if (m) remove = m[0] === '\t' ? 1 : Math.min(tab.length, m[0].length);
    if (idx === 0) firstDelta = -remove;
    total -= remove;
    return l.slice(remove);
  });
  const insert = changed.join('\n');
  const firstLineStart = from;
  const selStart = Math.max(firstLineStart, start + firstDelta);
  const selEnd = Math.max(selStart, end + total);
  return { from, to, insert, selStart, selEnd };
}

export function computeAutoClose(text: string, start: number, end: number, key: string): IEditResult | null {
  const next = text[end] ?? '';
  const prev = text[start - 1] ?? '';
  if (OPEN_TO_CLOSE[key]) {
    if (start !== end) {
      const selected = text.slice(start, end);
      return { from: start, to: end, insert: key + selected + OPEN_TO_CLOSE[key], selStart: start + 1, selEnd: end + 1 };
    }
    if (next === '' || /[\s)\]}:;,.]/.test(next)) {
      return { from: start, to: end, insert: key + OPEN_TO_CLOSE[key], selStart: start + 1, selEnd: start + 1 };
    }
    return null;
  }
  if (CLOSE_TO_OPEN[key]) {
    if (start === end && next === key) return { from: start, to: start, insert: '', selStart: start + 1, selEnd: start + 1 };
    return null;
  }
  if (QUOTES.includes(key)) {
    if (start !== end) {
      const selected = text.slice(start, end);
      return { from: start, to: end, insert: key + selected + key, selStart: start + 1, selEnd: end + 1 };
    }
    if (next === key) return { from: start, to: start, insert: '', selStart: start + 1, selEnd: start + 1 };
    if (WORD_REGEX.test(prev) || prev === key) return null;
    if (next === '' || /[\s)\]}:;,.]/.test(next)) {
      return { from: start, to: end, insert: key + key, selStart: start + 1, selEnd: start + 1 };
    }
  }
  return null;
}

export function computeBackspacePair(text: string, start: number, end: number): IEditResult | null {
  if (start !== end || start === 0) return null;
  const prev = text[start - 1];
  const next = text[start];
  if ((OPEN_TO_CLOSE[prev] && OPEN_TO_CLOSE[prev] === next) || (QUOTES.includes(prev) && prev === next)) {
    return { from: start - 1, to: start + 1, insert: '', selStart: start - 1, selEnd: start - 1 };
  }
  return null;
}

export function computeToggleComment(text: string, start: number, end: number, language: EditorLanguage): IEditResult | null {
  if (language === EditorLanguage.Json || language === EditorLanguage.Plain || language === EditorLanguage.Markdown) return null;
  const from = lineStart(text, start);
  const to = lineEnd(text, end > start && text[end - 1] === '\n' ? end - 1 : end);
  const lines = text.slice(from, to).split('\n');
  const block = language === EditorLanguage.Css || language === EditorLanguage.Markup;
  const open = language === EditorLanguage.Markup ? '<!-- ' : language === EditorLanguage.Css ? '/* ' : '// ';
  const close = language === EditorLanguage.Markup ? ' -->' : language === EditorLanguage.Css ? ' */' : '';
  const nonEmpty = lines.filter(l => l.trim().length);
  const allCommented = nonEmpty.length > 0 && nonEmpty.every(l => l.trimStart().startsWith(open.trim()));
  const minIndent = nonEmpty.reduce((m, l) => Math.min(m, indentOf(l).length), Infinity);
  const out = lines.map(l => {
    if (!l.trim().length) return l;
    if (allCommented) {
      const ind = indentOf(l);
      let rest = l.slice(ind.length);
      rest = rest.startsWith(open) ? rest.slice(open.length) : rest.slice(open.trim().length);
      if (block && close) rest = rest.endsWith(close) ? rest.slice(0, -close.length) : rest.replace(new RegExp(close.trim().replace(/[*/]/g, '\\$&') + '$'), '');
      return ind + rest;
    }
    const idx = Number.isFinite(minIndent) ? minIndent : 0;
    return l.slice(0, idx) + open + l.slice(idx) + close;
  });
  const insert = out.join('\n');
  const delta = insert.length - (to - from);
  return { from, to, insert, selStart: start === end ? Math.max(from, start + (allCommented ? -open.length : open.length)) : from, selEnd: start === end ? Math.max(from, start + (allCommented ? -open.length : open.length)) : to + delta };
}

export function computeDuplicateLines(text: string, start: number, end: number, up: boolean): IEditResult {
  const from = lineStart(text, start);
  const to = lineEnd(text, end > start && text[end - 1] === '\n' ? end - 1 : end);
  const block = text.slice(from, to);
  const insert = block + '\n' + block;
  const shift = up ? 0 : block.length + 1;
  return { from, to, insert, selStart: start + shift, selEnd: end + shift };
}

export function computeMoveLines(text: string, start: number, end: number, down: boolean): IEditResult | null {
  const from = lineStart(text, start);
  const to = lineEnd(text, end > start && text[end - 1] === '\n' ? end - 1 : end);
  const block = text.slice(from, to);
  if (down) {
    if (to >= text.length) return null;
    const nextEnd = lineEnd(text, to + 1);
    const nextLine = text.slice(to + 1, nextEnd);
    const insert = nextLine + '\n' + block;
    const shift = nextLine.length + 1;
    return { from, to: nextEnd, insert, selStart: start + shift, selEnd: end + shift };
  }
  if (from === 0) return null;
  const prevStart = lineStart(text, from - 1);
  const prevLine = text.slice(prevStart, from - 1);
  const insert = block + '\n' + prevLine;
  const shift = prevLine.length + 1;
  return { from: prevStart, to, insert, selStart: start - shift, selEnd: end - shift };
}

export function computeDeleteLines(text: string, start: number, end: number): IEditResult {
  let from = lineStart(text, start);
  let to = lineEnd(text, end > start && text[end - 1] === '\n' ? end - 1 : end);
  if (to < text.length) to += 1;
  else if (from > 0) from -= 1;
  const caret = Math.min(from, text.length - (to - from));
  return { from, to, insert: '', selStart: caret, selEnd: caret };
}

export function computeInsertLineBelow(text: string, start: number, tab: string): IEditResult {
  const ls = lineStart(text, start);
  const le = lineEnd(text, start);
  const line = text.slice(ls, le);
  const indent = indentOf(line) + (/[{([]\s*$/.test(line) ? tab : '');
  const caret = le + 1 + indent.length;
  return { from: le, to: le, insert: '\n' + indent, selStart: caret, selEnd: caret };
}

/** Finds the bracket paired with the one next to the caret (ignores strings and comments for speed). */
export function findMatchingBracket(text: string, pos: number): IBracketMatch | null {
  const candidates = [pos - 1, pos];
  for (const idx of candidates) {
    const ch = text[idx];
    if (!ch) continue;
    if (OPEN_TO_CLOSE[ch]) {
      const close = OPEN_TO_CLOSE[ch];
      let depth = 0;
      for (let i = idx; i < text.length && i < idx + 20000; i++) {
        if (text[i] === ch) depth++;
        else if (text[i] === close) { depth--; if (depth === 0) return { open: idx, close: i }; }
      }
    } else if (CLOSE_TO_OPEN[ch]) {
      const open = CLOSE_TO_OPEN[ch];
      let depth = 0;
      for (let i = idx; i >= 0 && i > idx - 20000; i--) {
        if (text[i] === ch) depth++;
        else if (text[i] === open) { depth--; if (depth === 0) return { open: i, close: idx }; }
      }
    }
  }
  return null;
}

export function applySnippet(body: string): { text: string; caret: number } {
  const marker = body.indexOf('$0');
  if (marker === -1) return { text: body, caret: body.length };
  return { text: body.replace('$0', ''), caret: marker };
}
