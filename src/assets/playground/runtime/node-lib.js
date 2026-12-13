/*
 * Learnbyte playground - Node.js compatibility layer, part 1:
 * events, util, path, assert, buffer, process, os, timers, url, querystring, crypto and friends.
 * (fs, stream, readline, http and fetch live in node-io-lib.js)
 */
(function (G) {
  'use strict';
  var pg = G.__pg;
  var inspect = pg.inspect;

  function codeError(Ctor, code, message) {
    var e = new Ctor(message); e.code = code;
    Object.defineProperty(e, 'name', { value: Ctor.name, configurable: true, writable: true, enumerable: false });
    var stack = e.stack; if (typeof stack === 'string') e.stack = stack.replace(/^(\w+)/, '$1 [' + code + ']');
    return e;
  }
  pg.codeError = codeError;

  /* ------------------------------------------------------------------ events */
  pg.define('events', function (require, module) {
    function EventEmitter(opts) { EventEmitter.init.call(this, opts); }
    EventEmitter.prototype._events = undefined;
    EventEmitter.prototype._maxListeners = undefined;
    EventEmitter.defaultMaxListeners = 10;
    EventEmitter.init = function () {
      if (this._events === undefined || this._events === Object.getPrototypeOf(this)._events) this._events = Object.create(null);
      this._maxListeners = this._maxListeners || undefined;
    };
    function listenersOf(self, name) { return self._events && self._events[name] ? self._events[name] : []; }
    function add(self, name, fn, prepend, once) {
      if (typeof fn !== 'function') throw codeError(TypeError, 'ERR_INVALID_ARG_TYPE', 'The "listener" argument must be of type function. Received ' + inspect(fn));
      if (self._events === undefined) self._events = Object.create(null);
      if (self._events.newListener !== undefined) self.emit('newListener', name, fn.listener ? fn.listener : fn);
      var list = self._events[name] || (self._events[name] = []);
      var entry = fn;
      if (once) {
        var fired = false;
        entry = function () { if (fired) return; fired = true; self.removeListener(name, entry); return fn.apply(self, arguments); };
        entry.listener = fn;
      }
      if (prepend) list.unshift(entry); else list.push(entry);
      var max = self._maxListeners === undefined ? EventEmitter.defaultMaxListeners : self._maxListeners;
      if (max > 0 && list.length > max && !list.warned) {
        list.warned = true;
        pg.console.warn('(node) MaxListenersExceededWarning: Possible EventEmitter memory leak detected. ' + list.length + ' ' + String(name) + ' listeners added to ' + inspect(self, { depth: -1 }) + '. Use emitter.setMaxListeners() to increase limit');
      }
      return self;
    }
    EventEmitter.prototype.on = EventEmitter.prototype.addListener = function (n, f) { return add(this, n, f, false, false); };
    EventEmitter.prototype.prependListener = function (n, f) { return add(this, n, f, true, false); };
    EventEmitter.prototype.once = function (n, f) { return add(this, n, f, false, true); };
    EventEmitter.prototype.prependOnceListener = function (n, f) { return add(this, n, f, true, true); };
    EventEmitter.prototype.off = EventEmitter.prototype.removeListener = function (name, fn) {
      var list = this._events && this._events[name];
      if (!list) return this;
      for (var i = list.length - 1; i >= 0; i--) {
        if (list[i] === fn || list[i].listener === fn) {
          list.splice(i, 1);
          if (list.length === 0) delete this._events[name];
          if (this._events.removeListener !== undefined) this.emit('removeListener', name, fn);
          break;
        }
      }
      return this;
    };
    EventEmitter.prototype.removeAllListeners = function (name) {
      if (!this._events) return this;
      if (name === undefined) this._events = Object.create(null); else delete this._events[name];
      return this;
    };
    EventEmitter.prototype.emit = function (name) {
      var args = Array.prototype.slice.call(arguments, 1);
      var list = this._events && this._events[name];
      if (name === 'error' && (!list || list.length === 0)) {
        var er = args[0];
        if (er instanceof Error) throw er;
        var err = codeError(Error, 'ERR_UNHANDLED_ERROR', 'Unhandled error. (' + inspect(er) + ')');
        err.context = er; throw err;
      }
      if (!list || list.length === 0) return false;
      var copy = list.slice();
      for (var i = 0; i < copy.length; i++) copy[i].apply(this, args);
      return true;
    };
    EventEmitter.prototype.listenerCount = function (name) { return listenersOf(this, name).length; };
    EventEmitter.prototype.listeners = function (name) { return listenersOf(this, name).map(function (f) { return f.listener || f; }); };
    EventEmitter.prototype.rawListeners = function (name) { return listenersOf(this, name).slice(); };
    EventEmitter.prototype.eventNames = function () { return this._events ? Reflect.ownKeys(this._events) : []; };
    EventEmitter.prototype.setMaxListeners = function (n) { this._maxListeners = n; return this; };
    EventEmitter.prototype.getMaxListeners = function () { return this._maxListeners === undefined ? EventEmitter.defaultMaxListeners : this._maxListeners; };
    EventEmitter.once = function (emitter, name) {
      return new Promise(function (resolve, reject) {
        var onError = function (e) { emitter.removeListener(name, onEvent); reject(e); };
        var onEvent = function () { emitter.removeListener('error', onError); resolve(Array.prototype.slice.call(arguments)); };
        emitter.once(name, onEvent);
        if (name !== 'error') emitter.once('error', onError);
      });
    };
    EventEmitter.listenerCount = function (em, n) { return em.listenerCount(n); };
    EventEmitter.EventEmitter = EventEmitter;
    EventEmitter.errorMonitor = Symbol('events.errorMonitor');
    module.exports = EventEmitter;
  });

  /* ------------------------------------------------------------------ util */
  function deepEqual(a, b, strict, seen) {
    if (strict ? Object.is(a, b) : (a == b || (a !== a && b !== b))) return true; // eslint-disable-line eqeqeq
    if (typeof a !== 'object' || typeof b !== 'object' || a === null || b === null) return false;
    if (strict && Object.getPrototypeOf(a) !== Object.getPrototypeOf(b)) return false;
    var tag = Object.prototype.toString.call(a);
    if (tag !== Object.prototype.toString.call(b)) return false;
    seen = seen || [];
    for (var s = 0; s < seen.length; s++) if (seen[s][0] === a && seen[s][1] === b) return true;
    seen.push([a, b]);
    if (a instanceof Date) return a.getTime() === b.getTime();
    if (a instanceof RegExp) return String(a) === String(b);
    if (a instanceof Error) { if (a.message !== b.message || a.name !== b.name) return false; }
    if (a instanceof Map) {
      if (a.size !== b.size) return false;
      var ok = true;
      a.forEach(function (v, k) { if (!ok) return; if (b.has(k)) ok = deepEqual(v, b.get(k), strict, seen); else { ok = false; b.forEach(function (v2, k2) { if (!ok && deepEqual(k, k2, strict, seen) && deepEqual(v, v2, strict, seen)) ok = true; }); } });
      return ok;
    }
    if (a instanceof Set) {
      if (a.size !== b.size) return false;
      var ok2 = true;
      a.forEach(function (v) { if (!ok2) return; if (!b.has(v)) { ok2 = false; b.forEach(function (v2) { if (!ok2 && deepEqual(v, v2, strict, seen)) ok2 = true; }); if (!ok2) return; ok2 = true; } });
      return ok2;
    }
    var ka = Object.keys(a), kb = Object.keys(b);
    if (ka.length !== kb.length) return false;
    for (var i = 0; i < ka.length; i++) {
      if (!Object.prototype.hasOwnProperty.call(b, ka[i])) return false;
      if (!deepEqual(a[ka[i]], b[ka[i]], strict, seen)) return false;
    }
    if (strict) {
      var sa = Object.getOwnPropertySymbols(a).filter(function (x) { return Object.prototype.propertyIsEnumerable.call(a, x); });
      var sb = Object.getOwnPropertySymbols(b).filter(function (x) { return Object.prototype.propertyIsEnumerable.call(b, x); });
      if (sa.length !== sb.length) return false;
      for (var j = 0; j < sa.length; j++) if (!deepEqual(a[sa[j]], b[sa[j]], strict, seen)) return false;
    }
    return true;
  }
  pg.deepEqual = deepEqual;

  pg.define('util', function (require, module) {
    var util = {
      inspect: inspect, format: pg.format,
      formatWithOptions: function (o) { return pg.format.apply(null, Array.prototype.slice.call(arguments, 1)); },
      isDeepStrictEqual: function (a, b) { return deepEqual(a, b, true); },
      promisify: function (fn) {
        if (typeof fn !== 'function') throw codeError(TypeError, 'ERR_INVALID_ARG_TYPE', 'The "original" argument must be of type function. Received ' + inspect(fn));
        if (fn[util.promisify.custom]) return fn[util.promisify.custom];
        var wrapped = function () {
          var self = this, args = Array.prototype.slice.call(arguments);
          return new Promise(function (resolve, reject) {
            args.push(function (err, value) { if (err) reject(err); else resolve(value); });
            fn.apply(self, args);
          });
        };
        Object.defineProperty(wrapped, 'name', { value: fn.name });
        return wrapped;
      },
      callbackify: function (fn) {
        return function () {
          var args = Array.prototype.slice.call(arguments), cb = args.pop();
          fn.apply(this, args).then(function (v) { setTimeout(cb, 0, null, v); }, function (e) { setTimeout(cb, 0, e); });
        };
      },
      inherits: function (ctor, superCtor) { Object.defineProperty(ctor, 'super_', { value: superCtor, writable: true, configurable: true }); Object.setPrototypeOf(ctor.prototype, superCtor.prototype); },
      deprecate: function (fn, msg) { var warned = false; return function () { if (!warned) { warned = true; pg.console.warn('(node) DeprecationWarning: ' + msg); } return fn.apply(this, arguments); }; },
      debuglog: function () { var f = function () {}; f.enabled = false; return f; },
      isArray: Array.isArray,
      TextEncoder: G.TextEncoder, TextDecoder: G.TextDecoder,
      types: {
        isPromise: function (v) { return v instanceof Promise; },
        isDate: function (v) { return v instanceof Date; },
        isRegExp: function (v) { return v instanceof RegExp; },
        isMap: function (v) { return v instanceof Map; },
        isSet: function (v) { return v instanceof Set; },
        isNativeError: function (v) { return pg.isError(v); },
        isAsyncFunction: function (v) { return typeof v === 'function' && v.constructor && v.constructor.name === 'AsyncFunction'; },
        isGeneratorFunction: function (v) { return typeof v === 'function' && v.constructor && /GeneratorFunction/.test(v.constructor.name); },
        isTypedArray: function (v) { return ArrayBuffer.isView(v) && !(v instanceof DataView); },
        isUint8Array: function (v) { return v instanceof Uint8Array; },
        isArrayBuffer: function (v) { return v instanceof ArrayBuffer; },
        isProxy: function () { return false; }
      },
      parseArgs: function (cfg) {
        var args = (cfg && cfg.args) || [], options = (cfg && cfg.options) || {}, values = {}, positionals = [];
        for (var i = 0; i < args.length; i++) {
          var a = args[i], m = /^--([^=]+)(?:=(.*))?$/.exec(a);
          if (m) {
            var def = options[m[1]] || {};
            values[m[1]] = def.type === 'string' ? (m[2] !== undefined ? m[2] : args[++i]) : true;
          } else positionals.push(a);
        }
        return { values: values, positionals: positionals };
      }
    };
    util.promisify.custom = Symbol.for('nodejs.util.promisify.custom');
    util.inspect.custom = Symbol.for('nodejs.util.inspect.custom');
    module.exports = util;
  });

  /* ------------------------------------------------------------------ path (posix) */
  pg.define('path', function (require, module) {
    var cwd = function () { return '/app'; };
    function normalizeString(path, allowAboveRoot) {
      var res = [];
      path.split('/').forEach(function (seg) {
        if (seg === '' || seg === '.') return;
        if (seg === '..') {
          if (res.length && res[res.length - 1] !== '..') res.pop();
          else if (allowAboveRoot) res.push('..');
        } else res.push(seg);
      });
      return res.join('/');
    }
    function assertPath(p, name) { if (typeof p !== 'string') throw codeError(TypeError, 'ERR_INVALID_ARG_TYPE', 'The "' + (name || 'path') + '" argument must be of type string. Received ' + inspect(p)); }
    var path = {
      sep: '/', delimiter: ':',
      resolve: function () {
        var resolved = '', abs = false;
        for (var i = arguments.length - 1; i >= -1 && !abs; i--) {
          var p = i >= 0 ? arguments[i] : cwd();
          assertPath(p, 'paths[' + i + ']');
          if (!p) continue;
          resolved = p + '/' + resolved; abs = p.charAt(0) === '/';
        }
        resolved = normalizeString(resolved, !abs);
        return abs ? '/' + resolved : (resolved.length ? resolved : '.');
      },
      normalize: function (p) {
        assertPath(p);
        if (p.length === 0) return '.';
        var abs = p.charAt(0) === '/', trailing = p.charAt(p.length - 1) === '/';
        p = normalizeString(p, !abs);
        if (p.length === 0) { if (abs) return '/'; return trailing ? './' : '.'; }
        if (trailing) p += '/';
        return abs ? '/' + p : p;
      },
      isAbsolute: function (p) { assertPath(p); return p.length > 0 && p.charAt(0) === '/'; },
      join: function () {
        var joined = '';
        for (var i = 0; i < arguments.length; i++) { assertPath(arguments[i], 'path'); if (arguments[i].length) joined += (joined ? '/' : '') + arguments[i]; }
        return joined ? path.normalize(joined) : '.';
      },
      relative: function (from, to) {
        assertPath(from, 'from'); assertPath(to, 'to');
        if (from === to) return '';
        from = path.resolve(from); to = path.resolve(to);
        if (from === to) return '';
        var f = from.split('/').filter(Boolean), t = to.split('/').filter(Boolean), i = 0;
        while (i < f.length && i < t.length && f[i] === t[i]) i++;
        return f.slice(i).map(function () { return '..'; }).concat(t.slice(i)).join('/');
      },
      dirname: function (p) {
        assertPath(p);
        if (p.length === 0) return '.';
        var end = p.length - 1; while (end > 0 && p.charAt(end) === '/') end--;
        var idx = p.lastIndexOf('/', end);
        if (idx === -1) return '.';
        if (idx === 0) return '/';
        var d = p.slice(0, idx); return d.replace(/\/+$/, '') || '/';
      },
      basename: function (p, ext) {
        assertPath(p);
        var b = p.replace(/\/+$/, ''); b = b.slice(b.lastIndexOf('/') + 1);
        if (ext && b.endsWith(ext) && b !== ext) b = b.slice(0, -ext.length);
        return b;
      },
      extname: function (p) {
        assertPath(p);
        var b = path.basename(p), i = b.lastIndexOf('.');
        return i <= 0 ? '' : b.slice(i);
      },
      parse: function (p) {
        assertPath(p);
        var root = p.charAt(0) === '/' ? '/' : '', base = path.basename(p), ext = path.extname(p);
        var dir = path.dirname(p); if (dir === '.' && p.indexOf('/') === -1) dir = '';
        return { root: root, dir: dir, base: base, ext: ext, name: ext ? base.slice(0, -ext.length) : base };
      },
      format: function (o) {
        var dir = o.dir || o.root, base = o.base || ((o.name || '') + (o.ext ? (o.ext.charAt(0) === '.' ? '' : '.') + o.ext : ''));
        if (!dir) return base;
        return dir === o.root ? dir + base : dir + '/' + base;
      },
      toNamespacedPath: function (p) { return p; }
    };
    path.posix = path; path.win32 = path;
    module.exports = path;
  });

  /* ------------------------------------------------------------------ assert */
  pg.define('assert', function (require, module) {
    function AssertionError(options) {
      var e = new Error(options.message);
      Object.setPrototypeOf(e, AssertionError.prototype);
      e.generatedMessage = !options.userMessage;
      e.code = 'ERR_ASSERTION';
      e.actual = options.actual; e.expected = options.expected; e.operator = options.operator;
      Object.defineProperty(e, 'name', { value: 'AssertionError', configurable: true, writable: true });
      e.stack = 'AssertionError [ERR_ASSERTION]: ' + options.message + '\n' + String(new Error().stack || '').split('\n').slice(3).join('\n');
      return e;
    }
    AssertionError.prototype = Object.create(Error.prototype, { constructor: { value: AssertionError } });
    function fail(actual, expected, message, operator, defaultMessage) {
      if (message instanceof Error) throw message;
      throw new AssertionError({ message: message !== undefined ? message : defaultMessage, userMessage: message !== undefined, actual: actual, expected: expected, operator: operator });
    }
    function diffMsg(head, a, b, op) {
      var A = inspect(a), B = inspect(b);
      if (A.indexOf('\n') === -1 && B.indexOf('\n') === -1) return head + ':\n\n' + A + ' ' + op + ' ' + B + '\n';
      return head + ':\n+ actual - expected\n\n' + A.split('\n').map(function (l) { return '+ ' + l; }).join('\n') + '\n' + B.split('\n').map(function (l) { return '- ' + l; }).join('\n');
    }
    function assert(v, m) { if (arguments.length === 0) fail(undefined, true, undefined, '==', 'No value argument passed to `assert.ok()`'); if (!v) fail(v, true, m, '==', 'The expression evaluated to a falsy value:\n\n  assert(' + inspect(v) + ')\n'); }
    assert.ok = function (v, m) { if (arguments.length === 0) fail(undefined, true, undefined, '==', 'No value argument passed to `assert.ok()`'); if (!v) fail(v, true, m, '==', 'The expression evaluated to a falsy value:\n\n  assert.ok(' + inspect(v) + ')\n'); };
    assert.equal = function (a, b, m) { if (!(a == b || (a !== a && b !== b))) fail(a, b, m, '==', inspect(a) + ' == ' + inspect(b)); }; // eslint-disable-line eqeqeq
    assert.notEqual = function (a, b, m) { if (a == b || (a !== a && b !== b)) fail(a, b, m, '!=', inspect(a) + ' != ' + inspect(b)); }; // eslint-disable-line eqeqeq
    assert.strictEqual = function (a, b, m) { if (!Object.is(a, b)) fail(a, b, m, 'strictEqual', diffMsg('Expected values to be strictly equal', a, b, '!==')); };
    assert.notStrictEqual = function (a, b, m) { if (Object.is(a, b)) fail(a, b, m, 'notStrictEqual', 'Expected "actual" to be strictly unequal to: ' + inspect(b)); };
    assert.deepEqual = function (a, b, m) { if (!deepEqual(a, b, false)) fail(a, b, m, 'deepEqual', diffMsg('Expected values to be loosely deep-equal', a, b, '!=')); };
    assert.deepStrictEqual = function (a, b, m) { if (!deepEqual(a, b, true)) fail(a, b, m, 'deepStrictEqual', diffMsg('Expected values to be strictly deep-equal', a, b, '!==')); };
    assert.notDeepEqual = function (a, b, m) { if (deepEqual(a, b, false)) fail(a, b, m, 'notDeepEqual', 'Expected "actual" not to be loosely deep-equal to: ' + inspect(b)); };
    assert.notDeepStrictEqual = function (a, b, m) { if (deepEqual(a, b, true)) fail(a, b, m, 'notDeepStrictEqual', 'Expected "actual" not to be strictly deep-equal to: ' + inspect(b)); };
    assert.fail = function (m) { fail(undefined, undefined, m === undefined ? 'Failed' : m, 'fail', 'Failed'); };
    function matches(err, expected, m) {
      if (expected === undefined) return true;
      if (typeof expected === 'function') {
        if (expected.prototype !== undefined && err instanceof expected) return true;
        if (Error.isPrototypeOf(expected)) return false;
        return expected.call({}, err) === true;
      }
      if (expected instanceof RegExp) return expected.test(String(err));
      if (typeof expected === 'object') {
        return Object.keys(expected).every(function (k) { return expected[k] instanceof RegExp && typeof err[k] === 'string' ? expected[k].test(err[k]) : deepEqual(err[k], expected[k], true); });
      }
      return true;
    }
    assert.throws = function (fn, expected, m) {
      if (typeof expected === 'string') { m = expected; expected = undefined; }
      var threw = false, error;
      try { fn(); } catch (e) { threw = true; error = e; }
      if (!threw) fail(undefined, expected, m, 'throws', 'Missing expected exception' + (expected && expected.name ? ' (' + expected.name + ').' : '.'));
      if (!matches(error, expected)) {
        if (typeof expected === 'function' && expected.prototype !== undefined && !(error instanceof expected) && Error.isPrototypeOf(expected)) throw error;
        fail(error, expected, m, 'throws', 'The error is expected to match ' + inspect(expected) + '. Received:\n\n' + inspect(error));
      }
    };
    assert.doesNotThrow = function (fn, m) { try { fn(); } catch (e) { fail(e, undefined, typeof m === 'string' ? m : undefined, 'doesNotThrow', 'Got unwanted exception.\nActual message: "' + (e && e.message) + '"'); } };
    assert.rejects = async function (p, expected, m) {
      var threw = false, error;
      try { await (typeof p === 'function' ? p() : p); } catch (e) { threw = true; error = e; }
      if (!threw) fail(undefined, expected, m, 'rejects', 'Missing expected rejection' + (expected && expected.name ? ' (' + expected.name + ').' : '.'));
      if (!matches(error, expected)) throw error;
    };
    assert.doesNotReject = async function (p, m) { try { await (typeof p === 'function' ? p() : p); } catch (e) { fail(e, undefined, m, 'doesNotReject', 'Got unwanted rejection.\nActual message: "' + (e && e.message) + '"'); } };
    assert.match = function (s, re, m) { if (typeof s !== 'string' || !re.test(s)) fail(s, re, m, 'match', 'The input did not match the regular expression ' + inspect(re) + '. Input:\n\n' + inspect(s) + '\n'); };
    assert.doesNotMatch = function (s, re, m) { if (typeof s === 'string' && re.test(s)) fail(s, re, m, 'doesNotMatch', 'The input was expected to not match the regular expression ' + inspect(re) + '. Input:\n\n' + inspect(s) + '\n'); };
    assert.ifError = function (v) { if (v !== null && v !== undefined) throw v instanceof Error ? v : new AssertionError({ message: 'ifError got unwanted exception: ' + inspect(v), actual: v, expected: null, operator: 'ifError' }); };
    assert.AssertionError = AssertionError;
    assert.strict = assert;
    module.exports = assert;
  });
  pg.define('assert/strict', function (require) { return require('assert'); });

  /* ------------------------------------------------------------------ Buffer */
  var B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
  var textEnc = new TextEncoder(), textDec = new TextDecoder();
  function normEnc(e) {
    e = (e || 'utf8').toLowerCase();
    if (e === 'utf-8') return 'utf8';
    if (e === 'binary') return 'latin1';
    if (e === 'ucs2' || e === 'ucs-2' || e === 'utf-16le') return 'utf16le';
    if (['utf8', 'hex', 'base64', 'base64url', 'ascii', 'latin1', 'utf16le'].indexOf(e) === -1) throw codeError(TypeError, 'ERR_UNKNOWN_ENCODING', 'Unknown encoding: ' + e);
    return e;
  }
  function bytesFromString(str, enc) {
    enc = normEnc(enc);
    if (enc === 'utf8') return textEnc.encode(str);
    if (enc === 'hex') {
      var n = Math.floor(str.length / 2), out = new Uint8Array(n);
      for (var i = 0; i < n; i++) { var v = parseInt(str.substr(i * 2, 2), 16); if (isNaN(v)) return out.subarray(0, i); out[i] = v; }
      return out;
    }
    if (enc === 'base64' || enc === 'base64url') {
      str = str.replace(/-/g, '+').replace(/_/g, '/').replace(/[^A-Za-z0-9+/]/g, '');
      var bytes = [], buf = 0, bits = 0;
      for (var j = 0; j < str.length; j++) {
        buf = (buf << 6) | B64.indexOf(str[j]); bits += 6;
        if (bits >= 8) { bits -= 8; bytes.push((buf >> bits) & 255); }
      }
      return new Uint8Array(bytes);
    }
    if (enc === 'utf16le') { var u = new Uint8Array(str.length * 2); for (var k = 0; k < str.length; k++) { var c = str.charCodeAt(k); u[k * 2] = c & 255; u[k * 2 + 1] = c >> 8; } return u; }
    var l = new Uint8Array(str.length); for (var m = 0; m < str.length; m++) l[m] = str.charCodeAt(m) & 255; return l;
  }
  function stringFromBytes(u8, enc) {
    enc = normEnc(enc);
    if (enc === 'utf8') return textDec.decode(u8);
    if (enc === 'hex') { var h = ''; for (var i = 0; i < u8.length; i++) h += (u8[i] < 16 ? '0' : '') + u8[i].toString(16); return h; }
    if (enc === 'base64' || enc === 'base64url') {
      var out = '';
      for (var j = 0; j < u8.length; j += 3) {
        var n = (u8[j] << 16) | ((u8[j + 1] || 0) << 8) | (u8[j + 2] || 0);
        out += B64[(n >> 18) & 63] + B64[(n >> 12) & 63] + (j + 1 < u8.length ? B64[(n >> 6) & 63] : '=') + (j + 2 < u8.length ? B64[n & 63] : '=');
      }
      return enc === 'base64url' ? out.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '') : out;
    }
    if (enc === 'utf16le') { var s = ''; for (var k = 0; k + 1 < u8.length; k += 2) s += String.fromCharCode(u8[k] | (u8[k + 1] << 8)); return s; }
    var a = ''; for (var m = 0; m < u8.length; m++) a += String.fromCharCode(enc === 'ascii' ? u8[m] & 127 : u8[m]); return a;
  }

  class Buffer extends Uint8Array {
    static from(value, encOrOffset, length) {
      if (typeof value === 'string') { var b = bytesFromString(value, encOrOffset); return new Buffer(b.buffer, b.byteOffset, b.length); }
      if (value instanceof ArrayBuffer) return new Buffer(value, encOrOffset || 0, length === undefined ? value.byteLength - (encOrOffset || 0) : length);
      if (ArrayBuffer.isView(value) || Array.isArray(value)) { var r = new Buffer(value.length); for (var i = 0; i < value.length; i++) r[i] = value[i]; return r; }
      if (value && value.type === 'Buffer' && Array.isArray(value.data)) return Buffer.from(value.data);
      throw codeError(TypeError, 'ERR_INVALID_ARG_TYPE', 'The first argument must be of type string or an instance of Buffer, ArrayBuffer, or Array or an Array-like Object. Received ' + inspect(value));
    }
    static alloc(size, fill, enc) { var b = new Buffer(size); if (fill !== undefined) b.fill(fill, 0, size, enc); return b; }
    static allocUnsafe(size) { return new Buffer(size); }
    static isBuffer(b) { return b instanceof Buffer; }
    static isEncoding(e) { try { normEnc(e); return typeof e === 'string'; } catch (x) { return false; } }
    static byteLength(s, enc) { return typeof s === 'string' ? bytesFromString(s, enc).length : s.byteLength; }
    static concat(list, total) {
      if (total === undefined) total = list.reduce(function (n, b) { return n + b.length; }, 0);
      var out = Buffer.alloc(total), pos = 0;
      for (var i = 0; i < list.length && pos < total; i++) { var chunk = list[i]; if (pos + chunk.length > total) chunk = chunk.subarray(0, total - pos); out.set(chunk, pos); pos += chunk.length; }
      return out;
    }
    static compare(a, b) { return a.compare(b); }
    toString(enc, start, end) { start = start || 0; end = end === undefined ? this.length : end; return stringFromBytes(Uint8Array.prototype.subarray.call(this, start, end), enc); }
    toJSON() { return { type: 'Buffer', data: Array.from(this) }; }
    equals(o) { if (this.length !== o.length) return false; for (var i = 0; i < this.length; i++) if (this[i] !== o[i]) return false; return true; }
    compare(o) { var n = Math.min(this.length, o.length); for (var i = 0; i < n; i++) { if (this[i] !== o[i]) return this[i] < o[i] ? -1 : 1; } return this.length === o.length ? 0 : this.length < o.length ? -1 : 1; }
    slice(s, e) { return this.subarray(s, e); }
    subarray(s, e) { var u = Uint8Array.prototype.subarray.call(this, s, e); return new Buffer(u.buffer, u.byteOffset, u.length); }
    write(str, offset, length, enc) {
      if (typeof offset === 'string') { enc = offset; offset = 0; length = undefined; } else if (typeof length === 'string') { enc = length; length = undefined; }
      offset = offset || 0; var b = bytesFromString(str, enc); var n = Math.min(b.length, length === undefined ? this.length - offset : length, this.length - offset);
      this.set(b.subarray(0, n), offset); return n;
    }
    fill(v, s, e, enc) {
      if (typeof v === 'string') { var b = bytesFromString(v, enc); s = s || 0; e = e === undefined ? this.length : e; for (var i = s, j = 0; i < e; i++, j++) this[i] = b[j % b.length]; return this; }
      return Uint8Array.prototype.fill.call(this, v, s, e);
    }
    copy(target, ts, ss, se) { ts = ts || 0; ss = ss || 0; se = se === undefined ? this.length : se; var n = Math.min(se - ss, target.length - ts); for (var i = 0; i < n; i++) target[ts + i] = this[ss + i]; return n; }
    indexOf(v, from, enc) {
      var needle = typeof v === 'number' ? [v] : typeof v === 'string' ? bytesFromString(v, enc) : v;
      from = from || 0; if (from < 0) from = Math.max(0, this.length + from);
      outer: for (var i = from; i <= this.length - needle.length; i++) { for (var j = 0; j < needle.length; j++) if (this[i + j] !== needle[j]) continue outer; return i; }
      return -1;
    }
    includes(v, from, enc) { return this.indexOf(v, from, enc) !== -1; }
    readUInt8(o) { o = o || 0; chk(this, o, 1); return this[o]; }
    readInt8(o) { o = o || 0; chk(this, o, 1); return this[o] << 24 >> 24; }
    readUInt16LE(o) { o = o || 0; chk(this, o, 2); return this[o] | (this[o + 1] << 8); }
    readUInt16BE(o) { o = o || 0; chk(this, o, 2); return (this[o] << 8) | this[o + 1]; }
    readInt16LE(o) { return this.readUInt16LE(o) << 16 >> 16; }
    readInt16BE(o) { return this.readUInt16BE(o) << 16 >> 16; }
    readUInt32LE(o) { o = o || 0; chk(this, o, 4); return (this[o] | (this[o + 1] << 8) | (this[o + 2] << 16)) + this[o + 3] * 0x1000000; }
    readUInt32BE(o) { o = o || 0; chk(this, o, 4); return this[o] * 0x1000000 + ((this[o + 1] << 16) | (this[o + 2] << 8) | this[o + 3]); }
    readInt32LE(o) { o = o || 0; chk(this, o, 4); return this[o] | (this[o + 1] << 8) | (this[o + 2] << 16) | (this[o + 3] << 24); }
    readInt32BE(o) { o = o || 0; chk(this, o, 4); return (this[o] << 24) | (this[o + 1] << 16) | (this[o + 2] << 8) | this[o + 3]; }
    readFloatLE(o) { return new DataView(this.buffer, this.byteOffset).getFloat32(o || 0, true); }
    readFloatBE(o) { return new DataView(this.buffer, this.byteOffset).getFloat32(o || 0, false); }
    readDoubleLE(o) { return new DataView(this.buffer, this.byteOffset).getFloat64(o || 0, true); }
    readDoubleBE(o) { return new DataView(this.buffer, this.byteOffset).getFloat64(o || 0, false); }
    readBigUInt64LE(o) { return new DataView(this.buffer, this.byteOffset).getBigUint64(o || 0, true); }
    readBigUInt64BE(o) { return new DataView(this.buffer, this.byteOffset).getBigUint64(o || 0, false); }
    writeUInt8(v, o) { o = o || 0; chk(this, o, 1); this[o] = v; return o + 1; }
    writeInt8(v, o) { o = o || 0; chk(this, o, 1); this[o] = v & 255; return o + 1; }
    writeUInt16LE(v, o) { o = o || 0; chk(this, o, 2); this[o] = v & 255; this[o + 1] = v >> 8; return o + 2; }
    writeUInt16BE(v, o) { o = o || 0; chk(this, o, 2); this[o] = v >> 8; this[o + 1] = v & 255; return o + 2; }
    writeInt16LE(v, o) { return this.writeUInt16LE(v & 0xffff, o); }
    writeInt16BE(v, o) { return this.writeUInt16BE(v & 0xffff, o); }
    writeUInt32LE(v, o) { o = o || 0; chk(this, o, 4); this[o] = v & 255; this[o + 1] = (v >>> 8) & 255; this[o + 2] = (v >>> 16) & 255; this[o + 3] = (v >>> 24) & 255; return o + 4; }
    writeUInt32BE(v, o) { o = o || 0; chk(this, o, 4); this[o] = (v >>> 24) & 255; this[o + 1] = (v >>> 16) & 255; this[o + 2] = (v >>> 8) & 255; this[o + 3] = v & 255; return o + 4; }
    writeInt32LE(v, o) { return this.writeUInt32LE(v >>> 0, o); }
    writeInt32BE(v, o) { return this.writeUInt32BE(v >>> 0, o); }
    writeFloatLE(v, o) { new DataView(this.buffer, this.byteOffset).setFloat32(o || 0, v, true); return (o || 0) + 4; }
    writeFloatBE(v, o) { new DataView(this.buffer, this.byteOffset).setFloat32(o || 0, v, false); return (o || 0) + 4; }
    writeDoubleLE(v, o) { new DataView(this.buffer, this.byteOffset).setFloat64(o || 0, v, true); return (o || 0) + 8; }
    writeDoubleBE(v, o) { new DataView(this.buffer, this.byteOffset).setFloat64(o || 0, v, false); return (o || 0) + 8; }
    reverse() { Uint8Array.prototype.reverse.call(this); return this; }
    [Symbol.for('nodejs.util.inspect.custom')]() {
      var hex = [], n = Math.min(this.length, 50);
      for (var i = 0; i < n; i++) hex.push((this[i] < 16 ? '0' : '') + this[i].toString(16));
      return '<Buffer' + (hex.length ? ' ' + hex.join(' ') : '') + (this.length > 50 ? ' ... ' + (this.length - 50) + ' more byte' + (this.length - 50 > 1 ? 's' : '') : '') + '>';
    }
  }
  ['readUint8', 'readUint16LE', 'readUint16BE', 'readUint32LE', 'readUint32BE', 'writeUint8', 'writeUint16LE', 'writeUint16BE', 'writeUint32LE', 'writeUint32BE'].forEach(function (n) { Buffer.prototype[n] = Buffer.prototype[n.replace('Uint', 'UInt')]; });
  function chk(buf, offset, n) { if (offset < 0 || offset + n > buf.length) throw codeError(RangeError, 'ERR_OUT_OF_RANGE', 'The value of "offset" is out of range. It must be >= 0 and <= ' + (buf.length - n) + '. Received ' + offset); }
  Buffer.poolSize = 8192;
  pg.Buffer = Buffer;
  pg.define('buffer', function () { return { Buffer: Buffer, kMaxLength: 4294967296, constants: { MAX_LENGTH: 4294967296 }, atob: G.atob, btoa: G.btoa }; });
  pg.define('string_decoder', function () {
    function StringDecoder(enc) { this.encoding = normEnc(enc); this._pending = []; }
    StringDecoder.prototype.write = function (buf) {
      var bytes = this._pending.concat(Array.from(buf));
      if (this.encoding === 'utf8') {
        var end = bytes.length, i = end - 1, back = 0;
        while (i >= 0 && back < 4 && (bytes[i] & 0xC0) === 0x80) { i--; back++; }
        if (i >= 0) { var lead = bytes[i], need = lead >= 0xF0 ? 4 : lead >= 0xE0 ? 3 : lead >= 0xC0 ? 2 : 1; if (need > end - i) end = i; }
        this._pending = bytes.slice(end); bytes = bytes.slice(0, end);
      } else this._pending = [];
      return stringFromBytes(new Uint8Array(bytes), this.encoding);
    };
    StringDecoder.prototype.end = function (buf) { var r = buf ? this.write(buf) : ''; var rest = this._pending; this._pending = []; return r + (rest.length ? stringFromBytes(new Uint8Array(rest), this.encoding) : ''); };
    return { StringDecoder: StringDecoder };
  });

  /* ------------------------------------------------------------------ process */
  var processObj = null;
  function makeProcess(EventEmitter) {
    var p = new EventEmitter();
    var start = performance.now();
    p.title = 'node'; p.version = 'v20.11.0';
    p.versions = { node: '20.11.0', v8: '11.3.244.8', uv: '1.46.0', modules: '115' };
    p.arch = 'x64'; p.platform = 'linux'; p.pid = 4242; p.ppid = 1; p.execPath = '/usr/local/bin/node';
    p.argv = ['/usr/local/bin/node', '/app/main.js']; p.execArgv = []; p.env = { NODE_ENV: 'development', HOME: '/home/learner', PATH: '/usr/local/bin:/usr/bin', LANG: 'en_US.UTF-8', USER: 'learner' };
    p.exitCode = undefined;
    p.release = { name: 'node', lts: 'Iron' };
    p.config = { variables: {} };
    p.cwd = function () { return '/app'; };
    p.chdir = function () { };
    p.umask = function () { return 18; };
    p.uptime = function () { return (performance.now() - start) / 1000; };
    p.hrtime = function (prev) {
      var t = performance.now(), s = Math.floor(t / 1000), n = Math.floor((t % 1000) * 1e6);
      if (prev) { var ds = s - prev[0], dn = n - prev[1]; if (dn < 0) { ds--; dn += 1e9; } return [ds, dn]; }
      return [s, n];
    };
    p.hrtime.bigint = function () { return BigInt(Math.floor(performance.now() * 1e6)); };
    p.memoryUsage = function () { var m = (G.performance && G.performance.memory) || {}; return { rss: 48e6, heapTotal: m.totalJSHeapSize || 20e6, heapUsed: m.usedJSHeapSize || 10e6, external: 1e6, arrayBuffers: 1e4 }; };
    p.memoryUsage.rss = function () { return 48e6; };
    p.cpuUsage = function () { return { user: Math.floor(performance.now() * 1000), system: 0 }; };
    p.resourceUsage = function () { return {}; };
    p.nextTick = function (fn) { var args = Array.prototype.slice.call(arguments, 1); queueMicrotask(function () { try { fn.apply(null, args); } catch (e) { pg.reportError(e); pg.exitCode = 1; } }); };
    p.emitWarning = function (w, type) { pg.console.warn('(node:4242) ' + (typeof type === 'string' ? type : (w && w.name) || 'Warning') + ': ' + (w && w.message || w)); };
    p.exit = function (code) { if (code !== undefined) p.exitCode = code; var c = p.exitCode === undefined ? 0 : p.exitCode; try { p.emit('exit', c); } catch (e) { /* ignore */ } p.exiting = true; pg.exit(c); };
    p.kill = function () { return true; };
    p.abort = function () { p.exit(134); };
    p.binding = function () { throw new Error('process.binding is not supported'); };
    p.features = {};
    p.stdout = { isTTY: false, columns: 80, rows: 24, fd: 1, writable: true, write: function (s, enc, cb) { writeOut('log', s); if (typeof enc === 'function') enc(); else if (cb) cb(); return true; }, on: function () { return this; }, once: function () { return this; }, end: function () { }, removeListener: function () { return this; }, hasColors: function () { return false; }, getColorDepth: function () { return 1; } };
    p.stderr = { isTTY: false, fd: 2, writable: true, write: function (s, enc, cb) { writeOut('error', s); if (typeof enc === 'function') enc(); else if (cb) cb(); return true; }, on: function () { return this; }, once: function () { return this; }, end: function () { }, removeListener: function () { return this; } };
    return p;
  }
  // process.stdout.write must not append newlines: buffer until newline for the UI
  var outBuf = { log: '', error: '' };
  function writeOut(level, s) {
    s = typeof s === 'string' ? s : (s instanceof Uint8Array ? stringFromBytes(s, 'utf8') : String(s));
    outBuf[level] += s;
    var i = outBuf[level].lastIndexOf('\n');
    if (i !== -1) {
      var chunk = outBuf[level].slice(0, i); outBuf[level] = outBuf[level].slice(i + 1);
      pg.send({ type: 'log', level: level, text: chunk, raw: true });
    }
    scheduleFlush();
  }
  var flushTimer = null;
  function scheduleFlush() { if (flushTimer) return; flushTimer = (pg.nativeSetTimeout || G.setTimeout)(flushOut, 30); }
  function flushOut() {
    flushTimer = null;
    ['log', 'error'].forEach(function (lv) { if (outBuf[lv]) { pg.send({ type: 'log', level: lv, text: outBuf[lv], raw: true, partial: true }); outBuf[lv] = ''; } });
  }
  pg.flushOut = flushOut;
  pg.define('process', function (require) { return getProcess(); });
  function getProcess() {
    if (!processObj) processObj = makeProcess(pg.require('events'));
    return processObj;
  }
  pg.require = function (name) {
    var key = 'builtin:' + name;
    if (!pg.cache[key]) {
      var mod = { exports: {}, id: name };
      pg.cache[key] = mod;
      var r = pg.defs[name](pg.require, mod, mod.exports, pg);
      if (r !== undefined) mod.exports = r;
    }
    return pg.cache[key].exports;
  };

  /* ------------------------------------------------------------------ os / timers / perf / misc */
  pg.define('os', function () {
    return {
      EOL: '\n', platform: function () { return 'linux'; }, type: function () { return 'Linux'; }, arch: function () { return 'x64'; }, release: function () { return '6.1.0-learnbyte'; },
      hostname: function () { return 'learnbyte-sandbox'; }, homedir: function () { return '/home/learner'; }, tmpdir: function () { return '/tmp'; },
      totalmem: function () { return 8 * 1024 * 1024 * 1024; }, freemem: function () { return 3 * 1024 * 1024 * 1024; },
      uptime: function () { return 12345.67; }, loadavg: function () { return [0.12, 0.08, 0.05]; }, endianness: function () { return 'LE'; },
      cpus: function () { var n = (G.navigator && G.navigator.hardwareConcurrency) || 4, out = []; for (var i = 0; i < n; i++) out.push({ model: 'Virtual CPU @ 2.80GHz', speed: 2800, times: { user: 1000, nice: 0, sys: 500, idle: 9000, irq: 0 } }); return out; },
      availableParallelism: function () { return (G.navigator && G.navigator.hardwareConcurrency) || 4; },
      userInfo: function () { return { uid: 1000, gid: 1000, username: 'learner', homedir: '/home/learner', shell: '/bin/bash' }; },
      networkInterfaces: function () { return { lo: [{ address: '127.0.0.1', netmask: '255.0.0.0', family: 'IPv4', internal: true }] }; },
      constants: { signals: { SIGINT: 2, SIGTERM: 15 } }
    };
  });
  pg.define('timers', function () { return { setTimeout: G.setTimeout, setInterval: G.setInterval, setImmediate: G.setImmediate, clearTimeout: G.clearTimeout, clearInterval: G.clearInterval, clearImmediate: G.clearImmediate }; });
  pg.define('timers/promises', function () {
    return {
      setTimeout: function (ms, value) { return new Promise(function (r) { G.setTimeout(r, ms, value); }); },
      setImmediate: function (value) { return new Promise(function (r) { G.setImmediate(r, value); }); },
      setInterval: function (ms, value) {
        var queue = [], waiting = null, t = G.setInterval(function () { if (waiting) { var w = waiting; waiting = null; w({ value: value, done: false }); } else queue.push(1); }, ms);
        return { [Symbol.asyncIterator]() { return this; }, next: function () { if (queue.length) { queue.shift(); return Promise.resolve({ value: value, done: false }); } return new Promise(function (r) { waiting = r; }); }, return: function () { G.clearInterval(t); return Promise.resolve({ done: true, value: undefined }); } };
      },
      scheduler: { wait: function (ms) { return new Promise(function (r) { G.setTimeout(r, ms); }); } }
    };
  });
  pg.define('perf_hooks', function () { return { performance: G.performance, PerformanceObserver: G.PerformanceObserver }; });
  pg.define('url', function () {
    function Url() { this.protocol = null; this.slashes = null; this.auth = null; this.host = null; this.port = null; this.hostname = null; this.hash = null; this.search = null; this.query = null; this.pathname = null; this.path = null; this.href = null; }
    return {
      URL: G.URL, URLSearchParams: G.URLSearchParams,
      parse: function (s, parseQuery) {
        var r = new Url();
        try {
          var u = new URL(s, s.indexOf('://') === -1 ? 'http://placeholder.invalid' : undefined);
          var rel = s.indexOf('://') === -1;
          r.protocol = rel ? null : u.protocol; r.slashes = rel ? null : true; r.host = rel ? null : u.host; r.hostname = rel ? null : u.hostname; r.port = rel ? null : (u.port || null);
          r.hash = u.hash || null; r.search = u.search || null; r.pathname = u.pathname; r.path = u.pathname + u.search; r.href = rel ? s : u.href;
          r.query = parseQuery ? Object.fromEntries(u.searchParams) : (u.search ? u.search.slice(1) : null);
        } catch (e) { r.href = s; r.pathname = s; r.path = s; }
        return r;
      },
      format: function (o) { if (typeof o === 'string') return o; if (o instanceof URL) return o.href; return (o.protocol ? o.protocol + (o.slashes === false ? '' : '//') : '') + (o.host || ((o.hostname || '') + (o.port ? ':' + o.port : ''))) + (o.pathname || '') + (o.search || (o.query ? '?' + new URLSearchParams(o.query).toString() : '')) + (o.hash || ''); },
      resolve: function (from, to) { return new URL(to, new URL(from, 'http://placeholder.invalid')).href.replace('http://placeholder.invalid', ''); },
      fileURLToPath: function (u) { return decodeURIComponent(new URL(u).pathname); },
      pathToFileURL: function (p) { return new URL('file://' + p); }
    };
  });
  pg.define('querystring', function () {
    function esc(s) { return encodeURIComponent(s); }
    return {
      escape: esc, unescape: decodeURIComponent,
      parse: function (str, sep, eq) {
        sep = sep || '&'; eq = eq || '='; var out = Object.create(null);
        if (!str) return out;
        str.split(sep).forEach(function (part) {
          if (!part) return; var i = part.indexOf(eq), k = decodeURIComponent((i === -1 ? part : part.slice(0, i)).replace(/\+/g, ' ')), v = i === -1 ? '' : decodeURIComponent(part.slice(i + eq.length).replace(/\+/g, ' '));
          if (k in out) { if (Array.isArray(out[k])) out[k].push(v); else out[k] = [out[k], v]; } else out[k] = v;
        });
        return out;
      },
      stringify: function (obj, sep, eq) {
        sep = sep || '&'; eq = eq || '=';
        return Object.keys(obj || {}).map(function (k) { var v = obj[k]; return Array.isArray(v) ? v.map(function (x) { return esc(k) + eq + esc(x); }).join(sep) : esc(k) + eq + esc(v == null ? '' : v); }).join(sep);
      }
    };
  });

  /* ------------------------------------------------------------------ crypto (hashes in pure JS) */
  function rotl(x, n) { return (x << n) | (x >>> (32 - n)); }
  function sha256(bytes) {
    var K = [0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5, 0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174, 0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da, 0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967, 0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85, 0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070, 0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3, 0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2];
    var H = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19];
    var l = bytes.length, withPad = new Uint8Array(((l + 9 + 63) >> 6) << 6);
    withPad.set(bytes); withPad[l] = 0x80;
    var dv = new DataView(withPad.buffer); dv.setUint32(withPad.length - 8, Math.floor(l / 0x20000000)); dv.setUint32(withPad.length - 4, (l << 3) >>> 0);
    var w = new Array(64);
    for (var off = 0; off < withPad.length; off += 64) {
      for (var i = 0; i < 16; i++) w[i] = dv.getUint32(off + i * 4);
      for (i = 16; i < 64; i++) { var s0 = ((w[i - 15] >>> 7) | (w[i - 15] << 25)) ^ ((w[i - 15] >>> 18) | (w[i - 15] << 14)) ^ (w[i - 15] >>> 3); var s1 = ((w[i - 2] >>> 17) | (w[i - 2] << 15)) ^ ((w[i - 2] >>> 19) | (w[i - 2] << 13)) ^ (w[i - 2] >>> 10); w[i] = (w[i - 16] + s0 + w[i - 7] + s1) | 0; }
      var a = H[0], b = H[1], c = H[2], d = H[3], e = H[4], f = H[5], g = H[6], h = H[7];
      for (i = 0; i < 64; i++) {
        var S1 = ((e >>> 6) | (e << 26)) ^ ((e >>> 11) | (e << 21)) ^ ((e >>> 25) | (e << 7)), ch = (e & f) ^ (~e & g), t1 = (h + S1 + ch + K[i] + w[i]) | 0;
        var S0 = ((a >>> 2) | (a << 30)) ^ ((a >>> 13) | (a << 19)) ^ ((a >>> 22) | (a << 10)), mj = (a & b) ^ (a & c) ^ (b & c), t2 = (S0 + mj) | 0;
        h = g; g = f; f = e; e = (d + t1) | 0; d = c; c = b; b = a; a = (t1 + t2) | 0;
      }
      H[0] = (H[0] + a) | 0; H[1] = (H[1] + b) | 0; H[2] = (H[2] + c) | 0; H[3] = (H[3] + d) | 0; H[4] = (H[4] + e) | 0; H[5] = (H[5] + f) | 0; H[6] = (H[6] + g) | 0; H[7] = (H[7] + h) | 0;
    }
    var out = new Uint8Array(32), odv = new DataView(out.buffer); for (var k = 0; k < 8; k++) odv.setUint32(k * 4, H[k]); return out;
  }
  function sha1(bytes) {
    var H = [0x67452301, 0xEFCDAB89, 0x98BADCFE, 0x10325476, 0xC3D2E1F0];
    var l = bytes.length, p = new Uint8Array(((l + 9 + 63) >> 6) << 6); p.set(bytes); p[l] = 0x80;
    var dv = new DataView(p.buffer); dv.setUint32(p.length - 8, Math.floor(l / 0x20000000)); dv.setUint32(p.length - 4, (l << 3) >>> 0);
    var w = new Array(80);
    for (var off = 0; off < p.length; off += 64) {
      for (var i = 0; i < 16; i++) w[i] = dv.getUint32(off + i * 4);
      for (i = 16; i < 80; i++) w[i] = rotl(w[i - 3] ^ w[i - 8] ^ w[i - 14] ^ w[i - 16], 1);
      var a = H[0], b = H[1], c = H[2], d = H[3], e = H[4];
      for (i = 0; i < 80; i++) {
        var f, k;
        if (i < 20) { f = (b & c) | (~b & d); k = 0x5A827999; } else if (i < 40) { f = b ^ c ^ d; k = 0x6ED9EBA1; } else if (i < 60) { f = (b & c) | (b & d) | (c & d); k = 0x8F1BBCDC; } else { f = b ^ c ^ d; k = 0xCA62C1D6; }
        var t = (rotl(a, 5) + f + e + k + w[i]) | 0; e = d; d = c; c = rotl(b, 30); b = a; a = t;
      }
      H[0] = (H[0] + a) | 0; H[1] = (H[1] + b) | 0; H[2] = (H[2] + c) | 0; H[3] = (H[3] + d) | 0; H[4] = (H[4] + e) | 0;
    }
    var out = new Uint8Array(20), odv = new DataView(out.buffer); for (var j = 0; j < 5; j++) odv.setUint32(j * 4, H[j]); return out;
  }
  function md5(bytes) {
    var S = [7, 12, 17, 22, 7, 12, 17, 22, 7, 12, 17, 22, 7, 12, 17, 22, 5, 9, 14, 20, 5, 9, 14, 20, 5, 9, 14, 20, 5, 9, 14, 20, 4, 11, 16, 23, 4, 11, 16, 23, 4, 11, 16, 23, 4, 11, 16, 23, 6, 10, 15, 21, 6, 10, 15, 21, 6, 10, 15, 21, 6, 10, 15, 21];
    var K = []; for (var i = 0; i < 64; i++) K[i] = Math.floor(Math.abs(Math.sin(i + 1)) * 4294967296) | 0;
    var l = bytes.length, p = new Uint8Array(((l + 9 + 63) >> 6) << 6); p.set(bytes); p[l] = 0x80;
    var dv = new DataView(p.buffer); dv.setUint32(p.length - 8, (l << 3) >>> 0, true); dv.setUint32(p.length - 4, Math.floor(l / 0x20000000), true);
    var a0 = 0x67452301, b0 = 0xefcdab89 | 0, c0 = 0x98badcfe | 0, d0 = 0x10325476;
    for (var off = 0; off < p.length; off += 64) {
      var M = []; for (var j = 0; j < 16; j++) M[j] = dv.getUint32(off + j * 4, true);
      var A = a0, B = b0, C = c0, D = d0;
      for (var n = 0; n < 64; n++) {
        var F, g;
        if (n < 16) { F = (B & C) | (~B & D); g = n; } else if (n < 32) { F = (D & B) | (~D & C); g = (5 * n + 1) % 16; } else if (n < 48) { F = B ^ C ^ D; g = (3 * n + 5) % 16; } else { F = C ^ (B | ~D); g = (7 * n) % 16; }
        F = (F + A + K[n] + M[g]) | 0; A = D; D = C; C = B; B = (B + rotl(F, S[n])) | 0;
      }
      a0 = (a0 + A) | 0; b0 = (b0 + B) | 0; c0 = (c0 + C) | 0; d0 = (d0 + D) | 0;
    }
    var out = new Uint8Array(16), odv = new DataView(out.buffer); odv.setUint32(0, a0, true); odv.setUint32(4, b0, true); odv.setUint32(8, c0, true); odv.setUint32(12, d0, true); return out;
  }
  var HASHES = { sha256: [sha256, 64], sha1: [sha1, 64], md5: [md5, 64] };
  function toBytes(data, enc) { return typeof data === 'string' ? bytesFromString(data, enc) : new Uint8Array(data.buffer ? data.buffer.slice(data.byteOffset, data.byteOffset + data.byteLength) : data); }
  function outputOf(u8, enc) { var b = Buffer.from(u8); return enc ? b.toString(enc) : b; }
  function hmac(algo, key, msg) {
    var def = HASHES[algo], h = def[0], block = def[1];
    if (key.length > block) key = h(key);
    var k = new Uint8Array(block); k.set(key);
    var ipad = k.map(function (b) { return b ^ 0x36; }), opad = k.map(function (b) { return b ^ 0x5c; });
    var inner = h(concat(ipad, msg)); return h(concat(opad, inner));
  }
  function concat(a, b) { var o = new Uint8Array(a.length + b.length); o.set(a); o.set(b, a.length); return o; }
  pg.define('crypto', function () {
    function checkAlgo(a) { a = String(a).toLowerCase().replace('-', ''); if (!HASHES[a]) throw new Error('Digest method not supported: ' + a + ' (the playground supports md5, sha1, sha256)'); return a; }
    function Hash(algo) { this._a = checkAlgo(algo); this._d = []; }
    Hash.prototype.update = function (data, enc) { this._d.push(toBytes(data, enc)); return this; };
    Hash.prototype.digest = function (enc) { var all = this._d.reduce(concat, new Uint8Array(0)); return outputOf(HASHES[this._a][0](all), enc); };
    function Hmac(algo, key) { this._a = checkAlgo(algo); this._k = toBytes(key); this._d = []; }
    Hmac.prototype.update = function (data, enc) { this._d.push(toBytes(data, enc)); return this; };
    Hmac.prototype.digest = function (enc) { return outputOf(hmac(this._a, this._k, this._d.reduce(concat, new Uint8Array(0))), enc); };
    function randomBytes(n, cb) { var b = Buffer.alloc(n); G.crypto.getRandomValues(b); if (cb) { G.setTimeout(cb, 0, null, b); return; } return b; }
    function pbkdf2Sync(pw, salt, iter, keylen, digest) {
      var algo = checkAlgo(digest || 'sha1'), P = toBytes(pw), S = toBytes(salt), out = [], blocks = Math.ceil(keylen / HASHES[algo][0](new Uint8Array(0)).length);
      for (var i = 1; i <= blocks; i++) {
        var ib = new Uint8Array(4); new DataView(ib.buffer).setUint32(0, i);
        var u = hmac(algo, P, concat(S, ib)), t = Uint8Array.from(u);
        for (var j = 1; j < iter; j++) { u = hmac(algo, P, u); for (var k = 0; k < t.length; k++) t[k] ^= u[k]; }
        out.push(t);
      }
      return Buffer.from(out.reduce(concat, new Uint8Array(0)).subarray(0, keylen));
    }
    return {
      createHash: function (a) { return new Hash(a); }, createHmac: function (a, k) { return new Hmac(a, k); },
      randomBytes: randomBytes, randomUUID: function () { return G.crypto.randomUUID(); },
      randomInt: function (min, max) { if (max === undefined) { max = min; min = 0; } return min + Math.floor(Math.random() * (max - min)); },
      getRandomValues: function (a) { return G.crypto.getRandomValues(a); },
      pbkdf2Sync: pbkdf2Sync, pbkdf2: function (pw, salt, iter, len, digest, cb) { G.setTimeout(function () { try { cb(null, pbkdf2Sync(pw, salt, iter, len, digest)); } catch (e) { cb(e); } }, 0); },
      timingSafeEqual: function (a, b) { if (a.length !== b.length) throw codeError(RangeError, 'ERR_CRYPTO_TIMING_SAFE_EQUAL_LENGTH', 'Input buffers must have the same byte length'); var r = 0; for (var i = 0; i < a.length; i++) r |= a[i] ^ b[i]; return r === 0; },
      getHashes: function () { return ['md5', 'sha1', 'sha256']; },
      webcrypto: G.crypto, subtle: G.crypto && G.crypto.subtle
    };
  });
  pg.hash = { sha256: sha256, sha1: sha1, md5: md5 };

  /* modules that cannot work inside a browser sandbox */
  ['child_process', 'cluster', 'worker_threads', 'dns', 'zlib', 'tls', 'dgram', 'vm', 'v8', 'inspector', 'repl', 'tty', 'module', 'async_hooks'].forEach(function (name) {
    pg.define(name, function () {
      if (name === 'async_hooks') {
        var AsyncLocalStorage = function () { this._store = undefined; };
        AsyncLocalStorage.prototype.run = function (store, fn) { var prev = this._store; this._store = store; try { var r = fn.apply(null, Array.prototype.slice.call(arguments, 2)); if (r && typeof r.then === 'function') return r.finally(function () { }); return r; } finally { this._store = prev; } };
        AsyncLocalStorage.prototype.getStore = function () { return this._store; };
        return { AsyncLocalStorage: AsyncLocalStorage };
      }
      if (name === 'tty') return { isatty: function () { return false; } };
      if (name === 'worker_threads') return { isMainThread: true, parentPort: null, workerData: null, threadId: 0, Worker: function () { throw new Error("The 'worker_threads' Worker is not available in the Learnbyte playground."); } };
      if (name === 'module') return { builtinModules: Object.keys(pg.defs), createRequire: function () { return function (n) { return pg.require(n); }; } };
      throw codeError(Error, 'ERR_PLAYGROUND_UNSUPPORTED', "The '" + name + "' module needs a real operating system, so it is not available in the Learnbyte playground (your code runs inside the browser).");
    });
  });

  /* ------------------------------------------------------------------ globals installed before each run */
  pg.hooks.beforeRun.push(function () {
    var proc = getProcess();
    G.process = proc;
    G.Buffer = Buffer;
    G.global = G;
    if (!G.setImmediate) G.setImmediate = function (f) { return G.setTimeout.apply(G, [f, 0].concat(Array.prototype.slice.call(arguments, 1))); };
    proc.argv = ['/usr/local/bin/node', '/app/' + (pg.options.entry || 'main.js')];
    if (pg.options.env) Object.assign(proc.env, pg.options.env);
    if (pg.options.args && pg.options.args.length) proc.argv = proc.argv.concat(pg.options.args);
  });
  pg.hooks.afterExit.push(function (code) {
    flushOut();
    if (processObj && !processObj.exiting) { processObj.exiting = true; try { processObj.emit('exit', processObj.exitCode === undefined ? code : processObj.exitCode); } catch (e) { /* ignore */ } flushOut(); }
  });
  // process.exitCode set by user code decides the final exit code
  pg.hooks.beforeFinish = function () { return processObj && processObj.exitCode !== undefined ? processObj.exitCode : undefined; };
})(typeof globalThis !== 'undefined' ? globalThis : self);
