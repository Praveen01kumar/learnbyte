/*
 * Learnbyte playground - execution worker.
 * One fresh worker is created per run so every run starts with a clean global scope.
 * Messages in:  { type: 'run', libs: string[], payload } | { type: 'stdin' | 'stdin-end' | 'http-request', ... }
 * Messages out: whatever __pg.send emits (log, clear, status, stdin-wait, http-response) plus { type: 'hb' }.
 */
/* global importScripts */
(function () {
  'use strict';
  importScripts('core.js', 'node-lib.js', 'node-io-lib.js');
  var pg = self.__pg;
  var post = self.postMessage.bind(self);
  pg.send = function (m) { post(m); };

  // Heartbeat: the page terminates the worker when this stops (a synchronous infinite loop never yields).
  var nativeSetInterval = self.setInterval.bind(self);
  nativeSetInterval(function () { post({ type: 'hb' }); }, 1000);

  var LIB_PATHS = { 'rxjs.umd.min': '../vendor/rxjs.umd.min.js' };

  self.onmessage = function (e) {
    var msg = e.data;
    if (!msg) return;
    if (msg.type === 'run') {
      try {
        (msg.libs || []).forEach(function (lib) { importScripts(LIB_PATHS[lib] || lib + '.js'); });
      } catch (err) {
        post({ type: 'log', level: 'error', text: 'Could not load runtime library: ' + (err && err.message) });
        post({ type: 'status', state: 'finished', code: 1 });
        return;
      }
      pg.run(msg.payload);
    } else {
      pg.dispatch(msg);
    }
  };
  post({ type: 'ready' });
})();
