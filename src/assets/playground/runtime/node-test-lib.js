/*
 * Learnbyte playground - node:test (the built-in test runner) for learners.
 * Optional runtime lib: load it after core.js / node-lib.js / node-io-lib.js.
 *
 * Supported: test / it / describe (+ .skip .todo .only), before / after / beforeEach / afterEach,
 * subtests through t.test(), options { skip, todo, only, timeout }, async tests, `done` callbacks,
 * t.diagnostic(), t.skip(), t.todo(), mock.fn(), mock.method(), mock.getter(), mock.reset(), t.mock.
 * Output mimics the Node 20 "spec" reporter and goes through process.stdout.write.
 * Like real Node (without --test-only) the `only` option does not filter anything.
 */
(function (G) {
  'use strict';
  var pg = G.__pg;

  pg.define('test', function (require, module) {
    var inspect = pg.inspect;
    var SYM = { pass: '✔', fail: '✖', arrow: '▶', skip: '﹣', info: 'ℹ' };

    /* ------------------------------------------------------------ small helpers */
    function now() { return G.performance ? G.performance.now() : Date.now(); }
    function out(text) { pg.require('process').stdout.write(text + '\n'); }
    function pad(n) { return new Array(n + 1).join('  '); }
    function fmtMs(ms) { return '(' + (+ms.toFixed(4)) + 'ms)'; }
    function toError(e) {
      if (e instanceof Error) return e;
      var err = new Error('A non-error value was thrown: ' + inspect(e));
      err.code = 'ERR_TEST_FAILURE';
      err.cause = e;
      return err;
    }
    function locate(stack) {
      // first stack frame that belongs to the learner's own files, e.g. "main.js:12:1"
      var frames = String(stack || '').split('\n').filter(function (l) { return /__user__\//.test(l); });
      if (!frames.length) return '';
      var cleaned = pg.cleanFrames ? pg.cleanFrames([frames[0]]) : frames;
      var m = /([^\s()]+):(\d+):(\d+)\)?$/.exec(cleaned[0] || '');
      return m ? m[1] + ':' + m[2] + ':' + m[3] : '';
    }
    function later(fn) { return (pg.nativeSetTimeout || G.setTimeout)(fn, 0); }

    /* ------------------------------------------------------------ mocking */
    var allMocks = [];

    function makeMockFn(original, implementation, tracker) {
      var calls = [], onceImpls = new Map(), currentImpl = implementation || original;
      var restoreFn = null;
      function mocked() {
        var args = Array.prototype.slice.call(arguments);
        var callIndex = calls.length;
        var impl = onceImpls.has(callIndex) ? onceImpls.get(callIndex) : currentImpl;
        var call = { arguments: args, error: undefined, result: undefined, target: undefined, this: this };
        Object.defineProperty(call, 'stack', { value: new Error('mock call'), enumerable: false });
        calls.push(call);
        try {
          if (new.target) { call.result = Reflect.construct(impl || function () { }, args, new.target); call.target = new.target; }
          else call.result = impl ? impl.apply(this, args) : undefined;
        } catch (e) { call.error = e; throw e; }
        return call.result;
      }
      var ctx = {
        get calls() { return calls.slice(); },
        callCount: function () { return calls.length; },
        mockImplementation: function (fn) { currentImpl = fn; },
        mockImplementationOnce: function (fn, onCall) { onceImpls.set(onCall === undefined ? calls.length : onCall, fn); },
        resetCalls: function () { calls.length = 0; },
        restore: function () { currentImpl = original; if (restoreFn) restoreFn(); }
      };
      Object.defineProperty(mocked, 'mock', { value: ctx, enumerable: false });
      mocked._setRestore = function (f) { restoreFn = f; };
      if (tracker) tracker._mocks.push(mocked);
      return mocked;
    }

    function MockTracker() { this._mocks = []; }
    MockTracker.prototype.fn = function (original, implementation) {
      if (typeof original !== 'function') { implementation = undefined; original = function () { }; }
      else if (typeof implementation !== 'function') implementation = undefined;
      return makeMockFn(original, implementation || original, this);
    };
    MockTracker.prototype.method = function (object, name, implementation) {
      var desc = Object.getOwnPropertyDescriptor(object, name), original = object[name];
      if (typeof original !== 'function') {
        var err = new TypeError('The argument \'methodName\' must be a method. Received ' + inspect(original));
        err.code = 'ERR_INVALID_ARG_VALUE'; throw err;
      }
      var m = makeMockFn(original, typeof implementation === 'function' ? implementation : original, this);
      m._setRestore(function () { if (desc) Object.defineProperty(object, name, desc); else delete object[name]; });
      Object.defineProperty(object, name, { value: m, configurable: true, writable: true, enumerable: desc ? desc.enumerable : false });
      return m;
    };
    MockTracker.prototype.getter = function (object, name, implementation) {
      var desc = Object.getOwnPropertyDescriptor(object, name);
      var m = makeMockFn(desc && desc.get ? desc.get : function () { return object[name]; }, implementation, this);
      m._setRestore(function () { if (desc) Object.defineProperty(object, name, desc); else delete object[name]; });
      Object.defineProperty(object, name, { get: m, configurable: true, enumerable: desc ? desc.enumerable : true });
      return m;
    };
    MockTracker.prototype.reset = function () { this.restoreAll(); };
    MockTracker.prototype.restoreAll = function () { this._mocks.forEach(function (m) { m.mock.restore(); }); this._mocks = []; };
    var globalMock = new MockTracker();

    /* ------------------------------------------------------------ test tree */
    var failures = [];
    var stats = { tests: 0, suites: 0, pass: 0, fail: 0, cancelled: 0, skipped: 0, todo: 0 };
    var root = newNode('<root>', {}, null, 'root');
    var defining = [];          // stack of suites whose callback is running synchronously
    var runningTest = null;     // test whose function body is currently executing (best effort)
    var scheduled = false, runnerBusy = false, allDone = false, startedAt = 0;

    function newNode(name, opts, fn, type) {
      return { name: name, opts: opts || {}, fn: fn, type: type, children: [], hooks: { before: [], after: [], beforeEach: [], afterEach: [] }, parent: null, nesting: 0, diagnostics: [], headerPrinted: false, subChain: Promise.resolve(), tracker: null, skipReason: null, todoReason: null, ranBefore: false };
    }

    function parseArgs(name, a, b, defaultName) {
      var opts = {}, fn;
      if (typeof name === 'function') { fn = name; name = fn.name || defaultName; }
      else if (name !== null && typeof name === 'object') { opts = name; fn = a; name = (fn && fn.name) || defaultName; }
      else if (typeof a === 'function') { fn = a; }
      else { opts = a || {}; fn = b; }
      if (name === undefined) name = (fn && fn.name) || defaultName;
      return { name: String(name), opts: opts, fn: fn };
    }

    function register(type, modifier, name, a, b) {
      var p = parseArgs(name, a, b, '<anonymous>');
      var opts = Object.assign({}, p.opts);
      if (modifier === 'skip') opts.skip = opts.skip === undefined ? true : opts.skip;
      if (modifier === 'todo') opts.todo = opts.todo === undefined ? true : opts.todo;
      var node = newNode(p.name, opts, p.fn, type);
      node.stack = new Error().stack;
      var parent = defining.length ? defining[defining.length - 1] : root;
      attach(parent, node);
      if (type === 'suite') {
        defining.push(node);
        try { var r = p.fn && p.fn({ name: node.name }); node.ready = r && typeof r.then === 'function' ? r : null; }
        catch (e) { node.setupError = toError(e); }
        finally { defining.pop(); }
      }
      schedule();
      return node.promise || Promise.resolve();
    }

    function attach(parent, node) {
      node.parent = parent; node.nesting = parent === root ? 0 : parent.nesting + 1;
      parent.children.push(node);
    }

    function schedule() {
      if (scheduled) return;
      scheduled = true;
      pg.keepAlive();
      startedAt = now();
      later(function () { runRoot().then(function () { pg.release(); }, function (e) { pg.reportError(e); pg.release(); }); });
    }

    /* ------------------------------------------------------------ running */
    function runHooks(list) {
      return list.reduce(function (p, h) { return p.then(function () { return callHook(h.fn); }); }, Promise.resolve());
    }
    function callHook(fn) {
      if (fn.length >= 1) return new Promise(function (res, rej) { fn(function (e) { e ? rej(e) : res(); }); });
      return Promise.resolve().then(function () { return fn(); });
    }
    function inheritedEach(node, which) {
      var chain = [], n = node.parent;
      while (n && n !== root) { chain.unshift(n); n = n.parent; }
      chain.unshift(root);
      var list = [];
      chain.forEach(function (c) { list = list.concat(c.hooks[which]); });
      return which === 'afterEach' ? list.reverse() : list;
    }

    function printHeader(node) {
      // suites and tests that own subtests announce themselves lazily
      if (node.headerPrinted || node === root) return;
      var p = node.parent; if (p && p !== root) printHeader(p);
      node.headerPrinted = true;
      out(pad(node.nesting) + SYM.arrow + ' ' + node.name);
    }

    function reasonText(reason, label) {
      return '# ' + (typeof reason === 'string' && reason !== '' ? reason : label);
    }

    function formatResult(node, state, ms, err, flat) {
      var indent = flat ? '' : pad(node.nesting);
      var isFail = state === 'fail' || (state === 'todo' && err);
      var sym = isFail ? SYM.fail : state === 'skip' ? SYM.skip : SYM.pass;
      var suffix = state === 'skip' ? ' ' + reasonText(node.skipReason, 'SKIP') : state === 'todo' ? ' ' + reasonText(node.todoReason, 'TODO') : '';
      var lines = [indent + sym + ' ' + node.name + ' ' + fmtMs(ms) + suffix];
      if (err) (err.failureType === 'testTimeoutFailure' ? inspect(err.message) : inspect(err)).split('\n').forEach(function (line) { lines.push(indent + '  ' + line); });
      return lines;
    }

    function report(node, state, ms, err) {
      var parent = node.parent;
      if (parent && parent !== root) printHeader(parent);
      formatResult(node, state, ms, err).forEach(out);
      node.diagnostics.forEach(function (d) { out(pad(node.nesting) + SYM.info + ' ' + d); });
      if (err) out('');
      if (err && node.ownError) failures.push({ node: node, state: state, ms: ms, err: err });
    }

    function withTimeout(promise, ms, name) {
      if (!(ms > 0) || ms === Infinity) return promise;
      return new Promise(function (resolve, reject) {
        var t = (pg.nativeSetTimeout || G.setTimeout)(function () {
          var e = new Error('test timed out after ' + ms + 'ms'); e.code = 'ERR_TEST_FAILURE'; e.failureType = 'testTimeoutFailure'; reject(e);
        }, ms);
        promise.then(function (v) { (G.clearTimeout)(t); resolve(v); }, function (e) { (G.clearTimeout)(t); reject(e); });
      });
    }

    function makeContext(node) {
      var tracker = new MockTracker();
      node.tracker = tracker;
      var ac = typeof AbortController === 'function' ? new AbortController() : { signal: {} };
      node.abort = ac;
      var ctx = {
        name: node.name, mock: tracker, signal: ac.signal,
        test: function (name, a, b) { return subtest(node, name, a, b); },
        diagnostic: function (msg) { node.diagnostics.push(String(msg)); },
        skip: function (msg) { node.skipRequested = true; node.skipReason = msg === undefined ? true : msg; },
        todo: function (msg) { node.todoRequested = true; node.todoReason = msg === undefined ? true : msg; },
        before: function (fn) { node.hooks.before.push({ fn: fn }); },
        after: function (fn) { node.hooks.after.push({ fn: fn }); },
        beforeEach: function (fn) { node.hooks.beforeEach.push({ fn: fn }); },
        afterEach: function (fn) { node.hooks.afterEach.push({ fn: fn }); }
      };
      return ctx;
    }

    function subtest(parent, name, a, b) {
      var p = parseArgs(name, a, b, '<anonymous>');
      var node = newNode(p.name, p.opts, p.fn, 'test');
      node.stack = new Error().stack;
      attach(parent, node);
      // run in call order after earlier subtests of the same parent
      node.promise = parent.subChain = parent.subChain.then(function () { return runNode(node); });
      return node.promise;
    }

    function skipOf(node) { return node.opts.skip !== undefined && node.opts.skip !== false ? node.opts.skip : undefined; }

    function runNode(node) {
      if (node.type === 'suite') return runSuite(node);
      return runTest(node);
    }

    function runTest(node) {
      var t0 = now();
      var skip = skipOf(node), todo = node.opts.todo !== undefined && node.opts.todo !== false ? node.opts.todo : undefined;
      stats.tests++;
      if (skip !== undefined) { node.skipReason = skip; stats.skipped++; report(node, 'skip', 0); return Promise.resolve(); }
      var ctx = makeContext(node);
      if (todo !== undefined) { node.todoReason = todo; }
      var failedSubtests = 0, error = null;
      var previous = runningTest; runningTest = node;
      return Promise.resolve()
        .then(function () { return runHooks(inheritedEach(node, 'beforeEach')); })
        .then(function () {
          if (!node.fn) return;
          var fn = node.fn;
          var body = fn.length >= 2
            ? new Promise(function (res, rej) { try { fn(ctx, function (e) { e ? rej(e) : res(); }); } catch (e) { rej(e); } })
            : Promise.resolve().then(function () { return fn(ctx); });
          return withTimeout(body, node.opts.timeout, node.name);
        })
        .then(function () { return node.subChain; })
        .catch(function (e) { error = toError(e); })
        .then(function () { return runHooks(node.hooks.after); }).catch(function (e) { error = error || toError(e); })
        .then(function () { return runHooks(inheritedEach(node, 'afterEach')); }).catch(function (e) { error = error || toError(e); })
        .then(function () {
          runningTest = previous;
          node.tracker.restoreAll();
          if (node.abort && node.abort.abort && error) { try { node.abort.abort(); } catch (e) { /* ignore */ } }
          node.children.forEach(function (c) { if (c.failed) failedSubtests++; });
          if (error) node.ownError = true;
          if (!error && failedSubtests) { error = new Error(failedSubtests + ' subtest' + (failedSubtests > 1 ? 's' : '') + ' failed'); error.code = 'ERR_TEST_FAILURE'; error.failureType = 'subtestsFailed'; node.subtestsOnly = true; }
          var ms = now() - t0;
          if (node.skipRequested) { stats.skipped++; report(node, 'skip', ms); return; }
          if (node.todoRequested || todo !== undefined) { stats.todo++; report(node, 'todo', ms, node.subtestsOnly ? null : error); return; }
          if (error) { node.failed = true; if (error.failureType === 'testTimeoutFailure') stats.cancelled++; else stats.fail++; pg.require('process').exitCode = 1; report(node, 'fail', ms, node.subtestsOnly ? null : error); }
          else { stats.pass++; report(node, 'pass', ms); }
        });
    }

    function runSuite(node) {
      var t0 = now();
      stats.suites++;
      var skip = skipOf(node), todo = node.opts.todo;
      if (skip !== undefined) { node.skipReason = skip; printHeaderForSkipped(node); return Promise.resolve(); }
      var error = node.setupError || null;
      node.headerPrinted = false;
      var chain = Promise.resolve(node.ready || undefined);
      printHeader(node);
      return chain
        .then(function () { if (error) throw error; return runHooks(node.hooks.before); })
        .then(function () { return runChildren(node); })
        .catch(function (e) { error = error || toError(e); })
        .then(function () { return runHooks(node.hooks.after); }).catch(function (e) { error = error || toError(e); })
        .then(function () {
          var failedKids = node.children.filter(function (c) { return c.failed; }).length;
          if (!error && failedKids) { node.failed = true; }
          var ms = now() - t0;
          if (error) { node.failed = true; node.ownError = true; stats.fail++; pg.require('process').exitCode = 1; report(node, 'fail', ms, error); return; }
          if (node.failed) { pg.require('process').exitCode = 1; report(node, 'fail', ms, null); return; }
          report(node, todo ? 'todo' : 'pass', ms);
        });
    }
    function printHeaderForSkipped(node) {
      report(node, 'skip', 0);
    }

    function runChildren(node) {
      var i = 0;
      function next() {
        if (i >= node.children.length) return Promise.resolve();
        var c = node.children[i++];
        return runNode(c).then(next);
      }
      return next();
    }

    function runRoot() {
      runnerBusy = true;
      return Promise.resolve()
        .then(function () { return runHooks(root.hooks.before); })
        .then(function () { return runChildren(root); })
        .catch(function (e) { pg.reportError(e); pg.require('process').exitCode = 1; })
        .then(function () { return runHooks(root.hooks.after); }).catch(function (e) { pg.reportError(e); })
        .then(function () {
          allDone = true; runnerBusy = false;
          var total = now() - startedAt;
          out(SYM.info + ' tests ' + stats.tests);
          out(SYM.info + ' suites ' + stats.suites);
          out(SYM.info + ' pass ' + stats.pass);
          out(SYM.info + ' fail ' + stats.fail);
          out(SYM.info + ' cancelled ' + stats.cancelled);
          out(SYM.info + ' skipped ' + stats.skipped);
          out(SYM.info + ' todo ' + stats.todo);
          out(SYM.info + ' duration_ms ' + (+total.toFixed(4)));
          if (failures.length) {
            out('');
            out(SYM.fail + ' failing tests:');
            failures.forEach(function (f, i) {
              out('');
              var where = locate(f.node.stack);
              if (where) out('test at ' + where);
              formatResult(f.node, f.state, f.ms, f.err, true).forEach(out);
            });
          }
        });
    }

    /* ------------------------------------------------------------ public API */
    function hookRegistrar(which) {
      return function (fn) {
        if (typeof fn !== 'function') { var e = new TypeError('The "fn" argument must be of type function. Received ' + inspect(fn)); e.code = 'ERR_INVALID_ARG_TYPE'; throw e; }
        var target = defining.length ? defining[defining.length - 1] : root;
        target.hooks[which].push({ fn: fn });
      };
    }

    function test(name, a, b) { return register('test', null, name, a, b); }
    test.test = test;
    test.skip = function (n, a, b) { return register('test', 'skip', n, a, b); };
    test.todo = function (n, a, b) { return register('test', 'todo', n, a, b); };
    test.only = function (n, a, b) { return register('test', null, n, a, b); };
    function describe(n, a, b) { return register('suite', null, n, a, b); }
    describe.skip = function (n, a, b) { return register('suite', 'skip', n, a, b); };
    describe.todo = function (n, a, b) { return register('suite', 'todo', n, a, b); };
    describe.only = function (n, a, b) { return register('suite', null, n, a, b); };
    function it(n, a, b) { return register('test', null, n, a, b); }
    it.skip = test.skip; it.todo = test.todo; it.only = test.only;

    test.describe = describe; test.it = it; test.suite = describe;
    test.before = hookRegistrar('before'); test.after = hookRegistrar('after');
    test.beforeEach = hookRegistrar('beforeEach'); test.afterEach = hookRegistrar('afterEach');
    test.mock = globalMock;
    test.MockTracker = MockTracker;
    test.default = undefined;
    delete test.default;
    module.exports = test;
    return test;
  });
})(typeof globalThis !== 'undefined' ? globalThis : self);
