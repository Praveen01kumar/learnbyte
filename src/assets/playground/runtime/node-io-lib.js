/*
 * Learnbyte playground - Node.js compatibility layer, part 2:
 * stream, fs (in-memory), readline + stdin, http/https (virtual network) and fetch routing.
 * Requires core.js and node-lib.js to be loaded first.
 */
(function (G) {
  'use strict';
  var pg = G.__pg;
  var inspect = pg.inspect;
  var codeError = pg.codeError;
  var Buffer = pg.Buffer;
  var nextTick = function (fn) { var a = Array.prototype.slice.call(arguments, 1); Promise.resolve().then(function () { try { fn.apply(null, a); } catch (e) { pg.reportError(e); pg.exitCode = 1; } }); };

  /* ------------------------------------------------------------------ stream */
  pg.define('stream', function (require, module) {
    var EE = require('events');
    var SD = null;
    function decoder(enc) { SD = SD || pg.require('string_decoder'); return new SD.StringDecoder(enc); }

    function inherits(Ctor, Base) { Object.setPrototypeOf(Ctor.prototype, Base.prototype); Object.setPrototypeOf(Ctor, Base); }

    function Stream(opts) { EE.call(this, opts); }
    inherits(Stream, EE);
    Stream.prototype.pipe = function (dest, opts) { return Readable.prototype.pipe.call(this, dest, opts); };

    /* ---------------- Readable ---------------- */
    function Readable(opts) {
      if (!(this instanceof Readable)) return new Readable(opts);
      EE.call(this);
      opts = opts || {};
      var om = !!(opts.objectMode || opts.readableObjectMode);
      this._rs = { objectMode: om, hwm: opts.highWaterMark !== undefined ? opts.highWaterMark : (opts.readableHighWaterMark !== undefined ? opts.readableHighWaterMark : (om ? 16 : 16384)), buffer: [], length: 0, flowing: null, ended: false, endEmitted: false, reading: false, destroyed: false, decoder: null, encoding: null, pipes: [], scheduled: false, readableListening: false, errored: null };
      this.readable = true;
      if (typeof opts.read === 'function') this._read = opts.read;
      if (typeof opts.destroy === 'function') this._destroy = opts.destroy;
      if (opts.encoding) this.setEncoding(opts.encoding);
      if (opts.autoDestroy !== undefined) this._autoDestroy = opts.autoDestroy;
    }
    inherits(Readable, Stream);
    Readable.prototype._read = function () { throw codeError(Error, 'ERR_METHOD_NOT_IMPLEMENTED', 'The _read() method is not implemented'); };
    Object.defineProperties(Readable.prototype, {
      readableFlowing: { get: function () { return this._rs.flowing; } },
      readableLength: { get: function () { return this._rs.length; } },
      readableEnded: { get: function () { return this._rs.endEmitted; } },
      readableObjectMode: { get: function () { return this._rs.objectMode; } },
      readableHighWaterMark: { get: function () { return this._rs.hwm; } },
      readableEncoding: { get: function () { return this._rs.encoding; } },
      destroyed: { get: function () { return !!(this._rs && this._rs.destroyed) || !!(this._ws && this._ws.destroyed); }, set: function (v) { if (this._rs) this._rs.destroyed = v; if (this._ws) this._ws.destroyed = v; } }
    });
    Readable.prototype.setEncoding = function (enc) { var rs = this._rs; rs.decoder = decoder(enc); rs.encoding = enc; rs.buffer = rs.buffer.map(function (c) { return typeof c === 'string' ? c : rs.decoder.write(c); }); return this; };
    Readable.prototype.push = function (chunk, enc) {
      var rs = this._rs;
      rs.reading = false;
      if (chunk === null) { rs.ended = true; if (rs.decoder) { var rest = rs.decoder.end(); if (rest) { rs.buffer.push(rest); rs.length += rest.length; } } schedule(this); return false; }
      if (rs.ended) { this.emit('error', codeError(Error, 'ERR_STREAM_PUSH_AFTER_EOF', 'stream.push() after EOF')); return false; }
      if (!rs.objectMode) {
        if (typeof chunk === 'string') { if (!rs.decoder) chunk = Buffer.from(chunk, enc); }
        else if (!(chunk instanceof Uint8Array)) { this.emit('error', codeError(TypeError, 'ERR_INVALID_ARG_TYPE', 'The "chunk" argument must be of type string or an instance of Buffer or Uint8Array. Received ' + inspect(chunk))); return false; }
        else if (!Buffer.isBuffer(chunk)) chunk = Buffer.from(chunk);
        if (rs.decoder && typeof chunk !== 'string') chunk = rs.decoder.write(chunk);
        if (chunk.length === 0) return rs.length < rs.hwm;
      }
      rs.buffer.push(chunk); rs.length += rs.objectMode ? 1 : chunk.length;
      schedule(this);
      return rs.length < rs.hwm;
    };
    Readable.prototype.unshift = function (chunk) { var rs = this._rs; rs.buffer.unshift(chunk); rs.length += rs.objectMode ? 1 : chunk.length; };
    function schedule(self) {
      var rs = self._rs;
      if (rs.scheduled || rs.destroyed) return;
      rs.scheduled = true;
      nextTick(function () { rs.scheduled = false; pump(self); });
    }
    function pump(self) {
      var rs = self._rs;
      if (rs.destroyed) return;
      if (rs.flowing) {
        while (rs.flowing && rs.buffer.length) { var c = rs.buffer.shift(); rs.length -= rs.objectMode ? 1 : c.length; self.emit('data', c); if (rs.destroyed) return; }
        if (!rs.buffer.length && !rs.ended) { maybeRead(self); }
      } else if (rs.readableListening) {
        if (rs.buffer.length || rs.ended) self.emit('readable');
        if (!rs.buffer.length && !rs.ended) maybeRead(self);
      }
      if (rs.ended && !rs.buffer.length && !rs.endEmitted && (rs.flowing || rs.readableListening)) emitEnd(self);
    }
    function maybeRead(self) {
      var rs = self._rs;
      if (rs.reading || rs.ended || rs.destroyed) return;
      rs.reading = true;
      try { self._read(rs.hwm); } catch (e) { rs.reading = false; self.destroy(e); }
    }
    function emitEnd(self) {
      var rs = self._rs;
      if (rs.endEmitted) return;
      rs.endEmitted = true; self.readable = false;
      self.emit('end');
      if (self._ws && !self._ws.finished && self.allowHalfOpen === false) self.end();
      if (!self._ws && self._autoDestroy !== false) nextTick(function () { self.destroy(); });
    }
    Readable.prototype.read = function (n) {
      var rs = this._rs;
      if (!rs.buffer.length) { if (rs.ended) { if (!rs.endEmitted) nextTick(emitEnd, this); return null; } maybeRead(this); if (!rs.buffer.length) return null; }
      var out;
      if (rs.objectMode) { out = rs.buffer.shift(); rs.length -= 1; }
      else if (n === undefined || n >= rs.length) {
        out = typeof rs.buffer[0] === 'string' ? rs.buffer.join('') : (rs.buffer.length === 1 ? rs.buffer[0] : Buffer.concat(rs.buffer)); rs.buffer = []; rs.length = 0;
      } else {
        var all = typeof rs.buffer[0] === 'string' ? rs.buffer.join('') : Buffer.concat(rs.buffer);
        out = all.slice(0, n); var rest = all.slice(n); rs.buffer = [rest]; rs.length = rest.length;
      }
      if (rs.ended && !rs.buffer.length) nextTick(emitEnd, this); else if (!rs.ended) maybeRead(this);
      return out;
    };
    Readable.prototype.on = function (ev, fn) {
      EE.prototype.on.call(this, ev, fn);
      var rs = this._rs;
      if (ev === 'data') { if (rs.flowing !== false) this.resume(); }
      else if (ev === 'readable') { rs.readableListening = true; rs.flowing = false; schedule(this); }
      return this;
    };
    Readable.prototype.addListener = Readable.prototype.on;
    Readable.prototype.resume = function () { var rs = this._rs; rs.flowing = true; schedule(this); return this; };
    Readable.prototype.pause = function () { this._rs.flowing = false; return this; };
    Readable.prototype.isPaused = function () { return this._rs.flowing === false; };
    Readable.prototype.pipe = function (dest, opts) {
      var src = this, end = !opts || opts.end !== false;
      var ondata = function (chunk) { if (dest.write(chunk) === false) { src.pause(); dest.once('drain', function () { src.resume(); }); } };
      src.on('data', ondata);
      src._rs.pipes.push({ dest: dest, ondata: ondata });
      if (end) src.once('end', function () { dest.end(); });
      src.once('error', function (e) { /* pipe does not forward errors */ });
      dest.emit('pipe', src);
      return dest;
    };
    Readable.prototype.unpipe = function (dest) {
      var rs = this._rs, self = this;
      rs.pipes = rs.pipes.filter(function (p) { if (!dest || p.dest === dest) { self.removeListener('data', p.ondata); p.dest.emit('unpipe', self); return false; } return true; });
      return this;
    };
    Readable.prototype.destroy = function (err, cb) {
      var self = this, rs = this._rs || this._ws;
      var state = this._rs || {}, w = this._ws;
      if ((state.destroyed || (w && w.destroyed)) && !(state.destroyed === undefined)) { return this; }
      if (state.destroyed !== undefined) state.destroyed = true;
      if (w) w.destroyed = true;
      var done = function (e) {
        nextTick(function () { if (e) self.emit('error', e); self.emit('close'); if (cb) cb(e); });
      };
      if (typeof this._destroy === 'function') this._destroy(err || null, done); else done(err);
      return this;
    };
    Readable.prototype._destroy = function (err, cb) { cb(err); };
    Readable.prototype[Symbol.asyncIterator] = function () {
      var self = this, queue = [], waiting = null, done = false, error = null;
      self.on('data', function (c) { if (waiting) { var w = waiting; waiting = null; w.resolve({ value: c, done: false }); } else queue.push(c); });
      self.on('end', function () { done = true; if (waiting) { var w = waiting; waiting = null; w.resolve({ value: undefined, done: true }); } });
      self.on('error', function (e) { error = e; if (waiting) { var w = waiting; waiting = null; w.reject(e); } });
      return {
        next: function () {
          if (queue.length) return Promise.resolve({ value: queue.shift(), done: false });
          if (error) return Promise.reject(error);
          if (done) return Promise.resolve({ value: undefined, done: true });
          return new Promise(function (resolve, reject) { waiting = { resolve: resolve, reject: reject }; });
        },
        return: function () { self.destroy(); return Promise.resolve({ value: undefined, done: true }); },
        [Symbol.asyncIterator]: function () { return this; }
      };
    };
    Readable.from = function (iterable, opts) {
      var it = iterable[Symbol.asyncIterator] ? iterable[Symbol.asyncIterator]() : iterable[Symbol.iterator] ? iterable[Symbol.iterator]() : null;
      if (typeof iterable === 'string' || iterable instanceof Uint8Array) { var one = iterable; it = [one][Symbol.iterator](); }
      if (!it) throw codeError(TypeError, 'ERR_INVALID_ARG_TYPE', 'The "iterable" argument must be an instance of Iterable. Received ' + inspect(iterable));
      var r = new Readable(Object.assign({ objectMode: true, highWaterMark: 1 }, opts));
      var busy = false;
      r._read = function () {
        if (busy) return; busy = true;
        Promise.resolve(it.next()).then(function (res) {
          busy = false;
          if (res.done) r.push(null); else Promise.resolve(res.value).then(function (v) { r.push(v === null ? undefined : v); }, function (e) { r.destroy(e); });
        }, function (e) { busy = false; r.destroy(e); });
      };
      return r;
    };
    ['map', 'filter'].forEach(function (name) {
      Readable.prototype[name] = function (fn) {
        var src = this;
        return Readable.from((async function* () { for await (var c of src) { if (name === 'map') yield await fn(c); else if (await fn(c)) yield c; } })());
      };
    });
    Readable.prototype.toArray = async function () { var out = []; for await (var c of this) out.push(c); return out; };

    /* ---------------- Writable ---------------- */
    function Writable(opts) {
      if (!(this instanceof Writable) && !(this instanceof Duplex)) return new Writable(opts);
      EE.call(this);
      opts = opts || {};
      var om = !!(opts.objectMode || opts.writableObjectMode);
      this._ws = { objectMode: om, hwm: opts.highWaterMark !== undefined ? opts.highWaterMark : (opts.writableHighWaterMark !== undefined ? opts.writableHighWaterMark : (om ? 16 : 16384)), length: 0, writing: false, queue: [], ended: false, finished: false, destroyed: false, needDrain: false, decode: opts.decodeStrings !== false, defaultEnc: opts.defaultEncoding || 'utf8', finalCalled: false, corked: 0 };
      this.writable = true;
      if (typeof opts.write === 'function') this._write = opts.write;
      if (typeof opts.writev === 'function') this._writev = opts.writev;
      if (typeof opts.final === 'function') this._final = opts.final;
      if (typeof opts.destroy === 'function') this._destroy = opts.destroy;
    }
    inherits(Writable, Stream);
    Writable.prototype._write = function () { throw codeError(Error, 'ERR_METHOD_NOT_IMPLEMENTED', 'The _write() method is not implemented'); };
    Object.defineProperties(Writable.prototype, {
      writableLength: { get: function () { return this._ws.length; } },
      writableEnded: { get: function () { return this._ws.ended; } },
      writableFinished: { get: function () { return this._ws.finished; } },
      writableHighWaterMark: { get: function () { return this._ws.hwm; } },
      writableObjectMode: { get: function () { return this._ws.objectMode; } },
      writableNeedDrain: { get: function () { return this._ws.needDrain; } }
    });
    Writable.prototype.write = function (chunk, enc, cb) {
      var ws = this._ws;
      if (typeof enc === 'function') { cb = enc; enc = undefined; }
      if (ws.ended) { var er = codeError(Error, 'ERR_STREAM_WRITE_AFTER_END', 'write after end'); nextTick(cb || function () { }, er); nextTick(function (s) { s.emit('error', er); }, this); return false; }
      if (chunk === null) throw codeError(TypeError, 'ERR_STREAM_NULL_VALUES', 'May not write null values to stream');
      if (!ws.objectMode) {
        if (typeof chunk === 'string') { if (ws.decode) { chunk = Buffer.from(chunk, enc || ws.defaultEnc); enc = 'buffer'; } else enc = enc || ws.defaultEnc; }
        else if (chunk instanceof Uint8Array) { if (!Buffer.isBuffer(chunk)) chunk = Buffer.from(chunk); enc = 'buffer'; }
        else throw codeError(TypeError, 'ERR_INVALID_ARG_TYPE', 'The "chunk" argument must be of type string or an instance of Buffer, TypedArray, or DataView. Received ' + inspect(chunk));
      }
      var len = ws.objectMode ? 1 : chunk.length;
      ws.length += len;
      var ok = ws.length < ws.hwm;
      if (!ok) ws.needDrain = true;
      ws.queue.push({ chunk: chunk, enc: enc || 'utf8', cb: cb, len: len });
      if (!ws.writing && !ws.corked) doWrite(this);
      return ok;
    };
    function doWrite(self) {
      var ws = self._ws;
      if (ws.writing || ws.destroyed) return;
      var item = ws.queue.shift();
      if (!item) { maybeFinish(self); return; }
      ws.writing = true;
      var sync = true;
      var onwrite = function (err) {
        var run = function () {
          ws.writing = false; ws.length -= item.len;
          if (err) { if (item.cb) item.cb(err); self.destroy(err); return; }
          if (item.cb) item.cb(null);
          if (ws.queue.length) doWrite(self);
          else { if (ws.needDrain && ws.length === 0 && !ws.ended) { ws.needDrain = false; self.emit('drain'); } maybeFinish(self); }
        };
        if (sync) nextTick(run); else run();
      };
      try { self._write(item.chunk, item.enc, onwrite); } catch (e) { onwrite(e); }
      sync = false;
    }
    function maybeFinish(self) {
      var ws = self._ws;
      if (!ws.ended || ws.writing || ws.queue.length || ws.finished || ws.finalCalled) return;
      ws.finalCalled = true;
      var fin = function (err) {
        if (err) { self.destroy(err); return; }
        ws.finished = true; self.writable = false;
        nextTick(function () { self.emit('finish'); if (!self._rs && self._autoDestroy !== false) self.destroy(); else if (self._rs && self._rs.endEmitted) self.destroy(); });
      };
      if (typeof self._final === 'function') { try { self._final(fin); } catch (e) { fin(e); } } else fin();
    }
    Writable.prototype.end = function (chunk, enc, cb) {
      var ws = this._ws;
      if (typeof chunk === 'function') { cb = chunk; chunk = undefined; enc = undefined; } else if (typeof enc === 'function') { cb = enc; enc = undefined; }
      if (chunk !== undefined && chunk !== null) this.write(chunk, enc);
      ws.ended = true; ws.corked = 0;
      if (cb) this.once('finish', cb);
      if (!ws.writing) { if (ws.queue.length) doWrite(this); else maybeFinish(this); }
      return this;
    };
    Writable.prototype.cork = function () { this._ws.corked++; };
    Writable.prototype.uncork = function () { var ws = this._ws; if (ws.corked) ws.corked--; if (!ws.corked && !ws.writing) doWrite(this); };
    Writable.prototype.setDefaultEncoding = function (e) { this._ws.defaultEnc = e; return this; };
    Writable.prototype.destroy = Readable.prototype.destroy;
    Writable.prototype._destroy = function (err, cb) { cb(err); };

    /* ---------------- Duplex / Transform / PassThrough ---------------- */
    function Duplex(opts) {
      if (!(this instanceof Duplex)) return new Duplex(opts);
      Readable.call(this, opts); Writable.call(this, opts);
      this.allowHalfOpen = !opts || opts.allowHalfOpen !== false;
    }
    inherits(Duplex, Readable);
    Object.getOwnPropertyNames(Writable.prototype).forEach(function (k) {
      if (k === 'constructor' || k === 'destroy' || k === '_destroy') return;
      Object.defineProperty(Duplex.prototype, k, Object.getOwnPropertyDescriptor(Writable.prototype, k));
    });
    function Transform(opts) {
      if (!(this instanceof Transform)) return new Transform(opts);
      Duplex.call(this, opts);
      opts = opts || {};
      if (typeof opts.transform === 'function') this._transform = opts.transform;
      if (typeof opts.flush === 'function') this._flush = opts.flush;
    }
    inherits(Transform, Duplex);
    Transform.prototype._transform = function () { throw codeError(Error, 'ERR_METHOD_NOT_IMPLEMENTED', 'The _transform() method is not implemented'); };
    Transform.prototype._write = function (chunk, enc, cb) {
      var self = this;
      this._transform(chunk, enc, function (err, data) { if (err) return cb(err); if (data !== undefined && data !== null) self.push(data); cb(); });
    };
    Transform.prototype._read = function () { };
    Transform.prototype._final = function (cb) {
      var self = this;
      if (typeof this._flush === 'function') this._flush(function (err, data) { if (err) return cb(err); if (data !== undefined && data !== null) self.push(data); self.push(null); cb(); });
      else { this.push(null); cb(); }
    };
    function PassThrough(opts) { if (!(this instanceof PassThrough)) return new PassThrough(opts); Transform.call(this, opts); }
    inherits(PassThrough, Transform);
    PassThrough.prototype._transform = function (c, e, cb) { cb(null, c); };

    /* ---------------- helpers ---------------- */
    function finished(stream, opts, cb) {
      if (typeof opts === 'function') { cb = opts; opts = {}; }
      var called = false, done = function (e) { if (called) return; called = true; cb(e); };
      var needR = stream._rs && stream.readable !== false, needW = stream._ws && stream.writable !== false;
      var gotR = !needR, gotW = !needW;
      stream.on('error', done);
      stream.on('end', function () { gotR = true; if (gotW) done(); });
      stream.on('finish', function () { gotW = true; if (gotR) done(); });
      stream.on('close', function () { if (!(gotR && gotW)) done(codeError(Error, 'ERR_STREAM_PREMATURE_CLOSE', 'Premature close')); });
      return function () { };
    }
    function pipeline() {
      var streams = Array.prototype.slice.call(arguments), cb = typeof streams[streams.length - 1] === 'function' ? streams.pop() : null;
      if (streams.length === 1 && Array.isArray(streams[0])) streams = streams[0];
      var consumerPromise = null, mapped = [], fromFn = [];
      streams.forEach(function (s, i) {
        if (typeof s === 'function') {
          // a function step receives the previous step as an async iterable and returns an iterable (transform) or a promise (final consumer)
          var out = s(i > 0 ? mapped[i - 1] : undefined);
          if (out && typeof out.then === 'function' && !out[Symbol.asyncIterator]) { consumerPromise = out; mapped.push(null); fromFn.push(true); return; }
          mapped.push(Readable.from(out)); fromFn.push(true); return;
        }
        if (s && !s._rs && !s._ws && (s[Symbol.iterator] || s[Symbol.asyncIterator])) { mapped.push(Readable.from(s)); fromFn.push(false); return; }
        mapped.push(s); fromFn.push(false);
      });
      var keep = [];
      mapped.forEach(function (s, i) { if (s !== null) keep.push({ s: s, consumed: fromFn[i] && i > 0 }); });
      streams = keep.map(function (k) { return k.s; });
      var consumedFlags = keep.map(function (k) { return k.consumed; });
      var finishedOnce = false;
      var done = function (err) { if (finishedOnce) return; finishedOnce = true; if (err) streams.forEach(function (s) { if (s.destroy && !s.destroyed) s.destroy(); }); if (cb) cb(err); };
      streams.forEach(function (s, i) { s.on('error', done); if (i < streams.length - 1 && !consumedFlags[i + 1]) s.pipe(streams[i + 1]); });
      var last = streams[streams.length - 1];
      if (consumerPromise) { consumerPromise.then(function () { done(); }, done); return last; }
      if (last._ws) last.on('finish', function () { done(); }); else last.on('end', function () { done(); });
      return last;
    }
    var promises = {
      pipeline: function () { var a = Array.prototype.slice.call(arguments); return new Promise(function (res, rej) { a.push(function (e) { e ? rej(e) : res(); }); pipeline.apply(null, a); }); },
      finished: function (s, o) { return new Promise(function (res, rej) { finished(s, o || {}, function (e) { e ? rej(e) : res(); }); }); }
    };
    Stream.Stream = Stream; Stream.Readable = Readable; Stream.Writable = Writable; Stream.Duplex = Duplex; Stream.Transform = Transform; Stream.PassThrough = PassThrough;
    Stream.pipeline = pipeline; Stream.finished = finished; Stream.promises = promises;
    module.exports = Stream;
  });
  pg.define('stream/promises', function (require) { return require('stream').promises; });

  /* ------------------------------------------------------------------ fs (virtual, in memory) */
  var vfs = new Map();
  var fdTable = new Map(), nextFd = 3;
  var CWD = '/app';
  function vpath(p) {
    if (p instanceof URL) p = decodeURIComponent(p.pathname);
    if (Buffer.isBuffer(p)) p = p.toString();
    if (typeof p !== 'string') throw codeError(TypeError, 'ERR_INVALID_ARG_TYPE', 'The "path" argument must be of type string or an instance of Buffer or URL. Received ' + inspect(p));
    return pg.require('path').resolve(CWD, p);
  }
  var ERRNO = { ENOENT: [-2, 'no such file or directory'], EEXIST: [-17, 'file already exists'], ENOTDIR: [-20, 'not a directory'], EISDIR: [-21, 'illegal operation on a directory'], ENOTEMPTY: [-39, 'directory not empty'], EACCES: [-13, 'permission denied'], EBADF: [-9, 'bad file descriptor'], EINVAL: [-22, 'invalid argument'] };
  function fsError(code, syscall, path, dest) {
    var info = ERRNO[code];
    var e = new Error(code + ': ' + info[1] + ', ' + syscall + (path !== undefined ? " '" + path + "'" : '') + (dest !== undefined ? " -> '" + dest + "'" : ''));
    e.errno = info[0]; e.code = code; e.syscall = syscall; if (path !== undefined) e.path = path; if (dest !== undefined) e.dest = dest;
    return e;
  }
  function mkdirs(abs) {
    var parts = abs.split('/').filter(Boolean), cur = '', created;
    vfs.set('/', vfs.get('/') || { type: 'dir', mtime: Date.now() });
    parts.forEach(function (p) {
      cur += '/' + p;
      var n = vfs.get(cur);
      if (!n) { vfs.set(cur, { type: 'dir', mtime: Date.now() }); if (!created) created = cur; }
      else if (n.type !== 'dir') throw fsError('ENOTDIR', 'mkdir', cur);
    });
    return created;
  }
  function parentOf(abs) { var i = abs.lastIndexOf('/'); return i <= 0 ? '/' : abs.slice(0, i); }
  function getNode(userPath, syscall) {
    var abs = vpath(userPath), n = vfs.get(abs);
    if (!n) throw fsError('ENOENT', syscall, String(userPath));
    return n;
  }
  function toBuf(data, enc) { if (typeof data === 'string') return Buffer.from(data, enc); if (data instanceof Uint8Array) return Buffer.from(data); throw codeError(TypeError, 'ERR_INVALID_ARG_TYPE', 'The "data" argument must be of type string or an instance of Buffer, TypedArray, or DataView. Received ' + inspect(data)); }
  function optsOf(o, def) { if (typeof o === 'string') return Object.assign({}, def, { encoding: o }); return Object.assign({}, def, o || {}); }
  function Stats(n) {
    this.dev = 2049; this.mode = n.type === 'dir' ? 16877 : 33188; this.nlink = 1; this.uid = 1000; this.gid = 1000; this.rdev = 0; this.blksize = 4096; this.ino = 1;
    this.size = n.type === 'dir' ? 4096 : n.data.length; this.blocks = Math.ceil(this.size / 512);
    this.atimeMs = this.mtimeMs = this.ctimeMs = this.birthtimeMs = n.mtime;
    this.atime = this.mtime = this.ctime = this.birthtime = new Date(n.mtime);
    Object.defineProperty(this, '_t', { value: n.type });
  }
  Stats.prototype.isFile = function () { return this._t === 'file'; };
  Stats.prototype.isDirectory = function () { return this._t === 'dir'; };
  Stats.prototype.isSymbolicLink = function () { return false; };
  Stats.prototype.isFIFO = Stats.prototype.isSocket = Stats.prototype.isBlockDevice = Stats.prototype.isCharacterDevice = function () { return false; };
  function Dirent(name, n) { this.name = name; this.path = '/'; Object.defineProperty(this, '_t', { value: n.type }); }
  Dirent.prototype.isFile = function () { return this._t === 'file'; };
  Dirent.prototype.isDirectory = function () { return this._t === 'dir'; };
  Dirent.prototype.isSymbolicLink = function () { return false; };

  function children(abs) {
    var prefix = abs === '/' ? '/' : abs + '/', out = [];
    vfs.forEach(function (n, p) { if (p !== abs && p.indexOf(prefix) === 0 && p.indexOf('/', prefix.length) === -1) out.push(p.slice(prefix.length)); });
    return out.sort();
  }
  function descendants(abs) { var prefix = abs + '/', out = []; vfs.forEach(function (n, p) { if (p.indexOf(prefix) === 0) out.push(p); }); return out; }

  pg.hooks.beforeRun.push(function () {
    vfs.clear(); fdTable.clear(); nextFd = 3; mkdirs('/app'); mkdirs('/tmp'); mkdirs('/home/learner');
    Object.keys(pg.files).forEach(function (name) {
      var abs = '/app/' + name; mkdirs(parentOf(abs));
      vfs.set(abs, { type: 'file', data: Buffer.from(String(pg.files[name])), mtime: Date.now() });
    });
  });

  var sync = {
    existsSync: function (p) { try { return vfs.has(vpath(p)); } catch (e) { return false; } },
    readFileSync: function (p, o) {
      o = optsOf(o, {});
      if (typeof p === 'number') { var f = fdTable.get(p); if (!f) throw fsError('EBADF', 'read'); p = f.path; }
      var n = getNode(p, 'open');
      if (n.type === 'dir') throw fsError('EISDIR', 'read');
      var b = Buffer.from(n.data);
      return o.encoding ? b.toString(o.encoding) : b;
    },
    writeFileSync: function (p, data, o) {
      o = optsOf(o, { flag: 'w' });
      var abs = typeof p === 'number' ? fdTable.get(p).path : vpath(p);
      var par = vfs.get(parentOf(abs));
      if (!par) throw fsError('ENOENT', 'open', String(p));
      var ex = vfs.get(abs);
      if (ex && ex.type === 'dir') throw fsError('EISDIR', 'open', String(p));
      var buf = toBuf(data, o.encoding);
      if (/^a/.test(o.flag) && ex) { var merged = Buffer.concat([ex.data, buf]); vfs.set(abs, { type: 'file', data: merged, mtime: Date.now() }); }
      else if (/x/.test(o.flag) && ex) throw fsError('EEXIST', 'open', String(p));
      else vfs.set(abs, { type: 'file', data: buf, mtime: Date.now() });
    },
    appendFileSync: function (p, data, o) { o = optsOf(o, {}); sync.writeFileSync(p, data, Object.assign({}, o, { flag: 'a' })); },
    mkdirSync: function (p, o) {
      var abs = vpath(p), rec = o && typeof o === 'object' && o.recursive;
      if (vfs.has(abs)) { if (rec && vfs.get(abs).type === 'dir') return undefined; throw fsError('EEXIST', 'mkdir', String(p)); }
      if (!rec && !vfs.has(parentOf(abs))) throw fsError('ENOENT', 'mkdir', String(p));
      return rec ? mkdirs(abs) : (vfs.set(abs, { type: 'dir', mtime: Date.now() }), undefined);
    },
    readdirSync: function (p, o) {
      o = optsOf(o, {});
      var abs = vpath(p), n = vfs.get(abs);
      if (!n) throw fsError('ENOENT', 'scandir', String(p));
      if (n.type !== 'dir') throw fsError('ENOTDIR', 'scandir', String(p));
      var names = children(abs);
      if (o.recursive) { names = descendants(abs).map(function (d) { return d.slice(abs.length + 1); }).sort(); }
      if (o.withFileTypes) return names.map(function (nm) { var d = new Dirent(nm.split('/').pop(), vfs.get(abs + '/' + nm)); d.path = abs; return d; });
      return names;
    },
    statSync: function (p, o) { var abs = vpath(p), n = vfs.get(abs); if (!n) { if (o && o.throwIfNoEntry === false) return undefined; throw fsError('ENOENT', 'stat', String(p)); } return new Stats(n); },
    unlinkSync: function (p) { var abs = vpath(p), n = vfs.get(abs); if (!n) throw fsError('ENOENT', 'unlink', String(p)); if (n.type === 'dir') throw fsError('EISDIR', 'unlink', String(p)); vfs.delete(abs); },
    rmdirSync: function (p, o) {
      var abs = vpath(p), n = vfs.get(abs);
      if (!n) throw fsError('ENOENT', 'rmdir', String(p));
      if (n.type !== 'dir') throw fsError('ENOTDIR', 'rmdir', String(p));
      if (children(abs).length && !(o && o.recursive)) throw fsError('ENOTEMPTY', 'rmdir', String(p));
      descendants(abs).forEach(function (d) { vfs.delete(d); }); vfs.delete(abs);
    },
    rmSync: function (p, o) {
      o = o || {}; var abs = vpath(p), n = vfs.get(abs);
      if (!n) { if (o.force) return; throw fsError('ENOENT', 'rm', String(p)); }
      if (n.type === 'dir') { if (!o.recursive) { var e = new Error('Path is a directory: rm returned EISDIR (is a directory) ' + p); e.code = 'ERR_FS_EISDIR'; throw e; } descendants(abs).forEach(function (d) { vfs.delete(d); }); }
      vfs.delete(abs);
    },
    renameSync: function (a, b) {
      var from = vpath(a), to = vpath(b), n = vfs.get(from);
      if (!n) throw fsError('ENOENT', 'rename', String(a), String(b));
      if (!vfs.has(parentOf(to))) throw fsError('ENOENT', 'rename', String(a), String(b));
      var moved = [[from, to]].concat(descendants(from).map(function (d) { return [d, to + d.slice(from.length)]; }));
      moved.forEach(function (m) { vfs.set(m[1], vfs.get(m[0])); }); moved.forEach(function (m) { if (m[0] !== m[1]) vfs.delete(m[0]); });
    },
    copyFileSync: function (a, b, mode) {
      var n = getNode(a, 'copyfile'), to = vpath(b);
      if (n.type === 'dir') throw fsError('EISDIR', 'copyfile', String(a), String(b));
      if (mode === 1 && vfs.has(to)) throw fsError('EEXIST', 'copyfile', String(a), String(b));
      vfs.set(to, { type: 'file', data: Buffer.from(n.data), mtime: Date.now() });
    },
    cpSync: function (a, b, o) {
      var from = vpath(a), n = vfs.get(from); if (!n) throw fsError('ENOENT', 'cp', String(a));
      if (n.type === 'file') return sync.copyFileSync(a, b);
      if (!(o && o.recursive)) { var e = new Error('Recursive option is required to copy a directory'); e.code = 'ERR_FS_EISDIR'; throw e; }
      mkdirs(vpath(b)); descendants(from).forEach(function (d) { var t = vpath(b) + d.slice(from.length), x = vfs.get(d); vfs.set(t, x.type === 'dir' ? { type: 'dir', mtime: Date.now() } : { type: 'file', data: Buffer.from(x.data), mtime: Date.now() }); });
    },
    accessSync: function (p) { getNode(p, 'access'); },
    truncateSync: function (p, len) { var n = getNode(p, 'open'); n.data = Buffer.from(n.data.subarray(0, len || 0)); n.mtime = Date.now(); },
    realpathSync: function (p) { getNode(p, 'realpath'); return vpath(p); },
    mkdtempSync: function (prefix) { var abs = vpath(prefix + Math.random().toString(36).slice(2, 8)); mkdirs(abs); return abs; },
    utimesSync: function () { },
    chmodSync: function () { },
    openSync: function (p, flags) {
      flags = flags || 'r'; var abs = vpath(p);
      if (/^r/.test(flags) && !vfs.has(abs)) throw fsError('ENOENT', 'open', String(p));
      if (/^[wa]/.test(flags)) { if (!vfs.has(abs) || /^w/.test(flags)) sync.writeFileSync(p, '', { flag: 'w' }); }
      var fd = nextFd++; fdTable.set(fd, { path: abs, flags: flags, pos: 0 }); return fd;
    },
    closeSync: function (fd) { if (!fdTable.delete(fd)) throw fsError('EBADF', 'close'); },
    readSync: function (fd, buffer, offset, length, position) {
      var f = fdTable.get(fd); if (!f) throw fsError('EBADF', 'read');
      offset = offset || 0; length = length === undefined ? buffer.length - offset : length;
      var n = vfs.get(f.path), pos = position === undefined || position === null ? f.pos : position;
      var slice = n.data.subarray(pos, pos + length); buffer.set(slice, offset); if (position === undefined || position === null) f.pos += slice.length; return slice.length;
    },
    writeSync: function (fd, data, a, b) {
      var f = fdTable.get(fd); if (!f) throw fsError('EBADF', 'write');
      var buf = typeof data === 'string' ? Buffer.from(data) : Buffer.from(data.subarray(a || 0, (a || 0) + (b === undefined ? data.length : b)));
      var n = vfs.get(f.path), cur = n.data;
      var pos = /^a/.test(f.flags) ? cur.length : f.pos;
      var out = Buffer.alloc(Math.max(cur.length, pos + buf.length)); out.set(cur); out.set(buf, pos);
      vfs.set(f.path, { type: 'file', data: out, mtime: Date.now() }); f.pos = pos + buf.length; return buf.length;
    },
    fstatSync: function (fd) { var f = fdTable.get(fd); if (!f) throw fsError('EBADF', 'fstat'); return new Stats(vfs.get(f.path)); }
  };
  sync.lstatSync = sync.statSync; sync.existsSync.promisify = undefined;

  pg.define('fs', function (require, module) {
    var fs = Object.assign({}, sync);
    var EE = require('events');
    var stream = require('stream');
    function asyncify(name, fn) {
      return function () {
        var args = Array.prototype.slice.call(arguments), cb = args.pop();
        if (typeof cb !== 'function') throw codeError(TypeError, 'ERR_INVALID_ARG_TYPE', 'The "cb" argument must be of type function. Received ' + inspect(cb));
        G.setImmediate(function () { var res, err = null; try { res = fn.apply(null, args); } catch (e) { err = e; } if (err) cb(err); else cb(null, res); });
      };
    }
    var promises = {};
    Object.keys(sync).forEach(function (k) {
      if (k === 'existsSync') return;
      var base = k.replace(/Sync$/, '');
      fs[base] = asyncify(base, sync[k]);
      promises[base] = function () { var args = arguments; return new Promise(function (resolve, reject) { G.setImmediate(function () { try { resolve(sync[k].apply(null, args)); } catch (e) { reject(e); } }); }); };
    });
    fs.exists = function (p, cb) { G.setImmediate(function () { cb(sync.existsSync(p)); }); };
    fs.access = asyncify('access', sync.accessSync);
    fs.read = function (fd, buffer, offset, length, position, cb) { G.setImmediate(function () { try { var n = sync.readSync(fd, buffer, offset, length, position); cb(null, n, buffer); } catch (e) { cb(e); } }); };
    fs.write = function (fd, data) { var args = Array.prototype.slice.call(arguments), cb = args.pop(); G.setImmediate(function () { try { cb(null, sync.writeSync.apply(null, args), data); } catch (e) { cb(e); } }); };
    promises.open = function (p, flags) { return new Promise(function (resolve, reject) { G.setImmediate(function () { try { var fd = sync.openSync(p, flags); resolve({ fd: fd, readFile: function (o) { return promises.readFile(fdTable.get(fd).path, o); }, writeFile: function (d, o) { return promises.writeFile(fdTable.get(fd).path, d, o); }, appendFile: function (d, o) { return promises.appendFile(fdTable.get(fd).path, d, o); }, stat: function () { return promises.stat(fdTable.get(fd).path); }, close: function () { sync.closeSync(fd); return Promise.resolve(); } }); } catch (e) { reject(e); } }); }); };
    promises.constants = fs.constants = { F_OK: 0, R_OK: 4, W_OK: 2, X_OK: 1, COPYFILE_EXCL: 1 };
    fs.promises = promises;
    fs.Stats = Stats; fs.Dirent = Dirent;
    fs.createReadStream = function (p, o) {
      o = optsOf(o, {});
      var r = new stream.Readable({ highWaterMark: o.highWaterMark || 65536, encoding: o.encoding });
      r.path = String(p); r.bytesRead = 0;
      var buf = null, pos = 0, end = null;
      r._read = function (size) {
        var self = this;
        if (buf === null) {
          G.setImmediate(function () {
            try { var n = getNode(p, 'open'); if (n.type === 'dir') throw fsError('EISDIR', 'read'); buf = n.data; pos = o.start || 0; end = o.end === undefined ? buf.length : Math.min(buf.length, o.end + 1); self.emit('open', 3); self.emit('ready'); push(self, size); }
            catch (e) { self.destroy(e); }
          });
        } else push(self, size);
      };
      function push(self, size) {
        if (pos >= end) { self.push(null); return; }
        var chunk = Buffer.from(buf.subarray(pos, Math.min(end, pos + (o.highWaterMark || 65536)))); pos += chunk.length; self.bytesRead += chunk.length; self.push(chunk);
      }
      return r;
    };
    fs.createWriteStream = function (p, o) {
      o = optsOf(o, { flags: 'w' });
      var opened = false, ws;
      ws = new stream.Writable({
        write: function (chunk, enc, cb) {
          try {
            if (!opened) { opened = true; var par = vfs.get(parentOf(vpath(p))); if (!par) throw fsError('ENOENT', 'open', String(p)); if (!/^a/.test(o.flags)) sync.writeFileSync(p, ''); ws.emit('open', 3); ws.emit('ready'); }
            sync.appendFileSync(p, chunk); ws.bytesWritten += chunk.length; G.setImmediate(cb);
          } catch (e) { cb(e); }
        },
        final: function (cb) { try { if (!opened) { sync.writeFileSync(p, '', { flag: /^a/.test(o.flags) ? 'a' : 'w' }); } cb(); } catch (e) { cb(e); } }
      });
      ws.path = String(p); ws.bytesWritten = 0;
      return ws;
    };
    fs.watch = fs.watchFile = function () { var w = new EE(); w.close = function () { }; w.unref = function () { return w; }; return w; };
    fs.unwatchFile = function () { };
    return fs;
  });
  pg.define('fs/promises', function (require) { return require('fs').promises; });

  /* ------------------------------------------------------------------ stdin + readline */
  var stdinWaiting = false, stdinObj = null, stdinEnded = false;
  function getStdin() {
    if (stdinObj) return stdinObj;
    var stream = pg.require('stream');
    stdinObj = new stream.Readable({ read: function () { if (stdinEnded) { return; } if (!stdinWaiting) { stdinWaiting = true; pg.keepAlive(); if (pg.flushOut) pg.flushOut(); pg.send({ type: 'stdin-wait' }); } } });
    stdinObj.isTTY = false; stdinObj.fd = 0; stdinObj.setRawMode = function () { return stdinObj; };
    stdinObj.setEncoding('utf8');
    return stdinObj;
  }
  function stopWaiting() { if (stdinWaiting) { stdinWaiting = false; pg.release(); } }
  pg.handlers.stdin = function (msg) { var s = getStdin(); stopWaiting(); s.push(String(msg.text) + '\n'); };
  pg.handlers['stdin-end'] = function () { var s = getStdin(); stopWaiting(); stdinEnded = true; s.push(null); };
  pg.hooks.beforeRun.push(function () { Object.defineProperty(pg.require('process'), 'stdin', { configurable: true, get: getStdin }); });

  pg.define('readline', function (require, module) {
    var EE = require('events');
    function Interface(input, output, completer, terminal) {
      EE.call(this);
      var o = input && input.input !== undefined ? input : { input: input, output: output };
      this.input = o.input; this.output = o.output; this.terminal = false; this.line = ''; this.closed = false; this._prompt = o.prompt !== undefined ? o.prompt : '> ';
      this._buf = ''; this._question = null; this._paused = false; this._lines = []; this._history = [];
      var self = this;
      this._ondata = function (d) {
        self._buf += typeof d === 'string' ? d : Buffer.from(d).toString('utf8');
        var parts = self._buf.split(/\r\n|\n|\r/); self._buf = parts.pop();
        parts.forEach(function (l) { self._online(l); });
      };
      this._onend = function () { if (self._buf.length) { var l = self._buf; self._buf = ''; self._online(l); } self.close(); };
      if (this.input) { if (this.input.setEncoding && this.input === stdinObj) { /* already utf8 */ } this.input.on('data', this._ondata); this.input.on('end', this._onend); }
      this._ref = false;
    }
    Object.setPrototypeOf(Interface.prototype, EE.prototype);
    Interface.prototype._online = function (l) {
      if (this.closed) return;
      if (this._question) { var q = this._question; this._question = null; q(l); return; }
      this.line = '';
      this.emit('line', l);
    };
    Interface.prototype.setPrompt = function (p) { this._prompt = p; };
    Interface.prototype.getPrompt = function () { return this._prompt; };
    Interface.prototype.prompt = function () { if (this.output && this.output.write) this.output.write(this._prompt); };
    Interface.prototype.question = function (query, opts, cb) {
      if (typeof opts === 'function') cb = opts;
      if (this.closed) { var e = new Error('readline was closed'); e.code = 'ERR_USE_AFTER_CLOSE'; throw e; }
      if (this.output && this.output.write) this.output.write(query);
      else pg.process_write && pg.process_write(query);
      var self = this;
      this._question = function (a) { if (self.output && self.output.write && self.output === pg.require('process').stdout) { /* the UI echoes typed text itself */ } cb(a); };
      if (this._paused) this.resume();
    };
    Interface.prototype.write = function (d) { this._ondata(String(d)); };
    Interface.prototype.pause = function () { this._paused = true; if (this.input && this.input.pause) this.input.pause(); this.emit('pause'); return this; };
    Interface.prototype.resume = function () { this._paused = false; if (this.input && this.input.resume) this.input.resume(); this.emit('resume'); return this; };
    Interface.prototype.close = function () {
      if (this.closed) return; this.closed = true;
      if (this.input) { this.input.removeListener('data', this._ondata); this.input.removeListener('end', this._onend); if (this.input === stdinObj) { stdinObj.pause(); stopWaiting(); } }
      this.emit('close');
    };
    Interface.prototype[Symbol.asyncIterator] = function () {
      var self = this, queue = [], waiting = null, done = false;
      this.on('line', function (l) { if (waiting) { var w = waiting; waiting = null; w({ value: l, done: false }); } else queue.push(l); });
      this.on('close', function () { done = true; if (waiting) { var w = waiting; waiting = null; w({ value: undefined, done: true }); } });
      return { next: function () { if (queue.length) return Promise.resolve({ value: queue.shift(), done: false }); if (done) return Promise.resolve({ value: undefined, done: true }); return new Promise(function (r) { waiting = r; }); }, return: function () { self.close(); return Promise.resolve({ done: true }); }, [Symbol.asyncIterator]: function () { return this; } };
    };
    Interface.prototype.getCursorPos = function () { return { rows: 0, cols: 0 }; };
    function createInterface(a, b) { return new Interface(a, b); }
    function PromisesInterface() { Interface.apply(this, arguments); }
    Object.setPrototypeOf(PromisesInterface.prototype, Interface.prototype);
    PromisesInterface.prototype.question = function (query, opts) { var self = this; return new Promise(function (resolve) { Interface.prototype.question.call(self, query, resolve); }); };
    var noop = function (s, cb) { if (typeof cb === 'function') cb(); return true; };
    module.exports = { Interface: Interface, createInterface: createInterface, clearLine: noop, clearScreenDown: noop, cursorTo: noop, moveCursor: noop, emitKeypressEvents: function () { }, promises: { Interface: PromisesInterface, createInterface: function (a, b) { return new PromisesInterface(a, b); } } };
  });
  pg.define('readline/promises', function (require) { return require('readline').promises; });

  /* ------------------------------------------------------------------ virtual network: http, https, fetch */
  var STATUS_CODES = { 100: 'Continue', 101: 'Switching Protocols', 200: 'OK', 201: 'Created', 202: 'Accepted', 203: 'Non-Authoritative Information', 204: 'No Content', 205: 'Reset Content', 206: 'Partial Content', 300: 'Multiple Choices', 301: 'Moved Permanently', 302: 'Found', 303: 'See Other', 304: 'Not Modified', 307: 'Temporary Redirect', 308: 'Permanent Redirect', 400: 'Bad Request', 401: 'Unauthorized', 402: 'Payment Required', 403: 'Forbidden', 404: 'Not Found', 405: 'Method Not Allowed', 406: 'Not Acceptable', 407: 'Proxy Authentication Required', 408: 'Request Timeout', 409: 'Conflict', 410: 'Gone', 411: 'Length Required', 412: 'Precondition Failed', 413: 'Payload Too Large', 414: 'URI Too Long', 415: 'Unsupported Media Type', 416: 'Range Not Satisfiable', 417: 'Expectation Failed', 418: "I'm a Teapot", 421: 'Misdirected Request', 422: 'Unprocessable Entity', 423: 'Locked', 424: 'Failed Dependency', 425: 'Too Early', 426: 'Upgrade Required', 428: 'Precondition Required', 429: 'Too Many Requests', 431: 'Request Header Fields Too Large', 451: 'Unavailable For Legal Reasons', 500: 'Internal Server Error', 501: 'Not Implemented', 502: 'Bad Gateway', 503: 'Service Unavailable', 504: 'Gateway Timeout', 505: 'HTTP Version Not Supported' };
  var METHODS = ['ACL', 'BIND', 'CHECKOUT', 'CONNECT', 'COPY', 'DELETE', 'GET', 'HEAD', 'LINK', 'LOCK', 'M-SEARCH', 'MERGE', 'MKACTIVITY', 'MKCALENDAR', 'MKCOL', 'MOVE', 'NOTIFY', 'OPTIONS', 'PATCH', 'POST', 'PROPFIND', 'PROPPATCH', 'PURGE', 'PUT', 'QUERY', 'REBIND', 'REPORT', 'SEARCH', 'SOURCE', 'SUBSCRIBE', 'TRACE', 'UNBIND', 'UNLINK', 'UNLOCK', 'UNSUBSCRIBE'];
  var servers = new Map();
  var nextEphemeral = 49152;
  var LOCAL_HOSTS = /^(localhost|127\.\d+\.\d+\.\d+|0\.0\.0\.0|\[?::1?\]?|learnbyte\.local)$/i;

  function lowerHeaders(h) { var out = {}; Object.keys(h || {}).forEach(function (k) { out[k.toLowerCase()] = Array.isArray(h[k]) ? h[k].join(', ') : String(h[k]); }); return out; }

  pg.define('http', function (require, module) {
    var EE = require('events'), stream = require('stream');

    function IncomingMessage(socket) {
      stream.Readable.call(this);
      this.socket = socket || { remoteAddress: '127.0.0.1', remotePort: 51234, remoteFamily: 'IPv4', encrypted: false, destroy: function () { }, setTimeout: function () { }, on: function () { }, localPort: 0 };
      this.connection = this.socket;
      this.httpVersion = '1.1'; this.httpVersionMajor = 1; this.httpVersionMinor = 1; this.complete = false;
      this.headers = {}; this.rawHeaders = []; this.trailers = {}; this.method = undefined; this.url = ''; this.statusCode = undefined; this.statusMessage = undefined;
      this._read = function () { };
    }
    Object.setPrototypeOf(IncomingMessage.prototype, stream.Readable.prototype);
    IncomingMessage.prototype.setTimeout = function () { return this; };
    IncomingMessage.prototype.destroy = function (e) { return stream.Readable.prototype.destroy.call(this, e); };

    function ServerResponse(req) {
      stream.Writable.call(this);
      this.req = req; this.statusCode = 200; this.statusMessage = undefined; this.headersSent = false; this.sendDate = true; this.finished = false; this._headers = Object.create(null); this._chunks = []; this._ended = false;
      this.socket = req && req.socket; this.connection = this.socket; this.chunkedEncoding = false; this.shouldKeepAlive = true; this.useChunkedEncodingByDefault = true;
      this._write = function (chunk, enc, cb) { this._chunks.push(Buffer.from(chunk)); cb(); };
      var self = this;
      this._final = function (cb) {
        self._ended = true; self.finished = true; self.headersSent = true;
        if (self._onEnd) self._onEnd();
        cb();
      };
    }
    Object.setPrototypeOf(ServerResponse.prototype, stream.Writable.prototype);
    function checkHeaderName(n) { if (typeof n !== 'string' || !/^[\^_`a-zA-Z\-0-9!#$%&'*+.|~]+$/.test(n)) throw codeError(TypeError, 'ERR_INVALID_HTTP_TOKEN', 'Header name must be a valid HTTP token ["' + n + '"]'); }
    ServerResponse.prototype.setHeader = function (name, value) {
      checkHeaderName(name);
      if (this.headersSent) throw codeError(Error, 'ERR_HTTP_HEADERS_SENT', 'Cannot set headers after they are sent to the client');
      if (value === undefined) throw codeError(TypeError, 'ERR_HTTP_INVALID_HEADER_VALUE', 'Invalid value "undefined" for header "' + name + '"');
      this._headers[name.toLowerCase()] = [name, Array.isArray(value) ? value.map(String) : String(value)]; return this;
    };
    ServerResponse.prototype.getHeader = function (n) { var h = this._headers[String(n).toLowerCase()]; return h ? h[1] : undefined; };
    ServerResponse.prototype.getHeaders = function () { var o = Object.create(null); for (var k in this._headers) o[k] = this._headers[k][1]; return o; };
    ServerResponse.prototype.getHeaderNames = function () { return Object.keys(this._headers); };
    ServerResponse.prototype.hasHeader = function (n) { return String(n).toLowerCase() in this._headers; };
    ServerResponse.prototype.removeHeader = function (n) { if (this.headersSent) throw codeError(Error, 'ERR_HTTP_HEADERS_SENT', 'Cannot remove headers after they are sent to the client'); delete this._headers[String(n).toLowerCase()]; };
    ServerResponse.prototype.appendHeader = function (n, v) { var cur = this.getHeader(n); this.setHeader(n, cur === undefined ? v : [].concat(cur, v)); return this; };
    ServerResponse.prototype.writeHead = function (status, msg, headers) {
      if (this.headersSent) throw codeError(Error, 'ERR_HTTP_HEADERS_SENT', 'Cannot write headers after they are sent to the client');
      if (typeof msg !== 'string') { headers = msg; msg = undefined; }
      this.statusCode = status; if (msg) this.statusMessage = msg;
      if (headers) { var self = this; if (Array.isArray(headers)) { for (var i = 0; i + 1 < headers.length; i += 2) self.setHeader(headers[i], headers[i + 1]); } else Object.keys(headers).forEach(function (k) { self.setHeader(k, headers[k]); }); }
      this.headersSent = true; return this;
    };
    ServerResponse.prototype.flushHeaders = function () { this.headersSent = true; };
    ServerResponse.prototype.writeContinue = function () { };
    ServerResponse.prototype.setTimeout = function () { return this; };
    ServerResponse.prototype.addTrailers = function () { };
    ServerResponse.prototype.write = function (chunk, enc, cb) { this.headersSent = true; return stream.Writable.prototype.write.call(this, chunk, enc, cb); };
    Object.defineProperty(ServerResponse.prototype, 'writableEnded', { get: function () { return this._ws.ended; } });

    function Server(opts, handler) {
      if (typeof opts === 'function') { handler = opts; opts = {}; }
      EE.call(this);
      this.listening = false; this._port = null; this.timeout = 0; this.keepAliveTimeout = 5000; this.headersTimeout = 60000; this.requestTimeout = 300000; this.maxHeadersCount = null; this._conns = 0;
      if (handler) this.on('request', handler);
    }
    Object.setPrototypeOf(Server.prototype, EE.prototype);
    Server.prototype.listen = function () {
      var args = Array.prototype.slice.call(arguments), cb = typeof args[args.length - 1] === 'function' ? args.pop() : null, self = this, port = 0;
      if (args[0] && typeof args[0] === 'object') port = args[0].port || 0; else if (args[0] !== undefined) port = Number(args[0]);
      if (cb) this.once('listening', cb);
      var host = typeof args[1] === 'string' ? args[1] : (args[0] && args[0].host);
      G.setImmediate(function () {
        if (!port) { while (servers.has(nextEphemeral)) nextEphemeral++; port = nextEphemeral++; }
        if (servers.has(port)) { var e = new Error('listen EADDRINUSE: address already in use ' + (host || ':::') + (host ? ':' : '') + port); e.code = 'EADDRINUSE'; e.errno = -98; e.syscall = 'listen'; e.address = host || '::'; e.port = port; self.emit('error', e); return; }
        if (port < 0 || port > 65535) { var er = codeError(RangeError, 'ERR_SOCKET_BAD_PORT', 'options.port should be >= 0 and < 65536. Received type number (' + port + ').'); throw er; }
        self._port = port; self._host = host; self.listening = true; servers.set(port, self);
        pg.keepAlive();
        pg.send({ type: 'status', state: 'listening', ports: Array.from(servers.keys()) });
        self.emit('listening');
      });
      return this;
    };
    Server.prototype.address = function () { return this.listening ? { address: this._host || '::', family: this._host ? 'IPv4' : 'IPv6', port: this._port } : null; };
    Server.prototype.close = function (cb) {
      var self = this;
      if (!this.listening) { var e = codeError(Error, 'ERR_SERVER_NOT_RUNNING', 'Server is not running.'); if (cb) G.setImmediate(cb, e); return this; }
      this.listening = false; servers.delete(this._port); pg.send({ type: 'status', state: 'listening', ports: Array.from(servers.keys()) });
      G.setImmediate(function () { self.emit('close'); if (cb) cb(); pg.release(); });
      return this;
    };
    Server.prototype.closeAllConnections = Server.prototype.closeIdleConnections = function () { };
    Server.prototype.setTimeout = function () { return this; };
    Server.prototype.ref = Server.prototype.unref = function () { return this; };
    Server.prototype.getConnections = function (cb) { cb(null, 0); };

    function bodyToBytes(body) {
      if (body === undefined || body === null) return new Uint8Array(0);
      if (typeof body === 'string') return new TextEncoder().encode(body);
      if (body instanceof Uint8Array) return body;
      if (body instanceof ArrayBuffer) return new Uint8Array(body);
      if (body instanceof URLSearchParams) return new TextEncoder().encode(body.toString());
      return new TextEncoder().encode(String(body));
    }

    /** Deliver a request to a listening virtual server. Resolves with { status, statusText, headers, body: Buffer }. */
    function dispatch(o) {
      return new Promise(function (resolve, reject) {
        var port = Number(o.port), server = servers.get(port);
        if (!server) { var e = new Error('connect ECONNREFUSED ' + (o.hostname || '127.0.0.1') + ':' + port); e.code = 'ECONNREFUSED'; e.errno = -111; e.syscall = 'connect'; e.address = o.hostname || '127.0.0.1'; e.port = port; return reject(e); }
        var started = performance.now();
        var req = new IncomingMessage();
        req.method = (o.method || 'GET').toUpperCase(); req.url = o.path || '/';
        var headers = lowerHeaders(o.headers);
        var bytes = bodyToBytes(o.body);
        if (!headers.host) headers.host = (o.hostname || 'localhost') + ':' + port;
        if (bytes.length && !headers['content-length'] && !headers['transfer-encoding']) headers['content-length'] = String(bytes.length);
        if (!headers.connection) headers.connection = 'keep-alive';
        req.headers = headers; Object.keys(headers).forEach(function (k) { req.rawHeaders.push(k, headers[k]); });
        var res = new ServerResponse(req);
        res._onEnd = function () {
          var status = res.statusCode, hdrs = {};
          Object.keys(res._headers).forEach(function (k) { hdrs[k] = res._headers[k][1]; });
          if (res.sendDate && !hdrs.date) hdrs.date = new Date().toUTCString();
          var body = Buffer.concat(res._chunks);
          if (hdrs['content-length'] === undefined && !hdrs['transfer-encoding'] && status !== 204 && status !== 304) hdrs['transfer-encoding'] = 'chunked';
          if (!hdrs.connection) hdrs.connection = 'keep-alive';
          res.emit('close');
          resolve({ status: status, statusText: res.statusMessage || STATUS_CODES[status] || '', headers: hdrs, body: body, ms: Math.round(performance.now() - started) });
        };
        G.setImmediate(function () {
          try {
            server.emit('request', req, res);
            if (bytes.length) req.push(Buffer.from(bytes));
            req.complete = true; req.push(null);
          } catch (err) {
            pg.reportError(err);
            if (!res.headersSent) { res.statusCode = 500; }
            res.end('Internal Server Error');
          }
        });
      });
    }

    function normalizeRequestOptions(a, b) {
      var o = {};
      if (typeof a === 'string' || a instanceof URL) { var u = new URL(String(a)); o = { protocol: u.protocol, hostname: u.hostname, port: u.port || (u.protocol === 'https:' ? 443 : 80), path: u.pathname + u.search, auth: u.username ? u.username + ':' + u.password : undefined }; if (b && typeof b === 'object') Object.assign(o, b); }
      else o = Object.assign({}, a);
      o.hostname = o.hostname || o.host || 'localhost'; o.host = undefined; if (!o.port) o.port = o.protocol === 'https:' ? 443 : 80; o.path = o.path || '/'; o.method = (o.method || 'GET').toUpperCase();
      return o;
    }
    function ClientRequest(opts, cb) {
      stream.Writable.call(this);
      this.opts = opts; this._chunks = []; this.aborted = false; this.method = opts.method; this.path = opts.path; this.host = opts.hostname; this._hdrs = lowerHeaders(opts.headers);
      if (cb) this.once('response', cb);
      var self = this;
      this._write = function (c, e, done) { self._chunks.push(Buffer.from(c)); done(); };
      this._final = function (done) { self._send(); done(); };
      pg.keepAlive(); this._kept = true;
    }
    Object.setPrototypeOf(ClientRequest.prototype, stream.Writable.prototype);
    ClientRequest.prototype.setHeader = function (n, v) { this._hdrs[n.toLowerCase()] = String(v); return this; };
    ClientRequest.prototype.getHeader = function (n) { return this._hdrs[n.toLowerCase()]; };
    ClientRequest.prototype.removeHeader = function (n) { delete this._hdrs[n.toLowerCase()]; };
    ClientRequest.prototype.setTimeout = function (ms, cb) { if (cb) this.once('timeout', cb); return this; };
    ClientRequest.prototype.setNoDelay = ClientRequest.prototype.setSocketKeepAlive = function () { return this; };
    ClientRequest.prototype.abort = function (err) { this.aborted = true; this._release(); if (err) this.emit('error', err); this.emit('abort'); return this; };
    // The Writable machinery calls destroy() on its own once the body is flushed; that must not cancel the response.
    ClientRequest.prototype.destroy = function (err) { if (!err && this._sent) return this; return this.abort(err); };
    ClientRequest.prototype._release = function () { if (this._kept) { this._kept = false; pg.release(); } };
    ClientRequest.prototype._send = function () {
      var self = this, o = this.opts;
      if (this.aborted) return;
      this._sent = true;
      var payload = { method: o.method, hostname: o.hostname, port: o.port, path: o.path, headers: Object.assign({}, this._hdrs), body: Buffer.concat(this._chunks) };
      if (o.auth && !payload.headers.authorization) payload.headers.authorization = 'Basic ' + Buffer.from(o.auth).toString('base64');
      var go = LOCAL_HOSTS.test(o.hostname) ? dispatch(payload) : realRequest(o, payload);
      go.then(function (r) {
        if (self.aborted) return;
        var res = new IncomingMessage(); res.statusCode = r.status; res.statusMessage = r.statusText; res.headers = lowerHeaders(r.headers);
        Object.keys(res.headers).forEach(function (k) { res.rawHeaders.push(k, res.headers[k]); });
        res.req = self; res.complete = true;
        self.emit('response', res);
        res.push(r.body.length ? Buffer.from(r.body) : null); if (r.body.length) res.push(null);
        res.on('end', function () { self._release(); });
        if (!res.listenerCount('data') && !res.listenerCount('readable') && !res.listenerCount('end')) res.resume();
      }, function (err) { self._release(); self.emit('error', err); });
    };
    function realRequest(o, p) {
      var url = (o.protocol || 'http:') + '//' + o.hostname + (o.port && o.port != 80 && o.port != 443 ? ':' + o.port : '') + o.path;
      return realFetch(url, { method: p.method, headers: p.headers, body: p.method === 'GET' || p.method === 'HEAD' ? undefined : p.body }).then(function (r) {
        return r.arrayBuffer().then(function (ab) { var h = {}; r.headers.forEach(function (v, k) { h[k] = v; }); return { status: r.status, statusText: r.statusText, headers: h, body: Buffer.from(ab) }; });
      }).catch(function (e) { var err = new Error('getaddrinfo ENOTFOUND ' + o.hostname); err.code = 'ENOTFOUND'; err.cause = e; throw err; });
    }
    function request(a, b, c) {
      var opts, cb;
      if (typeof a === 'string' || a instanceof URL) { opts = normalizeRequestOptions(a, typeof b === 'object' ? b : undefined); cb = typeof b === 'function' ? b : c; }
      else { opts = normalizeRequestOptions(a); cb = b; }
      return new ClientRequest(opts, cb);
    }
    function get(a, b, c) { var r = request(a, b, c); r.end(); return r; }
    function Agent(o) { this.options = o || {}; this.maxSockets = Infinity; }
    Agent.prototype.destroy = function () { };

    var http = {
      Server: Server, IncomingMessage: IncomingMessage, ServerResponse: ServerResponse, ClientRequest: ClientRequest, Agent: Agent, OutgoingMessage: ServerResponse,
      STATUS_CODES: STATUS_CODES, METHODS: METHODS, maxHeaderSize: 16384, globalAgent: new Agent(),
      createServer: function (opts, handler) { return new Server(opts, handler); }, request: request, get: get,
      validateHeaderName: checkHeaderName, validateHeaderValue: function () { }, setMaxIdleHTTPParsers: function () { }
    };
    http._dispatch = dispatch;
    pg.net = { servers: servers, dispatch: dispatch, IncomingMessage: IncomingMessage, ServerResponse: ServerResponse, Server: Server, STATUS_CODES: STATUS_CODES, isLocalHost: function (h) { return LOCAL_HOSTS.test(h); } };
    module.exports = http;
  });
  pg.define('https', function (require, module) {
    var http = require('http');
    var https = Object.assign({}, http, { request: function (a, b, c) { var o = typeof a === 'object' && !(a instanceof URL) ? Object.assign({ protocol: 'https:' }, a) : a; return http.request(o, b, c); } });
    https.get = function (a, b, c) { var r = https.request(a, b, c); r.end(); return r; };
    module.exports = https;
  });
  pg.define('net', function (require) {
    return {
      isIP: function (s) { return /^\d{1,3}(\.\d{1,3}){3}$/.test(s) ? 4 : /^[0-9a-f:]+$/i.test(s) && s.indexOf(':') !== -1 ? 6 : 0; },
      isIPv4: function (s) { return /^\d{1,3}(\.\d{1,3}){3}$/.test(s); }, isIPv6: function (s) { return /^[0-9a-f:]+$/i.test(s) && s.indexOf(':') !== -1; },
      createServer: function () { throw codeError(Error, 'ERR_PLAYGROUND_UNSUPPORTED', "Raw TCP sockets are not available in the Learnbyte playground. Use the 'http' module instead."); },
      connect: function () { throw codeError(Error, 'ERR_PLAYGROUND_UNSUPPORTED', 'Raw TCP sockets are not available in the Learnbyte playground.'); }
    };
  });

  // fetch(): requests to localhost are routed to servers created by user code
  var realFetch = G.fetch ? G.fetch.bind(G) : function () { return Promise.reject(new TypeError('fetch is not available')); };
  function patchedFetch(input, init) {
    var url, method = 'GET', headers = {}, body;
    try {
      var req = typeof Request !== 'undefined' && input instanceof Request ? input : null;
      url = req ? req.url : (input instanceof URL ? input.href : String(input));
      var u = new URL(url, 'http://localhost/');
      if (!LOCAL_HOSTS.test(u.hostname) || !(u.protocol === 'http:' || u.protocol === 'https:')) return realFetch(input, init);
      init = init || {};
      method = (init.method || (req && req.method) || 'GET').toUpperCase();
      var hsrc = init.headers || (req && req.headers);
      if (hsrc) { if (typeof Headers !== 'undefined' && hsrc instanceof Headers) hsrc.forEach(function (v, k) { headers[k] = v; }); else if (Array.isArray(hsrc)) hsrc.forEach(function (p) { headers[p[0]] = p[1]; }); else Object.assign(headers, hsrc); }
      body = init.body;
      if (body === undefined && req && method !== 'GET' && method !== 'HEAD') body = req.arrayBuffer();
      if (body instanceof URLSearchParams && !headers['content-type'] && !headers['Content-Type']) headers['content-type'] = 'application/x-www-form-urlencoded;charset=UTF-8';
      if (typeof body === 'string' && !Object.keys(headers).some(function (k) { return k.toLowerCase() === 'content-type'; })) headers['content-type'] = 'text/plain;charset=UTF-8';
      var http = pg.require('http');
      var port = u.port ? Number(u.port) : (u.protocol === 'https:' ? 443 : 80);
      pg.keepAlive();
      return Promise.resolve(body).then(function (b) {
        return http._dispatch({ method: method, hostname: u.hostname, port: port, path: u.pathname + u.search, headers: headers, body: b });
      }).then(function (r) {
        var nullBody = r.status === 204 || r.status === 304 || method === 'HEAD';
        var h = new Headers(); Object.keys(r.headers).forEach(function (k) { if (k !== 'transfer-encoding') h.set(k, r.headers[k]); });
        var resp = new Response(nullBody ? null : r.body, { status: r.status, statusText: r.statusText, headers: h });
        try { Object.defineProperty(resp, 'url', { value: url }); } catch (e) { /* ignore */ }
        pg.release(); return resp;
      }, function (e) {
        pg.release();
        var te = new TypeError('fetch failed'); te.cause = e; throw te;
      });
    } catch (e) { return Promise.reject(e); }
  }
  pg.hooks.beforeRun.push(function () { if (G.Response && G.Headers) G.fetch = patchedFetch; });
  pg.realFetch = realFetch;

  // Requests typed into the UI's HTTP client panel
  pg.handlers['http-request'] = function (msg) {
    var u;
    try { u = new URL(msg.url, 'http://localhost/'); } catch (e) { pg.send({ type: 'http-response', id: msg.id, error: 'Invalid URL: ' + msg.url }); return; }
    var http = pg.require('http');
    var port = u.port ? Number(u.port) : 80;
    var headers = lowerHeaders(msg.headers);
    http._dispatch({ method: msg.method, hostname: u.hostname, port: port, path: u.pathname + u.search, headers: headers, body: msg.body }).then(function (r) {
      var text; try { text = new TextDecoder('utf-8', { fatal: true }).decode(r.body); } catch (e) { text = r.body.toString('base64'); }
      pg.send({ type: 'http-response', id: msg.id, status: r.status, statusText: r.statusText, headers: r.headers, body: text, size: r.body.length, ms: r.ms });
    }, function (e) { pg.send({ type: 'http-response', id: msg.id, error: e.message }); });
  };
})(typeof globalThis !== 'undefined' ? globalThis : self);
