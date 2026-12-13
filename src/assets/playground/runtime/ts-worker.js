/*
 * Learnbyte playground - TypeScript language worker.
 * Hosts the TypeScript compiler's LanguageService so the editor gets diagnostics, completions,
 * hover text, signature help and formatting without blocking the page, and transpiles files for the runner.
 *
 * Protocol: every request is { id, op, ...args } and every reply is { id, ok: true, result } or { id, ok: false, error }.
 */
/* global ts, importScripts */
importScripts('../vendor/typescript.js');

var ROOT = '/app/';
var LIB_DIR = '/lib/';
var libBase = new URL('../vendor/lib/', self.location.href).href;
var typesBase = new URL('../types/', self.location.href).href;

var files = new Map();      // '/app/main.ts' -> { text, version }
var typeFiles = new Map();  // '/types/node.d.ts' -> text
var libCache = new Map();   // 'lib.es5.d.ts' -> text | null
var typeNames = [];

var options = {
  target: ts.ScriptTarget.ES2022,
  module: ts.ModuleKind.ESNext,
  moduleResolution: ts.ModuleResolutionKind.Node10,
  lib: ['lib.es2022.full.d.ts'],
  strict: true,
  noEmit: true,
  allowJs: true,
  checkJs: false,
  skipLibCheck: true,
  esModuleInterop: true,
  allowSyntheticDefaultImports: true,
  experimentalDecorators: true,
  emitDecoratorMetadata: true,
  resolveJsonModule: true,
  isolatedModules: false,
  noImplicitAny: true,
  forceConsistentCasingInFileNames: true,
  types: []
};

function fetchText(url) {
  try {
    var xhr = new XMLHttpRequest();
    xhr.open('GET', url, false);
    xhr.send(null);
    if (xhr.status >= 200 && xhr.status < 300) return xhr.responseText;
  } catch (e) { /* ignore */ }
  return null;
}
function readLib(name) {
  if (!libCache.has(name)) libCache.set(name, fetchText(libBase + name));
  return libCache.get(name);
}
function libName(fileName) { return fileName.slice(LIB_DIR.length); }

var host = {
  getCompilationSettings: function () { return options; },
  getScriptFileNames: function () { return Array.from(files.keys()).concat(Array.from(typeFiles.keys())); },
  getScriptVersion: function (f) { var x = files.get(f); return x ? String(x.version) : '1'; },
  getScriptSnapshot: function (f) {
    var text;
    var x = files.get(f);
    if (x) text = x.text;
    else if (typeFiles.has(f)) text = typeFiles.get(f);
    else if (f.indexOf(LIB_DIR) === 0) text = readLib(libName(f));
    return text === null || text === undefined ? undefined : ts.ScriptSnapshot.fromString(text);
  },
  getCurrentDirectory: function () { return '/app'; },
  getDefaultLibFileName: function () { return LIB_DIR + 'lib.es2022.full.d.ts'; },
  fileExists: function (f) {
    if (files.has(f) || typeFiles.has(f)) return true;
    if (f.indexOf(LIB_DIR) === 0) return readLib(libName(f)) !== null;
    return false;
  },
  readFile: function (f) { var x = files.get(f); if (x) return x.text; if (typeFiles.has(f)) return typeFiles.get(f); if (f.indexOf(LIB_DIR) === 0) return readLib(libName(f)) || undefined; return undefined; },
  directoryExists: function (d) { return d === '/' || d === '/app' || d === '/app/' || d === '/lib' || d === '/lib/' || d.indexOf('/app/') === 0 && Array.from(files.keys()).some(function (k) { return k.indexOf(d.replace(/\/?$/, '/')) === 0; }); },
  getDirectories: function () { return []; },
  readDirectory: function () { return []; },
  useCaseSensitiveFileNames: function () { return true; },
  getNewLine: function () { return '\n'; }
};
var service = ts.createLanguageService(host, ts.createDocumentRegistry());

function setFiles(list) {
  var seen = new Set();
  list.forEach(function (f) {
    var name = ROOT + f.path;
    seen.add(name);
    var cur = files.get(name);
    if (!cur) files.set(name, { text: f.text, version: 1 });
    else if (cur.text !== f.text) { cur.text = f.text; cur.version++; }
  });
  Array.from(files.keys()).forEach(function (k) { if (!seen.has(k)) files.delete(k); });
}
function setTypes(names) {
  names = names || [];
  if (names.join('|') === typeNames.join('|')) return;
  typeNames = names;
  typeFiles.clear();
  names.forEach(function (n) { var t = fetchText(typesBase + n); if (t !== null) typeFiles.set('/types/' + n, t); });
}
function isCode(name) { return /\.(ts|tsx|mts|cts|js|jsx|mjs|cjs)$/.test(name); }
function toDiag(d, sourceFile) {
  var file = d.file || sourceFile;
  var start = d.start || 0, length = d.length || 0;
  var lc = file ? file.getLineAndCharacterOfPosition(start) : { line: 0, character: 0 };
  var end = file ? file.getLineAndCharacterOfPosition(start + length) : lc;
  return {
    file: file ? file.fileName.replace(ROOT, '') : '', start: start, length: length,
    line: lc.line + 1, col: lc.character + 1, endLine: end.line + 1, endCol: end.character + 1,
    message: ts.flattenDiagnosticMessageText(d.messageText, '\n'), code: d.code,
    severity: d.category === ts.DiagnosticCategory.Error ? 'error' : d.category === ts.DiagnosticCategory.Warning ? 'warning' : 'info'
  };
}

var ops = {
  init: function (a) { setTypes(a.types); return true; },
  sync: function (a) { setTypes(a.types); setFiles(a.files); return true; },
  diagnostics: function (a) {
    var name = ROOT + a.file;
    if (!files.has(name)) return [];
    var list = service.getSyntacticDiagnostics(name);
    if (/\.(ts|tsx|mts|cts)$/.test(name)) list = list.concat(service.getSemanticDiagnostics(name)).concat(service.getSuggestionDiagnostics(name).filter(function (d) { return d.reportsUnnecessary || d.reportsDeprecated; }));
    return list.map(function (d) {
      var x = toDiag(d);
      if (d.reportsUnnecessary) x.severity = 'hint';
      return x;
    });
  },
  completions: function (a) {
    var name = ROOT + a.file;
    var info = service.getCompletionsAtPosition(name, a.pos, { includeCompletionsForModuleExports: false, includeCompletionsWithInsertText: true, includeCompletionsWithSnippetText: false, allowIncompleteCompletions: true });
    if (!info) return { items: [] };
    var items = info.entries.slice(0, 400).map(function (e) {
      return { name: e.name, kind: e.kind, sortText: e.sortText, insertText: e.insertText, replaceStart: e.replacementSpan ? e.replacementSpan.start : undefined, replaceLength: e.replacementSpan ? e.replacementSpan.length : undefined, optional: !!(e.kindModifiers && e.kindModifiers.indexOf('optional') !== -1), deprecated: !!(e.kindModifiers && e.kindModifiers.indexOf('deprecated') !== -1) };
    });
    return { items: items, isMemberCompletion: info.isMemberCompletion, isNewIdentifierLocation: info.isNewIdentifierLocation };
  },
  completionDetail: function (a) {
    var d = service.getCompletionEntryDetails(ROOT + a.file, a.pos, a.name, {}, undefined, {}, undefined);
    if (!d) return null;
    return { signature: ts.displayPartsToString(d.displayParts), documentation: ts.displayPartsToString(d.documentation) };
  },
  quickinfo: function (a) {
    var q = service.getQuickInfoAtPosition(ROOT + a.file, a.pos);
    if (!q) return null;
    return { text: ts.displayPartsToString(q.displayParts), documentation: ts.displayPartsToString(q.documentation), start: q.textSpan.start, length: q.textSpan.length };
  },
  signature: function (a) {
    var s = service.getSignatureHelpItems(ROOT + a.file, a.pos, {});
    if (!s) return null;
    var item = s.items[s.selectedItemIndex];
    var params = item.parameters.map(function (p) { return ts.displayPartsToString(p.displayParts); });
    return {
      prefix: ts.displayPartsToString(item.prefixDisplayParts), suffix: ts.displayPartsToString(item.suffixDisplayParts), separator: ts.displayPartsToString(item.separatorDisplayParts),
      params: params, activeParam: Math.min(s.argumentIndex, Math.max(0, params.length - 1)), documentation: ts.displayPartsToString(item.documentation), count: s.items.length, index: s.selectedItemIndex
    };
  },
  format: function (a) {
    var name = ROOT + a.file;
    var edits = service.getFormattingEditsForDocument(name, { indentSize: a.tabSize || 2, tabSize: a.tabSize || 2, newLineCharacter: '\n', convertTabsToSpaces: true, indentStyle: ts.IndentStyle.Smart, insertSpaceAfterCommaDelimiter: true, insertSpaceAfterSemicolonInForStatements: true, insertSpaceBeforeAndAfterBinaryOperators: true, insertSpaceAfterKeywordsInControlFlowStatements: true, insertSpaceAfterFunctionKeywordForAnonymousFunctions: true, insertSpaceAfterOpeningAndBeforeClosingNonemptyBraces: true, placeOpenBraceOnNewLineForFunctions: false, placeOpenBraceOnNewLineForControlBlocks: false, semicolons: ts.SemicolonPreference.Ignore });
    return edits.map(function (e) { return { start: e.span.start, length: e.span.length, text: e.newText }; });
  },
  transpile: function (a) {
    var res = ts.transpileModule(a.text, {
      fileName: a.file,
      reportDiagnostics: true,
      compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS, esModuleInterop: true, experimentalDecorators: true, emitDecoratorMetadata: true, sourceMap: true, inlineSources: false, useDefineForClassFields: false, jsx: ts.JsxEmit.React, allowJs: true, importHelpers: false }
    });
    var code = res.outputText.replace(/\n?\/\/# sourceMappingURL=.*$/m, '');
    var sf = ts.createSourceFile(a.file, a.text, ts.ScriptTarget.ES2022, true);
    return { code: code, map: res.sourceMapText || null, diagnostics: (res.diagnostics || []).map(function (d) { return toDiag(d, sf); }) };
  },
  version: function () { return ts.version; }
};

self.onmessage = function (e) {
  var m = e.data;
  try {
    var result = ops[m.op](m);
    self.postMessage({ id: m.id, ok: true, result: result });
  } catch (err) {
    self.postMessage({ id: m.id, ok: false, error: String(err && err.message || err) });
  }
};
self.postMessage({ id: 0, ok: true, result: 'ready', version: ts.version });
