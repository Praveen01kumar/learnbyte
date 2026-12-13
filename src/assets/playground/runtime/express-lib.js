/*
 * Learnbyte playground - Express 4.18 compatible implementation.
 *
 * Load order: core.js, node-lib.js, node-io-lib.js, express-lib.js (then express-extras-lib.js, nest-lib.js).
 * Registers (through __pg.define): express, http-errors, qs, cookie, cookie-signature, mime, mime-types, validator.
 * Everything is plain ES2020 and sits on top of the virtual `http` module, so `app.listen(3000)` registers a
 * virtual server that fetch('http://localhost:3000') and the HTTP client panel can reach.
 *
 * Differences from the real thing (on purpose): no gzip/deflate request bodies, no Range requests, no
 * deprecation warnings, stack traces only contain learner code (framework frames are filtered).
 */
(function (G) {
  'use strict';
  var pg = G.__pg;

  /* ------------------------------------------------------------------ small helpers */
  var hasOwn = Object.prototype.hasOwnProperty;
  function isObj(v) { return v !== null && typeof v === 'object'; }
  function typeTag(v) { return Object.prototype.toString.call(v); }

  function cleanStack(err) {
    var stack = err && err.stack;
    if (typeof stack !== 'string') return undefined;
    var head = [], frames = [];
    stack.split('\n').forEach(function (l) { if (/^\s+at /.test(l)) frames.push(l); else head.push(l); });
    frames = frames.filter(function (f) { return !/express-lib|express-extras-lib|nest-lib|eval at |node:internal/.test(f); });
    if (pg.cleanFrames) frames = pg.cleanFrames(frames);
    return head.concat(frames).join('\n');
  }
  pg.cleanStack = cleanStack;

  function escapeHtml(s) {
    return String(s).replace(/["'&<>]/g, function (c) { return c === '"' ? '&quot;' : c === '&' ? '&amp;' : c === "'" ? '&#39;' : c === '<' ? '&lt;' : '&gt;'; });
  }
  function encodeUrl(url) {
    return String(url).replace(/(?:[^\x21\x25\x26-\x3B\x3D\x3F-\x5B\x5D\x5F\x61-\x7A\x7E]|%(?:[^0-9A-Fa-f]|[0-9A-Fa-f][^0-9A-Fa-f]|$))+/g, encodeURI).replace(/(^|[^%])%(?![0-9A-Fa-f]{2})/g, '$1%25').replace(/%5B/g, '[').replace(/%5D/g, ']');
  }
  function byteLength(str) { return new TextEncoder().encode(str).length; }
  function parseBytes(v, def) {
    if (typeof v === 'number') return v;
    if (typeof v !== 'string') return def;
    var m = /^(-?(?:\d+)?\.?\d+) *(b|kb|mb|gb|tb|pb)?$/i.exec(v);
    if (!m) return def;
    var map = { b: 1, kb: 1024, mb: 1024 * 1024, gb: Math.pow(1024, 3), tb: Math.pow(1024, 4), pb: Math.pow(1024, 5) };
    return Math.floor(parseFloat(m[1]) * map[(m[2] || 'b').toLowerCase()]);
  }
  function flatten(arr, out) {
    out = out || [];
    arr.forEach(function (x) { if (Array.isArray(x)) flatten(x, out); else out.push(x); });
    return out;
  }
  function httpDate(ms) { return new Date(ms).toUTCString(); }
  function getHttp() { return pg.require('http'); }
  function getFs() { return pg.require('fs'); }
  function getPath() { return pg.require('path'); }
  function deprecate(msg) { /* the real thing prints a deprecation notice to stderr; the playground stays quiet */ }

  /* ------------------------------------------------------------------ http-errors */
  pg.define('http-errors', function (require, module) {
    var STATUS = getHttp().STATUS_CODES;
    function toIdentifier(str) {
      return String(str).split(' ').map(function (t) { return t.slice(0, 1).toUpperCase() + t.slice(1); }).join('').replace(/[^ _0-9a-z]/gi, '');
    }
    function HttpError() { throw new TypeError('cannot construct abstract class'); }
    HttpError.prototype = Object.create(Error.prototype, { constructor: { value: HttpError, writable: true, configurable: true } });
    function makeClass(base, name, code, kind) {
      var className = name.match(/Error$/) ? name : name + 'Error';
      function ClientError(message) {
        var msg = message != null ? message : STATUS[code];
        var err = new Error(msg);
        Error.captureStackTrace && Error.captureStackTrace(err, ClientError);
        Object.setPrototypeOf(err, ClientError.prototype);
        Object.defineProperty(err, 'message', { enumerable: true, configurable: true, value: msg, writable: true });
        Object.defineProperty(err, 'name', { enumerable: false, configurable: true, value: className, writable: true });
        return err;
      }
      Object.setPrototypeOf(ClientError, base);
      ClientError.prototype = Object.create(base.prototype, { constructor: { value: ClientError, writable: true, configurable: true } });
      ClientError.prototype.status = code; ClientError.prototype.statusCode = code; ClientError.prototype.expose = kind === 'client';
      return ClientError;
    }
    var ClientBase = function ClientError() { throw new TypeError('cannot construct abstract class'); };
    ClientBase.prototype = Object.create(HttpError.prototype, { constructor: { value: ClientBase, writable: true, configurable: true } });
    var ServerBase = function ServerError() { throw new TypeError('cannot construct abstract class'); };
    ServerBase.prototype = Object.create(HttpError.prototype, { constructor: { value: ServerBase, writable: true, configurable: true } });

    function createError() {
      var err, msg, status = 500, props = {};
      for (var i = 0; i < arguments.length; i++) {
        var arg = arguments[i], type = typeof arg;
        if (type === 'object' && arg instanceof Error) { err = arg; status = err.status || err.statusCode || status; }
        else if (type === 'number' && i === 0) status = arg;
        else if (type === 'string') msg = arg;
        else if (type === 'object') props = arg;
        else throw new TypeError('argument #' + (i + 1) + ' unsupported type ' + type);
      }
      if (typeof status !== 'number' || (!createError[status] && (status < 400 || status >= 600))) status = 500;
      var HttpErr = createError[status] || createError[Number(String(status).charAt(0) + '00')];
      if (!err) { err = HttpErr ? new HttpErr(msg) : new Error(msg || STATUS[status]); Error.captureStackTrace && Error.captureStackTrace(err, createError); }
      if (!HttpErr || !(err instanceof HttpErr) || err.status !== status) { err.expose = status < 500; err.status = err.statusCode = status; }
      Object.keys(props).forEach(function (k) { if (k !== 'status' && k !== 'statusCode') err[k] = props[k]; });
      return err;
    }
    createError.HttpError = HttpError;
    createError.isHttpError = function (v) { return v instanceof HttpError || (v instanceof Error && typeof v.expose === 'boolean' && typeof v.statusCode === 'number' && v.status === v.statusCode); };
    Object.keys(STATUS).forEach(function (k) {
      var code = Number(k);
      if (code < 400) return;
      var name = toIdentifier(STATUS[code]);
      var Cls = makeClass(code < 500 ? ClientBase : ServerBase, name, code, code < 500 ? 'client' : 'server');
      createError[code] = Cls; createError[name] = Cls; createError[name.replace(/Error$/, '')] = Cls;
    });
    createError['400'] = createError['400']; createError.BadRequest = createError[400];
    createError['I\'mATeapot'] = createError[418]; createError.ImATeapot = createError[418];
    createError.Error = HttpError;
    module.exports = createError; createError.default = createError;
  });

  /* ------------------------------------------------------------------ cookie + signature */
  pg.define('cookie', function (require, module) {
    function parse(str, options) {
      if (typeof str !== 'string') throw new TypeError('argument str must be a string');
      var obj = {}, dec = (options && options.decode) || decodeURIComponent;
      str.split(';').forEach(function (pair) {
        var i = pair.indexOf('=');
        if (i < 0) return;
        var key = pair.slice(0, i).trim();
        if (obj[key] !== undefined) return;
        var val = pair.slice(i + 1).trim();
        if (val.charCodeAt(0) === 0x22) val = val.slice(1, -1);
        try { obj[key] = dec(val); } catch (e) { obj[key] = val; }
      });
      return obj;
    }
    function serialize(name, val, options) {
      var opt = options || {}, enc = opt.encode || encodeURIComponent;
      if (!/^[\x21\x23-\x27\x2a\x2b\x2d\x2e\x30-\x39\x41-\x5a\x5e-\x7a\x7c\x7e]+$/.test(name)) throw new TypeError('argument name is invalid');
      var value = enc(val);
      if (value && !/^[\x21\x23-\x2b\x2d-\x3a\x3c-\x5b\x5d-\x7e]+$/.test(value)) throw new TypeError('argument val is invalid');
      var str = name + '=' + value;
      if (opt.maxAge != null) {
        var maxAge = opt.maxAge - 0;
        if (isNaN(maxAge) || !isFinite(maxAge)) throw new TypeError('option maxAge is invalid');
        str += '; Max-Age=' + Math.floor(maxAge);
      }
      if (opt.domain) str += '; Domain=' + opt.domain;
      if (opt.path) str += '; Path=' + opt.path;
      if (opt.expires) {
        if (typeof opt.expires.toUTCString !== 'function' || isNaN(opt.expires.valueOf())) throw new TypeError('option expires is invalid');
        str += '; Expires=' + opt.expires.toUTCString();
      }
      if (opt.httpOnly) str += '; HttpOnly';
      if (opt.secure) str += '; Secure';
      if (opt.priority) str += '; Priority=' + (typeof opt.priority === 'string' ? opt.priority.charAt(0).toUpperCase() + opt.priority.slice(1).toLowerCase() : opt.priority);
      if (opt.sameSite) {
        var ss = typeof opt.sameSite === 'string' ? opt.sameSite.toLowerCase() : opt.sameSite;
        if (ss === true || ss === 'strict') str += '; SameSite=Strict';
        else if (ss === 'lax') str += '; SameSite=Lax';
        else if (ss === 'none') str += '; SameSite=None';
        else throw new TypeError('option sameSite is invalid');
      }
      return str;
    }
    module.exports = { parse: parse, serialize: serialize };
  });
  pg.define('cookie-signature', function (require, module) {
    var crypto = require('crypto');
    function mac(val, secret) { return crypto.createHmac('sha256', secret).update(val).digest('base64').replace(/=+$/, ''); }
    module.exports = {
      sign: function (val, secret) {
        if (typeof val !== 'string') throw new TypeError('Cookie value must be provided as a string.');
        if (secret == null) throw new TypeError('Secret key must be provided.');
        return val + '.' + mac(val, secret);
      },
      unsign: function (input, secret) {
        if (typeof input !== 'string') throw new TypeError('Signed cookie string must be provided.');
        if (secret == null) throw new TypeError('Secret key must be provided.');
        var str = input.slice(0, input.lastIndexOf('.'));
        return str + '.' + mac(str, secret) === input ? str : false;
      }
    };
  });

  /* ------------------------------------------------------------------ qs (nested query strings) */
  pg.define('qs', function (require, module) {
    function decode(s) { var t = s.replace(/\+/g, ' '); try { return decodeURIComponent(t); } catch (e) { return t; } }
    function merge(target, source) {
      if (!source) return target;
      if (typeof source !== 'object') {
        if (Array.isArray(target)) target.push(source);
        else if (target && typeof target === 'object') target[source] = true;
        else return [target, source];
        return target;
      }
      if (!target || typeof target !== 'object') return [target].concat(source);
      var mergeTarget = target;
      if (Array.isArray(target) && !Array.isArray(source)) { mergeTarget = {}; target.forEach(function (v, i) { if (v !== undefined) mergeTarget[i] = v; }); }
      if (Array.isArray(target) && Array.isArray(source)) {
        source.forEach(function (item, i) {
          if (hasOwn.call(target, i)) {
            var t = target[i];
            if (t && typeof t === 'object' && item && typeof item === 'object') target[i] = merge(t, item); else target.push(item);
          } else target[i] = item;
        });
        return target;
      }
      return Object.keys(source).reduce(function (acc, key) {
        var v = source[key];
        acc[key] = hasOwn.call(acc, key) ? merge(acc[key], v) : v;
        return acc;
      }, mergeTarget);
    }
    function compact(v) {
      if (Array.isArray(v)) { var out = v.filter(function (x) { return x !== undefined; }); return out.map(compact); }
      if (isObj(v)) { Object.keys(v).forEach(function (k) { v[k] = compact(v[k]); }); }
      return v;
    }
    function parseKeys(key, val, o) {
      if (!key) return;
      var segs = [], parent = /^([^[\]]*)/.exec(key)[1], rest = key.slice(parent.length);
      if (parent === '__proto__') return;
      if (parent) segs.push(parent);
      var child = /(\[[^[\]]*])/g, m, i = 0;
      while ((m = child.exec(rest)) !== null && i < o.depth) { i++; segs.push(m[1]); }
      if (m) segs.push('[' + rest.slice(m.index) + ']');
      var leaf = val;
      for (var j = segs.length - 1; j >= 0; j--) {
        var obj, root = segs[j];
        if (root === '[]') obj = [].concat(leaf);
        else {
          var clean = root.charAt(0) === '[' && root.charAt(root.length - 1) === ']' ? root.slice(1, -1) : root;
          var idx = parseInt(clean, 10);
          if (clean === '__proto__') return;
          if (!isNaN(idx) && root !== clean && String(idx) === clean && idx >= 0 && idx <= o.arrayLimit) { obj = []; obj[idx] = leaf; }
          else { obj = {}; obj[clean] = leaf; }
        }
        leaf = obj;
      }
      return leaf;
    }
    function parse(str, opts) {
      var o = Object.assign({ depth: 5, arrayLimit: 20, parameterLimit: 1000, allowDots: false }, opts || {});
      var result = {};
      if (typeof str !== 'string' || str === '') return result;
      var parts = str.replace(/^\?/, '').split('&');
      if (isFinite(o.parameterLimit)) parts = parts.slice(0, o.parameterLimit);
      var temp = {};
      parts.forEach(function (part) {
        if (!part) return;
        var br = part.indexOf(']='), pos = br === -1 ? part.indexOf('=') : br + 1;
        var key = decode(pos === -1 ? part : part.slice(0, pos)), val = pos === -1 ? '' : decode(part.slice(pos + 1));
        if (o.allowDots) key = key.replace(/\.([^.[]+)/g, '[$1]');
        if (!key) return;
        if (hasOwn.call(temp, key)) temp[key] = [].concat(temp[key], val); else temp[key] = val;
      });
      Object.keys(temp).forEach(function (k) {
        var node = parseKeys(k, temp[k], o);
        if (node !== undefined) result = merge(result, node);
      });
      return compact(result);
    }
    function enc(s) { return encodeURIComponent(s); }
    function stringify(obj, opts) {
      opts = opts || {};
      var fmt = opts.arrayFormat || 'indices', out = [];
      function walk(prefix, v) {
        if (v === undefined) return;
        if (v === null) { out.push(prefix + '='); return; }
        if (Array.isArray(v)) {
          v.forEach(function (item, i) { walk(fmt === 'brackets' ? prefix + '[]' : fmt === 'repeat' ? prefix : prefix + '[' + i + ']', item); });
        } else if (v instanceof Date) out.push(enc(prefix).replace(/%5B/g, '[').replace(/%5D/g, ']') + '=' + enc(v.toISOString()));
        else if (typeof v === 'object') Object.keys(v).forEach(function (k) { walk(prefix + '[' + k + ']', v[k]); });
        else out.push(enc(prefix).replace(/%5B/gi, '%5B') + '=' + enc(v));
      }
      Object.keys(obj || {}).forEach(function (k) { walk(k, obj[k]); });
      return (opts.addQueryPrefix && out.length ? '?' : '') + out.join('&');
    }
    module.exports = { parse: parse, stringify: stringify };
  });

  /* ------------------------------------------------------------------ mime */
  var MIME = {
    html: 'text/html', htm: 'text/html', shtml: 'text/html', css: 'text/css', js: 'application/javascript', mjs: 'application/javascript', json: 'application/json', map: 'application/json',
    txt: 'text/plain', text: 'text/plain', log: 'text/plain', md: 'text/markdown', markdown: 'text/markdown', xml: 'application/xml', csv: 'text/csv', ics: 'text/calendar', yaml: 'text/yaml', yml: 'text/yaml',
    png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', gif: 'image/gif', svg: 'image/svg+xml', ico: 'image/x-icon', webp: 'image/webp', avif: 'image/avif', bmp: 'image/bmp',
    pdf: 'application/pdf', zip: 'application/zip', gz: 'application/gzip', tar: 'application/x-tar', woff: 'font/woff', woff2: 'font/woff2', ttf: 'font/ttf', otf: 'font/otf', eot: 'application/vnd.ms-fontobject',
    mp3: 'audio/mpeg', wav: 'audio/wav', mp4: 'video/mp4', webm: 'video/webm', ogg: 'audio/ogg', wasm: 'application/wasm', bin: 'application/octet-stream',
    doc: 'application/msword', docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', xls: 'application/vnd.ms-excel', xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    ppt: 'application/vnd.ms-powerpoint', rtf: 'application/rtf', jsonld: 'application/ld+json', webmanifest: 'application/manifest+json', form: 'application/x-www-form-urlencoded', urlencoded: 'application/x-www-form-urlencoded', multipart: 'multipart/form-data'
  };
  function extOf(p) { var m = /\.([^./\\]+)$/.exec(String(p)); return m ? m[1].toLowerCase() : String(p).replace(/^\./, '').toLowerCase(); }
  function mimeLookup(p) { return MIME[extOf(p)] || false; }
  function mimeCharset(type) { return /^text\/|^application\/(javascript|json)/.test(type) ? 'UTF-8' : false; }
  pg.define('mime', function () {
    return { lookup: function (p, d) { return mimeLookup(p) || d || 'application/octet-stream'; }, getType: function (p) { return mimeLookup(p) || null; }, extension: function (t) { var k = Object.keys(MIME).filter(function (e) { return MIME[e] === t; }); return k[0] || null; }, getExtension: function (t) { var k = Object.keys(MIME).filter(function (e) { return MIME[e] === t; }); return k[0] || null; }, types: MIME, charsets: { lookup: mimeCharset }, default_type: 'application/octet-stream' };
  });
  pg.define('mime-types', function () {
    function contentType(s) {
      var type = s.indexOf('/') === -1 ? mimeLookup(s) : s;
      if (!type) return false;
      if (type.indexOf('charset') === -1) { var c = mimeCharset(type); if (c) type += '; charset=' + c.toLowerCase(); }
      return type;
    }
    return { lookup: mimeLookup, contentType: contentType, extension: function (t) { var k = Object.keys(MIME).filter(function (e) { return MIME[e] === String(t).split(';')[0]; }); return k[0] || false; }, charset: function (t) { var c = mimeCharset(String(t).split(';')[0]); return c || false; }, types: MIME };
  });

  /* ------------------------------------------------------------------ content negotiation */
  function parseAccept(header) {
    return String(header).split(',').map(function (part, i) {
      var bits = part.trim().split(';'), spec = bits[0].trim().toLowerCase(), q = 1, params = {};
      bits.slice(1).forEach(function (p) { var kv = p.split('='); var k = kv[0].trim().toLowerCase(), v = (kv[1] || '').trim().replace(/^"|"$/g, ''); if (k === 'q') q = parseFloat(v); else params[k] = v; });
      var tp = spec.split('/');
      return { type: tp[0], subtype: tp[1], full: spec, q: isNaN(q) ? 0 : q, params: params, i: i };
    }).filter(function (a) { return a.full; });
  }
  function negotiate(header, provided, matcher) {
    // provided: [{value, key}] -> best provided value (by q, specificity, accept order, provided order) or false
    var accepts = parseAccept(header), best = null;
    provided.forEach(function (p, pi) {
      var top = null;
      accepts.forEach(function (a) {
        var s = matcher(p.value, a);
        if (s < 0) return;
        var cand = { q: a.q, s: s, o: a.i, pi: pi, p: p };
        if (!top || cand.s > top.s || (cand.s === top.s && cand.q > top.q) || (cand.s === top.s && cand.q === top.q && cand.o < top.o)) top = cand;
      });
      if (!top || top.q <= 0) return;
      if (!best || top.q > best.q || (top.q === best.q && top.s > best.s) || (top.q === best.q && top.s === best.s && top.o < best.o)) best = top;
    });
    return best ? best.p.key : false;
  }
  function mimeSpecificity(provided, a) {
    var pt = provided.split(';')[0].trim().toLowerCase().split('/');
    var s = 0;
    if (a.type === pt[0]) s |= 4; else if (a.type !== '*') return -1;
    if (a.subtype === pt[1]) s |= 2; else if (a.subtype !== '*') return -1;
    return s;
  }
  function negotiateTypes(header, types) {
    var list = types.map(function (t) { return { key: t, value: t.indexOf('/') === -1 ? (mimeLookup(t) || 'x/' + t) : t }; });
    if (!header) return list.length ? list[0].key : false;
    return negotiate(header, list, mimeSpecificity);
  }
  function negotiateSimple(header, values, ci) {
    if (header === undefined) return values.length ? values[0] : false;
    var list = values.map(function (v) { return { key: v, value: String(v).toLowerCase() }; });
    return negotiate(header, list, function (v, a) {
      var spec = a.full;
      if (spec === '*') return 1;
      if (v === spec) return 4;
      if (ci === 'lang' && (v.split('-')[0] === spec.split('-')[0] && (spec.indexOf('-') === -1 || v.indexOf('-') === -1))) return 2;
      return -1;
    });
  }
  function acceptedTypesList(header) {
    if (!header) return ['*/*'];
    return parseAccept(header).filter(function (a) { return a.q > 0; }).sort(function (x, y) { return y.q - x.q || x.i - y.i; }).map(function (a) { return a.full; });
  }

  function typeMatches(expected, actual) {
    var e = expected.split('/'), a = actual.split('/');
    if (e.length !== 2 || a.length !== 2) return false;
    if (e[0] !== '*' && e[0] !== a[0]) return false;
    if (e[1].substr(0, 2) === '*+') return e[1].length <= a[1].length + 1 && e[1].substr(1) === a[1].substr(1 - e[1].length);
    if (e[1] !== '*' && e[1] !== a[1]) return false;
    return true;
  }
  function normalizeType(t) {
    if (t === 'urlencoded') return 'application/x-www-form-urlencoded';
    if (t === 'multipart') return 'multipart/*';
    if (t.charAt(0) === '+') return '*/*' + t;
    return t.indexOf('/') === -1 ? (mimeLookup(t) || 'x/' + t) : t;
  }
  function hasBody(req) { return req.headers['transfer-encoding'] !== undefined || !isNaN(req.headers['content-length']) && req.headers['content-length'] !== undefined; }
  function typeofValue(value, types) {
    if (!value) return false;
    var val = String(value).split(';')[0].trim().toLowerCase();
    if (!types.length) return val;
    for (var i = 0; i < types.length; i++) {
      if (typeMatches(normalizeType(types[i]), val)) return types[i].charAt(0) === '+' || types[i].indexOf('*') !== -1 ? val : types[i];
    }
    return false;
  }
  function typeis(req, types) {
    if (!hasBody(req)) return null;
    return typeofValue(req.headers['content-type'], types);
  }

  /* ------------------------------------------------------------------ etag / fresh */
  function makeEtag(entity, weak) {
    var buf = typeof entity === 'string' ? G.Buffer.from(entity, 'utf8') : entity;
    if (buf.length === 0) return weak ? 'W/"0-2jmj7l5rSw0yVb/vlWAYkK/YBwk"' : '"0-2jmj7l5rSw0yVb/vlWAYkK/YBwk"';
    var hash = pg.require('crypto').createHash('sha1').update(buf).digest('base64').substring(0, 27);
    var tag = '"' + buf.length.toString(16) + '-' + hash + '"';
    return weak ? 'W/' + tag : tag;
  }
  function parseHttpDate(d) { var t = Date.parse(d); return isNaN(t) ? NaN : t; }
  function isFresh(reqHeaders, resHeaders) {
    var modifiedSince = reqHeaders['if-modified-since'], noneMatch = reqHeaders['if-none-match'];
    if (!modifiedSince && !noneMatch) return false;
    var cc = reqHeaders['cache-control'];
    if (cc && /(?:^|,)\s*?no-cache\s*?(?:,|$)/.test(cc)) return false;
    if (noneMatch && noneMatch !== '*') {
      var etag = resHeaders.etag;
      if (!etag) return false;
      var stale = true;
      noneMatch.split(',').map(function (s) { return s.trim(); }).forEach(function (m) { if (m === etag || m === 'W/' + etag || 'W/' + m === etag) stale = false; });
      if (stale) return false;
    }
    if (modifiedSince) {
      var lm = resHeaders['last-modified'];
      if (!lm || !(parseHttpDate(lm) <= parseHttpDate(modifiedSince))) return false;
    }
    return true;
  }

  /* ------------------------------------------------------------------ path-to-regexp (Express 4 flavour) */
  function pathToRegexp(path, keys, options) {
    options = options || {};
    keys = keys || [];
    var strict = options.strict, end = options.end !== false, flags = options.sensitive ? '' : 'i';
    if (path instanceof RegExp) {
      var re = /\((?!\?)/g, mm, n = keys.length;
      while ((mm = re.exec(path.source)) !== null) keys.push({ name: n++, optional: false });
      return path;
    }
    if (Array.isArray(path)) {
      var srcs = path.map(function (p) { return pathToRegexp(p, keys, options).source; });
      return new RegExp('(?:' + srcs.join('|') + ')', flags);
    }
    var unnamed = 0;
    keys.forEach(function (k) { if (typeof k.name === 'number') unnamed = k.name + 1; });
    var src = '^', i = 0, p = String(path);
    var last = p[p.length - 1];
    while (i < p.length) {
      var ch = p[i];
      if (ch === '\\') { src += '\\' + (p[i + 1] || ''); i += 2; continue; }
      // :param with optional preceding slash or dot
      var rest = p.slice(i), m = /^(\/)?(\.)?:(\w+)(\(.*?\))?(\*)?(\?)?/.exec(rest);
      if (m && (m[0].charAt(0) === ':' || m[1] || m[2])) {
        var slash = m[1] || '', format = m[2] || '', capture = m[4] || '([^\\/' + (format ? '\\.' : '') + ']+?)', star = m[5], optional = m[6] || '';
        keys.push({ name: m[3], optional: !!optional });
        if (star) keys.push({ name: unnamed++, optional: false });
        src +=(optional ? '' : (slash ? '\\/' : '')) + '(?:' + (format ? '\\.' : '') + (optional && slash ? '\\/' : '') + capture + (star ? '((?:[\\/' + (format ? '\\.' : '') + '].+?)?)' : '') + ')' + optional;
        i += m[0].length; continue;
      }
      if (ch === '/' && p[i + 1] === '(') { src += '\\/(?:'; i += 2; var depth = 1; var j = i; while (j < p.length && depth) { if (p[j] === '(') depth++; else if (p[j] === ')') depth--; j++; } src += p.slice(i, j); i = j; continue; }
      if (ch === '/' || ch === '.') { src += '\\' + ch; i++; continue; }
      if (ch === '*') { src += '(.*)'; keys.push({ name: unnamed++, optional: false }); i++; continue; }
      if (ch === '(') {
        var d2 = 1, k2 = i + 1;
        while (k2 < p.length && d2) { if (p[k2] === '\\') k2++; else if (p[k2] === '(') d2++; else if (p[k2] === ')') d2--; k2++; }
        var group = p.slice(i, k2);
        if (!/^\(\?/.test(group)) keys.push({ name: unnamed++, optional: false });
        src += group; i = k2; continue;
      }
      src += ch; i++;
    }
    src += strict ? '' : (last === '/' ? '?' : '\\/?');
    src += end ? '$' : (src[src.length - 1] === '/' ? '' : '(?=\\/|$)');
    return new RegExp(src, flags);
  }

  /* ------------------------------------------------------------------ url helpers */
  function parseUrl(req) {
    var url = req.url;
    if (url === undefined) return undefined;
    var cached = req._parsedUrl;
    if (cached && cached._raw === url) return cached;
    var q = url.indexOf('?'), h = url.indexOf('#');
    var pathname = url, query = null, search = null;
    if (q !== -1) { pathname = url.slice(0, q); search = url.slice(q); query = url.slice(q + 1); }
    if (h !== -1 && (q === -1 || h < q)) pathname = url.slice(0, h);
    var parsed = { pathname: pathname, query: query, search: search, path: url, href: url, _raw: url };
    req._parsedUrl = parsed;
    return parsed;
  }
  function parseOriginalUrl(req) {
    var orig = req.originalUrl;
    if (typeof orig !== 'string') return parseUrl(req);
    var q = orig.indexOf('?');
    return { pathname: q === -1 ? orig : orig.slice(0, q), query: q === -1 ? null : orig.slice(q + 1) };
  }
  function getProtohost(url) {
    if (url.length === 0 || url.charAt(0) === '/') return undefined;
    var q = url.indexOf('?'), s = q !== -1 ? q : url.length, i = url.substr(0, s).indexOf('://');
    return i !== -1 ? url.substr(0, url.indexOf('/', 3 + i)) : undefined;
  }

  /* ------------------------------------------------------------------ Layer / Route / Router */
  var METHODS = ['checkout', 'copy', 'delete', 'get', 'head', 'lock', 'merge', 'mkactivity', 'mkcol', 'move', 'm-search', 'notify', 'options', 'patch', 'post', 'purge', 'put', 'report', 'search', 'subscribe', 'trace', 'unlock', 'unsubscribe'];

  function decodeParam(val) {
    if (typeof val !== 'string' || val.length === 0) return val;
    try { return decodeURIComponent(val); } catch (err) {
      if (err instanceof URIError) { err.message = "Failed to decode param '" + val + "'"; err.status = err.statusCode = 400; }
      throw err;
    }
  }
  function Layer(path, options, fn) {
    if (!(this instanceof Layer)) return new Layer(path, options, fn);
    options = options || {};
    this.handle = fn; this.name = fn.name || '<anonymous>'; this.params = undefined; this.path = undefined; this.keys = [];
    this.regexp = pathToRegexp(path, this.keys, options);
    this.regexp.fast_star = path === '*';
    this.regexp.fast_slash = path === '/' && options.end === false;
  }
  Layer.prototype.handle_error = function (error, req, res, next) {
    var fn = this.handle;
    if (fn.length !== 4) return next(error);
    try { fn(error, req, res, next); } catch (err) { next(err); }
  };
  Layer.prototype.handle_request = function (req, res, next) {
    var fn = this.handle;
    if (fn.length > 3) return next();
    try { fn(req, res, next); } catch (err) { next(err); }
  };
  Layer.prototype.match = function (path) {
    var match;
    if (path != null) {
      if (this.regexp.fast_slash) { this.params = {}; this.path = ''; return true; }
      if (this.regexp.fast_star) { this.params = { '0': decodeParam(path) }; this.path = path; return true; }
      match = this.regexp.exec(path);
    }
    if (!match) { this.params = undefined; this.path = undefined; return false; }
    this.params = {}; this.path = match[0];
    for (var i = 1; i < match.length; i++) {
      var key = this.keys[i - 1];
      if (!key) continue;
      var val = decodeParam(match[i]);
      if (val !== undefined || !hasOwn.call(this.params, key.name)) this.params[key.name] = val;
    }
    return true;
  };

  function Route(path) { this.path = path; this.stack = []; this.methods = {}; }
  Route.prototype._handles_method = function (method) {
    if (this.methods._all) return true;
    var name = typeof method === 'string' ? method.toLowerCase() : method;
    if (name === 'head' && !this.methods.head) name = 'get';
    return Boolean(this.methods[name]);
  };
  Route.prototype._options = function () {
    var methods = Object.keys(this.methods);
    if (this.methods.get && !this.methods.head) methods.push('head');
    return methods.map(function (m) { return m.toUpperCase(); });
  };
  Route.prototype.dispatch = function (req, res, done) {
    var idx = 0, stack = this.stack, sync = 0;
    if (stack.length === 0) return done();
    var method = req.method.toLowerCase();
    if (method === 'head' && !this.methods.head) method = 'get';
    req.route = this;
    next();
    function next(err) {
      if (err && err === 'route') return done();
      if (err && err === 'router') return done(err);
      if (++sync > 100) return G.setImmediate(next, err);
      var layer = stack[idx++];
      if (!layer) return done(err);
      if (layer.method && layer.method !== method) next(err);
      else if (err) layer.handle_error(err, req, res, next);
      else layer.handle_request(req, res, next);
      sync = 0;
    }
  };
  Route.prototype.all = function () {
    var handles = flatten(Array.prototype.slice.call(arguments));
    for (var i = 0; i < handles.length; i++) {
      var handle = handles[i];
      if (typeof handle !== 'function') throw new Error('Route.all() requires a callback function but got a ' + typeTag(handle));
      var layer = Layer('/', {}, handle);
      layer.method = undefined; this.methods._all = true; this.stack.push(layer);
    }
    return this;
  };
  METHODS.forEach(function (method) {
    Route.prototype[method] = function () {
      var handles = flatten(Array.prototype.slice.call(arguments));
      for (var i = 0; i < handles.length; i++) {
        var handle = handles[i];
        if (typeof handle !== 'function') throw new Error('Route.' + method + '() requires a callback function but got a ' + typeTag(handle));
        var layer = Layer('/', {}, handle);
        layer.method = method; this.methods[method] = true; this.stack.push(layer);
      }
      return this;
    };
  });

  function gettype(obj) { var t = typeof obj; return t !== 'object' ? t : typeTag(obj).replace(/^\[object (\S+)\]$/, '$1'); }
  function mergeParams(params, parent) {
    if (typeof parent !== 'object' || !parent) return params;
    var obj = Object.assign({}, parent);
    if (!(0 in params) || !(0 in parent)) return Object.assign(obj, params);
    var i = 0, o = 0;
    while (i in params) i++;
    while (o in parent) o++;
    for (i--; i >= 0; i--) { params[i + o] = params[i]; if (i < o) delete params[i]; }
    return Object.assign(obj, params);
  }
  function restore(fn, obj) {
    var props = new Array(arguments.length - 2), vals = new Array(arguments.length - 2);
    for (var i = 0; i < props.length; i++) { props[i] = arguments[i + 2]; vals[i] = obj[props[i]]; }
    return function () {
      for (var j = 0; j < props.length; j++) obj[props[j]] = vals[j];
      return fn.apply(this, arguments);
    };
  }
  function matchLayer(layer, path) { try { return layer.match(path); } catch (err) { return err; } }
  function appendMethods(list, addition) { for (var i = 0; i < addition.length; i++) if (list.indexOf(addition[i]) === -1) list.push(addition[i]); }

  var routerProto = function Router(options) {
    var opts = options || {};
    function router(req, res, next) { router.handle(req, res, next); }
    Object.setPrototypeOf(router, routerProto);
    router.params = {}; router._params = []; router.caseSensitive = opts.caseSensitive; router.mergeParams = opts.mergeParams; router.strict = opts.strict; router.stack = [];
    return router;
  };
  routerProto.param = function param(name, fn) {
    if (typeof name === 'function') { this._params.push(name); return; }
    var params = this._params, len = params.length, ret;
    if (name[0] === ':') name = name.substr(1);
    for (var i = 0; i < len; ++i) { if ((ret = params[i](name, fn))) fn = ret; }
    if (typeof fn !== 'function') throw new Error('invalid param() call for ' + name + ', got ' + fn);
    (this.params[name] = this.params[name] || []).push(fn);
    return this;
  };
  routerProto.handle = function handle(req, res, out) {
    var self = this, idx = 0, protohost = getProtohost(req.url) || '', removed = '', slashAdded = false, sync = 0, paramcalled = {}, options = [], stack = self.stack;
    var parentParams = req.params, parentUrl = req.baseUrl || '';
    var done = restore(out, req, 'baseUrl', 'next', 'params');
    req.next = next;
    if (req.method === 'OPTIONS') {
      var old = done;
      done = function (err) {
        if (err || options.length === 0) return old(err);
        try { var body = options.join(','); res.set('Allow', body); res.send(body); } catch (e) { old(e); }
      };
    }
    req.baseUrl = parentUrl;
    req.originalUrl = req.originalUrl || req.url;
    next();
    function next(err) {
      var layerError = err === 'route' ? null : err;
      if (slashAdded) { req.url = req.url.slice(1); slashAdded = false; }
      if (removed.length !== 0) { req.baseUrl = parentUrl; req.url = protohost + removed + req.url.slice(protohost.length); removed = ''; }
      if (layerError === 'router') { G.setImmediate(done, null); return; }
      if (idx >= stack.length) { G.setImmediate(done, layerError); return; }
      if (++sync > 100) return G.setImmediate(next, err);
      var path = parseUrl(req).pathname;
      if (path == null) return done(layerError);
      var layer, match, route;
      while (match !== true && idx < stack.length) {
        layer = stack[idx++];
        match = matchLayer(layer, path);
        route = layer.route;
        if (typeof match !== 'boolean') layerError = layerError || match;
        if (match !== true) continue;
        if (!route) continue;
        if (layerError) { match = false; continue; }
        var method = req.method, hasMethod = route._handles_method(method);
        if (!hasMethod && method === 'OPTIONS') appendMethods(options, route._options());
        if (!hasMethod && method !== 'HEAD') { match = false; continue; }
      }
      if (match !== true) return done(layerError);
      if (route) req.route = route;
      req.params = self.mergeParams ? mergeParams(layer.params, parentParams) : layer.params;
      var layerPath = layer.path;
      self.process_params(layer, paramcalled, req, res, function (perr) {
        if (perr) next(layerError || perr);
        else if (route) layer.handle_request(req, res, next);
        else trimPrefix(layer, layerError, layerPath, path);
        sync = 0;
      });
    }
    function trimPrefix(layer, layerError, layerPath, path) {
      if (layerPath.length !== 0) {
        if (layerPath !== path.slice(0, layerPath.length)) { next(layerError); return; }
        var c = path[layerPath.length];
        if (c && c !== '/' && c !== '.') return next(layerError);
        removed = layerPath;
        req.url = protohost + req.url.slice(protohost.length + removed.length);
        if (!protohost && req.url[0] !== '/') { req.url = '/' + req.url; slashAdded = true; }
        req.baseUrl = parentUrl + (removed[removed.length - 1] === '/' ? removed.substring(0, removed.length - 1) : removed);
      }
      if (layerError) layer.handle_error(layerError, req, res, next); else layer.handle_request(req, res, next);
    }
  };
  routerProto.process_params = function (layer, called, req, res, done) {
    var params = this.params, keys = layer.keys;
    if (!keys || keys.length === 0) return done();
    var i = 0, name, paramIndex = 0, key, paramVal, paramCallbacks, paramCalled;
    function param(err) {
      if (err) return done(err);
      if (i >= keys.length) return done();
      paramIndex = 0; key = keys[i++]; name = key.name; paramVal = req.params[name]; paramCallbacks = params[name]; paramCalled = called[name];
      if (paramVal === undefined || !paramCallbacks) return param();
      if (paramCalled && (paramCalled.match === paramVal || (paramCalled.error && paramCalled.error !== 'route'))) {
        req.params[name] = paramCalled.value;
        return param(paramCalled.error);
      }
      called[name] = paramCalled = { error: null, match: paramVal, value: paramVal };
      paramCallback();
    }
    function paramCallback(err) {
      var fn = paramCallbacks[paramIndex++];
      paramCalled.value = req.params[key.name];
      if (err) { paramCalled.error = err; param(err); return; }
      if (!fn) return param();
      try { fn(req, res, paramCallback, paramVal, key.name); } catch (e) { paramCallback(e); }
    }
    param();
  };
  routerProto.use = function use(fn) {
    var offset = 0, path = '/';
    if (typeof fn !== 'function') {
      var arg = fn;
      while (Array.isArray(arg) && arg.length !== 0) arg = arg[0];
      if (typeof arg !== 'function') { offset = 1; path = fn; }
    }
    var callbacks = flatten(Array.prototype.slice.call(arguments, offset));
    if (callbacks.length === 0) throw new TypeError('Router.use() requires a middleware function');
    for (var i = 0; i < callbacks.length; i++) {
      var f = callbacks[i];
      if (typeof f !== 'function') throw new TypeError('Router.use() requires a middleware function but got a ' + gettype(f));
      var layer = new Layer(path, { sensitive: this.caseSensitive, strict: false, end: false }, f);
      layer.route = undefined;
      this.stack.push(layer);
    }
    return this;
  };
  routerProto.route = function route(path) {
    var r = new Route(path);
    var layer = new Layer(path, { sensitive: this.caseSensitive, strict: this.strict, end: true }, r.dispatch.bind(r));
    layer.route = r;
    this.stack.push(layer);
    return r;
  };
  METHODS.concat('all').forEach(function (method) {
    routerProto[method] = function (path) {
      var route = this.route(path);
      route[method].apply(route, Array.prototype.slice.call(arguments, 1));
      return this;
    };
  });

  /* ------------------------------------------------------------------ vfs aware file serving (send / serve-static) */
  function resolveVirtual(p) {
    var fs = getFs();
    if (fs.existsSync(p)) return p;
    // __dirname is "/" for top level files in the playground, while the files really live in /app
    if (p.indexOf('/app/') !== 0 && p !== '/app') { var alt = '/app' + (p.charAt(0) === '/' ? '' : '/') + p; if (fs.existsSync(alt)) return alt; }
    return p;
  }
  function parseMs(v) {
    if (typeof v === 'number') return v;
    if (typeof v !== 'string') return undefined;
    var m = /^(-?(?:\d+)?\.?\d+) *(milliseconds?|msecs?|ms|seconds?|secs?|s|minutes?|mins?|m|hours?|hrs?|h|days?|d|weeks?|w|years?|yrs?|y)?$/i.exec(v);
    if (!m) return undefined;
    var n = parseFloat(m[1]), unit = (m[2] || 'ms').toLowerCase(), S = 1000, M = S * 60, H = M * 60, D = H * 24;
    if (/^y/.test(unit)) return n * D * 365.25;
    if (/^w/.test(unit)) return n * D * 7;
    if (/^d/.test(unit)) return n * D;
    if (/^h/.test(unit)) return n * H;
    if (/^m(in|$)/.test(unit)) return n * M;
    if (/^s/.test(unit) && !/^ms/.test(unit) && !/^msec/.test(unit) && unit !== 'ms') return n * S;
    return n;
  }
  pg.define('ms', function (require, module) {
    function ms(v, o) {
      if (typeof v === 'string') return parseMs(v);
      if (typeof v === 'number') {
        var a = Math.abs(v), long = o && o.long;
        var units = [[86400000, 'd', 'day'], [3600000, 'h', 'hour'], [60000, 'm', 'minute'], [1000, 's', 'second']];
        for (var i = 0; i < units.length; i++) if (a >= units[i][0]) { var r = Math.round(v / units[i][0]); return long ? r + ' ' + units[i][2] + (Math.abs(r) === 1 ? '' : 's') : r + units[i][1]; }
        return long ? v + ' ms' : v + 'ms';
      }
      throw new Error('val is not a non-empty string or a valid number. val=' + JSON.stringify(v));
    }
    module.exports = ms;
  });
  function contentDisposition(filename, type) {
    var disp = type || 'attachment';
    if (filename === undefined) return disp;
    var name = String(filename).replace(/^.*[\\/]/, '');
    if (/^[\x20-\x7e]*$/.test(name) && !/[%]/.test(name)) return disp + '; filename="' + name.replace(/(["\\])/g, '\\$1') + '"';
    var fallback = name.replace(/[^\x20-\x7e]/g, '?').replace(/(["\\])/g, '\\$1');
    return disp + '; filename="' + fallback + '"; filename*=UTF-8\'\'' + encodeURIComponent(name).replace(/['()*]/g, function (c) { return '%' + c.charCodeAt(0).toString(16).toUpperCase(); });
  }
  function fileError(status, message, props) {
    var err = pg.require('http-errors')(status, message, props || {});
    return err;
  }
  /** Sends a file from the virtual fs. opts: root, maxAge, headers, dotfiles, lastModified, etag, cacheControl, immutable, setHeaders, acceptRanges */
  function sendFileImpl(req, res, filePath, opts, cb) {
    var fs = getFs(), path = getPath(), p = filePath, parts;
    opts = opts || {};
    function done(err) { if (cb) cb(err); }
    if (/(?:^|[\\/])\.\.(?:[\\/]|$)/.test(String(p))) { return done(fileError(403, 'Forbidden', { code: 'ERR_FORBIDDEN' })); }
    if (opts.root) { parts = String(p).split('/'); p = path.normalize(path.join(opts.root, p)); } else { p = path.resolve(p); parts = p.split('/'); }
    p = resolveVirtual(p);
    var dotted = parts.some(function (x) { return x.length > 1 && x.charAt(0) === '.'; });
    if (dotted) {
      var dot = opts.dotfiles;
      if (dot === undefined) dot = parts[parts.length - 1].charAt(0) === '.' ? 'ignore' : 'allow';
      if (dot === 'deny') return done(fileError(403, 'Forbidden'));
      if (dot !== 'allow') return done(fileError(404, 'Not Found'));
    }
    var stat;
    try { stat = fs.statSync(p); } catch (e) {
      var ne = pg.require('http-errors')(e.code === 'ENOENT' || e.code === 'ENAMETOOLONG' || e.code === 'ENOTDIR' ? 404 : 500, e, { expose: false });
      return done(ne);
    }
    if (stat.isDirectory()) { var de = new Error('EISDIR, read'); de.code = 'EISDIR'; return done(de); }
    var content = fs.readFileSync(p);
    if (!res.getHeader('Content-Type')) {
      var t = mimeLookup(p);
      if (t) { var cs = mimeCharset(t); res.setHeader('Content-Type', cs ? t + '; charset=' + cs : t); }
    }
    if (opts.acceptRanges !== false) res.setHeader('Accept-Ranges', 'bytes');
    if (opts.cacheControl !== false && !res.getHeader('Cache-Control')) {
      var maxAge = Math.min(Math.max(0, parseMs(opts.maxAge) || 0), 31536000000);
      res.setHeader('Cache-Control', 'public, max-age=' + Math.floor(maxAge / 1000) + (opts.immutable && maxAge ? ', immutable' : ''));
    }
    if (opts.lastModified !== false && !res.getHeader('Last-Modified')) res.setHeader('Last-Modified', httpDate(stat.mtime.getTime()));
    if (opts.etag !== false && !res.getHeader('ETag')) res.setHeader('ETag', 'W/"' + stat.size.toString(16) + '-' + stat.mtime.getTime().toString(16) + '"');
    if (opts.headers) Object.keys(opts.headers).forEach(function (k) { res.setHeader(k, opts.headers[k]); });
    if (typeof opts.setHeaders === 'function') opts.setHeaders(res, p, stat);
    // conditional GET
    var rh = req.headers;
    if ((rh['if-none-match'] || rh['if-modified-since']) && isFresh(rh, { etag: res.getHeader('ETag'), 'last-modified': res.getHeader('Last-Modified') })) {
      Object.keys(res.getHeaders()).forEach(function (k) { if (k.indexOf('content-') === 0) res.removeHeader(k); });
      res.statusCode = 304; res.end(); return done();
    }
    res.setHeader('Content-Length', content.length);
    res.statusCode = res.statusCode || 200;
    if (req.method === 'HEAD') res.end(); else res.end(content);
    done();
  }

  /* ------------------------------------------------------------------ body parsing (body-parser) */
  function createBodyReader(kind, options) {
    var o = Object.assign({}, options);
    var limit = parseBytes(o.limit, 102400), inflate = o.inflate !== false, verify = o.verify;
    var defaults = { json: 'application/json', urlencoded: 'application/x-www-form-urlencoded', text: 'text/plain', raw: 'application/octet-stream' };
    var typeOpt = o.type || defaults[kind];
    var typeFn = typeof typeOpt === 'function' ? typeOpt : function (req) { return Boolean(typeis(req, [].concat(typeOpt))); };
    var strict = o.strict !== false, reviver = o.reviver, defaultCharset = o.defaultCharset || 'utf-8';
    var extended = o.extended !== false, parameterLimit = o.parameterLimit === undefined ? 1000 : o.parameterLimit;
    var createError = pg.require('http-errors');
    var FIRST = /^[\x20\x09\x0a\x0d]*([^\x20\x09\x0a\x0d])/;
    function normalizeJsonSyntaxError(error, obj) {
      Object.getOwnPropertyNames(error).forEach(function (k) { if (k !== 'stack' && k !== 'message') delete error[k]; });
      error.stack = String(obj.stack).replace(error.message, obj.message); error.message = obj.message;
      return error;
    }
    function strictError(str, ch) {
      var index = str.indexOf(ch), partial = index !== -1 ? str.substring(0, index) + '#' : '';
      try { JSON.parse(partial); throw new SyntaxError('strict violation'); } catch (e) {
        return normalizeJsonSyntaxError(e, { message: e.message.replace('#', ch), stack: e.stack });
      }
    }
    function parse(body, req) {
      if (kind === 'raw') return body;
      if (kind === 'text') return body;
      if (kind === 'urlencoded') {
        if (body.length === 0) return {};
        var count = body.split('&').length;
        if (count > parameterLimit) throw createError(413, 'too many parameters', { type: 'parameters.too.many' });
        return extended ? pg.require('qs').parse(body, { allowPrototypes: true, arrayLimit: Math.max(100, count), depth: Infinity, parameterLimit: parameterLimit }) : pg.require('querystring').parse(body);
      }
      if (body.length === 0) return {};
      if (strict) { var m = FIRST.exec(body), first = m ? m[1] : undefined; if (first !== '{' && first !== '[') throw strictError(body, first); }
      try { return JSON.parse(body, reviver); } catch (e) { throw normalizeJsonSyntaxError(e, { message: e.message, stack: e.stack }); }
    }
    return function bodyParser(req, res, next) {
      if (req._body) { next(); return; }
      req.body = req.body || {};
      if (!hasBody(req)) { next(); return; }
      if (!typeFn(req)) { next(); return; }
      var ct = req.headers['content-type'] || '', cm = /;\s*charset\s*=\s*"?([^";\s]+)"?/i.exec(ct);
      var charset = ((cm && cm[1]) || (kind === 'raw' ? null : defaultCharset) || '').toLowerCase();
      if (kind !== 'raw' && charset && charset.slice(0, 4) !== 'utf-' && charset !== 'ascii' && charset !== 'us-ascii' && charset !== 'latin1' && charset !== 'iso-8859-1') {
        next(createError(415, 'unsupported charset "' + charset.toUpperCase() + '"', { charset: charset, type: 'charset.unsupported' })); return;
      }
      req._body = true;
      var enc = (req.headers['content-encoding'] || 'identity').toLowerCase();
      if (enc !== 'identity') { next(createError(415, 'unsupported content encoding "' + enc + '"', { encoding: enc, type: 'encoding.unsupported' })); return; }
      var length = parseInt(req.headers['content-length'], 10);
      if (!isNaN(length) && length > limit) {
        next(createError(413, 'request entity too large', { expected: length, length: length, limit: limit, type: 'entity.too.large' })); return;
      }
      var chunks = [], received = 0, finished = false;
      function fail(err) { if (finished) return; finished = true; next(err); }
      req.on('data', function (c) {
        if (finished) return;
        var b = G.Buffer.from(c);
        received += b.length;
        if (received > limit) { fail(createError(413, 'request entity too large', { limit: limit, received: received, type: 'entity.too.large' })); return; }
        chunks.push(b);
      });
      req.on('error', function (e) { fail(createError(400, e)); });
      req.on('end', function () {
        if (finished) return;
        finished = true;
        var buf = G.Buffer.concat(chunks);
        if (!isNaN(length) && received !== length) { next(createError(400, 'request size did not match content length', { expected: length, length: length, received: received, type: 'request.size.invalid' })); return; }
        if (typeof verify === 'function') { try { verify(req, res, buf, charset); } catch (e) { next(createError(e.status || e.statusCode || 403, e, { body: buf, type: e.type || 'entity.verify.failed' })); return; } }
        var str = buf;
        try {
          if (kind === 'raw') req.body = buf;
          else { str = new TextDecoder(charset === 'latin1' || charset === 'iso-8859-1' ? 'latin1' : 'utf-8').decode(buf); req.body = parse(str, req); }
        } catch (err) { next(createError(400, err, { body: str, type: err.type || 'entity.parse.failed' })); return; }
        next();
      });
    };
  }

  /* ------------------------------------------------------------------ final handler */
  function finalhandler(req, res, options) {
    var env = (options && options.env) || 'development', onerror = options && options.onerror, STATUS = getHttp().STATUS_CODES;
    function getErrorStatusCode(err) {
      if (typeof err.status === 'number' && err.status >= 400 && err.status < 600) return err.status;
      if (typeof err.statusCode === 'number' && err.statusCode >= 400 && err.statusCode < 600) return err.statusCode;
      return undefined;
    }
    function write(status, headers, message) {
      var text = escapeHtml(message).replace(/\n/g, '<br>').replace(/ {2}/g, ' &nbsp;');
      var body = '<!DOCTYPE html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<title>Error</title>\n</head>\n<body>\n<pre>' + text + '</pre>\n</body>\n</html>\n';
      res.statusCode = status; res.statusMessage = STATUS[status];
      res.removeHeader('Content-Encoding'); res.removeHeader('Content-Language'); res.removeHeader('Content-Range');
      if (headers) Object.keys(headers).forEach(function (k) { res.setHeader(k, headers[k]); });
      res.setHeader('Content-Security-Policy', "default-src 'none'");
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      res.setHeader('Content-Length', byteLength(body));
      if (req.method === 'HEAD') { res.end(); return; }
      res.end(body, 'utf8');
    }
    return function (err) {
      var headers, msg, status;
      if (!err && res.headersSent) return;
      if (err) {
        status = getErrorStatusCode(err);
        if (status === undefined) { status = res.statusCode; if (typeof status !== 'number' || status < 400 || status > 599) status = 500; }
        else if (err.headers && typeof err.headers === 'object') headers = err.headers;
        msg = undefined;
        if (env !== 'production') { msg = cleanStack(err) || (typeof err.toString === 'function' ? err.toString() : undefined); }
        msg = msg || STATUS[status];
      } else {
        status = 404;
        var pn = parseOriginalUrl(req).pathname;
        msg = 'Cannot ' + req.method + ' ' + encodeUrl(pn === undefined ? '/' : pn);
      }
      if (err && onerror) G.setImmediate(onerror, err, req, res);
      if (res.headersSent) { try { req.socket.destroy(); } catch (e) { /* ignore */ } if (!res.writableEnded) res.end(); return; }
      write(status, headers, String(msg));
    };
  }

  function vary(res, field) {
    var fields = [].concat(field).join(',').split(',').map(function (s) { return s.trim(); }).filter(Boolean);
    var cur = res.getHeader('Vary'); cur = Array.isArray(cur) ? cur.join(', ') : cur ? String(cur) : '';
    if (cur === '*') return;
    var have = cur ? cur.split(',').map(function (s) { return s.trim().toLowerCase(); }) : [];
    fields.forEach(function (f) { if (f === '*') { cur = '*'; have = ['*']; } else if (have.indexOf(f.toLowerCase()) === -1) { cur = cur ? cur + ', ' + f : f; have.push(f.toLowerCase()); } });
    if (cur) res.setHeader('Vary', cur);
  }
  pg.vary = vary;

  /* ------------------------------------------------------------------ trust proxy */
  function ipv4ToInt(ip) { var m = /^(\d+)\.(\d+)\.(\d+)\.(\d+)$/.exec(ip); return m ? ((+m[1] << 24) >>> 0) + (+m[2] << 16) + (+m[3] << 8) + (+m[4]) : null; }
  function normalizeIp(a) { return String(a || '').replace(/^::ffff:/i, ''); }
  function ipInRule(addr, rule) {
    addr = normalizeIp(addr);
    var named = { loopback: ['127.0.0.0/8', '::1'], linklocal: ['169.254.0.0/16', 'fe80::/10'], uniquelocal: ['10.0.0.0/8', '172.16.0.0/12', '192.168.0.0/16', 'fc00::/7'] };
    if (named[rule]) return named[rule].some(function (r) { return ipInRule(addr, r); });
    var parts = String(rule).split('/'), a = ipv4ToInt(addr), r = ipv4ToInt(normalizeIp(parts[0]));
    if (a !== null && r !== null) {
      var bits = parts[1] === undefined ? 32 : parseInt(parts[1], 10), mask = bits === 0 ? 0 : (~0 << (32 - bits)) >>> 0;
      return ((a & mask) >>> 0) === ((r & mask) >>> 0);
    }
    if (parts[1] !== undefined && /:/.test(parts[0])) { var pre = parts[0].toLowerCase().split(':')[0]; return addr.toLowerCase().indexOf(pre) === 0 && /:/.test(addr); }
    return addr.toLowerCase() === normalizeIp(parts[0]).toLowerCase();
  }
  function compileTrust(val) {
    if (typeof val === 'function') return val;
    if (val === true) return function () { return true; };
    if (typeof val === 'number') return function (a, i) { return i < val; };
    if (typeof val === 'string') val = val.split(',').map(function (s) { return s.trim(); });
    var list = [].concat(val || []);
    return function (addr) { return list.some(function (r) { return ipInRule(addr, r); }); };
  }
  function socketAddr(req) {
    var a = req.socket && req.socket.remoteAddress;
    if (a === '127.0.0.1') return '::ffff:127.0.0.1';
    return a;
  }
  function allAddrs(req, trust) {
    var xff = req.headers['x-forwarded-for'] || '';
    var list = xff ? xff.split(',').map(function (s) { return s.trim(); }).filter(Boolean) : [];
    var addrs = [socketAddr(req)].concat(list.reverse());
    for (var i = 0; i < addrs.length - 1; i++) { if (trust(addrs[i], i)) continue; addrs.length = i + 1; }
    return addrs;
  }

  /* ------------------------------------------------------------------ the express module */
  pg.define('express', function (require, module) {
    var http = require('http'), EE = require('events'), nodePath = require('path'), STATUS = http.STATUS_CODES;
    var createError = require('http-errors'), cookieLib = require('cookie'), signLib = require('cookie-signature'), qsLib = require('qs'), querystring = require('querystring');
    var trustProxyDefaultSymbol = '@@symbol:trust_proxy_default';
    var charsetRegExp = /;\s*charset\s*=/;

    /* ---------------- request ---------------- */
    var request = Object.create(http.IncomingMessage.prototype);
    function defineGetter(obj, name, getter) { Object.defineProperty(obj, name, { configurable: true, enumerable: true, get: getter }); }
    request.get = request.header = function header(name) {
      if (!name) throw new TypeError('name argument is required to req.get');
      if (typeof name !== 'string') throw new TypeError('name must be a string to req.get');
      var lc = name.toLowerCase();
      switch (lc) { case 'referer': case 'referrer': return this.headers.referrer || this.headers.referer; default: return this.headers[lc]; }
    };
    request.accepts = function () { var types = flatten(Array.prototype.slice.call(arguments)); if (!types.length) return acceptedTypesList(this.headers.accept); return negotiateTypes(this.headers.accept, types); };
    request.acceptsEncodings = function () { var v = flatten(Array.prototype.slice.call(arguments)); var h = this.headers['accept-encoding']; if (!v.length) return h ? parseAccept(h).map(function (a) { return a.full; }) : ['identity']; return negotiateSimple(h, v); };
    request.acceptsCharsets = function () { var v = flatten(Array.prototype.slice.call(arguments)); var h = this.headers['accept-charset']; if (!v.length) return h ? parseAccept(h).map(function (a) { return a.full; }) : ['*']; return negotiateSimple(h, v); };
    request.acceptsLanguages = function () { var v = flatten(Array.prototype.slice.call(arguments)); var h = this.headers['accept-language']; if (!v.length) return h ? parseAccept(h).sort(function (x, y) { return y.q - x.q || x.i - y.i; }).map(function (a) { return a.full; }) : ['*']; return negotiateSimple(h, v, 'lang'); };
    request.range = function range(size, options) {
      var h = this.get('Range');
      if (!h) return undefined;
      var m = /^(\w+)=(.+)$/.exec(h);
      if (!m) return -2;
      var ranges = [];
      var bad = m[2].split(',').some(function (spec) {
        var p = spec.split('-'), s = parseInt(p[0], 10), e = parseInt(p[1], 10);
        if (isNaN(s)) { s = size - e; e = size - 1; } else if (isNaN(e)) e = size - 1;
        if (e > size - 1) e = size - 1;
        if (isNaN(s) || isNaN(e) || s > e || s < 0) return true;
        ranges.push({ start: s, end: e });
        return false;
      });
      if (bad || !ranges.length) return -1;
      ranges.type = m[1];
      return ranges;
    };
    request.param = function param(name, defaultValue) {
      var params = this.params || {}, body = this.body || {}, query = this.query || {};
      if (params[name] != null && hasOwn.call(params, name)) return params[name];
      if (body[name] != null) return body[name];
      if (query[name] != null) return query[name];
      return defaultValue;
    };
    request.is = function is(types) {
      var arr = types;
      if (!Array.isArray(types)) arr = Array.prototype.slice.call(arguments);
      return typeis(this, arr);
    };
    defineGetter(request, 'protocol', function protocol() {
      var proto = this.socket && this.socket.encrypted ? 'https' : 'http';
      var trust = this.app.get('trust proxy fn');
      if (!trust(this.socket && this.socket.remoteAddress, 0)) return proto;
      var header = this.get('X-Forwarded-Proto') || proto, index = header.indexOf(',');
      return index !== -1 ? header.substring(0, index).trim() : header.trim();
    });
    defineGetter(request, 'secure', function secure() { return this.protocol === 'https'; });
    defineGetter(request, 'ip', function ip() { var addrs = allAddrs(this, this.app.get('trust proxy fn')); return addrs[addrs.length - 1]; });
    defineGetter(request, 'ips', function ips() { var addrs = allAddrs(this, this.app.get('trust proxy fn')); addrs.reverse().pop(); return addrs; });
    defineGetter(request, 'subdomains', function subdomains() {
      var hostname = this.hostname;
      if (!hostname) return [];
      var offset = this.app.get('subdomain offset');
      var list = /^[\d.]+$/.test(hostname) || /:/.test(hostname) ? [hostname] : hostname.split('.').reverse();
      return list.slice(offset);
    });
    defineGetter(request, 'path', function path() { return parseUrl(this).pathname; });
    defineGetter(request, 'hostname', function hostname() {
      var trust = this.app.get('trust proxy fn'), host = this.get('X-Forwarded-Host');
      if (!host || !trust(this.socket && this.socket.remoteAddress, 0)) host = this.get('Host');
      else if (host.indexOf(',') !== -1) host = host.substring(0, host.indexOf(',')).replace(/\s+$/, '');
      if (!host) return undefined;
      var offset = host[0] === '[' ? host.indexOf(']') + 1 : 0, index = host.indexOf(':', offset);
      return index !== -1 ? host.substring(0, index) : host;
    });
    defineGetter(request, 'host', function host() { return this.hostname; });
    defineGetter(request, 'fresh', function fresh() {
      var method = this.method, res = this.res, status = res.statusCode;
      if (method !== 'GET' && method !== 'HEAD') return false;
      if ((status >= 200 && status < 300) || status === 304) return isFresh(this.headers, { etag: res.get('ETag'), 'last-modified': res.get('Last-Modified') });
      return false;
    });
    defineGetter(request, 'stale', function stale() { return !this.fresh; });
    defineGetter(request, 'xhr', function xhr() { return (this.get('X-Requested-With') || '').toLowerCase() === 'xmlhttprequest'; });

    /* ---------------- response ---------------- */
    var response = Object.create(http.ServerResponse.prototype);
    function setCharset(type, charset) {
      if (!type || !charset) return type;
      var segs = String(type).split(';'), base = segs[0].trim(), params = segs.slice(1).map(function (s) { return s.trim(); }).filter(function (s) { return s && !/^charset\s*=/i.test(s); });
      return [base].concat(params, ['charset=' + charset]).join('; ');
    }
    response.end = function end(chunk, encoding) {
      if (!this.headersSent) {
        // Node knows the body size when end() is the first write, so it adds Content-Length itself
        var sc = this.statusCode;
        if (sc !== 204 && sc !== 304 && !this.hasHeader('content-length') && !this.hasHeader('transfer-encoding')) {
          var data = typeof chunk === 'function' ? undefined : chunk;
          this.setHeader('Content-Length', data === undefined || data === null ? 0 : typeof data === 'string' ? (encoding && encoding !== 'utf8' && encoding !== 'utf-8' ? G.Buffer.byteLength(data, encoding) : byteLength(data)) : data.length);
        }
      }
      this.headersSent = true;
      return http.ServerResponse.prototype.end.apply(this, arguments);
    };
    response.status = function status(code) { this.statusCode = code; return this; };
    response.links = function links(l) {
      var link = this.get('Link') || '';
      if (link) link += ', ';
      return this.set('Link', link + Object.keys(l).map(function (rel) { return '<' + l[rel] + '>; rel="' + rel + '"'; }).join(', '));
    };
    response.send = function send(body) {
      var chunk = body, encoding, req = this.req, type, app = this.app;
      if (arguments.length === 2) {
        if (typeof arguments[0] !== 'number' && typeof arguments[1] === 'number') this.statusCode = arguments[1];
        else { this.statusCode = arguments[0]; chunk = arguments[1]; }
      }
      if (typeof chunk === 'number' && arguments.length === 1) {
        if (!this.get('Content-Type')) this.type('txt');
        this.statusCode = chunk;
        chunk = STATUS[chunk];
      }
      switch (typeof chunk) {
        case 'string': if (!this.get('Content-Type')) this.type('html'); break;
        case 'boolean': case 'number': case 'object':
          if (chunk === null) chunk = '';
          else if (G.Buffer.isBuffer(chunk) || chunk instanceof Uint8Array) { chunk = G.Buffer.from(chunk); if (!this.get('Content-Type')) this.type('bin'); }
          else return this.json(chunk);
          break;
      }
      if (typeof chunk === 'string') {
        encoding = 'utf8';
        type = this.get('Content-Type');
        if (typeof type === 'string') this.set('Content-Type', setCharset(type, 'utf-8'));
      }
      var etagFn = app.get('etag fn'), generateETag = !this.get('ETag') && typeof etagFn === 'function', len;
      if (chunk !== undefined) {
        if (G.Buffer.isBuffer(chunk)) len = chunk.length;
        else if (!generateETag && chunk.length < 1000) len = byteLength(chunk);
        else { chunk = G.Buffer.from(chunk, encoding); encoding = undefined; len = chunk.length; }
        this.set('Content-Length', len);
      }
      var etag;
      if (generateETag && len !== undefined) { if ((etag = etagFn(chunk, encoding))) this.set('ETag', etag); }
      if (req.fresh) this.statusCode = 304;
      if (this.statusCode === 204 || this.statusCode === 304) { this.removeHeader('Content-Type'); this.removeHeader('Content-Length'); this.removeHeader('Transfer-Encoding'); chunk = ''; }
      if (this.statusCode === 205) { this.set('Content-Length', '0'); this.removeHeader('Transfer-Encoding'); chunk = ''; }
      if (req.method === 'HEAD') this.end(); else this.end(chunk, encoding);
      return this;
    };
    response.json = function json(obj) {
      var val = obj;
      if (arguments.length === 2) {
        if (typeof arguments[1] === 'number') { this.statusCode = arguments[1]; } else { this.statusCode = arguments[0]; val = arguments[1]; }
      }
      var app = this.app, escape = app.get('json escape'), replacer = app.get('json replacer'), spaces = app.get('json spaces');
      var body = JSON.stringify(val, replacer, spaces);
      if (typeof body === 'string' && escape) body = body.replace(/[<>&]/g, function (c) { return c === '<' ? '\\u003c' : c === '>' ? '\\u003e' : '\\u0026'; });
      if (!this.get('Content-Type')) this.set('Content-Type', 'application/json');
      return this.send(body);
    };
    response.jsonp = function jsonp(obj) {
      var val = obj, app = this.app, body = JSON.stringify(val, app.get('json replacer'), app.get('json spaces'));
      var callback = this.req.query[app.get('jsonp callback name')];
      if (!this.get('Content-Type')) { this.set('X-Content-Type-Options', 'nosniff'); this.set('Content-Type', 'application/json'); }
      if (Array.isArray(callback)) callback = callback[0];
      if (typeof callback === 'string' && callback.length !== 0) {
        this.set('X-Content-Type-Options', 'nosniff'); this.set('Content-Type', 'text/javascript');
        callback = callback.replace(/[^\[\]\w$.]/g, '');
        if (body === undefined) body = ''; else if (typeof body === 'string') body = body.replace(new RegExp('\\u2028', 'g'), '\\u2028').replace(new RegExp('\\u2029', 'g'), '\\u2029');
        body = '/**/ typeof ' + callback + " === 'function' && " + callback + '(' + body + ');';
      }
      return this.send(body);
    };
    response.sendStatus = function sendStatus(statusCode) {
      var body = STATUS[statusCode] || String(statusCode);
      this.statusCode = statusCode; this.type('txt');
      return this.send(body);
    };
    response.sendFile = function sendFile(path, options, callback) {
      var done = callback, req = this.req, res = this, next = req.next, opts = options || {};
      if (!path) throw new TypeError('path argument is required to res.sendFile');
      if (typeof path !== 'string') throw new TypeError('path must be a string to res.sendFile');
      if (typeof options === 'function') { done = options; opts = {}; }
      if (!opts.root && path.charAt(0) !== '/') throw new TypeError('path must be absolute or specify root to res.sendFile');
      sendFileImpl(req, res, path, opts, function (err) {
        if (done) return done(err);
        if (err && err.code === 'EISDIR') return next();
        if (err) next(err);
      });
    };
    response.download = function download(path, filename, options, callback) {
      var done = callback, name = filename, opts = options || null;
      if (typeof filename === 'function') { done = filename; name = null; opts = null; }
      else if (typeof options === 'function') { done = options; opts = null; }
      if (typeof filename === 'object' && (typeof options === 'function' || options === undefined)) { name = null; opts = filename; }
      var headers = { 'Content-Disposition': contentDisposition(name || path) };
      if (opts && opts.headers) { Object.keys(opts.headers).forEach(function (k) { if (k.toLowerCase() !== 'content-disposition') headers[k] = opts.headers[k]; }); }
      opts = Object.assign({}, opts, { headers: headers });
      var fullPath = !opts.root ? nodePath.resolve(path) : path;
      return this.sendFile(fullPath, opts, done);
    };
    response.contentType = response.type = function contentType(type) {
      var ct = type.indexOf('/') === -1 ? (mimeLookup(type) || 'application/octet-stream') : type;
      return this.set('Content-Type', ct);
    };
    response.format = function format(obj) {
      var req = this.req, next = req.next, keys = Object.keys(obj).filter(function (v) { return v !== 'default'; });
      var key = keys.length > 0 ? req.accepts(keys) : false;
      this.vary('Accept');
      if (key) { this.set('Content-Type', key.indexOf('/') === -1 ? (mimeLookup(key) || key) : key); obj[key](req, this, next); }
      else if (obj.default) obj.default(req, this, next);
      else next(createError(406, { types: keys.map(function (k) { return k.indexOf('/') === -1 ? (mimeLookup(k) || k) : k; }) }));
      return this;
    };
    response.attachment = function attachment(filename) {
      if (filename) this.type(extOf(filename));
      this.set('Content-Disposition', contentDisposition(filename));
      return this;
    };
    response.append = function append(field, val) {
      var prev = this.get(field), value = val;
      if (prev) value = Array.isArray(prev) ? prev.concat(val) : Array.isArray(val) ? [prev].concat(val) : [prev, val];
      return this.set(field, value);
    };
    response.set = response.header = function header(field, val) {
      if (arguments.length === 2) {
        var value = Array.isArray(val) ? val.map(String) : String(val);
        if (String(field).toLowerCase() === 'content-type') {
          if (Array.isArray(value)) throw new TypeError('Content-Type cannot be set to an Array');
          if (!charsetRegExp.test(value)) { var cs = mimeCharset(value.split(';')[0]); if (cs) value += '; charset=' + cs.toLowerCase(); }
        }
        this.setHeader(field, value);
      } else { for (var key in field) this.set(key, field[key]); }
      return this;
    };
    response.get = function (field) { return this.getHeader(field); };
    response.clearCookie = function clearCookie(name, options) {
      var opts = Object.assign({ expires: new Date(1), path: '/' }, options);
      return this.cookie(name, '', opts);
    };
    response.cookie = function (name, value, options) {
      var opts = Object.assign({}, options), secret = this.req.secret, signed = opts.signed;
      if (signed && !secret) throw new Error('cookieParser("secret") required for signed cookies');
      var val = typeof value === 'object' ? 'j:' + JSON.stringify(value) : String(value);
      if (signed) val = 's:' + signLib.sign(val, secret);
      if (opts.maxAge != null) {
        var maxAge = opts.maxAge - 0;
        if (!isNaN(maxAge)) { opts.expires = new Date(Date.now() + maxAge); opts.maxAge = Math.floor(maxAge / 1000); }
      }
      if (opts.path == null) opts.path = '/';
      this.append('Set-Cookie', cookieLib.serialize(name, String(val), opts));
      return this;
    };
    response.location = function location(url) {
      var loc = String(url);
      if (url === 'back') loc = this.req.get('Referrer') || '/';
      return this.set('Location', encodeUrl(loc));
    };
    response.redirect = function redirect(url) {
      var address = url, body, status = 302;
      if (arguments.length === 2) { if (typeof arguments[0] === 'number') { status = arguments[0]; address = arguments[1]; } else { status = arguments[1]; } }
      address = this.location(address).get('Location');
      this.format({
        text: function () { body = STATUS[status] + '. Redirecting to ' + address; },
        html: function () { var u = escapeHtml(address); body = '<p>' + STATUS[status] + '. Redirecting to <a href="' + u + '">' + u + '</a></p>'; },
        default: function () { body = ''; }
      });
      this.statusCode = status;
      this.set('Content-Length', byteLength(body));
      if (this.req.method === 'HEAD') this.end(); else this.end(body);
    };
    response.vary = function (field) { vary(this, field); return this; };
    response.render = function render(view, options, callback) {
      var app = this.req.app, done = callback, opts = options || {}, req = this.req, self = this;
      if (typeof options === 'function') { done = options; opts = {}; }
      opts._locals = self.locals;
      done = done || function (err, str) { if (err) return req.next(err); self.send(str); };
      app.render(view, opts, done);
    };

    /* ---------------- views ---------------- */
    function View(name, options) {
      var opts = options || {};
      this.defaultEngine = opts.defaultEngine; this.ext = nodePath.extname(name); this.name = name; this.root = opts.root;
      if (!this.ext && !this.defaultEngine) throw new Error('No default engine was specified and no extension was provided.');
      var fileName = name;
      if (!this.ext) { this.ext = this.defaultEngine[0] !== '.' ? '.' + this.defaultEngine : this.defaultEngine; fileName += this.ext; }
      if (!opts.engines[this.ext]) {
        var mod = this.ext.slice(1);
        if (this.ext === '.html') opts.engines[this.ext] = function (p, o, cb) { try { cb(null, require('fs').readFileSync(p, 'utf8')); } catch (e) { cb(e); } };
        else {
          if (!pg.defs[mod]) { var me = new Error("Cannot find module '" + mod + "'\nRequire stack:\n- /node_modules/express/lib/view.js"); me.code = 'MODULE_NOT_FOUND'; throw me; }
          var fn = require(mod).__express;
          if (typeof fn !== 'function') throw new Error('Module "' + mod + '" does not provide a view engine.');
          opts.engines[this.ext] = fn;
        }
      }
      this.engine = opts.engines[this.ext];
      this.path = this.lookup(fileName);
    }
    View.prototype.lookup = function (name) {
      var roots = [].concat(this.root), found;
      for (var i = 0; i < roots.length && !found; i++) {
        var loc = resolveVirtual(nodePath.resolve(roots[i], name)), dir = nodePath.dirname(loc), file = nodePath.basename(loc);
        found = this.resolve(dir, file);
      }
      return found;
    };
    View.prototype.resolve = function (dir, file) {
      var fs = require('fs'), ext = this.ext, p = nodePath.join(dir, file), st;
      try { st = fs.statSync(p); } catch (e) { st = null; }
      if (st && st.isFile()) return p;
      p = nodePath.join(dir, nodePath.basename(file, ext), 'index' + ext);
      try { st = fs.statSync(p); } catch (e) { st = null; }
      if (st && st.isFile()) return p;
    };
    View.prototype.render = function (options, callback) { this.engine(this.path, options, callback); };

    /* ---------------- application ---------------- */
    function compileETag(val) {
      if (typeof val === 'function') return val;
      if (val === true || val === 'weak') return function (body, enc) { return makeEtag(G.Buffer.isBuffer(body) ? body : G.Buffer.from(body, enc), true); };
      if (val === false) return undefined;
      if (val === 'strong') return function (body, enc) { return makeEtag(G.Buffer.isBuffer(body) ? body : G.Buffer.from(body, enc), false); };
      throw new TypeError('unknown value for etag function: ' + val);
    }
    function compileQueryParser(val) {
      if (typeof val === 'function') return val;
      if (val === true || val === 'simple') return function (str) { return querystring.parse(str === null || str === undefined ? '' : str); };
      if (val === false) return function () { return {}; };
      if (val === 'extended') return function (str) { return qsLib.parse(str === null || str === undefined ? '' : str, { allowPrototypes: true }); };
      throw new TypeError('unknown value for query parser function: ' + val);
    }
    function queryMiddleware(options) {
      var opts = Object.assign({}, options), queryparse = qsLib.parse;
      if (typeof options === 'function') { queryparse = options; opts = undefined; }
      if (opts !== undefined && opts.allowPrototypes === undefined) opts.allowPrototypes = true;
      return function query(req, res, next) {
        if (!req.query) { var val = parseUrl(req).query; req.query = queryparse(val, opts); }
        next();
      };
    }
    function expressInit(app) {
      return function expressInit(req, res, next) {
        if (app.enabled('x-powered-by')) res.setHeader('X-Powered-By', 'Express');
        req.res = res; res.req = req; req.next = next;
        Object.setPrototypeOf(req, app.request);
        Object.setPrototypeOf(res, app.response);
        res.locals = res.locals || Object.create(null);
        next();
      };
    }
    var proto = {};
    proto.init = function init() {
      this.cache = {}; this.engines = {}; this.settings = {};
      this.defaultConfiguration();
    };
    proto.defaultConfiguration = function defaultConfiguration() {
      var env = (G.process && G.process.env && G.process.env.NODE_ENV) || 'development';
      this.enable('x-powered-by'); this.set('etag', 'weak'); this.set('env', env); this.set('query parser', 'extended'); this.set('subdomain offset', 2); this.set('trust proxy', false);
      Object.defineProperty(this.settings, trustProxyDefaultSymbol, { value: true, configurable: true, writable: true });
      this.on('mount', function onmount(parent) {
        if (this.settings[trustProxyDefaultSymbol] === true && typeof parent.settings['trust proxy fn'] === 'function') { delete this.settings['trust proxy']; delete this.settings['trust proxy fn']; }
        Object.setPrototypeOf(this.request, parent.request);
        Object.setPrototypeOf(this.response, parent.response);
        Object.setPrototypeOf(this.engines, parent.engines);
        Object.setPrototypeOf(this.settings, parent.settings);
      });
      this.locals = Object.create(null);
      this.mountpath = '/';
      this.locals.settings = this.settings;
      this.set('view', View);
      this.set('views', nodePath.resolve('views'));
      this.set('jsonp callback name', 'callback');
      if (env === 'production') this.enable('view cache');
    };
    proto.lazyrouter = function lazyrouter() {
      if (!this._router) {
        this._router = routerProto({ caseSensitive: this.enabled('case sensitive routing'), strict: this.enabled('strict routing') });
        this._router.use(queryMiddleware(this.get('query parser fn')));
        this._router.use(expressInit(this));
      }
    };
    proto.handle = function handle(req, res, callback) {
      var router = this._router, self = this;
      var done = callback || finalhandler(req, res, { env: this.get('env'), onerror: function (err) { if (self.get('env') !== 'test') console.error(cleanStack(err) || (err.stack || err.toString())); } });
      if (!router) { done(); return; }
      router.handle(req, res, done);
    };
    proto.use = function use(fn) {
      var offset = 0, path = '/';
      if (typeof fn !== 'function') {
        var arg = fn;
        while (Array.isArray(arg) && arg.length !== 0) arg = arg[0];
        if (typeof arg !== 'function') { offset = 1; path = fn; }
      }
      var fns = flatten(Array.prototype.slice.call(arguments, offset));
      if (fns.length === 0) throw new TypeError('app.use() requires a middleware function');
      this.lazyrouter();
      var router = this._router;
      fns.forEach(function (f) {
        if (!f || !f.handle || !f.set) return router.use(path, f);
        f.mountpath = path; f.parent = this;
        router.use(path, function mounted_app(req, res, next) {
          var orig = req.app;
          f.handle(req, res, function (err) { Object.setPrototypeOf(req, orig.request); Object.setPrototypeOf(res, orig.response); next(err); });
        });
        f.emit('mount', this);
      }, this);
      return this;
    };
    proto.route = function route(path) { this.lazyrouter(); return this._router.route(path); };
    proto.engine = function engine(ext, fn) {
      if (typeof fn !== 'function') throw new Error('callback function required');
      var extension = ext[0] !== '.' ? '.' + ext : ext;
      this.engines[extension] = fn;
      return this;
    };
    proto.param = function param(name, fn) {
      this.lazyrouter();
      if (Array.isArray(name)) { for (var i = 0; i < name.length; i++) this.param(name[i], fn); return this; }
      this._router.param(name, fn);
      return this;
    };
    proto.set = function set(setting, val) {
      if (arguments.length === 1) return this.settings[setting];
      this.settings[setting] = val;
      switch (setting) {
        case 'etag': this.set('etag fn', compileETag(val)); break;
        case 'query parser': this.set('query parser fn', compileQueryParser(val)); break;
        case 'trust proxy':
          this.set('trust proxy fn', compileTrust(val));
          Object.defineProperty(this.settings, trustProxyDefaultSymbol, { value: false, configurable: true, writable: true });
          break;
      }
      return this;
    };
    proto.path = function path() { return this.parent ? this.parent.path() + this.mountpath : ''; };
    proto.enabled = function enabled(s) { return Boolean(this.set(s)); };
    proto.disabled = function disabled(s) { return !this.set(s); };
    proto.enable = function enable(s) { return this.set(s, true); };
    proto.disable = function disable(s) { return this.set(s, false); };
    METHODS.forEach(function (method) {
      proto[method] = function (path) {
        if (method === 'get' && arguments.length === 1) return this.set(path);
        this.lazyrouter();
        var route = this._router.route(path);
        route[method].apply(route, Array.prototype.slice.call(arguments, 1));
        return this;
      };
    });
    proto.all = function all(path) {
      this.lazyrouter();
      var route = this._router.route(path), args = Array.prototype.slice.call(arguments, 1);
      METHODS.forEach(function (m) { route[m].apply(route, args); });
      return this;
    };
    proto.del = proto.delete;
    proto.render = function render(name, options, callback) {
      var cache = this.cache, done = callback, engines = this.engines, opts = options, renderOptions = {}, view;
      if (typeof options === 'function') { done = options; opts = {}; }
      Object.assign(renderOptions, this.locals);
      if (opts._locals) Object.assign(renderOptions, opts._locals);
      Object.assign(renderOptions, opts);
      if (renderOptions.cache == null) renderOptions.cache = this.enabled('view cache');
      if (renderOptions.cache) view = cache[name];
      if (!view) {
        var ViewCls = this.get('view');
        view = new ViewCls(name, { defaultEngine: this.get('view engine'), root: this.get('views'), engines: engines });
        if (!view.path) {
          var dirs = Array.isArray(view.root) && view.root.length > 1 ? 'directories "' + view.root.slice(0, -1).join('", "') + '" or "' + view.root[view.root.length - 1] + '"' : 'directory "' + view.root + '"';
          var err = new Error('Failed to lookup view "' + name + '" in views ' + dirs);
          err.view = view;
          return done(err);
        }
        if (renderOptions.cache) cache[name] = view;
      }
      try { view.render(renderOptions, done); } catch (e) { done(e); }
    };
    proto.listen = function listen() {
      var server = http.createServer(this);
      return server.listen.apply(server, arguments);
    };

    /* ---------------- express() ---------------- */
    function createApplication() {
      var app = function (req, res, next) { app.handle(req, res, next); };
      Object.getOwnPropertyNames(EE.prototype).forEach(function (n) { if (n !== 'constructor') Object.defineProperty(app, n, Object.getOwnPropertyDescriptor(EE.prototype, n)); });
      Object.keys(proto).forEach(function (n) { Object.defineProperty(app, n, Object.getOwnPropertyDescriptor(proto, n)); });
      app.request = Object.create(request, { app: { configurable: true, enumerable: true, writable: true, value: app } });
      app.response = Object.create(response, { app: { configurable: true, enumerable: true, writable: true, value: app } });
      EE.call(app);
      app.init();
      return app;
    }

    /* ---------------- static ---------------- */
    function serveStatic(root, options) {
      if (!root) throw new TypeError('root path required');
      if (typeof root !== 'string') throw new TypeError('root path must be a string');
      var opts = Object.assign({}, options), fallthrough = opts.fallthrough !== false, redirect = opts.redirect !== false;
      var indexes = opts.index === false ? [] : [].concat(opts.index === undefined ? 'index.html' : opts.index);
      var extensions = opts.extensions ? [].concat(opts.extensions) : [];
      var fs = require('fs');
      var absRoot = resolveVirtual(nodePath.resolve(root));
      return function serveStaticMiddleware(req, res, next) {
        if (req.method !== 'GET' && req.method !== 'HEAD') {
          if (fallthrough) return next();
          res.statusCode = 405; res.setHeader('Allow', 'GET, HEAD'); res.setHeader('Content-Length', '0'); res.end(); return;
        }
        var originalUrl = parseOriginalUrl(req), pathname = parseUrl(req).pathname;
        if (pathname === '/' && originalUrl.pathname.substr(-1) !== '/') pathname = '';
        function fail(err) {
          if (!fallthrough || (err && !(err.statusCode < 500))) return next(err);
          next();
        }
        var decoded;
        try { decoded = decodeURIComponent(pathname); } catch (e) { return fail(createError(400, 'Bad Request')); }
        if (decoded.indexOf('\0') !== -1) return fail(createError(400, 'Bad Request'));
        if (/(?:^|[\\/])\.\.(?:[\\/]|$)/.test(decoded)) return fail(createError(403, 'Forbidden'));
        var target = nodePath.normalize(nodePath.join(absRoot, decoded)), st = null;
        try { st = fs.statSync(target); } catch (e) { st = null; }
        if (!st) {
          for (var i = 0; i < extensions.length && !st; i++) {
            try { var cand = target + '.' + String(extensions[i]).replace(/^\./, ''); var s2 = fs.statSync(cand); if (s2.isFile()) { st = s2; target = cand; } } catch (e) { /* next */ }
          }
          if (!st) { var ee = new Error("ENOENT: no such file or directory, stat '" + target + "'"); ee.code = 'ENOENT'; ee.errno = -2; ee.syscall = 'stat'; ee.path = target; return fail(createError(404, ee, { expose: false })); }
        }
        if (st.isDirectory()) {
          if (decoded.length && decoded.slice(-1) !== '/') {
            if (!redirect) return next();
            var loc = encodeUrl(originalUrl.pathname + '/' + (originalUrl.query ? '?' + originalUrl.query : '')).replace(/\/\/+/, '/');
            var rb = '<!DOCTYPE html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<title>Redirecting</title>\n</head>\n<body>\n<pre>Redirecting to <a href="' + escapeHtml(loc) + '">' + escapeHtml(loc) + '</a></pre>\n</body>\n</html>\n';
            res.statusCode = 301; res.setHeader('Content-Type', 'text/html; charset=UTF-8'); res.setHeader('Content-Length', byteLength(rb));
            res.setHeader('Content-Security-Policy', "default-src 'none'"); res.setHeader('X-Content-Type-Options', 'nosniff'); res.setHeader('Location', loc);
            if (req.method === 'HEAD') res.end(); else res.end(rb);
            return;
          }
          var found = null;
          for (var j = 0; j < indexes.length && !found; j++) { try { var ip = nodePath.join(target, indexes[j]); if (fs.statSync(ip).isFile()) found = ip; } catch (e) { /* next */ } }
          if (!found) return fail(createError(404, 'Not Found'));
          target = found;
        }
        sendFileImpl(req, res, target, { dotfiles: opts.dotfiles, maxAge: opts.maxAge, immutable: opts.immutable, etag: opts.etag, lastModified: opts.lastModified, cacheControl: opts.cacheControl, acceptRanges: opts.acceptRanges, setHeaders: opts.setHeaders, headers: undefined }, function (err) { if (err) fail(err); });
      };
    }

    /* ---------------- exports ---------------- */
    var exp = createApplication;
    exp.application = proto; exp.request = request; exp.response = response;
    exp.Route = Route; exp.Router = routerProto;
    exp.json = function json(o) { return createBodyReader('json', o); };
    exp.urlencoded = function urlencoded(o) { return createBodyReader('urlencoded', o); };
    exp.text = function text(o) { return createBodyReader('text', o); };
    exp.raw = function raw(o) { return createBodyReader('raw', o); };
    exp.static = serveStatic;
    exp.query = queryMiddleware;
    exp.View = View;
    exp.default = exp;
    module.exports = exp;
  });

  /* ------------------------------------------------------------------ validator (subset of validator.js, shared by express-validator and class-validator) */
  pg.define('validator', function (require, module) {
    function str(v) { if (v === null || v === undefined || (isNaN(v) && !v.length)) return ''; return typeof v === 'object' && v !== null ? (v.toString ? v.toString() : Object.prototype.toString.call(v)) : String(v); }
    function assertString(v) { if (typeof v !== 'string') { var t = v === null ? 'null' : typeof v === 'object' ? v.constructor.name : typeof v; throw new TypeError('Expected a string but received a ' + t); } }
    var EMAIL = /^[a-z0-9!#$%&'*+/=?^_`{|}~-]+(?:\.[a-z0-9!#$%&'*+/=?^_`{|}~-]+)*@(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z0-9][a-z0-9-]{0,61}[a-z0-9]$/i;
    var v = {};
    v.toString = str;
    v.isEmail = function (s, o) { assertString(s); o = o || {}; if (o.allow_display_name) { var m = /^[^<]*<([^>]+)>\s*$/.exec(s); if (m) s = m[1]; } var at = s.lastIndexOf('@'); if (s.length > 254 || at < 1 || at > 64 || /\.\./.test(s) || /(^\.)|(\.@)/.test(s)) return false; var dom = s.slice(at + 1); if (o.require_tld === false) return /^[^\s@]+@[^\s@]+$/.test(s); return EMAIL.test(s) && !/^\d+$/.test(dom.split('.').pop()); };
    v.isURL = function (s, o) {
      assertString(s); o = Object.assign({ protocols: ['http', 'https', 'ftp'], require_tld: true, require_protocol: false, require_host: true, allow_underscores: false }, o);
      if (!s || /[\s<>]/.test(s) || s.length > 2083 || /^mailto:/i.test(s)) return false;
      var hasProto = /^[a-z][a-z0-9+.-]*:\/\//i.test(s);
      if (o.require_protocol && !hasProto) return false;
      var u; try { u = new URL(hasProto ? s : 'http://' + s); } catch (e) { return false; }
      if (hasProto && o.protocols.indexOf(u.protocol.replace(':', '').toLowerCase()) === -1) return false;
      if (!hasProto && /^\/\//.test(s)) return false;
      var host = u.hostname;
      if (!host) return !o.require_host;
      if (/^\[.*\]$/.test(host) || /^\d+\.\d+\.\d+\.\d+$/.test(host)) return true;
      if (o.require_tld && !/\./.test(host) && host !== 'localhost') return false;
      if (host === 'localhost') return !o.require_tld ? true : false;
      return /^[a-z0-9_-]+(\.[a-z0-9_-]+)*$/i.test(host) && (o.allow_underscores || host.indexOf('_') === -1) && !/^-|-$|\.-|-\./.test(host) && (!o.require_tld || /\.[a-z]{2,}$/i.test(host));
    };
    v.isUUID = function (s, version) {
      assertString(s);
      var re = { 1: /^[0-9A-F]{8}-[0-9A-F]{4}-1[0-9A-F]{3}-[0-9A-F]{4}-[0-9A-F]{12}$/i, 2: /^[0-9A-F]{8}-[0-9A-F]{4}-2[0-9A-F]{3}-[0-9A-F]{4}-[0-9A-F]{12}$/i, 3: /^[0-9A-F]{8}-[0-9A-F]{4}-3[0-9A-F]{3}-[0-9A-F]{4}-[0-9A-F]{12}$/i, 4: /^[0-9A-F]{8}-[0-9A-F]{4}-4[0-9A-F]{3}-[89AB][0-9A-F]{3}-[0-9A-F]{12}$/i, 5: /^[0-9A-F]{8}-[0-9A-F]{4}-5[0-9A-F]{3}-[89AB][0-9A-F]{3}-[0-9A-F]{12}$/i, all: /^[0-9A-F]{8}-[0-9A-F]{4}-[0-9A-F]{4}-[0-9A-F]{4}-[0-9A-F]{12}$/i };
      var p = re[version === undefined || version === null ? 'all' : version];
      return !!p && p.test(s);
    };
    v.isInt = function (s, o) {
      assertString(s); o = o || {};
      var re = o.allow_leading_zeroes === false ? /^(?:[-+]?(?:0|[1-9][0-9]*))$/ : /^(?:[-+]?[0-9]+)$/;
      if (!re.test(s)) return false;
      var n = parseInt(s, 10);
      return (o.min === undefined || n >= o.min) && (o.max === undefined || n <= o.max) && (o.lt === undefined || n < o.lt) && (o.gt === undefined || n > o.gt);
    };
    v.isFloat = function (s, o) {
      assertString(s); o = o || {};
      if (s === '' || s === '.' || s === '-' || s === '+' || !/^(?:[-+])?(?:[0-9]+)?(?:\.[0-9]*)?(?:[eE][+-]?(?:[0-9]+))?$/.test(s)) return false;
      var n = parseFloat(s.replace(',', '.'));
      return (o.min === undefined || n >= o.min) && (o.max === undefined || n <= o.max) && (o.lt === undefined || n < o.lt) && (o.gt === undefined || n > o.gt);
    };
    v.isDecimal = function (s, o) { assertString(s); return /^[-+]?([0-9]+)?(\.[0-9]+)?$/.test(s) && s !== '' && s !== '.' && s !== '-' && s !== '+'; };
    v.isNumeric = function (s, o) { assertString(s); return o && o.no_symbols ? /^[0-9]+$/.test(s) : /^[+-]?([0-9]*[.])?[0-9]+$/.test(s); };
    v.isAlpha = function (s) { assertString(s); return /^[A-Z]+$/i.test(s); };
    v.isAlphanumeric = function (s) { assertString(s); return /^[0-9A-Z]+$/i.test(s); };
    v.isAscii = function (s) { assertString(s); return /^[\x00-\x7F]+$/.test(s); };
    v.isHexadecimal = function (s) { assertString(s); return /^(0x|0h)?[0-9A-F]+$/i.test(s); };
    v.isHexColor = function (s) { assertString(s); return /^#?([0-9A-F]{3}|[0-9A-F]{4}|[0-9A-F]{6}|[0-9A-F]{8})$/i.test(s); };
    v.isBase64 = function (s) { assertString(s); return s.length % 4 === 0 && /^[A-Za-z0-9+/]+={0,2}$/.test(s); };
    v.isJWT = function (s) { assertString(s); return /^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]*$/.test(s); };
    v.isLength = function (s, o) {
      assertString(s);
      var min, max;
      if (typeof o === 'object' && o !== null) { min = o.min || 0; max = o.max; } else { min = arguments[1] || 0; max = arguments[2]; }
      var len = s.match(/[\uD800-\uDBFF][\uDC00-\uDFFF]/g) ? s.length - s.match(/[\uD800-\uDBFF][\uDC00-\uDFFF]/g).length : s.length;
      return len >= min && (typeof max === 'undefined' || len <= max);
    };
    v.isByteLength = function (s, o) { assertString(s); var l = byteLength(s); return l >= ((o && o.min) || 0) && (!o || o.max === undefined || l <= o.max); };
    v.isIn = function (s, options) {
      if (Array.isArray(options)) return options.map(str).indexOf(str(s)) >= 0;
      if (options && typeof options === 'object') return Object.keys(options).indexOf(str(s)) >= 0;
      if (typeof options === 'string') return options.indexOf(str(s)) >= 0;
      return false;
    };
    v.isBoolean = function (s, o) { assertString(s); return (o && o.loose ? ['true', 'false', '1', '0', 'yes', 'no'] : ['true', 'false', '1', '0']).indexOf(s) >= 0; };
    v.isJSON = function (s) { assertString(s); try { var o = JSON.parse(s); return !!o && typeof o === 'object'; } catch (e) { return false; } };
    v.isLowercase = function (s) { assertString(s); return s === s.toLowerCase(); };
    v.isUppercase = function (s) { assertString(s); return s === s.toUpperCase(); };
    v.isEmpty = function (s, o) { assertString(s); return (o && o.ignore_whitespace ? s.trim().length : s.length) === 0; };
    v.contains = function (s, seed, o) { assertString(s); o = Object.assign({ ignoreCase: false, minOccurrences: 1 }, o); var a = o.ignoreCase ? s.toLowerCase() : s, b = o.ignoreCase ? str(seed).toLowerCase() : str(seed); return a.split(b).length > o.minOccurrences; };
    v.equals = function (s, c) { assertString(s); return s === c; };
    v.matches = function (s, pattern, mods) { assertString(s); if (Object.prototype.toString.call(pattern) !== '[object RegExp]') pattern = new RegExp(pattern, mods); else pattern.lastIndex = 0; return pattern.test(s); };
    v.isISO8601 = function (s) {
      assertString(s);
      var m = /^(\d{4})-?(\d{2})-?(\d{2})(?:[T ](\d{2}):?(\d{2})(?::?(\d{2})(?:[.,]\d+)?)?(?:Z|[+-]\d{2}(?::?\d{2})?)?)?$/.exec(s);
      if (!m) return false;
      var y = +m[1], mo = +m[2], d = +m[3];
      if (mo < 1 || mo > 12 || d < 1 || d > new Date(Date.UTC(y, mo, 0)).getUTCDate()) return false;
      return !(m[4] && (+m[4] > 24 || +m[5] > 59 || (m[6] && +m[6] > 60)));
    };
    v.isDate = function (s) { assertString(s); var m = /^(\d{4})[-/](\d{1,2})[-/](\d{1,2})$/.exec(s); if (!m) return false; var d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3])); return d.getUTCMonth() === +m[2] - 1 && d.getUTCDate() === +m[3]; };
    v.isAfter = function (s, d) { var a = Date.parse(s), b = Date.parse(d === undefined ? new Date().toString() : d); return !isNaN(a) && !isNaN(b) && a > b; };
    v.isBefore = function (s, d) { var a = Date.parse(s), b = Date.parse(d === undefined ? new Date().toString() : d); return !isNaN(a) && !isNaN(b) && a < b; };
    v.isIP = function (s, ver) { assertString(s); var v4 = /^(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(\.(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)){3}$/.test(s), v6 = /^[0-9a-f:]+$/i.test(s) && s.indexOf(':') !== -1; return String(ver) === '4' ? v4 : String(ver) === '6' ? v6 : v4 || v6; };
    v.isPort = function (s) { return v.isInt(String(s), { min: 0, max: 65535 }); };
    v.isMobilePhone = function (s) { assertString(s); return /^\+?[0-9][0-9\s\-()]{6,17}$/.test(s) && s.replace(/\D/g, '').length >= 7 && s.replace(/\D/g, '').length <= 15; };
    v.isCreditCard = function (s) { assertString(s); var d = s.replace(/[- ]+/g, ''); if (!/^\d{12,19}$/.test(d)) return false; var sum = 0, dbl = false; for (var i = d.length - 1; i >= 0; i--) { var n = +d[i]; if (dbl) { n *= 2; if (n > 9) n -= 9; } sum += n; dbl = !dbl; } return sum % 10 === 0; };
    v.isStrongPassword = function (s, o) {
      assertString(s); o = Object.assign({ minLength: 8, minLowercase: 1, minUppercase: 1, minNumbers: 1, minSymbols: 1 }, o);
      return s.length >= o.minLength && (s.match(/[a-z]/g) || []).length >= o.minLowercase && (s.match(/[A-Z]/g) || []).length >= o.minUppercase && (s.match(/[0-9]/g) || []).length >= o.minNumbers && (s.match(/[^A-Za-z0-9\s]/g) || []).length >= o.minSymbols;
    };
    v.toInt = function (s, r) { return parseInt(s, r || 10); };
    v.toFloat = function (s) { return parseFloat(s); };
    v.toBoolean = function (s, strict) { if (strict) return s === '1' || /^true$/i.test(s); return s !== '0' && !/^false$/i.test(s) && s !== ''; };
    v.toDate = function (s) { var t = Date.parse(s); return isNaN(t) ? null : new Date(t); };
    v.trim = function (s, chars) { return chars ? s.replace(new RegExp('^[' + chars.replace(/[\\\]^-]/g, '\\$&') + ']+|[' + chars.replace(/[\\\]^-]/g, '\\$&') + ']+$', 'g'), '') : s.trim(); };
    v.ltrim = function (s, chars) { return chars ? s.replace(new RegExp('^[' + chars.replace(/[\\\]^-]/g, '\\$&') + ']+', 'g'), '') : s.replace(/^\s+/, ''); };
    v.rtrim = function (s, chars) { return chars ? s.replace(new RegExp('[' + chars.replace(/[\\\]^-]/g, '\\$&') + ']+$', 'g'), '') : s.replace(/\s+$/, ''); };
    v.escape = function (s) { return s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/'/g, '&#x27;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/\//g, '&#x2F;').replace(/\\/g, '&#x5C;').replace(/`/g, '&#96;'); };
    v.unescape = function (s) { return s.replace(/&quot;/g, '"').replace(/&#x27;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&#x2F;/g, '/').replace(/&#x5C;/g, '\\').replace(/&#96;/g, '`').replace(/&amp;/g, '&'); };
    v.blacklist = function (s, chars) { return s.replace(new RegExp('[' + chars + ']+', 'g'), ''); };
    v.whitelist = function (s, chars) { return s.replace(new RegExp('[^' + chars + ']+', 'g'), ''); };
    v.stripLow = function (s, keepNewLines) { return s.replace(keepNewLines ? /[\x00-\x09\x0B\x0C\x0E-\x1F\x7F]+/g : /[\x00-\x1F\x7F]+/g, ''); };
    v.normalizeEmail = function (email, o) {
      o = Object.assign({ all_lowercase: true, gmail_lowercase: true, gmail_remove_dots: true, gmail_remove_subaddress: true, gmail_convert_googlemaildotcom: true, outlookdotcom_lowercase: true, outlookdotcom_remove_subaddress: true, yahoo_lowercase: true, yahoo_remove_subaddress: true, icloud_lowercase: true, icloud_remove_subaddress: true }, o);
      if (!v.isEmail(email)) return false;
      var parts = email.split('@'), domain = parts.pop().toLowerCase(), user = parts.join('@');
      if (domain === 'gmail.com' || domain === 'googlemail.com') {
        if (o.gmail_remove_subaddress) user = user.split('+')[0];
        if (o.gmail_remove_dots) user = user.replace(/\./g, '');
        if (o.gmail_lowercase || o.all_lowercase) user = user.toLowerCase();
        domain = o.gmail_convert_googlemaildotcom ? 'gmail.com' : domain;
      } else if (o.all_lowercase) user = user.toLowerCase();
      return user + '@' + domain;
    };
    module.exports = v; v.default = v;
  });

})(typeof globalThis !== 'undefined' ? globalThis : self);
