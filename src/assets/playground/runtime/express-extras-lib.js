/*
 * Learnbyte playground - popular Express companion packages.
 * Requires express-lib.js (and core/node libs) to be loaded first.
 *
 * Registers: cors, morgan, helmet, cookie-parser, body-parser, express-rate-limit, jsonwebtoken, bcryptjs, bcrypt,
 * dotenv (+ dotenv/config), uuid, compression, method-override, express-validator, express-session, ejs, supertest.
 *
 * Honest differences from the real packages:
 *  - bcrypt/bcryptjs: the real Blowfish based algorithm is far too slow in a browser worker, so hashes are derived from
 *    PBKDF2-SHA256 with a small iteration count. They look like real hashes ($2a$10$ + 53 characters) and compare()
 *    works, but they are NOT interoperable with real bcrypt hashes.
 *  - compression: pass-through (no gzip available in the sandbox).
 *  - morgan: never prints ANSI colours.
 */
(function (G) {
  'use strict';
  var pg = G.__pg;
  var hasOwn = Object.prototype.hasOwnProperty;
  function isObj(v) { return v !== null && typeof v === 'object'; }
  function toBufferish(v) { return typeof v === 'string' ? G.Buffer.from(v, 'utf8') : G.Buffer.from(v); }
  function b64url(buf) { return G.Buffer.from(buf).toString('base64').replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_'); }
  function b64urlDecode(s) { return G.Buffer.from(String(s).replace(/-/g, '+').replace(/_/g, '/'), 'base64'); }
  function randomBytes(n) { var b = G.Buffer.alloc(n); G.crypto.getRandomValues(b); return b; }

  /* ------------------------------------------------------------------ cors */
  pg.define('cors', function (require, module) {
    var DEFAULTS = { origin: '*', methods: 'GET,HEAD,PUT,PATCH,POST,DELETE', preflightContinue: false, optionsSuccessStatus: 204 };
    function isOriginAllowed(origin, allowed) {
      if (Array.isArray(allowed)) { for (var i = 0; i < allowed.length; i++) if (isOriginAllowed(origin, allowed[i])) return true; return false; }
      if (typeof allowed === 'string') return origin === allowed;
      if (allowed instanceof RegExp) { allowed.lastIndex = 0; return allowed.test(origin); }
      return !!allowed;
    }
    function applyHeaders(headers, res) {
      headers.forEach(function (h) {
        if (!h) return;
        if (Array.isArray(h)) { applyHeaders(h, res); return; }
        if (h.key === 'Vary' && h.value) pg.vary(res, h.value);
        else if (h.value) res.setHeader(h.key, h.value);
      });
    }
    function applyCors(options, req, res, next) {
      var headers = [], method = req.method && req.method.toUpperCase();
      function origin() {
        var reqOrigin = req.headers.origin, hs = [];
        if (!options.origin || options.origin === '*') hs.push({ key: 'Access-Control-Allow-Origin', value: '*' });
        else if (typeof options.origin === 'string') { hs.push({ key: 'Access-Control-Allow-Origin', value: options.origin }); hs.push({ key: 'Vary', value: 'Origin' }); }
        else { var ok = isOriginAllowed(reqOrigin, options.origin); hs.push({ key: 'Access-Control-Allow-Origin', value: ok ? reqOrigin : false }); hs.push({ key: 'Vary', value: 'Origin' }); }
        return hs;
      }
      function credentials() { return options.credentials === true ? { key: 'Access-Control-Allow-Credentials', value: 'true' } : null; }
      function exposed() { var h = options.exposedHeaders; if (!h) return null; if (h.join) h = h.join(','); return h && h.length ? { key: 'Access-Control-Expose-Headers', value: h } : null; }
      if (method === 'OPTIONS') {
        headers.push(origin(), credentials());
        var methods = options.methods; if (methods && methods.join) methods = methods.join(',');
        headers.push({ key: 'Access-Control-Allow-Methods', value: methods });
        var allowed = options.allowedHeaders || options.headers, hs2 = [];
        if (!allowed) { allowed = req.headers['access-control-request-headers']; hs2.push({ key: 'Vary', value: 'Access-Control-Request-Headers' }); }
        else if (allowed.join) allowed = allowed.join(',');
        if (allowed && allowed.length) hs2.push({ key: 'Access-Control-Allow-Headers', value: allowed });
        headers.push(hs2);
        headers.push((typeof options.maxAge === 'number' || options.maxAge) ? { key: 'Access-Control-Max-Age', value: options.maxAge.toString() } : null);
        headers.push(exposed());
        applyHeaders(headers, res);
        if (options.preflightContinue) next();
        else { res.statusCode = options.optionsSuccessStatus; res.setHeader('Content-Length', '0'); res.end(); }
      } else {
        headers.push(origin(), credentials(), exposed());
        applyHeaders(headers, res);
        next();
      }
    }
    function middlewareWrapper(o) {
      var optionsCallback = typeof o === 'function' ? o : function (req, cb) { cb(null, o); };
      return function corsMiddleware(req, res, next) {
        optionsCallback(req, function (err, options) {
          if (err) return next(err);
          var corsOptions = Object.assign({}, DEFAULTS, options), originCallback = null;
          if (corsOptions.origin && typeof corsOptions.origin === 'function') originCallback = corsOptions.origin;
          else if (corsOptions.origin) originCallback = function (origin, cb) { cb(null, corsOptions.origin); };
          if (!originCallback) return next(new Error('No origin callback specified'));
          originCallback(req.headers.origin, function (err2, origin) {
            if (err2 || !origin) return next(err2);
            corsOptions.origin = origin;
            applyCors(corsOptions, req, res, next);
          });
        });
      };
    }
    module.exports = middlewareWrapper; middlewareWrapper.default = middlewareWrapper;
  });

  /* ------------------------------------------------------------------ morgan */
  pg.define('morgan', function (require, module) {
    var tokens = {}, formats = {};
    function token(name, fn) { tokens[name] = fn; return morgan; }
    function pad2(n) { return (n < 10 ? '0' : '') + n; }
    var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    token('url', function (req) { return req.originalUrl || req.url; });
    token('method', function (req) { return req.method; });
    token('status', function (req, res) { return res.headersSent ? String(res.statusCode) : undefined; });
    token('response-time', function (req, res, digits) {
      if (!req._startAt || !res._startAt) return;
      var ms = res._startAt - req._startAt;
      return ms.toFixed(digits === undefined ? 3 : digits);
    });
    token('total-time', function (req, res, digits) {
      if (!req._startAt || !res._endAt) return;
      return (res._endAt - req._startAt).toFixed(digits === undefined ? 3 : digits);
    });
    token('date', function (req, res, format) {
      var d = new Date();
      switch (format || 'web') {
        case 'clf': return pad2(d.getUTCDate()) + '/' + MONTHS[d.getUTCMonth()] + '/' + d.getUTCFullYear() + ':' + pad2(d.getUTCHours()) + ':' + pad2(d.getUTCMinutes()) + ':' + pad2(d.getUTCSeconds()) + ' +0000';
        case 'iso': return d.toISOString();
        default: return d.toUTCString();
      }
    });
    token('referrer', function (req) { return req.headers.referer || req.headers.referrer; });
    token('remote-addr', function (req) { var a = req.ip || (req.socket && req.socket.remoteAddress); return a; });
    token('remote-user', function (req) {
      var h = req.headers.authorization; if (!h) return;
      var m = /^basic +([A-Za-z0-9._~+/-]+=*) *$/i.exec(h); if (!m) return;
      var u = G.Buffer.from(m[1], 'base64').toString().split(':')[0]; return u;
    });
    token('http-version', function (req) { return req.httpVersionMajor + '.' + req.httpVersionMinor; });
    token('user-agent', function (req) { return req.headers['user-agent']; });
    token('req', function (req, res, field) { var h = req.headers[String(field).toLowerCase()]; return Array.isArray(h) ? h.join(', ') : h; });
    token('res', function (req, res, field) { if (!res.headersSent) return; var h = res.getHeader(field); return Array.isArray(h) ? h.join(', ') : h; });
    formats.combined = ':remote-addr - :remote-user [:date[clf]] ":method :url HTTP/:http-version" :status :res[content-length] ":referrer" ":user-agent"';
    formats.common = ':remote-addr - :remote-user [:date[clf]] ":method :url HTTP/:http-version" :status :res[content-length]';
    formats.dev = function devFormat(tk, req, res) { return compile(':method :url :status :response-time ms - :res[content-length]')(tk, req, res); };
    formats.short = ':remote-addr :remote-user :method :url HTTP/:http-version :status :res[content-length] - :response-time ms';
    formats.tiny = ':method :url :status :res[content-length] - :response-time ms';
    function compile(fmt) {
      if (typeof fmt !== 'string') throw new TypeError('argument format must be a string');
      return function (tk, req, res) {
        return fmt.replace(/:([-\w]{2,})(?:\[([^\]]+)\])?/g, function (m, name, arg) {
          var fn = tk[name]; var v = fn ? fn(req, res, arg) : undefined;
          return v === undefined || v === null || v === '' ? '-' : String(v);
        });
      };
    }
    function getFormatFunction(name) {
      var fmt = formats[name] || name || formats.default || formats.dev;
      return typeof fmt !== 'function' ? compile(fmt) : fmt;
    }
    function morgan(format, options) {
      var fmt = format, opts = options || {};
      if (format && typeof format === 'object') { opts = format; fmt = opts.format || 'default'; }
      if (fmt === undefined) fmt = 'default';
      var formatLine = getFormatFunction(fmt === 'default' ? 'dev' : fmt);
      var skip = opts.skip || false, immediate = opts.immediate;
      var stream = opts.stream;
      function emit(line) {
        var out = stream || G.process.stdout;
        out.write(line + '\n');
      }
      return function logger(req, res, next) {
        req._startAt = performance.now();
        function record() { if (!res._startAt) res._startAt = performance.now(); }
        var origEnd = res.end;
        if (!immediate) {
          res.end = function () { record(); res._endAt = performance.now(); return origEnd.apply(this, arguments); };
          res.on('finish', function () {
            if (skip !== false && skip(req, res)) return;
            var line = formatLine(tokens, req, res);
            if (line == null) return;
            emit(line);
          });
        } else {
          if (!(skip !== false && skip(req, res))) { var line = formatLine(tokens, req, res); if (line != null) emit(line); }
        }
        next();
      };
    }
    morgan.token = token; morgan.compile = compile;
    morgan.format = function (name, fmt) { formats[name] = fmt; return morgan; };
    morgan.default = morgan;
    module.exports = morgan;
  });

  /* ------------------------------------------------------------------ helmet */
  pg.define('helmet', function (require, module) {
    function csp(options) {
      var dirs = options === true || !options || !options.directives ? null : options.directives;
      var defaults = { 'default-src': ["'self'"], 'base-uri': ["'self'"], 'font-src': ["'self'", 'https:', 'data:'], 'form-action': ["'self'"], 'frame-ancestors': ["'self'"], 'img-src': ["'self'", 'data:'], 'object-src': ["'none'"], 'script-src': ["'self'"], 'script-src-attr': ["'none'"], 'style-src': ["'self'", 'https:', "'unsafe-inline'"], 'upgrade-insecure-requests': [] };
      var d = {};
      if (dirs) {
        Object.keys(dirs).forEach(function (k) { d[k.replace(/[A-Z]/g, function (c) { return '-' + c.toLowerCase(); })] = [].concat(dirs[k]); });
        if (!(options && options.useDefaults === false)) Object.keys(defaults).forEach(function (k) { if (!(k in d)) d[k] = defaults[k]; });
      } else d = defaults;
      var parts = Object.keys(d).map(function (k) { return d[k].length ? k + ' ' + d[k].join(' ') : k; });
      return parts.join(';');
    }
    function hdr(name, value) { return function (req, res, next) { res.setHeader(name, value); next(); }; }
    function opt(o, d) { return o === undefined ? d : o; }
    var parts = {
      contentSecurityPolicy: function (o) { var value = csp(o); var h = o && o.reportOnly ? 'Content-Security-Policy-Report-Only' : 'Content-Security-Policy'; return hdr(h, value); },
      crossOriginEmbedderPolicy: function (o) { return hdr('Cross-Origin-Embedder-Policy', (o && o.policy) || 'require-corp'); },
      crossOriginOpenerPolicy: function (o) { return hdr('Cross-Origin-Opener-Policy', (o && o.policy) || 'same-origin'); },
      crossOriginResourcePolicy: function (o) { return hdr('Cross-Origin-Resource-Policy', (o && o.policy) || 'same-origin'); },
      originAgentCluster: function () { return hdr('Origin-Agent-Cluster', '?1'); },
      referrerPolicy: function (o) { var p = (o && o.policy) || 'no-referrer'; return hdr('Referrer-Policy', [].concat(p).join(',')); },
      strictTransportSecurity: function (o) { o = o || {}; var v = 'max-age=' + Math.floor(opt(o.maxAge, 15552000)); if (opt(o.includeSubDomains, true)) v += '; includeSubDomains'; if (o.preload) v += '; preload'; return hdr('Strict-Transport-Security', v); },
      xContentTypeOptions: function () { return hdr('X-Content-Type-Options', 'nosniff'); },
      xDnsPrefetchControl: function (o) { return hdr('X-DNS-Prefetch-Control', o && o.allow ? 'on' : 'off'); },
      xDownloadOptions: function () { return hdr('X-Download-Options', 'noopen'); },
      xFrameOptions: function (o) { var a = ((o && o.action) || 'sameorigin').toUpperCase(); return hdr('X-Frame-Options', a); },
      xPermittedCrossDomainPolicies: function (o) { return hdr('X-Permitted-Cross-Domain-Policies', (o && o.permittedPolicies) || 'none'); },
      xPoweredBy: function () { return function (req, res, next) { res.removeHeader('X-Powered-By'); next(); }; },
      xXssProtection: function () { return hdr('X-XSS-Protection', '0'); }
    };
    var ORDER = ['contentSecurityPolicy', 'crossOriginOpenerPolicy', 'crossOriginResourcePolicy', 'originAgentCluster', 'referrerPolicy', 'strictTransportSecurity', 'xContentTypeOptions', 'xDnsPrefetchControl', 'xDownloadOptions', 'xFrameOptions', 'xPermittedCrossDomainPolicies', 'xPoweredBy', 'xXssProtection'];
    var OFF_BY_DEFAULT = { crossOriginEmbedderPolicy: true };
    function helmet(options) {
      var o = options || {};
      if (o.hsts !== undefined && o.strictTransportSecurity === undefined) o.strictTransportSecurity = o.hsts;
      if (o.hidePoweredBy !== undefined && o.xPoweredBy === undefined) o.xPoweredBy = o.hidePoweredBy;
      if (o.noSniff !== undefined && o.xContentTypeOptions === undefined) o.xContentTypeOptions = o.noSniff;
      if (o.frameguard !== undefined && o.xFrameOptions === undefined) o.xFrameOptions = o.frameguard;
      if (o.dnsPrefetchControl !== undefined && o.xDnsPrefetchControl === undefined) o.xDnsPrefetchControl = o.dnsPrefetchControl;
      if (o.xssFilter !== undefined && o.xXssProtection === undefined) o.xXssProtection = o.xssFilter;
      var chain = [];
      ORDER.concat(['crossOriginEmbedderPolicy']).forEach(function (k) {
        var v = o[k];
        if (v === false) return;
        if (v === undefined && OFF_BY_DEFAULT[k]) return;
        chain.push(parts[k](v === true ? undefined : v));
      });
      return function helmetMiddleware(req, res, next) {
        var i = 0;
        (function step() { var fn = chain[i++]; if (!fn) return next(); fn(req, res, step); })();
      };
    }
    Object.keys(parts).forEach(function (k) { helmet[k] = parts[k]; });
    helmet.contentSecurityPolicy = parts.contentSecurityPolicy;
    helmet.hidePoweredBy = parts.xPoweredBy; helmet.hsts = parts.strictTransportSecurity; helmet.noSniff = parts.xContentTypeOptions; helmet.frameguard = parts.xFrameOptions;
    helmet.default = helmet;
    module.exports = helmet;
  });

  /* ------------------------------------------------------------------ cookie-parser */
  pg.define('cookie-parser', function (require, module) {
    var cookie = require('cookie'), sign = require('cookie-signature');
    function JSONCookie(str) { if (typeof str !== 'string' || str.substr(0, 2) !== 'j:') return undefined; try { return JSON.parse(str.slice(2)); } catch (e) { return undefined; } }
    function JSONCookies(obj) { Object.keys(obj).forEach(function (k) { var v = JSONCookie(obj[k]); if (v) obj[k] = v; }); return obj; }
    function signedCookie(str, secret) {
      if (typeof str !== 'string') return undefined;
      if (str.substr(0, 2) !== 's:') return str;
      var secrets = Array.isArray(secret) ? secret : [secret];
      for (var i = 0; i < secrets.length; i++) { var v = sign.unsign(str.slice(2), secrets[i]); if (v !== false) return v; }
      return false;
    }
    function signedCookies(obj, secret) {
      var out = Object.create(null);
      Object.keys(obj).forEach(function (k) { var v = obj[k], u = signedCookie(v, secret); if (v !== u) { out[k] = u; delete obj[k]; } });
      return out;
    }
    function cookieParser(secret, options) {
      var secrets = !secret || Array.isArray(secret) ? (secret || []) : [secret];
      return function cookieParserMw(req, res, next) {
        if (req.cookies) return next();
        var cookies = req.headers.cookie;
        req.secret = secrets[0];
        req.cookies = Object.create(null);
        req.signedCookies = Object.create(null);
        if (!cookies) return next();
        req.cookies = cookie.parse(cookies, options);
        if (secrets.length !== 0) { req.signedCookies = signedCookies(req.cookies, secrets); req.signedCookies = JSONCookies(req.signedCookies); }
        req.cookies = JSONCookies(req.cookies);
        next();
      };
    }
    cookieParser.JSONCookie = JSONCookie; cookieParser.JSONCookies = JSONCookies; cookieParser.signedCookie = signedCookie; cookieParser.signedCookies = signedCookies;
    module.exports = cookieParser; cookieParser.default = cookieParser;
  });

  /* ------------------------------------------------------------------ body-parser */
  pg.define('body-parser', function (require, module) {
    var express = require('express');
    var bp = function bodyParser(o) { return function (req, res, next) { express.json(o)(req, res, function (e) { if (e) return next(e); express.urlencoded(Object.assign({ extended: true }, o))(req, res, next); }); }; };
    bp.json = express.json; bp.urlencoded = express.urlencoded; bp.text = express.text; bp.raw = express.raw;
    bp.default = bp;
    module.exports = bp;
  });

  /* ------------------------------------------------------------------ express-rate-limit */
  pg.define('express-rate-limit', function (require, module) {
    function MemoryStore() { this.hits = new Map(); this.windowMs = 60000; }
    MemoryStore.prototype.init = function (o) { this.windowMs = o.windowMs; };
    MemoryStore.prototype.increment = function (key) {
      var now = Date.now(), e = this.hits.get(key);
      if (!e || e.resetTime.getTime() <= now) { e = { totalHits: 0, resetTime: new Date(now + this.windowMs) }; this.hits.set(key, e); }
      e.totalHits++;
      return { totalHits: e.totalHits, resetTime: e.resetTime };
    };
    MemoryStore.prototype.decrement = function (key) { var e = this.hits.get(key); if (e) e.totalHits--; };
    MemoryStore.prototype.resetKey = function (key) { this.hits.delete(key); };
    MemoryStore.prototype.resetAll = function () { this.hits.clear(); };
    function rateLimit(options) {
      var o = Object.assign({ windowMs: 60000, limit: undefined, message: 'Too many requests, please try again later.', statusCode: 429, legacyHeaders: true, standardHeaders: false, requestPropertyName: 'rateLimit', skipFailedRequests: false, skipSuccessfulRequests: false, requestWasSuccessful: function (req, res) { return res.statusCode < 400; }, skip: function () { return false; }, keyGenerator: function (req) { return req.ip; } }, options);
      var limitOpt = o.limit !== undefined ? o.limit : (o.max !== undefined ? o.max : 5);
      var store = o.store || new MemoryStore();
      if (store.init) store.init(o);
      var handler = o.handler || function (req, res, next, opts) {
        res.status(opts.statusCode);
        var msg = typeof opts.message === 'function' ? opts.message(req, res) : opts.message;
        Promise.resolve(msg).then(function (m) { if (!res.writableEnded) res.send(m); });
      };
      var sh = o.standardHeaders === true ? 'draft-6' : o.standardHeaders;
      async function middleware(req, res, next) {
        try {
          if (await o.skip(req, res)) { next(); return; }
          var key = await o.keyGenerator(req, res);
          var hit = await store.increment(key);
          var limit = typeof limitOpt === 'function' ? await limitOpt(req, res) : limitOpt;
          var info = { limit: limit, used: hit.totalHits, remaining: Math.max(limit - hit.totalHits, 0), resetTime: hit.resetTime };
          Object.defineProperty(info, 'current', { value: hit.totalHits, enumerable: false });
          req[o.requestPropertyName] = info;
          var resetSecs = hit.resetTime ? Math.max(0, Math.ceil((hit.resetTime.getTime() - Date.now()) / 1000)) : Math.ceil(o.windowMs / 1000);
          if (o.legacyHeaders && !res.headersSent) {
            res.setHeader('X-RateLimit-Limit', info.limit); res.setHeader('X-RateLimit-Remaining', info.remaining);
            if (hit.resetTime) res.setHeader('X-RateLimit-Reset', Math.ceil(hit.resetTime.getTime() / 1000));
          }
          if (sh === 'draft-6' && !res.headersSent) {
            res.setHeader('RateLimit-Policy', info.limit + ';w=' + Math.ceil(o.windowMs / 1000));
            res.setHeader('RateLimit-Limit', info.limit); res.setHeader('RateLimit-Remaining', info.remaining); res.setHeader('RateLimit-Reset', resetSecs);
          } else if (sh === 'draft-7' && !res.headersSent) {
            res.setHeader('RateLimit-Policy', info.limit + ';w=' + Math.ceil(o.windowMs / 1000));
            res.setHeader('RateLimit', 'limit=' + info.limit + ', remaining=' + info.remaining + ', reset=' + resetSecs);
          }
          if (o.skipFailedRequests || o.skipSuccessfulRequests) {
            var decremented = false;
            var dec = function () { if (!decremented) { decremented = true; if (store.decrement) store.decrement(key); } };
            res.on('finish', function () { var ok = o.requestWasSuccessful(req, res); if ((o.skipFailedRequests && !ok) || (o.skipSuccessfulRequests && ok)) dec(); });
          }
          if (limit && hit.totalHits > limit) {
            if ((o.legacyHeaders || sh) && !res.headersSent) res.setHeader('Retry-After', Math.ceil(o.windowMs / 1000));
            handler(req, res, next, Object.assign({}, o, { limit: limit }));
            return;
          }
          next();
        } catch (err) { next(err); }
      }
      middleware.resetKey = function (k) { return store.resetKey(k); };
      middleware.getKey = function (k) { return store.get ? store.get(k) : undefined; };
      return middleware;
    }
    rateLimit.rateLimit = rateLimit; rateLimit.default = rateLimit; rateLimit.MemoryStore = MemoryStore;
    module.exports = rateLimit;
  });

  /* ------------------------------------------------------------------ SHA-384/512 (BigInt) for JWT HS384/HS512 */
  var sha2 = (function () {
    var M = (1n << 64n) - 1n, cache = null;
    function isqrt(n) { if (n < 2n) return n; var x = 1n << BigInt(Math.ceil(n.toString(2).length / 2)); for (;;) { var y = (x + n / x) >> 1n; if (y >= x) return x; x = y; } }
    function icbrt(n) { var x = 1n << BigInt(Math.ceil(n.toString(2).length / 3) + 1); for (;;) { var y = (2n * x + n / (x * x)) / 3n; if (y >= x) return x; x = y; } }
    function primes(count) { var out = [], c = 2; while (out.length < count) { var ok = true; for (var i = 0; i < out.length && out[i] * out[i] <= c; i++) if (c % out[i] === 0) { ok = false; break; } if (ok) out.push(c); c++; } return out; }
    function init() {
      if (cache) return cache;
      var ps = primes(80), K = ps.map(function (p) { return icbrt(BigInt(p) << 192n) & M; });
      var H512 = ps.slice(0, 8).map(function (p) { return isqrt(BigInt(p) << 128n) & M; });
      var H384 = ps.slice(8, 16).map(function (p) { return isqrt(BigInt(p) << 128n) & M; });
      cache = { K: K, H512: H512, H384: H384 }; return cache;
    }
    function rotr(x, n) { return ((x >> n) | (x << (64n - n))) & M; }
    function hash(bytes, is384) {
      var c = init(), H = (is384 ? c.H384 : c.H512).slice(), K = c.K;
      var l = bytes.length, padded = new Uint8Array(((l + 17 + 127) >> 7) << 7);
      padded.set(bytes); padded[l] = 0x80;
      var dv = new DataView(padded.buffer), bits = BigInt(l) * 8n;
      dv.setBigUint64(padded.length - 8, bits & M); dv.setBigUint64(padded.length - 16, bits >> 64n);
      var w = new Array(80);
      for (var off = 0; off < padded.length; off += 128) {
        for (var i = 0; i < 16; i++) w[i] = dv.getBigUint64(off + i * 8);
        for (i = 16; i < 80; i++) {
          var s0 = rotr(w[i - 15], 1n) ^ rotr(w[i - 15], 8n) ^ (w[i - 15] >> 7n), s1 = rotr(w[i - 2], 19n) ^ rotr(w[i - 2], 61n) ^ (w[i - 2] >> 6n);
          w[i] = (w[i - 16] + s0 + w[i - 7] + s1) & M;
        }
        var a = H[0], b = H[1], cc = H[2], d = H[3], e = H[4], f = H[5], g = H[6], h = H[7];
        for (i = 0; i < 80; i++) {
          var S1 = rotr(e, 14n) ^ rotr(e, 18n) ^ rotr(e, 41n), ch = (e & f) ^ (~e & M & g), t1 = (h + S1 + ch + K[i] + w[i]) & M;
          var S0 = rotr(a, 28n) ^ rotr(a, 34n) ^ rotr(a, 39n), mj = (a & b) ^ (a & cc) ^ (b & cc), t2 = (S0 + mj) & M;
          h = g; g = f; f = e; e = (d + t1) & M; d = cc; cc = b; b = a; a = (t1 + t2) & M;
        }
        H = [(H[0] + a) & M, (H[1] + b) & M, (H[2] + cc) & M, (H[3] + d) & M, (H[4] + e) & M, (H[5] + f) & M, (H[6] + g) & M, (H[7] + h) & M];
      }
      var n = is384 ? 6 : 8, out = new Uint8Array(n * 8), odv = new DataView(out.buffer);
      for (var k = 0; k < n; k++) odv.setBigUint64(k * 8, H[k]);
      return out;
    }
    function hmac(is384, key, msg) {
      var block = 128;
      if (key.length > block) key = hash(key, is384);
      var k = new Uint8Array(block); k.set(key);
      var ipad = k.map(function (x) { return x ^ 0x36; }), opad = k.map(function (x) { return x ^ 0x5c; });
      var inner = new Uint8Array(block + msg.length); inner.set(ipad); inner.set(msg, block);
      var ih = hash(inner, is384), outer = new Uint8Array(block + ih.length); outer.set(opad); outer.set(ih, block);
      return hash(outer, is384);
    }
    return { hash: hash, hmac: hmac };
  })();

  /* ------------------------------------------------------------------ jsonwebtoken */
  pg.define('jsonwebtoken', function (require, module) {
    var crypto = require('crypto');
    function JsonWebTokenError(message, error) { var e = new Error(message); Object.setPrototypeOf(e, JsonWebTokenError.prototype); e.name = 'JsonWebTokenError'; if (error) e.inner = error; if (Error.captureStackTrace) Error.captureStackTrace(e, JsonWebTokenError); return e; }
    JsonWebTokenError.prototype = Object.create(Error.prototype); JsonWebTokenError.prototype.constructor = JsonWebTokenError;
    function TokenExpiredError(message, expiredAt) { var e = JsonWebTokenError.call(this, message); Object.setPrototypeOf(e, TokenExpiredError.prototype); e.name = 'TokenExpiredError'; e.expiredAt = expiredAt; if (Error.captureStackTrace) Error.captureStackTrace(e, TokenExpiredError); return e; }
    TokenExpiredError.prototype = Object.create(JsonWebTokenError.prototype); TokenExpiredError.prototype.constructor = TokenExpiredError;
    function NotBeforeError(message, date) { var e = JsonWebTokenError.call(this, message); Object.setPrototypeOf(e, NotBeforeError.prototype); e.name = 'NotBeforeError'; e.date = date; if (Error.captureStackTrace) Error.captureStackTrace(e, NotBeforeError); return e; }
    NotBeforeError.prototype = Object.create(JsonWebTokenError.prototype); NotBeforeError.prototype.constructor = NotBeforeError;
    var ALGS = { HS256: ['sha256'], HS384: ['sha384'], HS512: ['sha512'] };
    function mac(alg, secret, data) {
      var key = typeof secret === 'string' ? G.Buffer.from(secret) : secret && secret.export ? G.Buffer.from(String(secret.export())) : G.Buffer.from(secret);
      if (alg === 'HS256') return crypto.createHmac('sha256', key).update(data).digest();
      return G.Buffer.from(sha2.hmac(alg === 'HS384', new Uint8Array(key), new Uint8Array(G.Buffer.from(data))));
    }
    function checkAlg(alg) { if (!ALGS[alg]) throw new JsonWebTokenError('Algorithm "' + alg + '" is not available in the Learnbyte playground (it supports HS256, HS384 and HS512)'); }
    var parseMs = (function () { var ms = require('ms'); return function (v) { return ms(v); }; })();
    function timespan(time, iat) {
      if (typeof time === 'string') { var m = parseMs(time); if (m === undefined) return; return Math.floor(iat + m / 1000); }
      if (typeof time === 'number') return iat + time;
    }
    function decode(token, options) {
      options = options || {};
      if (typeof token !== 'string') return null;
      var parts = token.split('.');
      if (parts.length !== 3) return null;
      var header, payload;
      try { header = JSON.parse(b64urlDecode(parts[0]).toString('utf8')); } catch (e) { return null; }
      var raw = b64urlDecode(parts[1]).toString('utf8');
      try { payload = JSON.parse(raw); } catch (e) { return null; }
      if (typeof payload !== 'object' || payload === null) { if (!options.json && options.json !== undefined) payload = raw; else if (typeof payload !== 'object') payload = raw; }
      if (options.complete) return { header: header, payload: payload, signature: parts[2] };
      return payload;
    }
    function sign(payload, secretOrPrivateKey, options, callback) {
      if (typeof options === 'function') { callback = options; options = {}; } else options = options || {};
      var isObjectPayload = typeof payload === 'object' && !G.Buffer.isBuffer(payload);
      var header = Object.assign({ alg: options.algorithm || 'HS256', typ: isObjectPayload ? 'JWT' : undefined, kid: options.keyid }, options.header);
      function failure(err) { if (callback) { G.setImmediate(callback, err); return; } throw err; }
      if (!secretOrPrivateKey && options.algorithm !== 'none') return failure(new Error('secretOrPrivateKey must have a value'));
      if (typeof payload === 'undefined') return failure(new Error('payload is required'));
      if (isObjectPayload) {
        if (typeof payload.exp !== 'undefined' && options.expiresIn !== undefined) return failure(new Error('Bad "options.expiresIn" option the payload already has an "exp" property.'));
        payload = Object.assign({}, payload);
      } else {
        var inv = ['expiresIn', 'notBefore', 'noTimestamp', 'audience', 'issuer', 'subject', 'jwtid'].filter(function (k) { return typeof options[k] !== 'undefined'; });
        if (inv.length) return failure(new Error('invalid ' + inv[0] + ' option for ' + (typeof payload) + ' payload'));
      }
      try { checkAlg(header.alg); } catch (e) { return failure(e); }
      var timestamp = payload.iat || Math.floor(Date.now() / 1000);
      if (options.noTimestamp) delete payload.iat; else if (isObjectPayload) payload.iat = timestamp;
      if (typeof options.notBefore !== 'undefined') {
        var nbf = timespan(options.notBefore, timestamp);
        if (typeof nbf === 'undefined') return failure(new Error('"notBefore" should be a number of seconds or string representing a timespan eg: "1d", "20h", 60'));
        payload.nbf = nbf;
      }
      if (typeof options.expiresIn !== 'undefined' && typeof payload === 'object') {
        var exp = timespan(options.expiresIn, timestamp);
        if (typeof exp === 'undefined') return failure(new Error('"expiresIn" should be a number of seconds or string representing a timespan eg: "1d", "20h", 60'));
        payload.exp = exp;
      }
      var claims = { audience: 'aud', issuer: 'iss', subject: 'sub', jwtid: 'jti' };
      for (var k in claims) {
        if (options[k] !== undefined) { if (typeof payload[claims[k]] !== 'undefined') return failure(new Error('Bad "options.' + k + '" option. The payload already has an "' + claims[k] + '" property.')); payload[claims[k]] = options[k]; }
      }
      Object.keys(header).forEach(function (h) { if (header[h] === undefined) delete header[h]; });
      var signingInput = b64url(JSON.stringify(header)) + '.' + b64url(typeof payload === 'string' ? payload : JSON.stringify(payload));
      var token = signingInput + '.' + b64url(mac(header.alg, secretOrPrivateKey, signingInput));
      if (callback) { G.setImmediate(callback, null, token); return; }
      return token;
    }
    function verify(jwtString, secretOrPublicKey, options, callback) {
      if (typeof options === 'function' && !callback) { callback = options; options = {}; }
      if (!options) options = {};
      options = Object.assign({}, options);
      var done;
      if (callback) done = function (err, val) { G.setImmediate(callback, err, val); };
      else done = function (err, data) { if (err) throw err; return data; };
      if (!jwtString) return done(new JsonWebTokenError('jwt must be provided'));
      if (typeof jwtString !== 'string') return done(new JsonWebTokenError('jwt must be a string'));
      var parts = jwtString.split('.');
      if (parts.length !== 3) return done(new JsonWebTokenError('jwt malformed'));
      var decoded = decode(jwtString, { complete: true });
      if (!decoded) return done(new JsonWebTokenError('invalid token'));
      var header = decoded.header, hasSignature = parts[2].trim() !== '';
      if (!hasSignature && secretOrPublicKey) return done(new JsonWebTokenError('jwt signature is required'));
      if (hasSignature && !secretOrPublicKey) return done(new JsonWebTokenError('secret or public key must be provided'));
      if (!hasSignature && !options.algorithms) return done(new JsonWebTokenError('please specify "none" in "algorithms" to verify unsigned tokens'));
      var algs = options.algorithms || ['HS256', 'HS384', 'HS512'];
      if (algs.indexOf(header.alg) === -1) return done(new JsonWebTokenError('invalid algorithm'));
      var valid;
      try { checkAlg(header.alg); valid = b64url(mac(header.alg, secretOrPublicKey, parts[0] + '.' + parts[1])) === parts[2]; } catch (e) { return done(new JsonWebTokenError('invalid signature')); }
      if (!valid) return done(new JsonWebTokenError('invalid signature'));
      var payload = decoded.payload, clock = options.clockTimestamp || Math.floor(Date.now() / 1000);
      if (typeof payload.nbf !== 'undefined' && !options.ignoreNotBefore) {
        if (typeof payload.nbf !== 'number') return done(new JsonWebTokenError('invalid nbf value'));
        if (payload.nbf > clock + (options.clockTolerance || 0)) return done(new NotBeforeError('jwt not active', new Date(payload.nbf * 1000)));
      }
      if (typeof payload.exp !== 'undefined' && !options.ignoreExpiration) {
        if (typeof payload.exp !== 'number') return done(new JsonWebTokenError('invalid exp value'));
        if (clock >= payload.exp + (options.clockTolerance || 0)) return done(new TokenExpiredError('jwt expired', new Date(payload.exp * 1000)));
      }
      if (options.audience) {
        var audiences = [].concat(options.audience), target = [].concat(payload.aud);
        var match = target.some(function (t) { return audiences.some(function (a) { return a instanceof RegExp ? a.test(t) : a === t; }); });
        if (!match) return done(new JsonWebTokenError('jwt audience invalid. expected: ' + audiences.join(' or ')));
      }
      if (options.issuer) {
        var issuers = [].concat(options.issuer);
        if ((typeof options.issuer === 'string' && payload.iss !== options.issuer) || (Array.isArray(options.issuer) && issuers.indexOf(payload.iss) === -1)) return done(new JsonWebTokenError('jwt issuer invalid. expected: ' + issuers.join(' or ')));
      }
      if (options.subject && payload.sub !== options.subject) return done(new JsonWebTokenError('jwt subject invalid. expected: ' + options.subject));
      if (options.jwtid && payload.jti !== options.jwtid) return done(new JsonWebTokenError('jwt jwtid invalid. expected: ' + options.jwtid));
      if (options.maxAge) {
        if (typeof payload.iat !== 'number') return done(new JsonWebTokenError('iat required when maxAge is specified'));
        var maxAgeTs = timespan(options.maxAge, payload.iat);
        if (typeof maxAgeTs === 'undefined') return done(new JsonWebTokenError('"maxAge" should be a number of seconds or string representing a timespan eg: "1d", "20h", 60'));
        if (clock >= maxAgeTs + (options.clockTolerance || 0)) return done(new TokenExpiredError('maxAge exceeded', new Date(maxAgeTs * 1000)));
      }
      return done(null, options.complete ? { header: header, payload: payload, signature: decoded.signature } : payload);
    }
    module.exports = { sign: sign, verify: verify, decode: decode, JsonWebTokenError: JsonWebTokenError, TokenExpiredError: TokenExpiredError, NotBeforeError: NotBeforeError };
    module.exports.default = module.exports;
  });

  /* ------------------------------------------------------------------ bcrypt / bcryptjs (emulation, see header comment) */
  function makeBcrypt(variant) {
    return function (require, module) {
      var crypto = require('crypto');
      var ALPHA = './ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789', PREFIX = variant === 'bcrypt' ? '2b' : '2a';
      function enc(bytes, len) {
        var out = '', i = 0;
        while (out.length < len) {
          var c1 = bytes[i++] || 0, c2 = bytes[i++] || 0, c3 = bytes[i++] || 0;
          out += ALPHA[c1 >> 2] + ALPHA[((c1 & 3) << 4) | (c2 >> 4)] + ALPHA[((c2 & 15) << 2) | (c3 >> 6)] + ALPHA[c3 & 63];
        }
        return out.slice(0, len);
      }
      function genSaltSync(rounds, seedLength) {
        if (rounds === undefined || rounds === null) rounds = 10;
        if (typeof rounds !== 'number') throw new Error('Illegal arguments: ' + typeof rounds + ', ' + typeof seedLength);
        if (rounds < 4) rounds = 4; else if (rounds > 31) rounds = 31;
        return '$' + PREFIX + '$' + (rounds < 10 ? '0' : '') + rounds + '$' + enc(randomBytes(16), 22);
      }
      function hashWithSalt(pw, salt) {
        var m = /^\$2[abxy]\$(\d\d)\$([./A-Za-z0-9]{22})/.exec(salt);
        if (!m) throw new Error('Invalid salt. Salt must be in the form of: $Vers$log2(NumRounds)$saltvalue');
        var rounds = parseInt(m[1], 10), iterations = Math.min(512, Math.max(16, Math.pow(2, rounds - 4)));
        var dk = crypto.pbkdf2Sync(String(pw), m[2], iterations, 23, 'sha256');
        return '$' + salt.charAt(1) + salt.charAt(2) + '$' + m[1] + '$' + m[2] + enc(dk, 31);
      }
      function badArgs(a, b) { return new Error(variant === 'bcrypt' ? 'data and salt arguments required' : 'Illegal arguments: ' + typeof a + ', ' + typeof b); }
      function hashSync(s, salt) {
        if (typeof s !== 'string' && !G.Buffer.isBuffer(s)) throw badArgs(s, salt);
        if (salt === undefined || salt === null) { if (variant === 'bcrypt') throw badArgs(s, salt); salt = 10; }
        if (typeof salt === 'number') salt = genSaltSync(salt);
        if (typeof salt !== 'string') throw badArgs(s, salt);
        return hashWithSalt(G.Buffer.isBuffer(s) ? s.toString() : s, salt);
      }
      function compareSync(s, hash) {
        if (typeof s !== 'string' || typeof hash !== 'string') { if (variant === 'bcrypt') throw new Error('data and hash arguments required'); throw new Error('Illegal arguments: ' + typeof s + ', ' + typeof hash); }
        if (hash.length !== 60) return false;
        var m = /^(\$2[abxy]\$\d\d\$[./A-Za-z0-9]{22})/.exec(hash);
        if (!m) return false;
        return hashWithSalt(s, m[1]) === hash;
      }
      function wrap(fn, nargs) {
        return function () {
          var args = Array.prototype.slice.call(arguments), cb = typeof args[args.length - 1] === 'function' ? args.pop() : null;
          if (cb) { try { var r = fn.apply(null, args); G.setImmediate(cb, null, r); } catch (e) { G.setImmediate(cb, e); } return undefined; }
          return new Promise(function (resolve, reject) { G.setImmediate(function () { try { resolve(fn.apply(null, args)); } catch (e) { reject(e); } }); });
        };
      }
      function getRounds(hash) { if (typeof hash !== 'string') throw new Error('Illegal arguments: ' + typeof hash); return parseInt(hash.split('$')[2], 10); }
      function getSalt(hash) { if (typeof hash !== 'string') throw new Error('Illegal arguments: ' + typeof hash); if (hash.length !== 60) throw new Error('Illegal hash length: ' + hash.length + ' != 60'); return hash.substring(0, 29); }
      var api = { genSaltSync: genSaltSync, genSalt: wrap(function (r, s) { return genSaltSync(r, s); }), hashSync: hashSync, hash: wrap(hashSync), compareSync: compareSync, compare: wrap(compareSync), getRounds: getRounds, getSalt: getSalt, truncates: function (s) { return byteLen(s) > 72; } };
      function byteLen(s) { return new TextEncoder().encode(String(s)).length; }
      module.exports = api; api.default = api;
    };
  }
  pg.define('bcryptjs', makeBcrypt('bcryptjs'));
  pg.define('bcrypt', makeBcrypt('bcrypt'));

  /* ------------------------------------------------------------------ dotenv */
  function dotenvParse(src) {
    var obj = {}, lines = String(src).replace(/\r\n?/g, '\n');
    var LINE = /(?:^|^)\s*(?:export\s+)?([\w.-]+)(?:\s*=\s*?|:\s+?)(\s*'(?:\\'|[^'])*'|\s*"(?:\\"|[^"])*"|\s*`(?:\\`|[^`])*`|[^#\r\n]+)?\s*(?:#.*)?(?:$|$)/mg, match;
    while ((match = LINE.exec(lines)) != null) {
      var key = match[1], value = (match[2] || '').trim(), q = value[0];
      value = value.replace(/^(['"`])([\s\S]*)\1$/mg, '$2');
      if (q === '"') value = value.replace(/\\n/g, '\n').replace(/\\r/g, '\r');
      obj[key] = value;
    }
    return obj;
  }
  pg.define('dotenv', function (require, module) {
    var fs = require('fs'), nodePath = require('path');
    function config(options) {
      var opts = options || {}, dotenvPath = nodePath.resolve(G.process.cwd(), '.env'), encoding = 'utf8', override = !!opts.override;
      if (opts.path) dotenvPath = nodePath.resolve(G.process.cwd(), String(opts.path));
      if (opts.encoding) encoding = opts.encoding;
      try {
        var parsed = dotenvParse(fs.readFileSync(dotenvPath, { encoding: encoding }));
        var target = opts.processEnv || G.process.env;
        Object.keys(parsed).forEach(function (k) { if (!hasOwn.call(target, k) || override) target[k] = parsed[k]; });
        return { parsed: parsed };
      } catch (e) {
        if (opts.debug) G.console.log('[dotenv] ' + e.message);
        return { error: e };
      }
    }
    module.exports = { config: config, parse: dotenvParse, populate: function (proc, parsed, o) { Object.keys(parsed).forEach(function (k) { if (!hasOwn.call(proc, k) || (o && o.override)) proc[k] = parsed[k]; }); } };
    module.exports.default = module.exports;
  });
  pg.define('dotenv/config', function (require) { var d = require('dotenv'); var r = d.config(); return { parsed: r.parsed, error: r.error }; });

  /* ------------------------------------------------------------------ uuid */
  pg.define('uuid', function (require, module) {
    var hex = []; for (var i = 0; i < 256; i++) hex.push((i + 256).toString(16).slice(1));
    function stringify(a, o) { o = o || 0; return (hex[a[o]] + hex[a[o + 1]] + hex[a[o + 2]] + hex[a[o + 3]] + '-' + hex[a[o + 4]] + hex[a[o + 5]] + '-' + hex[a[o + 6]] + hex[a[o + 7]] + '-' + hex[a[o + 8]] + hex[a[o + 9]] + '-' + hex[a[o + 10]] + hex[a[o + 11]] + hex[a[o + 12]] + hex[a[o + 13]] + hex[a[o + 14]] + hex[a[o + 15]]).toLowerCase(); }
    var RE = /^(?:[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$/i;
    function validate(u) { return typeof u === 'string' && RE.test(u); }
    function version(u) { if (!validate(u)) throw TypeError('Invalid UUID'); return parseInt(u.slice(14, 15), 16); }
    function parse(u) { if (!validate(u)) throw TypeError('Invalid UUID'); var b = new Uint8Array(16), s = u.replace(/-/g, ''); for (var i = 0; i < 16; i++) b[i] = parseInt(s.substr(i * 2, 2), 16); return b; }
    function v4(options) {
      var b = options && options.random ? Uint8Array.from(options.random) : (options && options.rng ? options.rng() : randomBytes(16));
      b[6] = (b[6] & 0x0f) | 0x40; b[8] = (b[8] & 0x3f) | 0x80;
      return stringify(b);
    }
    var clock = null, last = 0, node = null;
    function v1() {
      if (!node) { node = randomBytes(6); node[0] |= 1; clock = (randomBytes(2)[0] << 8 | randomBytes(2)[1]) & 0x3fff; }
      var msecs = Date.now(); if (msecs <= last) clock = (clock + 1) & 0x3fff; last = msecs;
      var ts = BigInt(msecs + 12219292800000) * 10000n, tl = Number(ts & 0xffffffffn), tmh = Number((ts >> 32n) & 0xfffffffn);
      var b = new Uint8Array(16);
      b[0] = (tl >>> 24) & 255; b[1] = (tl >>> 16) & 255; b[2] = (tl >>> 8) & 255; b[3] = tl & 255;
      b[4] = (tmh >>> 8) & 255; b[5] = tmh & 255; b[6] = ((tmh >>> 24) & 0xf) | 0x10; b[7] = (tmh >>> 16) & 255;
      b[8] = (clock >>> 8) | 0x80; b[9] = clock & 255;
      for (var i = 0; i < 6; i++) b[10 + i] = node[i];
      return stringify(b);
    }
    function v7() {
      var b = randomBytes(16), ms = BigInt(Date.now());
      b[0] = Number((ms >> 40n) & 255n); b[1] = Number((ms >> 32n) & 255n); b[2] = Number((ms >> 24n) & 255n); b[3] = Number((ms >> 16n) & 255n); b[4] = Number((ms >> 8n) & 255n); b[5] = Number(ms & 255n);
      b[6] = (b[6] & 0x0f) | 0x70; b[8] = (b[8] & 0x3f) | 0x80;
      return stringify(b);
    }
    function named(ver, algo) {
      function gen(value, namespace) {
        var ns = typeof namespace === 'string' ? parse(namespace) : namespace;
        var val = typeof value === 'string' ? new TextEncoder().encode(value) : value;
        var all = new Uint8Array(ns.length + val.length); all.set(ns); all.set(val, ns.length);
        var h = pg.hash[algo](all), b = new Uint8Array(16); b.set(h.subarray(0, 16));
        b[6] = (b[6] & 0x0f) | ver; b[8] = (b[8] & 0x3f) | 0x80;
        return stringify(b);
      }
      gen.DNS = '6ba7b810-9dad-11d1-80b4-00c04fd430c8'; gen.URL = '6ba7b811-9dad-11d1-80b4-00c04fd430c8';
      return gen;
    }
    module.exports = { v1: v1, v3: named(0x30, 'md5'), v4: v4, v5: named(0x50, 'sha1'), v7: v7, validate: validate, version: version, parse: parse, stringify: stringify, NIL: '00000000-0000-0000-0000-000000000000', MAX: 'ffffffff-ffff-ffff-ffff-ffffffffffff' };
  });

  /* ------------------------------------------------------------------ compression, method-override */
  pg.define('compression', function (require, module) {
    function compression() { return function compressionMw(req, res, next) { pg.vary(res, 'Accept-Encoding'); next(); }; }
    module.exports = compression; compression.default = compression; compression.filter = function () { return true; };
  });
  pg.define('method-override', function (require, module) {
    function methodOverride(getter, options) {
      var opts = options || {}, g = getter === undefined ? 'X-HTTP-Method-Override' : getter, methods = opts.methods === undefined ? ['POST'] : opts.methods;
      var get = typeof g === 'function' ? g : String(g).substr(0, 2).toLowerCase() === 'x-' ? function (req) { return req.headers[String(g).toLowerCase()]; } : function (req) {
        var q = (req.originalUrl || req.url || '').indexOf('?'); var qs = q === -1 ? '' : (req.originalUrl || req.url).slice(q + 1);
        var v = require('querystring').parse(qs)[g]; return Array.isArray(v) ? v[v.length - 1] : v;
      };
      return function methodOverrideMw(req, res, next) {
        var method, val;
        req.originalMethod = req.originalMethod || req.method;
        if (methods && methods.indexOf(req.originalMethod) === -1) return next();
        val = get(req, res);
        method = Array.isArray(val) ? val[0] : val;
        if (method !== undefined && /^[A-Za-z]+$/.test(method)) req.method = method.toUpperCase();
        next();
      };
    }
    module.exports = methodOverride; methodOverride.default = methodOverride;
  });

  /* ------------------------------------------------------------------ express-validator (v7 style) */
  pg.define('express-validator', function (require, module) {
    var V = require('validator');
    var CONTEXTS = 'express-validator#contexts';
    var LOCATIONS = ['body', 'cookies', 'headers', 'params', 'query'];
    function toStr(v) { if (Array.isArray(v) && false) return ''; if (v instanceof Date) return v.toISOString(); if (v !== null && typeof v === 'object' && typeof v.toString === 'function' && v.toString !== Object.prototype.toString) return v.toString(); if (v !== null && typeof v === 'object') return '[object Object]'; return v == null ? '' : String(v); }
    function getPath(obj, path) { var cur = obj; var parts = String(path).split(/\.|\[(\d+)\]/).filter(function (x) { return x !== undefined && x !== ''; }); for (var i = 0; i < parts.length; i++) { if (cur == null) return undefined; cur = cur[parts[i]]; } return path === '' ? obj : cur; }
    function setPath(obj, path, val) { var parts = String(path).split(/\.|\[(\d+)\]/).filter(function (x) { return x !== undefined && x !== ''; }); var cur = obj; for (var i = 0; i < parts.length - 1; i++) { if (cur[parts[i]] == null || typeof cur[parts[i]] !== 'object') cur[parts[i]] = /^\d+$/.test(parts[i + 1]) ? [] : {}; cur = cur[parts[i]]; } cur[parts[parts.length - 1]] = val; }
    function expandPaths(obj, field) {
      // supports wildcards: items.*.qty
      if (field === '' || field === undefined) return [''];
      var parts = String(field).split('.'), paths = [''];
      parts.forEach(function (part) {
        var next = [];
        paths.forEach(function (base) {
          if (part === '*') {
            var node = base === '' ? obj : getPath(obj, base);
            if (Array.isArray(node)) node.forEach(function (_, i) { next.push(base === '' ? String(i) : base + '[' + i + ']'); });
            else if (isObj(node)) Object.keys(node).forEach(function (k) { next.push(base === '' ? k : base + '.' + k); });
          } else next.push(base === '' ? part : /^\d+$/.test(part) ? base + '[' + part + ']' : base + '.' + part);
        });
        paths = next;
      });
      return paths;
    }
    function makeChain(fields, locations, defaultMessage) {
      var items = [], optional = false, ctxLocations = locations;
      var fieldList = [].concat(fields === undefined ? '' : fields);
      var chain = async function (req, res, next) { try { await chain.run(req); next(); } catch (e) { next(e); } };
      var lastItem = null;
      function add(item) { items.push(item); lastItem = item; return chain; }
      chain.builder = { items: items };
      chain.run = async function (req) {
        var ctx = { fields: fieldList, locations: ctxLocations, errors: [], instances: [] };
        var instances = [];
        fieldList.forEach(function (field) {
          var found = [];
          ctxLocations.forEach(function (loc) {
            var root = req[loc];
            if (root === undefined) return;
            expandPaths(root, field).forEach(function (p) { var v = getPath(root, p); found.push({ location: loc, path: p, value: v, root: root }); });
          });
          var defined = found.filter(function (f) { return f.value !== undefined; });
          if (!defined.length && found.length) defined = [found[0]];
          if (!found.length) { var loc0 = ctxLocations[0]; if (req[loc0] === undefined) req[loc0] = {}; defined = [{ location: loc0, path: field, value: undefined, root: req[loc0] }]; }
          instances.push.apply(instances, defined);
        });
        for (var ii = 0; ii < instances.length; ii++) {
          var inst = instances[ii], stopped = false;
          inst.hadError = false;
          for (var si = 0; si < items.length && !stopped; si++) {
            var it = items[si];
            if (it.kind === 'optional') { continue; }
            var skipOptional = optional && ((optional.values === 'falsy' || optional.checkFalsy) ? !inst.value : (optional.nullable ? inst.value == null : inst.value === undefined));
            if (skipOptional && it.kind !== 'default') { continue; }
            if (it.kind === 'if') {
              var passed;
              try { if (typeof it.cond === 'function' && !it.cond.builder) { var r = await it.cond(inst.value, { req: req, location: inst.location, path: inst.path }); passed = r !== false && r != null ? !!r : !!r; } else { var rr = await it.cond.run(req); passed = rr.isEmpty(); } } catch (e) { passed = false; }
              if (!passed) { stopped = true; }
              continue;
            }
            if (it.kind === 'default') { if (inst.value === undefined || inst.value === null || (it.falsy && !inst.value) || (typeof it.def === 'function' && false)) { inst.value = typeof it.def === 'function' ? it.def(inst.value, { req: req, location: inst.location, path: inst.path }) : it.def; if (inst.path !== '') setPath(inst.root, inst.path, inst.value); } continue; }
            if (it.kind === 'sanitizer') {
              var apply = function (x) { return it.fn(x); };
              var nv;
              if (it.custom) nv = await it.fn(inst.value, { req: req, location: inst.location, path: inst.path });
              else nv = Array.isArray(inst.value) ? inst.value.map(function (x) { return apply(toStr(x)); }) : (inst.value === undefined && false ? undefined : apply(toStr(inst.value)));
              inst.value = nv; if (inst.path !== '') setPath(inst.root, inst.path, nv);
              continue;
            }
            var failed = false, failValue = inst.value, msg = it.message !== undefined ? it.message : defaultMessage;
            if (it.kind === 'custom') {
              try {
                var res = it.fn(inst.value, { req: req, location: inst.location, path: inst.path });
                var awaited = await res, isPromise = res && typeof res.then === 'function';
                failed = it.negated ? !!(isPromise ? true : awaited) : (!isPromise && !awaited);
                if (it.negated && isPromise) failed = true; else if (it.negated) failed = !!awaited; else if (isPromise) failed = false;
              } catch (e) { failed = true; if (it.message === undefined && defaultMessage === undefined) msg = e instanceof Error ? e.message : e; }
            } else if (it.kind === 'type') {
              var ok = it.fn(inst.value); failed = it.negated ? ok : !ok;
            } else if (it.kind === 'exists') {
              var has = inst.value !== undefined; if (it.opts.checkNull && inst.value === null) has = false; if (it.opts.checkFalsy || it.opts.values === 'falsy') has = has && !!inst.value; else if (it.opts.values === 'null') has = has && inst.value !== null;
              failed = it.negated ? has : !has;
            } else {
              var values = Array.isArray(inst.value) && !it.noArray ? inst.value : [inst.value];
              for (var vi = 0; vi < values.length; vi++) {
                var good;
                try { good = it.fn.apply(null, [toStr(values[vi])].concat(it.args)); } catch (e) { good = false; }
                if (it.negated ? good : !good) { failed = true; failValue = values[vi]; break; }
              }
            }
            if (failed) {
              ctx.errors.push({ type: 'field', value: failValue, msg: msg === undefined ? 'Invalid value' : (typeof msg === 'function' ? msg(failValue, { req: req, location: inst.location, path: inst.path }) : msg), path: inst.path, location: inst.location });
              inst.hadError = true;
              if (it.bail) stopped = true;
            }
            it.lastFailed = failed;
          }
        }
        ctx.instances = instances;
        (req[CONTEXTS] = req[CONTEXTS] || []).push(ctx);
        return resultOf(ctx.errors, function (e) { return e; });
      };
      // modifiers
      chain.not = function () { chain._negate = true; return chain; };
      chain.withMessage = function (m) { if (lastItem) lastItem.message = m; return chain; };
      chain.bail = function (o) { if (lastItem) lastItem.bail = true; else add({ kind: 'noop', bail: true }); return chain; };
      chain.optional = function (o) { optional = o === undefined ? {} : o; if (optional === true) optional = {}; return chain; };
      chain.if = function (cond) { items.push({ kind: 'if', cond: cond }); lastItem = null; return chain; };
      chain.default = function (v) { items.push({ kind: 'default', def: v }); lastItem = null; return chain; };
      chain.exists = function (o) { return add({ kind: 'exists', opts: o || {}, negated: takeNeg() }); };
      chain.notEmpty = function (o) { return add({ kind: 'std', fn: function (s) { return V.isEmpty(s, { ignore_whitespace: !!(o && o.ignore_whitespace) }); }, args: [], negated: !takeNeg() }); };
      function takeNeg() { var n = !!chain._negate; chain._negate = false; return n; }
      chain.custom = function (fn) { return add({ kind: 'custom', fn: fn, negated: takeNeg() }); };
      chain.customSanitizer = function (fn) { return add({ kind: 'sanitizer', fn: fn, custom: true }); };
      var typeChecks = {
        isString: function (v) { return typeof v === 'string'; },
        isBoolean: null, isObject: function (v) { return isObj(v) && !Array.isArray(v); }, isNumber: function (v) { return typeof v === 'number'; }
      };
      chain.isString = function () { return add({ kind: 'type', fn: typeChecks.isString, negated: takeNeg() }); };
      chain.isObject = function (o) { return add({ kind: 'type', fn: function (v) { return isObj(v) && (!Array.isArray(v) || (o && o.strict === false)); }, negated: takeNeg() }); };
      chain.isArray = function (o) { o = o || {}; return add({ kind: 'type', fn: function (v) { return Array.isArray(v) && (o.min === undefined || v.length >= o.min) && (o.max === undefined || v.length <= o.max); }, negated: takeNeg() }); };
      chain.isIn = function (vals) { return add({ kind: 'std', fn: V.isIn, args: [vals], negated: takeNeg() }); };
      chain.isLength = function (o) { return add({ kind: 'std', fn: V.isLength, args: [o], negated: takeNeg(), noArray: false }); };
      chain.isEmpty = function (o) { return add({ kind: 'std', fn: V.isEmpty, args: [o], negated: takeNeg() }); };
      chain.equals = function (c) { return add({ kind: 'std', fn: V.equals, args: [c], negated: takeNeg() }); };
      chain.isUUID = function (v) { return add({ kind: 'std', fn: V.isUUID, args: [v], negated: takeNeg() }); };
      ['contains', 'isAlpha', 'isAlphanumeric', 'isAscii', 'isBase64', 'isBoolean', 'isByteLength', 'isCreditCard', 'isDate', 'isDecimal', 'isEmail', 'isFloat', 'isHexColor', 'isHexadecimal', 'isInt', 'isIP', 'isISO8601', 'isJSON', 'isJWT', 'isLowercase', 'isMobilePhone', 'isNumeric', 'isPort', 'isStrongPassword', 'isUppercase', 'isURL', 'matches', 'isAfter', 'isBefore'].forEach(function (name) {
        chain[name] = function () { var args = Array.prototype.slice.call(arguments); return add({ kind: 'std', fn: V[name], args: args, negated: takeNeg() }); };
      });
      chain.isNumber = chain.isNumeric;
      ['trim', 'ltrim', 'rtrim', 'escape', 'unescape', 'normalizeEmail', 'stripLow', 'blacklist', 'whitelist', 'toInt', 'toFloat', 'toBoolean', 'toDate'].forEach(function (name) {
        chain[name] = function () { var args = Array.prototype.slice.call(arguments); return add({ kind: 'sanitizer', fn: function (s) { return V[name].apply(null, [s].concat(args)); } }); };
      });
      chain.toLowerCase = function () { return add({ kind: 'sanitizer', fn: function (s) { return s.toLowerCase(); } }); };
      chain.toUpperCase = function () { return add({ kind: 'sanitizer', fn: function (s) { return s.toUpperCase(); } }); };
      chain.replace = function (a, b) { return add({ kind: 'sanitizer', fn: function (s) { return s.replace(a, b); } }); };
      chain.isWhitelisted = function (chars) { return add({ kind: 'std', fn: function (s) { return V.whitelist(s, chars) === s; }, args: [], negated: takeNeg() }); };
      chain.in = function (locs) { ctxLocations = [].concat(locs); return chain; };
      return chain;
    }
    function resultOf(errors, formatter) {
      var fmt = formatter;
      var r = {
        isEmpty: function () { return errors.length === 0; },
        array: function (o) {
          var list = errors;
          if (o && o.onlyFirstError) { var seen = {}; list = errors.filter(function (e) { if (seen[e.path]) return false; seen[e.path] = true; return true; }); }
          return list.map(fmt);
        },
        mapped: function () { var out = {}; errors.forEach(function (e) { if (!hasOwn.call(out, e.path)) out[e.path] = fmt(e); }); return out; },
        formatWith: function (f) { return resultOf(errors, f); },
        throw: function () { if (errors.length) { var err = new Error('Validation failed'); err.errors = errors.map(fmt); err.array = function () { return err.errors; }; err.mapped = function () { return r.mapped(); }; throw err; } },
        context: errors
      };
      return r;
    }
    function validationResult(req) {
      var contexts = req[CONTEXTS] || [], errors = [];
      contexts.forEach(function (c) { errors = errors.concat(c.errors); });
      return resultOf(errors, function (e) { return e; });
    }
    validationResult.withDefaults = function (o) { return function (req) { var r = validationResult(req); return o && o.formatter ? r.formatWith(o.formatter) : r; }; };
    function matchedData(req, options) {
      options = options || {}; var out = {}, contexts = req[CONTEXTS] || [];
      var onlyValid = options.onlyValidData !== false;
      contexts.forEach(function (c) {
        c.instances.forEach(function (i) {
          if (options.locations && options.locations.indexOf(i.location) === -1) return;
          if (onlyValid && i.hadError) return;
          if (i.value === undefined && !options.includeOptionals) return;
          if (i.path === '') return;
          setPath(out, i.path, i.value);
        });
      });
      return out;
    }
    function builder(locs) { return function (fields, message) { return makeChain(fields, locs, message); }; }
    function checkSchema(schema, defaultLocations) {
      var chains = Object.keys(schema).map(function (field) {
        var def = schema[field], locs = def.in ? [].concat(def.in) : (defaultLocations || LOCATIONS), ch = makeChain(field, locs, def.errorMessage);
        Object.keys(def).forEach(function (k) {
          if (k === 'in' || k === 'errorMessage') return;
          var spec = def[k];
          if (k === 'optional') { if (spec) ch.optional(spec === true ? {} : spec.options || spec); return; }
          if (k === 'exists' || typeof ch[k] === 'function') {
            if (spec && spec.negated) ch.not();
            var args = spec && spec.options !== undefined ? [].concat(spec.options) : [];
            if (k === 'custom') args = [spec.options];
            if (k === 'isLength' || k === 'isInt' || k === 'isFloat' || k === 'isIn') args = spec && spec.options !== undefined ? [spec.options] : [];
            ch[k].apply(ch, spec === true || spec === undefined ? [] : args);
            if (spec && spec.errorMessage !== undefined) ch.withMessage(spec.errorMessage);
            if (spec && spec.bail) ch.bail();
          }
        });
        return ch;
      });
      var mw = async function (req, res, next) { try { for (var i = 0; i < chains.length; i++) await chains[i].run(req); next(); } catch (e) { next(e); } };
      mw.run = async function (req) { for (var i = 0; i < chains.length; i++) await chains[i].run(req); return validationResult(req); };
      return mw;
    }
    function oneOf(chainsList, o) {
      var mw = async function (req, res, next) {
        var all = [].concat(chainsList), groups = all.map(function (g) { return [].concat(g); }), anyOk = false, collected = [];
        for (var gi = 0; gi < groups.length && !anyOk; gi++) {
          var tmp = { body: req.body, cookies: req.cookies, headers: req.headers, params: req.params, query: req.query }, errs = [];
          for (var ci = 0; ci < groups[gi].length; ci++) { var before = (req[CONTEXTS] || []).length; var rr = await groups[gi][ci].run(req); (req[CONTEXTS] || []).splice(before); errs = errs.concat(rr.context); }
          if (!errs.length) anyOk = true; else collected = collected.concat(errs);
        }
        if (!anyOk) (req[CONTEXTS] = req[CONTEXTS] || []).push({ errors: [{ type: 'alternative', msg: (o && o.message) || 'Invalid value(s)', nestedErrors: collected }], instances: [] });
        next();
      };
      return mw;
    }
    module.exports = { body: builder(['body']), param: builder(['params']), query: builder(['query']), cookie: builder(['cookies']), header: builder(['headers']), check: builder(LOCATIONS), buildCheckFunction: builder, validationResult: validationResult, matchedData: matchedData, checkSchema: checkSchema, oneOf: oneOf };
    module.exports.default = module.exports;
  });

  /* ------------------------------------------------------------------ express-session */
  pg.define('express-session', function (require, module) {
    var cookieLib = require('cookie'), signLib = require('cookie-signature'), crypto = require('crypto');
    function Cookie(options) {
      this.path = '/'; this.maxAge = null; this.httpOnly = true; this.domain = undefined; this.secure = undefined; this.sameSite = undefined; this._expires = undefined;
      if (options) Object.keys(options).forEach(function (k) { this[k] = options[k]; }, this);
      this.originalMaxAge = this.maxAge === undefined ? null : this.maxAge;
    }
    Object.defineProperty(Cookie.prototype, 'expires', { get: function () { return this._expires; }, set: function (v) { this._expires = v; this.originalMaxAge = this.maxAge; } });
    Object.defineProperty(Cookie.prototype, 'maxAge', { get: function () { return this.expires instanceof Date ? this.expires.getTime() - Date.now() : this._maxAge === undefined ? null : this._maxAge; }, set: function (ms) { if (ms && typeof ms !== 'number' && !(ms instanceof Date)) throw new TypeError('maxAge must be a number'); if (ms instanceof Date) this.expires = ms; else if (ms === null || ms === undefined) { this._expires = undefined; this._maxAge = ms; } else { this._expires = new Date(Date.now() + ms); this._maxAge = ms; this.originalMaxAge = ms; } } });
    Cookie.prototype.serialize = function (name, val) { return cookieLib.serialize(name, val, this.data); };
    Cookie.prototype.toJSON = function () { return this.data; };
    Object.defineProperty(Cookie.prototype, 'data', { get: function () { return { originalMaxAge: this.originalMaxAge, partitioned: this.partitioned, priority: this.priority, expires: this._expires, secure: this.secure, httpOnly: this.httpOnly, domain: this.domain, path: this.path, sameSite: this.sameSite }; } });
    function Session(req, data) {
      Object.defineProperty(this, 'req', { value: req, writable: true }); Object.defineProperty(this, 'id', { value: req.sessionID, writable: true });
      if (typeof data === 'object' && data !== null) Object.keys(data).forEach(function (k) { if (!(k in this)) this[k] = data[k]; }, this);
    }
    Session.prototype.touch = function () { return this.resetMaxAge(); };
    Session.prototype.resetMaxAge = function () { this.cookie.maxAge = this.cookie.originalMaxAge; return this; };
    Session.prototype.save = function (fn) { this.req.sessionStore.set(this.id, this, fn || function () { }); return this; };
    Session.prototype.reload = function (fn) { var req = this.req, store = this.req.sessionStore; store.get(this.id, function (err, sess) { if (err) return fn(err); if (!sess) return fn(new Error('failed to load session')); store.createSession(req, sess); fn(); }); return this; };
    Session.prototype.destroy = function (fn) { delete this.req.session; this.req.sessionStore.destroy(this.id, fn); return this; };
    Session.prototype.regenerate = function (fn) { this.req.sessionStore.regenerate(this.req, fn); return this; };
    function Store() { }
    Store.prototype.regenerate = function (req, fn) { var self = this; this.destroy(req.sessionID, function (err) { self.generate(req); fn(err); }); };
    Store.prototype.load = function (sid, fn) { var self = this; this.get(sid, function (err, sess) { if (err) return fn(err); if (!sess) return fn(); fn(null, self.createSession({ sessionID: sid, sessionStore: self }, sess)); }); };
    Store.prototype.createSession = function (req, sess) {
      var expires = sess.cookie.expires, originalMaxAge = sess.cookie.originalMaxAge;
      sess.cookie = new Cookie(Object.assign({}, sess.cookie, { expires: undefined }));
      if (typeof expires === 'string') expires = new Date(expires);
      if (expires) sess.cookie._expires = expires;
      sess.cookie.originalMaxAge = originalMaxAge;
      req.session = new Session(req, sess);
      return req.session;
    };
    function MemoryStore() { Store.call(this); this.sessions = Object.create(null); }
    MemoryStore.prototype = Object.create(Store.prototype); MemoryStore.prototype.constructor = MemoryStore;
    MemoryStore.prototype.all = function (cb) { var self = this, out = {}; Object.keys(this.sessions).forEach(function (id) { var s = self._get(id); if (s) out[id] = s; }); cb && G.setImmediate(cb, null, out); };
    MemoryStore.prototype.clear = function (cb) { this.sessions = Object.create(null); cb && G.setImmediate(cb); };
    MemoryStore.prototype.destroy = function (sid, cb) { delete this.sessions[sid]; cb && G.setImmediate(cb); };
    MemoryStore.prototype.get = function (sid, cb) { var s = this._get(sid); G.setImmediate(cb, null, s); };
    MemoryStore.prototype.set = function (sid, sess, cb) { this.sessions[sid] = JSON.stringify(sess); cb && G.setImmediate(cb); };
    MemoryStore.prototype.length = function (cb) { var n = Object.keys(this.sessions).length; cb(null, n); };
    MemoryStore.prototype.touch = function (sid, sess, cb) { var cur = this._get(sid); if (cur) { cur.cookie = sess.cookie; this.sessions[sid] = JSON.stringify(cur); } cb && G.setImmediate(cb); };
    MemoryStore.prototype._get = function (sid) {
      var s = this.sessions[sid]; if (!s) return;
      var sess = JSON.parse(s);
      if (sess.cookie && sess.cookie.expires && new Date(sess.cookie.expires).getTime() <= Date.now()) { delete this.sessions[sid]; return; }
      return sess;
    };
    function hash(sess) { var str = JSON.stringify(sess, function (k, v) { if (k === 'cookie') return undefined; return v; }); return crypto.createHash('sha1').update(str, 'utf8').digest('hex'); }
    function session(options) {
      var opts = options || {}, cookieOptions = opts.cookie || {}, name = opts.name || opts.key || 'connect.sid', store = opts.store || new MemoryStore();
      var generateId = opts.genid || function () { return b64url(randomBytes(24)); }, rollingSessions = !!opts.rolling, resaveSession = opts.resave === undefined ? true : opts.resave;
      var saveUninitializedSession = opts.saveUninitialized === undefined ? true : opts.saveUninitialized, unsetDestroy = opts.unset === 'destroy';
      var secret = opts.secret; if (Array.isArray(secret) && secret.length === 0) throw new TypeError('secret option array must contain one or more strings');
      if (secret && !Array.isArray(secret)) secret = [secret];
      if (!secret) throw new Error('secret option required for sessions');
      store.generate = function (req) { req.sessionID = generateId(req); req.session = new Session(req); req.session.cookie = new Cookie(cookieOptions); if (cookieOptions.secure === 'auto') req.session.cookie.secure = req.secure; };
      if (!store.createSession) store.createSession = Store.prototype.createSession;
      if (!store.regenerate) store.regenerate = Store.prototype.regenerate;
      return function sessionMiddleware(req, res, next) {
        if (req.session) { next(); return; }
        var pathname = req.originalUrl ? req.originalUrl.split('?')[0] : req.url;
        var cookiePath = cookieOptions.path || '/';
        if (pathname.indexOf(cookiePath) !== 0) { next(); return; }
        req.sessionStore = store;
        var cookieId, originalHash, originalId, savedHash, touched = false, ended = false;
        var raw = req.headers.cookie ? cookieLib.parse(req.headers.cookie)[name] : undefined;
        if (raw && raw.substr(0, 2) === 's:') { for (var i = 0; i < secret.length; i++) { var v = signLib.unsign(raw.slice(2), secret[i]); if (v !== false) { cookieId = v; break; } } }
        req.sessionID = cookieId;
        function isModified(sess) { return originalId !== sess.id || originalHash !== hash(sess); }
        function isSaved(sess) { return originalId === sess.id && savedHash === hash(sess); }
        function shouldSave(rq) {
          if (typeof rq.sessionID !== 'string') return false;
          return !saveUninitializedSession && cookieId !== rq.sessionID ? isModified(rq.session) : !isSaved(rq.session);
        }
        function shouldTouch(rq) { return cookieId === rq.sessionID && !shouldSave(rq); }
        function shouldSetCookie(rq) {
          if (typeof rq.sessionID !== 'string') return false;
          return cookieId !== rq.sessionID ? saveUninitializedSession || isModified(rq.session) : rollingSessions || (rq.session.cookie.expires != null && isModified(rq.session));
        }
        function setcookie() {
          if (!shouldSetCookie(req)) return;
          var val = 's:' + signLib.sign(req.sessionID, secret[0]);
          var data = req.session.cookie.data; Object.keys(data).forEach(function (k) { if (data[k] === undefined || data[k] === null || data[k] === false) delete data[k]; });
          var header = cookieLib.serialize(name, val, req.session.cookie.data);
          var prev = res.getHeader('Set-Cookie') || [];
          res.setHeader('Set-Cookie', Array.isArray(prev) ? prev.concat(header) : [prev, header]);
        }
        var _end = res.end;
        res.end = function end(chunk, encoding) {
          if (ended) return false;
          ended = true;
          var self = this, args = arguments;
          function writeend() { return _end.apply(self, args); }
          if (!req.session) { return writeend(); }
          if (shouldSetCookie(req)) setcookie();
          if (shouldSave(req)) {
            req.session.save(function onsave(err) { if (err) G.console.error('express-session save error', err); writeend(); });
            return true;
          }
          if (storeImplementsTouch(store) && shouldTouch(req)) { store.touch(req.sessionID, req.session, function () { writeend(); }); return true; }
          return writeend();
        };
        function storeImplementsTouch(s) { return typeof s.touch === 'function'; }
        function inflate(sess) { originalId = sess.id; originalHash = hash(sess); savedHash = originalHash; if (!resaveSession) savedHash = originalHash; }
        if (!req.sessionID) { store.generate(req); originalId = req.sessionID; originalHash = hash(req.session); next(); return; }
        store.get(req.sessionID, function (err, sess) {
          if (err && err.code !== 'ENOENT') { next(err); return; }
          if (err || !sess) { store.generate(req); originalId = req.sessionID; originalHash = hash(req.session); next(); return; }
          store.createSession(req, sess); originalId = req.sessionID; originalHash = hash(sess); if (!resaveSession) savedHash = originalHash;
          next();
        });
      };
    }
    session.Store = Store; session.MemoryStore = MemoryStore; session.Cookie = Cookie; session.Session = Session; session.default = session;
    module.exports = session;
  });

  /* ------------------------------------------------------------------ ejs (small subset: <%= %>, <%- %>, <% %>, <%# %>, include) */
  pg.define('ejs', function (require, module) {
    var fs = require('fs'), nodePath = require('path');
    function esc(s) { return s == null ? '' : String(s).replace(/[&<>"']/g, function (c) { return c === '&' ? '&amp;' : c === '<' ? '&lt;' : c === '>' ? '&gt;' : c === '"' ? '&#34;' : '&#39;'; }); }
    function compile(template, opts) {
      opts = opts || {};
      var open = '<%', close = '%>', src = '', pos = 0, t = String(template);
      function text(s) { if (s) src += '__out += ' + JSON.stringify(s) + ';\n'; }
      while (pos < t.length) {
        var i = t.indexOf(open, pos);
        if (i === -1) { text(t.slice(pos)); break; }
        var before = t.slice(pos, i), tag = t.charAt(i + 2), skipLead = false;
        if (tag === '_') { before = before.replace(/[ \t]*$/, ''); }
        text(before);
        var j = t.indexOf(close, i + 2);
        if (j === -1) throw new SyntaxError('Could not find matching close tag "%>".');
        var body = t.slice(i + 2, j), trimEnd = false;
        if (/(-|_)$/.test(body)) { trimEnd = true; body = body.slice(0, -1); }
        var kind = body.charAt(0);
        if (kind === '=') src += '__out += __esc(' + body.slice(1).trim() + ');\n';
        else if (kind === '-') src += '__out += (function(__v){ return __v == null ? "" : String(__v); })(' + body.slice(1).trim() + ');\n';
        else if (kind === '#') { /* comment */ }
        else if (kind === '_') src += body.slice(1) + '\n';
        else src += body + '\n';
        pos = j + 2;
        if (trimEnd) { var m = /^[ \t]*\r?\n/.exec(t.slice(pos)); if (m) pos += m[0].length; }
      }
      var fnSrc = 'var __out = "";\n' + (opts._with === false ? '' : 'with (locals || {}) {\n') + src + (opts._with === false ? '' : '}\n') + 'return __out;';
      var fn = new Function('locals', '__esc', 'include', fnSrc);
      return function (data, includer) { return fn.call(opts.context || null, data, esc, includer || function () { throw new Error('include is not available here'); }); };
    }
    function renderFile(file, data, opts, cb) {
      if (typeof data === 'function') { cb = data; data = {}; opts = {}; } else if (typeof opts === 'function') { cb = opts; opts = {}; }
      data = data || {}; opts = opts || {};
      try {
        var out = renderSync(file, data, opts);
        if (cb) { G.setImmediate(cb, null, out); return; }
        return Promise.resolve(out);
      } catch (e) { if (cb) { G.setImmediate(cb, e); return; } return Promise.reject(e); }
    }
    function renderSync(file, data, opts) {
      var str = fs.readFileSync(file, 'utf8'), dir = nodePath.dirname(file);
      var fn;
      try { fn = compile(str, opts); } catch (e) { e.message = file + ':1\n' + e.message; throw e; }
      function include(rel, d) {
        var p = nodePath.resolve(dir, /\.\w+$/.test(rel) ? rel : rel + '.ejs');
        if (!fs.existsSync(p) && opts.views) { var alt = [].concat(opts.views).map(function (v) { return nodePath.resolve(v, /\.\w+$/.test(rel) ? rel : rel + '.ejs'); }).filter(function (x) { return fs.existsSync(x); })[0]; if (alt) p = alt; }
        return renderSync(p, Object.assign({}, data, d), opts);
      }
      return fn(Object.assign({}, data), include);
    }
    function render(template, data, opts) { return compile(template, opts)(Object.assign({}, data), function () { throw new Error('include requires renderFile'); }); }
    module.exports = { render: render, renderFile: renderFile, compile: function (t, o) { var f = compile(t, o); return function (d) { return f(Object.assign({}, d)); }; }, escapeXML: esc, __express: function (file, options, cb) { var o = Object.assign({}, options); renderFile(file, o, { views: options && options.settings && options.settings.views }, cb); } };
    module.exports.default = module.exports;
  });

  /* ------------------------------------------------------------------ supertest */
  pg.define('supertest', function (require, module) {
    var http = require('http'), qs = require('qs'), util = require('util'), assert = require('assert');
    var STATUS = http.STATUS_CODES;
    function Response(raw, text, body, headers) {
      this.status = this.statusCode = raw.status; this.statusText = raw.statusText; this.headers = this.header = headers; this.text = text; this.body = body; this.res = raw; this.buffered = true;
      var ct = (headers['content-type'] || '').split(';'); this.type = ct[0].trim().toLowerCase(); var cm = /charset=([^;]+)/i.exec(headers['content-type'] || ''); this.charset = cm ? cm[1].trim() : '';
      var s = this.status, cls = (s / 100) | 0;
      this.info = cls === 1; this.ok = cls === 2; this.redirect = [301, 302, 303, 305, 307, 308].indexOf(s) !== -1; this.clientError = cls === 4; this.serverError = cls === 5; this.error = cls === 4 || cls === 5 ? new Error('cannot ' + raw.method + ' ' + raw.url + ' (' + s + ')') : false;
      if (this.error) { this.error.status = s; this.error.text = text; this.error.method = raw.method; this.error.path = raw.url; }
      this.accepted = s === 202; this.noContent = s === 204 || s === 1223; this.badRequest = s === 400; this.unauthorized = s === 401; this.notAcceptable = s === 406; this.forbidden = s === 403; this.notFound = s === 404; this.unprocessableEntity = s === 422;
      this.links = {}; if (headers.link) String(headers.link).split(/ *, */).forEach(function (l) { var m = /^<([^>]+)>; *rel="([^"]+)"/.exec(l); if (m) this.links[m[2]] = m[1]; }, this);
      this.req = { method: raw.method, url: raw.url };
    }
    Response.prototype.get = function (n) { return this.headers[String(n).toLowerCase()]; };
    Response.prototype.toError = function () { return this.error || new Error('cannot ' + this.req.method + ' ' + this.req.url + ' (' + this.status + ')'); };
    function Test(app, method, path, jar) {
      this.app = app; this.method = method.toUpperCase(); this.url = path; this._headers = {}; this._query = []; this._data = undefined; this._asserts = []; this._jar = jar; this._redirects = 0; this._timeout = 0;
    }
    ['set', 'type', 'accept', 'auth', 'query', 'send', 'field', 'attach', 'timeout', 'redirects', 'ok', 'retry', 'buffer', 'parse', 'serialize', 'use', 'on', 'responseType', 'withCredentials', 'trustLocalhost', 'disableTLSCerts', 'ca', 'cert', 'key', 'agent', 'abort'].forEach(function (n) { Test.prototype[n] = Test.prototype[n] || function () { return this; }; });
    Test.prototype.set = function (k, v) { if (isObj(k)) { Object.keys(k).forEach(function (x) { this._headers[x.toLowerCase()] = String(k[x]); }, this); } else this._headers[String(k).toLowerCase()] = String(v); return this; };
    Test.prototype.type = function (t) { this._headers['content-type'] = /\//.test(t) ? t : ({ json: 'application/json', form: 'application/x-www-form-urlencoded', urlencoded: 'application/x-www-form-urlencoded', html: 'text/html', text: 'text/plain', xml: 'application/xml' }[t] || t); return this; };
    Test.prototype.accept = function (t) { this._headers.accept = ({ json: 'application/json', html: 'text/html', text: 'text/plain', xml: 'application/xml' }[t] || t); return this; };
    Test.prototype.auth = function (user, pass, o) { if (o && o.type === 'bearer') this._headers.authorization = 'Bearer ' + user; else this._headers.authorization = 'Basic ' + G.Buffer.from(user + ':' + (pass === undefined ? '' : pass)).toString('base64'); return this; };
    Test.prototype.query = function (q) { this._query.push(typeof q === 'string' ? q : qs.stringify(q)); return this; };
    Test.prototype.send = function (data) {
      if (typeof data === 'string' && !this._headers['content-type']) this._headers['content-type'] = 'application/x-www-form-urlencoded';
      if (isObj(data) && !G.Buffer.isBuffer(data) && isObj(this._data) && !G.Buffer.isBuffer(this._data)) this._data = Object.assign({}, this._data, data);
      else if (typeof data === 'string' && typeof this._data === 'string') this._data += '&' + data;
      else this._data = data;
      return this;
    };
    Test.prototype.field = function (k, v) { this._data = Object.assign(isObj(this._data) ? this._data : {}, { [k]: v }); return this; };
    Test.prototype.expect = function (a, b, c) {
      if (typeof a === 'function') { this._asserts.push(a); return this; }
      if (typeof b === 'function') { this._asserts.push(b); }
      var self = this;
      if (typeof a === 'number') {
        this._asserts.push(function (res) { if (res.status !== a) return new Error('expected ' + a + ' "' + STATUS[a] + '", got ' + res.status + ' "' + STATUS[res.status] + '"'); });
        if (b !== undefined && typeof b !== 'function') this.expect(b);
        return this;
      }
      if (Array.isArray(a)) { this._asserts.push(function (res) { if (a.indexOf(res.status) === -1) return new Error('expected one of "' + a.join(', ') + '" response status, got ' + res.status); }); return this; }
      if (typeof a === 'string' && b !== undefined && typeof b !== 'function') {
        this._asserts.push(function (res) {
          var actual = res.headers[a.toLowerCase()];
          if (actual === undefined) return new Error('expected "' + a + '" header field');
          if ((Array.isArray(actual) && actual.toString() === b) || actual === b) return;
          if (b instanceof RegExp) { if (!b.test(actual)) return new Error('expected "' + a + '" matching ' + b + ', got "' + actual + '"'); return; }
          return new Error('expected "' + a + '" of "' + b + '", got "' + actual + '"');
        });
        return this;
      }
      var body = a;
      this._asserts.push(function (res) {
        var isRe = body instanceof RegExp;
        if (typeof body === 'object' && !isRe) {
          try { assert.deepStrictEqual(body, res.body); } catch (e) { return new Error('expected ' + util.inspect(body) + ' response body, got ' + util.inspect(res.body)); }
        } else if (body !== res.text) {
          var x = util.inspect(body), y = util.inspect(res.text);
          if (isRe) { if (!body.test(res.text)) return new Error('expected body ' + y + ' to match ' + body); }
          else return new Error('expected ' + x + ' response body, got ' + y);
        }
      });
      return this;
    };
    Test.prototype._run = async function () {
      var self = this, target = this.app, server = null, port, host = 'localhost', created = false;
      if (typeof target === 'function') { server = http.createServer(target); created = true; }
      else if (target && typeof target.listen === 'function' && target.on) { server = target; created = !server.listening; }
      else if (typeof target === 'string') { var u = new URL(target); host = u.hostname; port = Number(u.port || 80); }
      if (server) {
        if (!server.listening) await new Promise(function (resolve, reject) { server.once('error', reject); server.listen(0, function () { resolve(); }); });
        port = server.address().port;
      }
      try {
        var path = this.url, q = this._query.filter(Boolean).join('&');
        if (/^https?:\/\//.test(path)) { var pu = new URL(path); port = Number(pu.port || 80); host = pu.hostname; path = pu.pathname + pu.search; }
        if (q) path += (path.indexOf('?') === -1 ? '?' : '&') + q;
        var headers = Object.assign({}, this._headers), body = this._data;
        if (isObj(body) && !G.Buffer.isBuffer(body)) {
          var ct = headers['content-type'] || '';
          if (/x-www-form-urlencoded/.test(ct)) body = qs.stringify(body);
          else { if (!ct) headers['content-type'] = 'application/json'; body = JSON.stringify(body); }
        }
        if (this._jar && this._jar.length) headers.cookie = this._jar.join('; ');
        if (!headers['user-agent']) headers['user-agent'] = 'node-superagent/8.1.2';
        if (!headers['accept-encoding']) headers['accept-encoding'] = 'gzip, deflate';
        var r = await http._dispatch({ method: this.method, hostname: host, port: port, path: path, headers: headers, body: body });
        var rawBuf = r.body, text, ctype = String(r.headers['content-type'] || '').toLowerCase(), parsed = {};
        var isText = /^(text\/|application\/(json|javascript|x-www-form-urlencoded|xml)|.*\+(json|xml))/.test(ctype) || !ctype;
        if (isText) text = rawBuf.toString('utf8');
        if (/json/.test(ctype) && text) { try { parsed = JSON.parse(text); } catch (e) { var pe = new SyntaxError('Unexpected token in JSON'); pe.rawResponse = text; throw pe; } }
        else if (/x-www-form-urlencoded/.test(ctype) && text) parsed = qs.parse(text);
        else if (!isText) parsed = rawBuf;
        var hdrs = {}; Object.keys(r.headers).forEach(function (k) { hdrs[k] = r.headers[k]; });
        var raw = { status: r.status, statusText: r.statusText, method: this.method, url: this.url };
        var res = new Response(raw, text === undefined ? '' : text, parsed, hdrs);
        if (this._jar !== undefined && hdrs['set-cookie']) { var jar = this._jar; [].concat(hdrs['set-cookie']).forEach(function (c) { var nv = c.split(';')[0], name = nv.split('=')[0], exp = /expires=([^;]+)/i.exec(c); for (var i = jar.length - 1; i >= 0; i--) if (jar[i].split('=')[0] === name) jar.splice(i, 1); if (!(exp && Date.parse(exp[1]) <= Date.now()) && nv.split('=').slice(1).join('=') !== '') jar.push(nv); }); }
        for (var i = 0; i < this._asserts.length; i++) {
          var fnr = this._asserts[i], result;
          try { result = fnr(res); } catch (e) { result = e; }
          if (result instanceof Error) { result.response = res; throw result; }
        }
        return res;
      } finally {
        if (created && server && server.listening) server.close();
      }
    };
    Test.prototype.then = function (resolve, reject) { this._p = this._p || this._run(); return this._p.then(resolve, reject); };
    Test.prototype.catch = function (reject) { return this.then(undefined, reject); };
    Test.prototype.finally = function (f) { return this.then(function (v) { f(); return v; }, function (e) { f(); throw e; }); };
    Test.prototype.end = function (cb) {
      var p = this._p = this._p || this._run();
      p.then(function (res) { if (cb) cb(null, res); }, function (err) { if (cb) cb(err, err && err.response); });
      return this;
    };
    function request(app) {
      var obj = {};
      ['get', 'post', 'put', 'patch', 'delete', 'del', 'head', 'options'].forEach(function (m) { obj[m] = function (url) { return new Test(app, m === 'del' ? 'DELETE' : m, url); }; });
      return obj;
    }
    request.agent = function (app) {
      var jar = [], obj = {};
      ['get', 'post', 'put', 'patch', 'delete', 'del', 'head', 'options'].forEach(function (m) { obj[m] = function (url) { return new Test(app, m === 'del' ? 'DELETE' : m, url, jar); }; });
      obj.set = function () { return obj; };
      return obj;
    };
    request.Test = Test; request.agent.Agent = request.agent;
    module.exports = request; request.default = request; request.request = request;
  });
})(typeof globalThis !== 'undefined' ? globalThis : self);

