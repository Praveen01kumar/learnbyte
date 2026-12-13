import { FRAME_LOOP_LIMIT_MS } from '../const/playground-paths.const';
import { CompiledFiles } from '../interfaces/runner.interface';
import { injectLoopGuards } from './loop-guard.util';
import { languageOf } from './language.util';
import { EditorLanguage } from '../enums/playground.enums';

export interface IFrameDocumentInput {
  runId: number;
  entry: string;
  libs: string[];
  files: CompiledFiles;
  bodyHtml: string;
  css: string;
  /** Source of core.js, inlined into the document. */
  coreSource: string;
  /** Sources of the extra runtime libraries, in load order. */
  libSources: string[];
}

function safeJson(value: object): string {
  return JSON.stringify(value).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
}

function inlineScript(source: string): string {
  return `<script>${source.replace(/<\/script/gi, '<\\/script')}</script>`;
}

/** Builds the srcdoc for the sandboxed preview iframe (opaque origin, scripts only). */
export function buildFrameDocument(input: IFrameDocumentInput): string {
  const guarded: CompiledFiles = {};
  Object.keys(input.files).forEach(path => {
    const file = input.files[path];
    const isCode = languageOf(path) === EditorLanguage.JavaScript || languageOf(path) === EditorLanguage.TypeScript;
    guarded[path] = isCode ? { ...file, code: injectLoopGuards(file.code) } : file;
  });
  const payload = {
    files: guarded,
    entry: input.entry,
    options: { trackTimers: false, exitOnError: false, entry: input.entry }
  };
  const libScripts = input.libSources.map(inlineScript).join('\n');
  const css = input.css.replace(/<\/style/gi, '<\\/style');
  const bootstrap = `
(function () {
  var RUN_ID = ${input.runId};
  var starts = {}, lasts = {};
  window.__lg = function (id) {
    var now = Date.now();
    if (lasts[id] === undefined || now - lasts[id] > 500) { starts[id] = now; }
    lasts[id] = now;
    if (now - starts[id] > ${FRAME_LOOP_LIMIT_MS}) {
      starts[id] = now;
      throw new Error('Execution stopped: a loop kept running for more than ${FRAME_LOOP_LIMIT_MS / 1000} seconds. Check its exit condition.');
    }
  };
  __pg.send = function (message) {
    message.__pg = true; message.runId = RUN_ID;
    try { parent.postMessage(message, '*'); } catch (e) { /* detached */ }
  };
  window.addEventListener('message', function (event) {
    var data = event.data;
    if (data && data.__pgTo) { __pg.dispatch(data); }
  });
  var payload = ${safeJson(payload)};
  __pg.run(payload);
})();`;
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<style>html{color-scheme:light}body{margin:0;padding:12px;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;font-size:15px;line-height:1.5;color:#1f2430;background:#fff}</style>
<style id="pg-user-styles">${css}</style>
</head>
<body>
${input.bodyHtml}
${inlineScript(input.coreSource)}
${libScripts}
<script>${bootstrap}</script>
</body>
</html>`;
}
