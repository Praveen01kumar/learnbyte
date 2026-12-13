/*
 * Learnbyte playground - sandbox core.
 *
 * Runs inside a Web Worker (console programs) or a sandboxed iframe (DOM programs).
 * It is also loadable in plain Node so the runtime can be unit tested.
 *
 * Public surface (global `__pg`):
 *   __pg.send(msg)                       host -> UI channel (replaced by worker.js / frame bootstrap)
 *   __pg.define(name, factory)           register a built-in module for require(name)
 *   __pg.hooks.beforeRun.push(fn)        fn(payload) is called before the entry file executes
 *   __pg.handlers[type] = fn             handle UI -> sandbox messages of that type
 *   __pg.inspect(value, opts) / __pg.format(...args)
 *   __pg.keepAlive() / __pg.release()    mark pending work (servers, sockets) so the run does not finish
 *   __pg.run(payload)                    execute a project
 */
(function (G) {
  'use strict';

  var pg = G.__pg = G.__pg || {};
  pg.send = pg.send || function () {};
  pg.defs = pg.defs || Object.create(null);
  pg.cache = Object.create(null);
  pg.hooks = { beforeRun: [], afterExit: [] };
  pg.handlers = Object.create(null);
  pg.files = Object.create(null);
  pg.options = {};

  var nativeSetTimeout = G.setTimeout ? G.setTimeout.bind(G) : null;
  pg.nativeSetTimeout = nativeSetTimeout;

  /* ------------------------------------------------------------------ inspect */

  var INSPECT_CUSTOM = Symbol.for('nodejs.util.inspect.custom');
  var IDENT = /^[a-zA-Z_][a-zA-Z_0-9]*$/;

  function quote(str) {
    var q = "'";
    if (str.indexOf("'") !== -1) {
      if (str.indexOf('"') === -1) q = '"';
      else if (str.indexOf('`') === -1 && str.indexOf('${') === -1) q = '`';
    }
    var out = '';
    for (var i = 0; i < str.length; i++) {
      var ch = str[i], code = str.charCodeAt(i);
      if (ch === q || ch === '\\') out += '\\' + ch;
      else if (ch === '\n') out += '\\n';
      else if (ch === '\t') out += '\\t';
      else if (ch === '\r') out += '\\r';
      else if (ch === '\b') out += '\\b';
      else if (ch === '\f') out += '\\f';
      else if (ch === '\v') out += '\\v';
      else if (code < 32 || code === 127) out += '\\x' + (code < 16 ? '0' : '') + code.toString(16).toUpperCase();
      else out += ch;
    }
    return q + out + q;
  }

  function getCtorName(obj) {
    var o = obj, guard = 0;
    while (o && guard++ < 50) {
      var d = Object.getOwnPropertyDescriptor(o, 'constructor');
      if (d && typeof d.value === 'function' && d.value.name !== '') return d.value.name;
      o = Object.getPrototypeOf(o);
    }
    return null;
  }

  var promiseStates = typeof WeakMap === 'function' ? new WeakMap() : null;

  function ctxFrom(opts) {
    opts = opts || {};
    return {
      seen: [], circular: null, indentationLvl: 0, currentDepth: 0,
      depth: opts.depth === undefined ? 2 : opts.depth,
      breakLength: opts.breakLength || 80, compact: opts.compact === undefined ? 3 : opts.compact,
      showHidden: !!opts.showHidden, maxArrayLength: opts.maxArrayLength === undefined ? 100 : opts.maxArrayLength,
      sorted: !!opts.sorted
    };
  }

  function inspect(value, opts) {
    if (opts !== null && typeof opts === 'object') return formatValue(ctxFrom(opts), value, 0);
    return formatValue(ctxFrom({}), value, 0);
  }
  inspect.custom = INSPECT_CUSTOM;
  inspect.defaultOptions = { depth: 2 };

  function formatPrimitive(v, ctx) {
    var t = typeof v;
    if (t === 'string') return quote(v);
    if (t === 'number') return Object.is(v, -0) ? '-0' : String(v);
    if (t === 'bigint') return v + 'n';
    if (t === 'boolean') return String(v);
    if (t === 'undefined') return 'undefined';
    if (t === 'symbol') return v.toString();
    return String(v);
  }

  function formatValue(ctx, value, recurseTimes) {
    if (value === null) return 'null';
    var t = typeof value;
    if (t !== 'object' && t !== 'function') return formatPrimitive(value, ctx);

    var custom;
    try { custom = value[INSPECT_CUSTOM]; } catch (e) { custom = undefined; }
    if (typeof custom === 'function' && custom !== inspect) {
      var depth = ctx.depth === null ? null : ctx.depth - recurseTimes;
      var ret = custom.call(value, depth, Object.assign({}, ctx, { depth: depth }), inspect);
      if (ret !== value) {
        if (typeof ret !== 'string') return formatValue(ctx, ret, recurseTimes);
        return ret.split('\n').join('\n' + ' '.repeat(ctx.indentationLvl));
      }
    }

    if (ctx.seen.indexOf(value) !== -1) {
      var idx = 1;
      if (ctx.circular === null) { ctx.circular = new Map(); ctx.circular.set(value, idx); }
      else { idx = ctx.circular.get(value); if (idx === undefined) { idx = ctx.circular.size + 1; ctx.circular.set(value, idx); } }
      return '[Circular *' + idx + ']';
    }
    return formatRaw(ctx, value, recurseTimes);
  }

  function getKeys(value, ctx) {
    var keys = Object.keys(value);
    var syms = Object.getOwnPropertySymbols(value);
    if (ctx.showHidden) {
      keys = Object.getOwnPropertyNames(value);
      if (syms.length) keys = keys.concat(syms);
    } else if (syms.length) {
      keys = keys.concat(syms.filter(function (s) { return Object.prototype.propertyIsEnumerable.call(value, s); }));
    }
    return keys;
  }

  function isError(v) {
    return v instanceof Error || Object.prototype.toString.call(v) === '[object Error]';
  }

  function fnBase(value, constructor, tag) {
    var src = '';
    try { src = Function.prototype.toString.call(value); } catch (e) { /* ignore */ }
    if (/^class[\s{]/.test(src)) {
      var base = '[class ' + (value.name || '(anonymous)');
      var sup = Object.getPrototypeOf(value);
      if (sup && sup.name) base += ' extends ' + sup.name;
      return base + ']';
    }
    var type = 'Function';
    if (/^async\s*\*/.test(src) || /^async\s+function\s*\*/.test(src)) type = 'AsyncGeneratorFunction';
    else if (/^async[\s(]/.test(src)) type = 'AsyncFunction';
    else if (/^function\s*\*/.test(src)) type = 'GeneratorFunction';
    var b = '[' + type;
    if (constructor === null) b += ' (null prototype)';
    b += value.name ? ': ' + value.name : ' (anonymous)';
    b += ']';
    if (tag && tag !== constructor && tag !== type) b += ' [' + tag + ']';
    return b;
  }

  function formatRaw(ctx, value, recurseTimes) {
    var keys, protoProps, constructor = getCtorName(value), tag;
    try { tag = value[Symbol.toStringTag]; } catch (e) { tag = ''; }
    if (typeof tag !== 'string' || tag === constructor) tag = '';
    var base = '', formatter = formatObjectProps, braces, noIterator = true, extrasArray = false;
    var prefixOf = function (fallback, size) {
      var name = constructor === null ? '[' + fallback + ': null prototype]' : constructor;
      var s = name + (size !== undefined ? '(' + size + ')' : '');
      if (tag) s += ' [' + tag + ']';
      return s + ' ';
    };

    if (Array.isArray(value)) {
      keys = Object.keys(value).filter(function (k) { return !/^(0|[1-9]\d*)$/.test(k); });
      var pre = (constructor !== 'Array' || tag) ? prefixOf('Array', value.length) : '';
      braces = [pre + '[', ']'];
      if (value.length === 0 && keys.length === 0) return braces[0] + ']';
      extrasArray = true; formatter = formatArray;
    } else if (value instanceof Set) {
      keys = getKeys(value, ctx);
      var sp = prefixOf('Set', value.size);
      if (value.size === 0 && keys.length === 0) return sp + '{}';
      braces = [sp + '{', '}']; formatter = formatSet;
    } else if (value instanceof Map) {
      keys = getKeys(value, ctx);
      var mp = prefixOf('Map', value.size);
      if (value.size === 0 && keys.length === 0) return mp + '{}';
      braces = [mp + '{', '}']; formatter = formatMap;
    } else if (ArrayBuffer.isView(value) && !(value instanceof DataView)) {
      keys = Object.keys(value).filter(function (k) { return !/^(0|[1-9]\d*)$/.test(k); });
      var tp = prefixOf(value.constructor.name, value.length);
      braces = [tp + '[', ']'];
      if (value.length === 0 && keys.length === 0) return braces[0] + ']';
      extrasArray = true; formatter = formatTyped;
    } else {
      keys = getKeys(value, ctx);
      braces = ['{', '}'];
      if (typeof value === 'function') {
        base = fnBase(value, constructor, tag);
        if (keys.length === 0) return base;
      } else if (value instanceof RegExp) {
        base = RegExp.prototype.toString.call(value);
        var rp = prefixOf('RegExp'); if (rp !== 'RegExp ') base = rp + base;
        if (keys.length === 0) return base;
      } else if (value instanceof Date) {
        base = isNaN(value.getTime()) ? 'Invalid Date' : Date.prototype.toISOString.call(value);
        var dp = prefixOf('Date'); if (dp !== 'Date ') base = dp + base;
        if (keys.length === 0) return base;
      } else if (isError(value)) {
        base = formatError(value, constructor, tag, ctx, keys);
        keys = keys.filter(function (k) { return k !== 'stack' && k !== 'message'; });
        if (keys.length === 0) return base;
      } else if (value instanceof ArrayBuffer) {
        var bytes = new Uint8Array(value), hex = [];
        for (var i = 0; i < Math.min(bytes.length, 50); i++) hex.push((bytes[i] < 16 ? '0' : '') + bytes[i].toString(16));
        braces[0] = prefixOf('ArrayBuffer') + '{';
        formatter = function (c, v) {
          return ['[Uint8Contents]: <' + hex.join(' ') + (bytes.length > 50 ? ' ... ' + (bytes.length - 50) + ' more byte' + (bytes.length - 50 > 1 ? 's' : '') : '') + '>', 'byteLength: ' + v.byteLength];
        };
      } else if (typeof Promise === 'function' && value instanceof Promise) {
        braces[0] = prefixOf('Promise') + '{';
        formatter = function (c, v, r) {
          var st = promiseStates && promiseStates.get(v);
          var out;
          if (!st || st.s === 'pending') out = ['<pending>'];
          else {
            c.indentationLvl += 2;
            var s = formatValue(c, st.v, r);
            c.indentationLvl -= 2;
            out = [st.s === 'rejected' ? '<rejected> ' + s : s];
          }
          return out;
        };
      } else if (value instanceof WeakSet || value instanceof WeakMap) {
        return (constructor || 'Weak') + ' { <items unknown> }';
      } else if (typeof value[Symbol.iterator] === 'function' && Object.prototype.toString.call(value) === '[object Arguments]') {
        braces = ['[Arguments] [', ']']; extrasArray = true; formatter = formatArray;
        if (value.length === 0) return '[Arguments] []';
      } else if (value instanceof Boolean || value instanceof Number || value instanceof String) {
        var kind = value instanceof Boolean ? 'Boolean' : value instanceof Number ? 'Number' : 'String';
        var prim = value.valueOf();
        base = '[' + kind + ': ' + formatPrimitive(prim, ctx) + ']';
        if (kind === 'String') keys = keys.filter(function (k) { return !/^(0|[1-9]\d*)$/.test(k); });
        if (keys.length === 0) return base;
      } else if (typeof value === 'object' && Object.prototype.toString.call(value) === '[object Generator]') {
        braces[0] = 'Object [Generator] {';
        if (keys.length === 0) return 'Object [Generator] {}';
      } else {
        if (keys.length === 0) {
          if (constructor === 'Object') return tag ? 'Object [' + tag + '] {}' : '{}';
          return prefixOf('Object') + '{}';
        }
        if (constructor === 'Object') { if (tag) braces[0] = 'Object [' + tag + '] {'; }
        else braces[0] = prefixOf('Object') + '{';
      }
    }

    if (ctx.depth !== null && recurseTimes > ctx.depth) {
      var nm = constructor === null ? '[Object: null prototype]' : '[' + (Array.isArray(value) ? 'Array' : (constructor || tag || 'Object')) + ']';
      return nm;
    }
    recurseTimes += 1;
    ctx.seen.push(value);
    ctx.currentDepth = recurseTimes;
    var output;
    try {
      output = formatter(ctx, value, recurseTimes, keys);
      for (var k = 0; k < keys.length; k++) {
        if (formatter !== formatObjectProps) output.push(formatProperty(ctx, value, recurseTimes, keys[k], 0));
      }
    } finally { ctx.seen.pop(); }
    if (ctx.circular !== null) {
      var ref = ctx.circular.get(value);
      if (ref !== undefined) {
        var refStr = '<ref *' + ref + '>';
        if (base === '') braces[0] = refStr + ' ' + braces[0]; else base = refStr + ' ' + base;
      }
    }
    if (ctx.sorted) output.sort();
    return reduceToSingleString(ctx, output, base, braces, extrasArray, recurseTimes, value);
  }

  function formatError(err, constructor, tag, ctx, keys) {
    var stack = err.stack ? String(err.stack) : Error.prototype.toString.call(err);
    var name = err.name != null ? String(err.name) : 'Error';
    var msgLine = stack.split('\n')[0];
    if (stack.indexOf(name) === -1 && constructor && stack.indexOf(constructor) === -1) {
      stack = constructor + ': ' + stack;
    }
    // Keep user-facing frames only
    var lines = stack.split('\n');
    var first = [];
    var frames = [];
    for (var i = 0; i < lines.length; i++) {
      if (/^\s+at /.test(lines[i])) frames.push(lines[i]); else first.push(lines[i]);
    }
    frames = pg.cleanFrames ? pg.cleanFrames(frames) : frames;
    stack = first.concat(frames).join('\n');
    if (frames.length === 0 && !/\n/.test(stack)) stack = '[' + stack + ']';
    if (ctx.indentationLvl !== 0) stack = stack.split('\n').join('\n' + ' '.repeat(ctx.indentationLvl));
    return stack;
  }

  function formatKey(key) {
    if (typeof key === 'symbol') return '[' + key.toString() + ']';
    if (IDENT.test(key)) return key;
    return quote(key);
  }

  function formatProperty(ctx, value, recurseTimes, key, type) {
    var desc = Object.getOwnPropertyDescriptor(value, key) || { value: value[key], enumerable: true };
    var str;
    if (desc.value !== undefined || (!desc.get && !desc.set)) {
      ctx.indentationLvl += 2;
      str = formatValue(ctx, desc.value, recurseTimes);
      ctx.indentationLvl -= 2;
    } else if (desc.get) {
      str = desc.set ? '[Getter/Setter]' : '[Getter]';
    } else {
      str = '[Setter]';
    }
    if (type === 1) return str;
    var name = formatKey(key);
    if (!desc.enumerable && typeof key !== 'symbol') name = '[' + name + ']';
    return name + ': ' + str;
  }

  function formatObjectProps(ctx, value, recurseTimes, keys) {
    var out = [];
    for (var i = 0; i < keys.length; i++) out.push(formatProperty(ctx, value, recurseTimes, keys[i], 0));
    return out;
  }
  // formatObjectProps already handles keys; make the generic loop in formatRaw a no-op for it
  function formatArray(ctx, value, recurseTimes) {
    var len = value.length, max = Math.min(ctx.maxArrayLength, len), out = [], holes = 0;
    for (var i = 0; i < max; i++) {
      if (!Object.prototype.hasOwnProperty.call(value, i)) {
        var j = i; while (j < len && !Object.prototype.hasOwnProperty.call(value, j)) j++;
        out.push('<' + (j - i) + ' empty item' + (j - i > 1 ? 's' : '') + '>');
        i = j - 1; continue;
      }
      out.push(formatProperty(ctx, value, recurseTimes, String(i), 1));
    }
    if (len > max) out.push('... ' + (len - max) + ' more item' + (len - max > 1 ? 's' : ''));
    return out;
  }
  function formatTyped(ctx, value, recurseTimes) {
    var len = value.length, max = Math.min(ctx.maxArrayLength, len), out = [];
    for (var i = 0; i < max; i++) out.push(formatPrimitive(value[i], ctx));
    if (len > max) out.push('... ' + (len - max) + ' more item' + (len - max > 1 ? 's' : ''));
    return out;
  }
  function formatSet(ctx, value, recurseTimes) {
    var out = [];
    ctx.indentationLvl += 2;
    value.forEach(function (v) { out.push(formatValue(ctx, v, recurseTimes)); });
    ctx.indentationLvl -= 2;
    return out;
  }
  function formatMap(ctx, value, recurseTimes) {
    var out = [];
    ctx.indentationLvl += 2;
    value.forEach(function (v, k) { out.push(formatValue(ctx, k, recurseTimes) + ' => ' + formatValue(ctx, v, recurseTimes)); });
    ctx.indentationLvl -= 2;
    return out;
  }

  function isBelowBreakLength(ctx, output, start, base) {
    var total = output.length + start;
    if (total + output.length > ctx.breakLength) return false;
    for (var i = 0; i < output.length; i++) {
      total += output[i].length;
      if (total > ctx.breakLength) return false;
    }
    return base === '' || base.indexOf('\n') === -1;
  }

  function groupArrayElements(ctx, output, value) {
    var totalLength = 0, maxLength = 0, i = 0;
    var outputLength = output.length;
    if (value && output.length > ctx.maxArrayLength && value.length > ctx.maxArrayLength) outputLength--;
    var separatorSpace = 2, dataLen = new Array(outputLength);
    for (; i < outputLength; i++) {
      var len = output[i].length;
      dataLen[i] = len; totalLength += len + separatorSpace;
      if (maxLength < len) maxLength = len;
    }
    var actualMax = maxLength + separatorSpace;
    if (actualMax * 3 + ctx.indentationLvl < ctx.breakLength &&
      (totalLength / actualMax > 5 || maxLength <= 6)) {
      var averageBias = Math.sqrt(actualMax - totalLength / output.length);
      var biasedMax = Math.max(actualMax - 3 - averageBias, 1);
      var columns = Math.min(
        Math.round(Math.sqrt(2.5 * biasedMax * outputLength) / biasedMax),
        Math.floor((ctx.breakLength - ctx.indentationLvl) / actualMax),
        ctx.compact * 4, 15);
      if (columns <= 1) return output;
      var tmp = [], maxLineLength = [];
      for (i = 0; i < columns; i++) {
        var lineLength = 0;
        for (var j = i; j < output.length; j += columns) if (dataLen[j] > lineLength) lineLength = dataLen[j];
        maxLineLength.push(lineLength + separatorSpace);
      }
      var padStart = value !== undefined && value.length > 0 && typeof value[0] === 'number' || typeof value[0] === 'bigint';
      for (i = 0; i < outputLength; i += columns) {
        var max = Math.min(i + columns, outputLength), str = '', jj = i;
        for (; jj < max - 1; jj++) {
          var padding = maxLineLength[jj - i] + output[jj].length - dataLen[jj];
          str += padStart ? (output[jj] + ', ').padStart(padding, ' ') : (output[jj] + ', ').padEnd(padding, ' ');
        }
        if (padStart) {
          var pad = maxLineLength[jj - i] + output[jj].length - dataLen[jj] - separatorSpace;
          str += output[jj].padStart(pad, ' ');
        } else str += output[jj];
        tmp.push(str);
      }
      if (ctx.maxArrayLength < output.length) tmp.push(output[outputLength]);
      output = tmp;
    }
    return output;
  }

  function reduceToSingleString(ctx, output, base, braces, extrasArray, recurseTimes, value) {
    if (ctx.compact !== true) {
      if (typeof ctx.compact === 'number' && ctx.compact >= 1) {
        var entries = output.length;
        if (extrasArray && entries > 6) output = groupArrayElements(ctx, output, value);
        if (ctx.currentDepth - recurseTimes < ctx.compact && entries === output.length) {
          var start = output.length + ctx.indentationLvl + braces[0].length + base.length + 10;
          if (isBelowBreakLength(ctx, output, start, base)) {
            var joined = output.join(', ');
            if (joined.indexOf('\n') === -1) {
              return (base ? base + ' ' : '') + braces[0] + ' ' + joined + ' ' + braces[1];
            }
          }
        }
      }
      var indentation = '\n' + ' '.repeat(ctx.indentationLvl);
      return (base ? base + ' ' : '') + braces[0] + indentation + '  ' + output.join(',' + indentation + '  ') + indentation + braces[1];
    }
    return (base ? base + ' ' : '') + braces[0] + ' ' + output.join(', ') + ' ' + braces[1];
  }

  function format() {
    var args = Array.prototype.slice.call(arguments);
    var first = args[0], i = 0, out = '';
    if (typeof first === 'string') {
      if (args.length === 1) return first;
      var used = 1;
      out = first.replace(/%[sdifjoOc%]/g, function (m) {
        if (m === '%%') return '%';
        if (used >= args.length) return m;
        var a = args[used++];
        switch (m) {
          case '%s':
            if (typeof a === 'string') return a;
            if (typeof a === 'bigint') return a + 'n';
            if (typeof a === 'object' && a !== null) return inspect(a, { depth: 0, compact: 3 });
            if (typeof a === 'symbol') return a.toString();
            return String(a);
          case '%d': return typeof a === 'bigint' ? a + 'n' : typeof a === 'symbol' ? 'NaN' : (typeof a === 'object' && a !== null ? 'NaN' : String(Number(a)));
          case '%i': return typeof a === 'bigint' ? a + 'n' : typeof a === 'symbol' ? 'NaN' : String(parseInt(a, 10));
          case '%f': return typeof a === 'symbol' ? 'NaN' : String(parseFloat(a));
          case '%j': try { return JSON.stringify(a); } catch (e) { return '[Circular]'; }
          case '%o': return inspect(a, { showHidden: true, depth: 4 });
          case '%O': return inspect(a);
          case '%c': return '';
        }
        return m;
      });
      i = used;
      if (i < args.length) out += ' ';
    }
    for (; i < args.length; i++) {
      var a2 = args[i];
      out += (typeof a2 === 'string' ? a2 : inspect(a2));
      if (i < args.length - 1) out += ' ';
    }
    return out;
  }

  pg.inspect = inspect;
  pg.format = format;

  /* ------------------------------------------------------------------ console */

  var groupIndent = '';
  var counters = Object.create(null), timers = Object.create(null);
  function emit(level, text) {
    if (pg.flushOut) pg.flushOut();
    if (groupIndent) text = text.split('\n').map(function (l) { return groupIndent + l; }).join('\n');
    pg.send({ type: 'log', level: level, text: text });
  }

  function renderTable(data, columns) {
    var rowsKeys = [], rows = [];
    var isMapLike = data instanceof Map;
    var entries = isMapLike ? Array.from(data.entries()) : Array.isArray(data) || data instanceof Set ? Array.from(data).map(function (v, i) { return [i, v]; }) : Object.keys(data).map(function (k) { return [k, data[k]]; });
    var cols = [], hasValues = false, valueCol = [];
    entries.forEach(function (e) {
      var row = {}, v = e[1];
      if (v !== null && typeof v === 'object' && !(v instanceof Date)) {
        Object.keys(v).forEach(function (k) {
          if (columns && columns.indexOf(k) === -1) return;
          if (cols.indexOf(k) === -1) cols.push(k);
          row[k] = inspect(v[k], { depth: 0, breakLength: Infinity });
        });
        valueCol.push(undefined);
      } else { hasValues = true; valueCol.push(inspect(v, { depth: 0 })); }
      rowsKeys.push(String(e[0])); rows.push(row);
    });
    var header = [isMapLike ? '(iteration index)' : '(index)'].concat(cols);
    if (hasValues) header.push('Values');
    var matrix = rows.map(function (row, i) {
      var line = [rowsKeys[i]].concat(cols.map(function (c) { return row[c] === undefined ? '' : row[c]; }));
      if (hasValues) line.push(valueCol[i] === undefined ? '' : valueCol[i]);
      return line;
    });
    var widths = header.map(function (h, ci) { return Math.max(h.length, matrix.reduce(function (m, r) { return Math.max(m, r[ci].length); }, 0)) + 2; });
    var center = function (s, w) { var left = Math.floor((w - s.length) / 2); return ' '.repeat(left) + s + ' '.repeat(w - s.length - left); };
    var line = function (l, m, r) { return l + widths.map(function (w) { return '─'.repeat(w); }).join(m) + r; };
    var out = [line('┌', '┬', '┐'), '│' + header.map(function (h, i) { return center(h, widths[i]); }).join('│') + '│', line('├', '┼', '┤')];
    matrix.forEach(function (r) { out.push('│' + r.map(function (c, i) { return center(c, widths[i]); }).join('│') + '│'); });
    out.push(line('└', '┴', '┘'));
    return out.join('\n');
  }

  var nativeConsole = G.console;
  var con = {
    log: function () { emit('log', format.apply(null, arguments)); },
    info: function () { emit('info', format.apply(null, arguments)); },
    debug: function () { emit('debug', format.apply(null, arguments)); },
    warn: function () { emit('warn', format.apply(null, arguments)); },
    error: function () { emit('error', format.apply(null, arguments)); },
    trace: function () {
      var e = new Error(format.apply(null, arguments));
      var frames = String(e.stack || '').split('\n').slice(1);
      frames = pg.cleanFrames ? pg.cleanFrames(frames) : frames;
      emit('error', 'Trace' + (e.message ? ': ' + e.message : '') + '\n' + frames.join('\n'));
    },
    dir: function (obj, opts) { emit('log', inspect(obj, opts)); },
    dirxml: function () { con.log.apply(null, arguments); },
    table: function (data, columns) {
      if (data === null || typeof data !== 'object') return con.log(data);
      emit('log', renderTable(data, columns));
    },
    assert: function (cond) {
      if (cond) return;
      var rest = Array.prototype.slice.call(arguments, 1);
      emit('error', 'Assertion failed' + (rest.length ? ': ' + format.apply(null, rest) : ''));
    },
    clear: function () { groupIndent = ''; pg.send({ type: 'clear' }); },
    count: function (label) { label = label === undefined ? 'default' : String(label); counters[label] = (counters[label] || 0) + 1; emit('log', label + ': ' + counters[label]); },
    countReset: function (label) { counters[label === undefined ? 'default' : String(label)] = 0; },
    group: function () { if (arguments.length) con.log.apply(null, arguments); groupIndent += '  '; },
    groupCollapsed: function () { con.group.apply(null, arguments); },
    groupEnd: function () { groupIndent = groupIndent.slice(2); },
    time: function (label) { timers[label === undefined ? 'default' : String(label)] = performance.now(); },
    timeLog: function (label) {
      label = label === undefined ? 'default' : String(label);
      if (timers[label] === undefined) return emit('warn', "Warning: No such label '" + label + "' for console.timeLog()");
      var extra = Array.prototype.slice.call(arguments, 1);
      emit('log', label + ': ' + fmtMs(performance.now() - timers[label]) + (extra.length ? ' ' + format.apply(null, extra) : ''));
    },
    timeEnd: function (label) {
      label = label === undefined ? 'default' : String(label);
      if (timers[label] === undefined) return emit('warn', "Warning: No such label '" + label + "' for console.timeEnd()");
      emit('log', label + ': ' + fmtMs(performance.now() - timers[label]));
      delete timers[label];
    }
  };
  function fmtMs(ms) { return ms >= 1000 ? (ms / 1000).toFixed(3) + 's' : ms.toFixed(3) + 'ms'; }
  pg.console = con;
  pg.nativeConsole = nativeConsole;
  pg.installConsole = function () { try { G.console = con; } catch (e) { Object.defineProperty(G, 'console', { value: con, configurable: true, writable: true }); } };

  /* ------------------------------------------------------------------ source maps */

  var B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
  function decodeMappings(mappings) {
    var lines = [], gLine = [], sIdx = 0, sLine = 0, sCol = 0, gCol = 0;
    var vlq = [], shift = 0, val = 0;
    for (var i = 0; i < mappings.length; i++) {
      var c = mappings[i];
      if (c === ';') { lines.push(gLine); gLine = []; gCol = 0; continue; }
      if (c === ',') continue;
      var j = i; vlq = [];
      shift = 0; val = 0;
      for (; j < mappings.length; j++) {
        var d = B64.indexOf(mappings[j]);
        val += (d & 31) << shift;
        if (d & 32) shift += 5; else {
          vlq.push(val & 1 ? -(val >> 1) : (val >> 1)); shift = 0; val = 0;
          if (j + 1 >= mappings.length || mappings[j + 1] === ',' || mappings[j + 1] === ';') break;
        }
      }
      i = j;
      gCol += vlq[0];
      if (vlq.length > 1) { sIdx += vlq[1]; sLine += vlq[2]; sCol += vlq[3]; gLine.push([gCol, sIdx, sLine, sCol]); }
    }
    lines.push(gLine);
    return lines;
  }
  var maps = Object.create(null);
  function mapPosition(file, line, col) {
    var m = maps[file];
    if (!m) return null;
    if (!m.decoded) { try { m.decoded = decodeMappings(m.mappings); } catch (e) { m.decoded = []; } }
    var segs = m.decoded[line - 1];
    if (!segs || !segs.length) return null;
    var best = segs[0];
    for (var i = 0; i < segs.length; i++) { if (segs[i][0] <= col - 1) best = segs[i]; else break; }
    return { file: file, line: best[2] + 1, col: best[3] + 1 };
  }
  pg.cleanFrames = function (frames) {
    var out = [];
    for (var i = 0; i < frames.length; i++) {
      var f = frames[i];
      if (/playground\/runtime\/|node:internal|\(node:/.test(f)) continue;
      f = f.replace(/__user__\//g, '');
      f = f.replace(/([^\s()]+):(\d+):(\d+)(\)?)$/, function (m, file, l, c, close) {
        var mapped = mapPosition(file, +l, +c);
        return (mapped ? mapped.file + ':' + mapped.line + ':' + mapped.col : file + ':' + l + ':' + c) + close;
      });
      out.push(f);
    }
    return out.slice(0, 12);
  };

  /* ------------------------------------------------------------------ modules */

  function normalize(path) {
    var parts = [];
    path.split('/').forEach(function (p) {
      if (p === '' || p === '.') return;
      if (p === '..') parts.pop(); else parts.push(p);
    });
    return parts.join('/');
  }
  function dirname(p) { var i = p.lastIndexOf('/'); return i === -1 ? '' : p.slice(0, i); }
  pg.define = function (name, factory) { pg.defs[name] = factory; };

  function moduleNotFound(request, from) {
    var err = new Error("Cannot find module '" + request + "'\nRequire stack:\n- " + from);
    err.code = 'MODULE_NOT_FOUND';
    err.requireStack = [from];
    return err;
  }

  function resolveFile(request, fromFile) {
    var base = normalize(dirname(fromFile) + '/' + request);
    if (request.charAt(0) === '/') base = normalize(request);
    var candidates = [base, base + '.js', base + '.ts', base + '.mjs', base + '.cjs', base + '.json', base + '/index.js', base + '/index.ts', base + '/index.json'];
    for (var i = 0; i < candidates.length; i++) if (pg.sources[candidates[i]] !== undefined) return candidates[i];
    // a request like ./a.js may refer to a.ts compiled output
    var noExt = base.replace(/\.(js|mjs|cjs)$/, '');
    var alt = [noExt + '.ts', noExt + '.js'];
    for (var j = 0; j < alt.length; j++) if (pg.sources[alt[j]] !== undefined) return alt[j];
    return null;
  }

  function makeRequire(fromFile) {
    function req(request) {
      if (typeof request !== 'string') throw new TypeError('The "id" argument must be of type string. Received ' + inspect(request));
      var name = request.replace(/^node:/, '');
      if (request.charAt(0) === '.' || request.charAt(0) === '/') {
        var file = resolveFile(request, fromFile);
        if (!file) throw moduleNotFound(request, fromFile);
        return loadFile(file);
      }
      if (pg.cache['builtin:' + name]) return pg.cache['builtin:' + name].exports;
      var def = pg.defs[name];
      if (!def) {
        if (name.indexOf('/') !== -1 && pg.defs[name.split('/')[0]]) { /* subpath of a known package */ }
        throw moduleNotFound(request, fromFile);
      }
      var mod = { exports: {}, id: name, loaded: false };
      pg.cache['builtin:' + name] = mod;
      var r = def(makeRequire('/node_modules/' + name), mod, mod.exports, pg);
      if (r !== undefined) mod.exports = r;
      mod.loaded = true;
      return mod.exports;
    }
    req.resolve = function (request) { var f = resolveFile(request, fromFile); if (!f) throw moduleNotFound(request, fromFile); return '/' + f; };
    req.cache = {};
    req.main = pg.mainModule;
    return req;
  }

  function loadFile(file) {
    if (pg.cache[file]) return pg.cache[file].exports;
    var src = pg.sources[file];
    var mod = { exports: {}, id: file, filename: '/' + file, loaded: false, children: [], paths: [] };
    if (!pg.mainModule) pg.mainModule = mod;
    pg.cache[file] = mod;
    if (/\.json$/.test(file)) {
      try { mod.exports = JSON.parse(src); } catch (e) { e.message = file + ': ' + e.message; throw e; }
      mod.loaded = true; return mod.exports;
    }
    var fn = compile(file, src, false);
    fn.call(mod.exports, mod.exports, makeRequire(file), mod, '/' + file, '/' + dirname(file));
    mod.loaded = true;
    return mod.exports;
  }

  function compile(file, code, asyncWrapper) {
    // The wrapper lives on the same line as the first line of user code so line numbers stay exact.
    var wrapped = '(' + (asyncWrapper ? 'async ' : '') + 'function (exports, require, module, __filename, __dirname) {' + code + '\n})\n//# sourceURL=__user__/' + file;
    return (0, eval)(wrapped);
  }

  /* ------------------------------------------------------------------ keep-alive and lifecycle */

  var keep = 0, timerCount = 0, finished = false, entryDone = false, started = 0, idleScheduled = false;
  var ExitSignal = function (code) { this.code = code; };

  pg.keepAlive = function () { keep++; };
  pg.release = function () { keep = Math.max(0, keep - 1); scheduleIdle(); };
  pg.onListening = function () { pg.send({ type: 'status', state: 'listening' }); };

  function scheduleIdle() {
    if (idleScheduled || finished) return;
    idleScheduled = true;
    (nativeSetTimeout || function (f) { Promise.resolve().then(f); })(function () { idleScheduled = false; checkIdle(); }, 0);
  }
  function checkIdle() {
    if (finished || !entryDone) return;
    if (timerCount === 0 && keep === 0) finish(pg.exitCode || 0);
  }
  function finish(code) {
    if (finished) return;
    finished = true;
    if (pg.hooks.beforeFinish) { var override = pg.hooks.beforeFinish(); if (override !== undefined && !code) code = override; }
    pg.hooks.afterExit.forEach(function (fn) { try { fn(code); } catch (e) { /* ignore */ } });
    pg.send({ type: 'status', state: 'finished', code: code, ms: Math.round(performance.now() - started) });
  }
  pg.exit = function (code) {
    pg.exitCode = code === undefined ? (pg.exitCode || 0) : code;
    finish(pg.exitCode);
    throw new ExitSignal(pg.exitCode);
  };
  pg.isFinished = function () { return finished; };

  function reportError(err, prefix) {
    if (err instanceof ExitSignal) return;
    var text;
    if (isError(err)) {
      text = inspect(err);
      if (err.stack === undefined) text = String(err);
      text = (prefix || 'Uncaught ') + text;
    } else {
      text = (prefix || 'Uncaught ') + inspect(err);
    }
    // Node prints "Uncaught" only in the REPL; keep the label short for learners.
    emit('error', text);
  }
  pg.reportError = reportError;

  function installTimers() {
    var nSet = G.setTimeout, nClear = G.clearTimeout, nSetI = G.setInterval, nClearI = G.clearInterval;
    var live = new Map();
    function Timeout(id, kind, fn, ms, args, repeat) {
      this._id = id; this._kind = kind; this._fn = fn; this._ms = ms; this._args = args; this._repeat = repeat; this._ref = true; this._done = false;
    }
    Timeout.prototype[Symbol.toPrimitive] = function () { return this._id; };
    Timeout.prototype.ref = function () { if (!this._ref && !this._done) { this._ref = true; timerCount++; } return this; };
    Timeout.prototype.unref = function () { if (this._ref && !this._done) { this._ref = false; timerCount--; scheduleIdle(); } return this; };
    Timeout.prototype.hasRef = function () { return this._ref; };
    Timeout.prototype.refresh = function () { this._reset(); return this; };
    Timeout.prototype.close = function () { clear(this); return this; };
    Timeout.prototype._reset = function () {
      var self = this;
      if (this._native !== undefined) (this._repeat ? nClearI : nClear)(this._native);
      var run = function () {
        if (self._done) return;
        if (!self._repeat) { self._done = true; if (self._ref) timerCount--; live.delete(self._id); }
        try { self._fn.apply(null, self._args); }
        catch (e) { if (!(e instanceof ExitSignal)) { reportError(e); pg.exitCode = 1; finish(1); } }
        scheduleIdle();
      };
      this._native = (this._repeat ? nSetI : nSet)(run, this._ms);
    };
    var nextId = 1;
    function create(kind, repeat, fn, ms, args) {
      if (typeof fn !== 'function') {
        var err = new TypeError('The "callback" argument must be of type function. Received ' + inspect(fn));
        err.code = 'ERR_INVALID_ARG_TYPE'; throw err;
      }
      ms = Number(ms); if (!(ms >= 1)) ms = 1;
      var t = new Timeout(nextId++, kind, fn, ms, args, repeat);
      live.set(t._id, t);
      timerCount++;
      t._reset();
      return t;
    }
    function clear(t) {
      if (t === undefined || t === null) return;
      if (typeof t === 'number' || typeof t === 'string') t = live.get(Number(t));
      if (!t || !(t instanceof Timeout) || t._done) return;
      t._done = true;
      if (t._ref) timerCount--;
      live.delete(t._id);
      (t._repeat ? nClearI : nClear)(t._native);
      scheduleIdle();
    }
    G.setTimeout = function (fn, ms) { return create('timeout', false, fn, ms, Array.prototype.slice.call(arguments, 2)); };
    G.setInterval = function (fn, ms) { return create('interval', true, fn, ms, Array.prototype.slice.call(arguments, 2)); };
    G.setImmediate = function (fn) { var t = create('immediate', false, fn, 0, Array.prototype.slice.call(arguments, 1)); return t; };
    G.clearTimeout = G.clearInterval = G.clearImmediate = clear;
    pg.timers = { setTimeout: G.setTimeout, setInterval: G.setInterval, setImmediate: G.setImmediate, clearTimeout: clear, clearInterval: clear, clearImmediate: clear };
  }

  function installPromiseTracking() {
    if (!promiseStates || G.Promise.__pgTracked) return;
    var Native = G.Promise;
    var Tracked = class Promise extends Native {
      constructor(executor) {
        if (typeof executor !== 'function') { super(executor); return; }
        var st = { s: 'pending', v: undefined };
        super(function (resolve, reject) {
          executor(function (v) {
            if (v && typeof v.then === 'function') {
              try { v.then(function (x) { st.s = 'fulfilled'; st.v = x; }, function (e) { st.s = 'rejected'; st.v = e; }); } catch (e) { /* ignore */ }
            } else { st.s = 'fulfilled'; st.v = v; }
            resolve(v);
          }, function (e) { st.s = 'rejected'; st.v = e; reject(e); });
        });
        promiseStates.set(this, st);
      }
    };
    Tracked.__pgTracked = true;
    Object.defineProperty(Tracked, Symbol.species, { get: function () { return Tracked; } });
    G.Promise = Tracked;
  }

  /* ------------------------------------------------------------------ run */

  pg.run = function (payload) {
    started = performance.now();
    finished = false; entryDone = false; keep = 0; timerCount = 0; pg.mainModule = null; pg.exitCode = 0;
    pg.options = payload.options || {};
    pg.sources = Object.create(null);
    pg.files = Object.create(null);
    Object.keys(payload.files).forEach(function (name) {
      var f = payload.files[name];
      pg.files[name] = f.source !== undefined ? f.source : f.code;
      pg.sources[name] = f.code;
      if (f.map) {
        try { var m = typeof f.map === 'string' ? JSON.parse(f.map) : f.map; maps['__user__/' + name] = { mappings: m.mappings }; maps[name] = { mappings: m.mappings }; } catch (e) { /* ignore */ }
      }
    });
    pg.installConsole();
    if (pg.options.trackTimers !== false) installTimers();
    installPromiseTracking();
    G.addEventListener && G.addEventListener('unhandledrejection', function (ev) {
      if (ev.reason instanceof ExitSignal) { ev.preventDefault(); return; }
      reportError(ev.reason, 'Uncaught (in promise) ');
      ev.preventDefault && ev.preventDefault();
      if (pg.options.exitOnError !== false) { pg.exitCode = 1; finish(1); }
    });
    G.addEventListener && G.addEventListener('error', function (ev) {
      if (ev.error instanceof ExitSignal) { ev.preventDefault && ev.preventDefault(); return; }
      reportError(ev.error || ev.message);
      ev.preventDefault && ev.preventDefault();
      if (pg.options.exitOnError !== false) { pg.exitCode = 1; finish(1); }
    });
    pg.send({ type: 'status', state: 'running' });
    try {
      pg.hooks.beforeRun.forEach(function (fn) { fn(payload); });
      var entry = payload.entry;
      var code = pg.sources[entry];
      if (code === undefined) throw new Error('Entry file not found: ' + entry);
      var mod = { exports: {}, id: '.', filename: '/' + entry, loaded: false, children: [], paths: [] };
      pg.mainModule = mod; pg.cache[entry] = mod;
      var fn = compile(entry, code, true);
      var result = fn.call(mod.exports, mod.exports, makeRequire(entry), mod, '/' + entry, '/' + dirname(entry));
      Promise.resolve(result).then(function () { mod.loaded = true; entryDone = true; scheduleIdle(); }, function (e) {
        entryDone = true;
        if (e instanceof ExitSignal) return;
        reportError(e); pg.exitCode = 1; finish(1);
      });
    } catch (e) {
      entryDone = true;
      if (!(e instanceof ExitSignal)) { reportError(e); pg.exitCode = 1; finish(1); }
    }
  };

  /** Called by hosts for UI -> sandbox messages. */
  pg.dispatch = function (msg) {
    if (!msg || typeof msg.type !== 'string') return;
    var h = pg.handlers[msg.type];
    if (h) { try { h(msg); } catch (e) { reportError(e); } }
  };
  pg.ExitSignal = ExitSignal;
  pg.normalize = normalize;
  pg.dirname = dirname;
  pg.isError = isError;
})(typeof globalThis !== 'undefined' ? globalThis : typeof self !== 'undefined' ? self : this);
