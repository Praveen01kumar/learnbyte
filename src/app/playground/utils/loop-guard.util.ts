/**
 * Inserts a cheap guard call at the top of every braced loop body so a runaway loop in a preview page
 * throws after a few seconds instead of freezing the browser tab. Strings, template literals, regular
 * expressions and comments are skipped by a small scanner. Unbraced loop bodies are left untouched.
 */
const REGEX_PREFIX_CHARS = '(,=:[!&|?{};+-*%<>~^';

export function injectLoopGuards(code: string): string {
  let out = '';
  let i = 0;
  let loopId = 0;
  let lastSignificant = '';
  const templateStack: number[] = [];
  let braceDepth = 0;
  const n = code.length;

  const isIdentChar = (c: string): boolean => /[A-Za-z0-9_$]/.test(c);

  const readQuoted = (quote: string): void => {
    out += code[i++];
    while (i < n) {
      const c = code[i];
      out += c; i++;
      if (c === '\\' && i < n) { out += code[i++]; continue; }
      if (c === quote || c === '\n') break;
    }
    lastSignificant = quote;
  };

  const readTemplate = (): void => {
    // positioned just after the opening backtick or after a closing ${ } brace
    while (i < n) {
      const c = code[i];
      if (c === '\\') { out += c + (code[i + 1] ?? ''); i += 2; continue; }
      if (c === '`') { out += c; i++; lastSignificant = '`'; return; }
      if (c === '$' && code[i + 1] === '{') {
        out += '${'; i += 2;
        templateStack.push(braceDepth); braceDepth++;
        return;
      }
      out += c; i++;
    }
  };

  const skipSpaceAndComments = (from: number): number => {
    let p = from;
    while (p < n) {
      if (/\s/.test(code[p])) { p++; continue; }
      if (code[p] === '/' && code[p + 1] === '/') { while (p < n && code[p] !== '\n') p++; continue; }
      if (code[p] === '/' && code[p + 1] === '*') { const end = code.indexOf('*/', p + 2); p = end === -1 ? n : end + 2; continue; }
      break;
    }
    return p;
  };

  /** Returns index just after the ')' that matches the '(' at `open`, or -1. */
  const matchParen = (open: number): number => {
    let depth = 0;
    let p = open;
    while (p < n) {
      const c = code[p];
      if (c === '"' || c === '\'' || c === '`') {
        const q = c; p++;
        while (p < n && code[p] !== q) { if (code[p] === '\\') p++; p++; }
      } else if (c === '/' && code[p + 1] === '/') { while (p < n && code[p] !== '\n') p++; continue; }
      else if (c === '/' && code[p + 1] === '*') { const end = code.indexOf('*/', p + 2); p = end === -1 ? n : end + 1; }
      else if (c === '(') depth++;
      else if (c === ')') { depth--; if (depth === 0) return p + 1; }
      p++;
    }
    return -1;
  };

  while (i < n) {
    const c = code[i];
    if (c === '/' && code[i + 1] === '/') { const end = code.indexOf('\n', i); const stop = end === -1 ? n : end; out += code.slice(i, stop); i = stop; continue; }
    if (c === '/' && code[i + 1] === '*') { const end = code.indexOf('*/', i + 2); const stop = end === -1 ? n : end + 2; out += code.slice(i, stop); i = stop; continue; }
    if (c === '"' || c === '\'') { readQuoted(c); continue; }
    if (c === '`') { out += c; i++; readTemplate(); continue; }
    if (c === '/' ) {
      if (lastSignificant === '' || REGEX_PREFIX_CHARS.includes(lastSignificant)) {
        // regular expression literal
        out += c; i++;
        let inClass = false;
        while (i < n) {
          const r = code[i];
          out += r; i++;
          if (r === '\\' && i < n) { out += code[i++]; continue; }
          if (r === '[') inClass = true;
          else if (r === ']') inClass = false;
          else if (r === '/' && !inClass) break;
          else if (r === '\n') break;
        }
        while (i < n && /[a-z]/i.test(code[i])) out += code[i++];
        lastSignificant = '/';
        continue;
      }
      out += c; i++; lastSignificant = '/'; continue;
    }
    if (c === '{') { braceDepth++; out += c; i++; lastSignificant = '{'; continue; }
    if (c === '}') {
      braceDepth--;
      out += c; i++;
      if (templateStack.length && templateStack[templateStack.length - 1] === braceDepth) { templateStack.pop(); readTemplate(); }
      else lastSignificant = '}';
      continue;
    }
    if (/[A-Za-z_$]/.test(c)) {
      let j = i;
      while (j < n && isIdentChar(code[j])) j++;
      const word = code.slice(i, j);
      const prev = lastSignificant;
      out += word; i = j;
      lastSignificant = 'a';
      if (prev === '.' ) continue;
      if (word === 'for' || word === 'while') {
        let p = skipSpaceAndComments(i);
        if (word === 'for' && code.startsWith('await', p) && !isIdentChar(code[p + 5] ?? '')) p = skipSpaceAndComments(p + 5);
        if (code[p] === '(') {
          const afterParen = matchParen(p);
          if (afterParen !== -1) {
            const bodyStart = skipSpaceAndComments(afterParen);
            if (code[bodyStart] === '{') {
              out += code.slice(i, bodyStart + 1) + `__lg(${loopId++});`;
              i = bodyStart + 1; lastSignificant = '{'; braceDepth++;
            }
          }
        }
      } else if (word === 'do') {
        const bodyStart = skipSpaceAndComments(i);
        if (code[bodyStart] === '{') {
          out += code.slice(i, bodyStart + 1) + `__lg(${loopId++});`;
          i = bodyStart + 1; lastSignificant = '{'; braceDepth++;
        }
      }
      continue;
    }
    if (/\d/.test(c)) {
      let j = i;
      while (j < n && /[0-9A-Za-z_.]/.test(code[j])) j++;
      out += code.slice(i, j); i = j; lastSignificant = '0';
      continue;
    }
    out += c; i++;
    if (!/\s/.test(c)) lastSignificant = c;
  }
  return out;
}
