/*
 * Learnbyte playground - NestJS 10 emulation.
 * Load order in the worker: nest-lib, express-lib, express-extras-lib (+ rxjs.umd.min when a template uses rxjs).
 * Everything that needs Express / validator / dotenv is required lazily, so the order of the script files does not matter.
 *
 * Registers: reflect-metadata, @nestjs/common, @nestjs/core, @nestjs/platform-express, @nestjs/testing, @nestjs/config,
 * @nestjs/mapped-types, class-validator, class-transformer, rxjs, rxjs/operators (the last two only when rxjs is loaded).
 *
 * Simplifications worth knowing about:
 *  - REQUEST scope behaves like a singleton; TRANSIENT scope gives every consumer its own instance.
 *  - There is no microservices, GraphQL, Swagger or websocket layer.
 *  - Log lines are plain text (no ANSI colours).
 */
(function (G) {
  'use strict';
  var pg = G.__pg;
  function isObj(v) { return v !== null && typeof v === 'object'; }
  function isFn(v) { return typeof v === 'function'; }
  function isNil(v) { return v === undefined || v === null; }
  function isStr(v) { return typeof v === 'string'; }
  function isPlain(v) { if (!isObj(v)) return false; var p = Object.getPrototypeOf(v); return p === Object.prototype || p === null; }
  function tokName(t) {
    if (t && t.forwardRef) return tokName(t.forwardRef());
    if (isFn(t)) return t.name || 'anonymous';
    if (typeof t === 'symbol') return t.toString();
    if (t === undefined) return 'undefined';
    return String(t);
  }
  function clean(err) { return pg.cleanStack ? pg.cleanStack(err) : String(err && err.stack || err); }

  /* ================================================================== reflect-metadata polyfill */
  var NOKEY = {}, MD = new WeakMap(), R = Reflect;
  function mdMap(target, key, create) {
    var tm = MD.get(target);
    if (!tm) { if (!create) return undefined; tm = new Map(); MD.set(target, tm); }
    var k = key === undefined ? NOKEY : key, m = tm.get(k);
    if (!m) { if (!create) return undefined; m = new Map(); tm.set(k, m); }
    return m;
  }
  if (!isFn(R.metadata)) {
    var chk = function (t) { if (!isObj(t) && !isFn(t)) throw new TypeError('target must be an object or function'); };
    R.defineMetadata = function (k, v, t, key) { chk(t); mdMap(t, key, true).set(k, v); };
    R.hasOwnMetadata = function (k, t, key) { var m = mdMap(t, key, false); return !!m && m.has(k); };
    R.hasMetadata = function (k, t, key) { for (var o = t; o !== null && o !== undefined; o = Object.getPrototypeOf(o)) if (R.hasOwnMetadata(k, o, key)) return true; return false; };
    R.getOwnMetadata = function (k, t, key) { var m = mdMap(t, key, false); return m ? m.get(k) : undefined; };
    R.getMetadata = function (k, t, key) { for (var o = t; o !== null && o !== undefined; o = Object.getPrototypeOf(o)) { var m = mdMap(o, key, false); if (m && m.has(k)) return m.get(k); } return undefined; };
    R.getOwnMetadataKeys = function (t, key) { var m = mdMap(t, key, false); return m ? Array.from(m.keys()) : []; };
    R.getMetadataKeys = function (t, key) { var out = []; for (var o = t; o !== null && o !== undefined; o = Object.getPrototypeOf(o)) R.getOwnMetadataKeys(o, key).forEach(function (k) { if (out.indexOf(k) === -1) out.push(k); }); return out; };
    R.deleteMetadata = function (k, t, key) { var m = mdMap(t, key, false); return m ? m.delete(k) : false; };
    R.metadata = function (k, v) { return function (target, key) { R.defineMetadata(k, v, target, key); }; };
    R.decorate = function (decorators, target, key, attrs) {
      var i, r;
      if (key === undefined) { for (i = decorators.length - 1; i >= 0; i--) { r = decorators[i](target); if (!isNil(r)) target = r; } return target; }
      var desc = attrs;
      for (i = decorators.length - 1; i >= 0; i--) { r = decorators[i](target, key, desc); if (!isNil(r)) desc = r; }
      return desc;
    };
    R.param = function (index, decorator) { return function (target, key) { decorator(target, key, index); }; };
  }
  var getMd = function (k, t, key) { return R.getMetadata(k, t, key); };
  var defMd = function (k, v, t, key) { R.defineMetadata(k, v, t, key); };

  /* ================================================================== tiny Observable shim (interoperates with real rxjs) */
  function MiniObs(sub) { this._sub = sub; }
  MiniObs.prototype.subscribe = function (o) {
    var obs = isFn(o) ? { next: o } : (o || {}), closed = false;
    var safe = {
      next: function (v) { if (!closed && obs.next) obs.next(v); },
      error: function (e) { if (closed) return; closed = true; if (obs.error) obs.error(e); },
      complete: function () { if (closed) return; closed = true; if (obs.complete) obs.complete(); }
    };
    try { this._sub(safe); } catch (e) { safe.error(e); }
    return { unsubscribe: function () { closed = true; }, get closed() { return closed; } };
  };
  MiniObs.prototype.pipe = function () { var r = this; for (var i = 0; i < arguments.length; i++) r = arguments[i](r); return r; };
  function deferObs(thunk) {
    if (G.rxjs && G.rxjs.defer) return G.rxjs.defer(thunk);
    return new MiniObs(function (o) { Promise.resolve().then(thunk).then(function (v) { o.next(v); o.complete(); }, function (e) { o.error(e); }); });
  }
  function isObs(x) { return !!x && isFn(x.subscribe) && !isFn(x.then); }
  function obsToPromise(obs) {
    return new Promise(function (res, rej) { var last; obs.subscribe({ next: function (v) { last = v; }, error: rej, complete: function () { res(last); } }); });
  }
  async function settle(v) { // unwrap promises and observables until a plain value remains
    for (var i = 0; i < 10; i++) { if (isObs(v)) v = await obsToPromise(v); else if (v && isFn(v.then)) v = await v; else break; }
    return v;
  }

  /* ================================================================== HttpException family */
  var HttpStatus = {};
  [['CONTINUE', 100], ['SWITCHING_PROTOCOLS', 101], ['PROCESSING', 102], ['EARLYHINTS', 103], ['OK', 200], ['CREATED', 201], ['ACCEPTED', 202], ['NON_AUTHORITATIVE_INFORMATION', 203], ['NO_CONTENT', 204], ['RESET_CONTENT', 205], ['PARTIAL_CONTENT', 206], ['AMBIGUOUS', 300], ['MOVED_PERMANENTLY', 301], ['FOUND', 302], ['SEE_OTHER', 303], ['NOT_MODIFIED', 304], ['TEMPORARY_REDIRECT', 307], ['PERMANENT_REDIRECT', 308], ['BAD_REQUEST', 400], ['UNAUTHORIZED', 401], ['PAYMENT_REQUIRED', 402], ['FORBIDDEN', 403], ['NOT_FOUND', 404], ['METHOD_NOT_ALLOWED', 405], ['NOT_ACCEPTABLE', 406], ['PROXY_AUTHENTICATION_REQUIRED', 407], ['REQUEST_TIMEOUT', 408], ['CONFLICT', 409], ['GONE', 410], ['LENGTH_REQUIRED', 411], ['PRECONDITION_FAILED', 412], ['PAYLOAD_TOO_LARGE', 413], ['URI_TOO_LONG', 414], ['UNSUPPORTED_MEDIA_TYPE', 415], ['REQUESTED_RANGE_NOT_SATISFIABLE', 416], ['EXPECTATION_FAILED', 417], ['I_AM_A_TEAPOT', 418], ['MISDIRECTED', 421], ['UNPROCESSABLE_ENTITY', 422], ['FAILED_DEPENDENCY', 424], ['PRECONDITION_REQUIRED', 428], ['TOO_MANY_REQUESTS', 429], ['INTERNAL_SERVER_ERROR', 500], ['NOT_IMPLEMENTED', 501], ['BAD_GATEWAY', 502], ['SERVICE_UNAVAILABLE', 503], ['GATEWAY_TIMEOUT', 504], ['HTTP_VERSION_NOT_SUPPORTED', 505]].forEach(function (p) { HttpStatus[p[0]] = p[1]; HttpStatus[p[1]] = p[0]; });

  class HttpException extends Error {
    constructor(response, status, options) {
      super();
      this.response = response; this.status = status; this.options = options;
      this.initMessage(); this.initName();
      if (options && options.cause) this.cause = options.cause;
    }
    initMessage() {
      if (isStr(this.response)) this.message = this.response;
      else if (isObj(this.response) && isStr(this.response.message)) this.message = this.response.message;
      else if (this.constructor) this.message = (this.constructor.name.match(/[A-Z][a-z]+|[0-9]+/g) || ['Error']).join(' ');
    }
    initName() { this.name = this.constructor.name; }
    getResponse() { return this.response; }
    getStatus() { return this.status; }
    static createBody(objectOrError, description, statusCode) {
      if (!objectOrError) return { message: description, statusCode: statusCode };
      return isObj(objectOrError) && !Array.isArray(objectOrError) ? objectOrError : { message: objectOrError, error: description, statusCode: statusCode };
    }
    static getDescriptionFrom(arg) { return isStr(arg) ? arg : arg && arg.description; }
    static getHttpExceptionOptionsFrom(arg) { return isStr(arg) ? {} : arg; }
  }
  var HttpErrorByCode = {};
  function mkEx(name, status, desc) {
    var C = { [name]: class extends HttpException {
      constructor(objectOrError, descriptionOrOptions) {
        var d = descriptionOrOptions === undefined ? desc : descriptionOrOptions;
        super(HttpException.createBody(objectOrError, HttpException.getDescriptionFrom(d), status), status, HttpException.getHttpExceptionOptionsFrom(d));
      }
    } }[name];
    HttpErrorByCode[status] = C;
    return C;
  }
  var EX = {
    HttpException: HttpException,
    BadRequestException: mkEx('BadRequestException', 400, 'Bad Request'),
    UnauthorizedException: mkEx('UnauthorizedException', 401, 'Unauthorized'),
    NotFoundException: mkEx('NotFoundException', 404, 'Not Found'),
    ForbiddenException: mkEx('ForbiddenException', 403, 'Forbidden'),
    NotAcceptableException: mkEx('NotAcceptableException', 406, 'Not Acceptable'),
    RequestTimeoutException: mkEx('RequestTimeoutException', 408, 'Request Timeout'),
    ConflictException: mkEx('ConflictException', 409, 'Conflict'),
    GoneException: mkEx('GoneException', 410, 'Gone'),
    HttpVersionNotSupportedException: mkEx('HttpVersionNotSupportedException', 505, 'HTTP Version Not Supported'),
    PayloadTooLargeException: mkEx('PayloadTooLargeException', 413, 'Payload Too Large'),
    UnsupportedMediaTypeException: mkEx('UnsupportedMediaTypeException', 415, 'Unsupported Media Type'),
    UnprocessableEntityException: mkEx('UnprocessableEntityException', 422, 'Unprocessable Entity'),
    InternalServerErrorException: mkEx('InternalServerErrorException', 500, 'Internal Server Error'),
    NotImplementedException: mkEx('NotImplementedException', 501, 'Not Implemented'),
    ImATeapotException: mkEx('ImATeapotException', 418, "I'm a teapot"),
    MethodNotAllowedException: mkEx('MethodNotAllowedException', 405, 'Method Not Allowed'),
    BadGatewayException: mkEx('BadGatewayException', 502, 'Bad Gateway'),
    ServiceUnavailableException: mkEx('ServiceUnavailableException', 503, 'Service Unavailable'),
    GatewayTimeoutException: mkEx('GatewayTimeoutException', 504, 'Gateway Timeout'),
    PreconditionFailedException: mkEx('PreconditionFailedException', 412, 'Precondition Failed')
  };

  /* ================================================================== Logger */
  var LEVEL_VALUES = { verbose: 0, debug: 1, log: 2, warn: 3, error: 4, fatal: 5 };
  var ALL_LEVELS = ['log', 'error', 'warn', 'debug', 'verbose', 'fatal'];
  function levelEnabled(level, levels) {
    if (!levels || (Array.isArray(levels) && levels.length === 0)) return false;
    if (levels.indexOf(level) !== -1) return true;
    var highest = levels.map(function (l) { return LEVEL_VALUES[l]; }).sort(function (a, b) { return b - a; })[0];
    return LEVEL_VALUES[level] >= highest;
  }
  function stamp() { return new Date().toLocaleString('en-US', { year: 'numeric', month: '2-digit', day: '2-digit', hour: 'numeric', minute: 'numeric', second: 'numeric' }); }
  var lastTimestampAt;
  function stackLike(s) { return isStr(s) && /\n\s+at\s|^\s+at\s/.test(s); }
  class ConsoleLogger {
    constructor(context, options) {
      if (isObj(context)) { options = context; context = undefined; }
      this.context = context; this.options = options || {};
      this.levels = this.options.logLevels || ALL_LEVELS.slice();
    }
    setLogLevels(l) { this.levels = l; }
    isLevelEnabled(l) { return levelEnabled(l, this.levels); }
    log(m) { this._p('log', m, [].slice.call(arguments, 1)); }
    error(m) { this._p('error', m, [].slice.call(arguments, 1)); }
    warn(m) { this._p('warn', m, [].slice.call(arguments, 1)); }
    debug(m) { this._p('debug', m, [].slice.call(arguments, 1)); }
    verbose(m) { this._p('verbose', m, [].slice.call(arguments, 1)); }
    fatal(m) { this._p('fatal', m, [].slice.call(arguments, 1)); }
    _p(level, message, params) {
      if (!this.isLevelEnabled(level)) return;
      var args = [message].concat(params), ctx = this.context, stack, msgs;
      var split = function () { var last = args[args.length - 1]; if (args.length > 1 && isStr(last)) { ctx = last; args = args.slice(0, -1); } };
      if (level === 'error' || level === 'fatal') {
        if (args.length === 2) { if (stackLike(args[1])) { stack = args[1]; args = [args[0]]; } else { ctx = args[1]; args = [args[0]]; } }
        else if (args.length > 2) { split(); var last = args[args.length - 1]; if (args.length > 1 && (isStr(last) || last === undefined)) { stack = last; args = args.slice(0, -1); } }
      } else split();
      msgs = args;
      var diff = '';
      if (this.options.timestamp) { diff = lastTimestampAt ? ' +' + (Date.now() - lastTimestampAt) + 'ms' : ''; lastTimestampAt = Date.now(); }
      var self = this, pid = G.process && G.process.pid || 4242;
      msgs.forEach(function (m) {
        var text = self._str(m);
        var line = '[Nest] ' + pid + '  - ' + stamp() + ' ' + level.toUpperCase().padStart(7, ' ') + ' ' + (ctx ? '[' + ctx + '] ' : '') + text + diff + '\n';
        (level === 'error' ? G.process.stderr : G.process.stdout).write(line);
        if (stack) (level === 'error' ? G.process.stderr : G.process.stdout).write(stack + '\n');
        stack = undefined;
      });
    }
    _str(m) {
      if (isStr(m)) return m;
      if (m instanceof Error) return m.message;
      if (Array.isArray(m) || isPlain(m)) return JSON.stringify(m, function (k, v) { return typeof v === 'bigint' ? v.toString() : v; }, 2);
      if (isObj(m)) return G.require ? String(m) : String(m);
      return String(m);
    }
  }
  var DEFAULT_LOGGER = new ConsoleLogger();
  class Logger {
    constructor(context, options) { this.context = context; this.options = options || {}; }
    get localInstance() {
      if (Logger.staticInstanceRef === DEFAULT_LOGGER) {
        if (!this._local) this._local = new ConsoleLogger(this.context, { timestamp: this.options.timestamp, logLevels: Logger.logLevels });
        return this._local;
      }
      return Logger.staticInstanceRef;
    }
    _call(name, message, params) {
      var li = this.localInstance; if (!li || !isFn(li[name])) return;
      params = this.context ? (name === 'error' && params.length === 0 ? [undefined] : params).concat(this.context) : params;
      li[name].apply(li, [message].concat(params));
    }
    log(m) { this._call('log', m, [].slice.call(arguments, 1)); }
    error(m) { this._call('error', m, [].slice.call(arguments, 1)); }
    warn(m) { this._call('warn', m, [].slice.call(arguments, 1)); }
    debug(m) { this._call('debug', m, [].slice.call(arguments, 1)); }
    verbose(m) { this._call('verbose', m, [].slice.call(arguments, 1)); }
    fatal(m) { this._call('fatal', m, [].slice.call(arguments, 1)); }
    static _s(name, args) { var r = Logger.staticInstanceRef; if (r && isFn(r[name])) r[name].apply(r, args); }
    static log() { Logger._s('log', arguments); }
    static error() { Logger._s('error', arguments); }
    static warn() { Logger._s('warn', arguments); }
    static debug() { Logger._s('debug', arguments); }
    static verbose() { Logger._s('verbose', arguments); }
    static fatal() { Logger._s('fatal', arguments); }
    static flush() { }
    static overrideLogger(logger) {
      if (Array.isArray(logger)) { Logger.logLevels = logger; if (Logger.staticInstanceRef && isFn(Logger.staticInstanceRef.setLogLevels)) Logger.staticInstanceRef.setLogLevels(logger); return; }
      if (isObj(logger)) { Logger.staticInstanceRef = logger; return; }
      Logger.staticInstanceRef = undefined;
    }
    static isLevelEnabled(l) { return levelEnabled(l, Logger.logLevels); }
  }
  Logger.staticInstanceRef = DEFAULT_LOGGER; Logger.logLevels = ALL_LEVELS.slice();
  function flog(context) { return new Logger(context, { timestamp: true }); }

  /* ================================================================== decorators + metadata keys */
  var RequestMethod = {};
  ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'ALL', 'OPTIONS', 'HEAD'].forEach(function (n, i) { RequestMethod[n] = i; RequestMethod[i] = n; });
  var Scope = { DEFAULT: 0, TRANSIENT: 1, REQUEST: 2, 0: 'DEFAULT', 1: 'TRANSIENT', 2: 'REQUEST' };
  var VersioningType = { URI: 0, HEADER: 1, MEDIA_TYPE: 2, CUSTOM: 3 };
  var VERSION_NEUTRAL = Symbol('VERSION_NEUTRAL');
  var PT = { REQUEST: 0, RESPONSE: 1, NEXT: 2, BODY: 3, QUERY: 4, PARAM: 5, HEADERS: 6, SESSION: 7, FILE: 8, FILES: 9, HOST: 10, IP: 11, RAW_BODY: 12 };
  var PIPEABLE = { 3: 'body', 4: 'query', 5: 'param', 12: 'body' };
  var APP = { GUARD: 'APP_GUARD', PIPE: 'APP_PIPE', INTERCEPTOR: 'APP_INTERCEPTOR', FILTER: 'APP_FILTER' };

  function Injectable(opts) { return function (target) { defMd('__injectable__', true, target); if (opts) defMd('scope:options', opts, target); }; }
  function Global() { return function (target) { defMd('__module:global__', true, target); }; }
  function Module(md) {
    md = md || {};
    Object.keys(md).forEach(function (k) { if (['imports', 'providers', 'controllers', 'exports'].indexOf(k) === -1) throw new Error("Invalid property '" + k + "' passed into the @Module() decorator."); });
    return function (target) { Object.keys(md).forEach(function (k) { defMd(k, md[k], target); }); };
  }
  function Controller(prefixOrOpts) {
    var path = '/', host, version, scope;
    if (isStr(prefixOrOpts) || Array.isArray(prefixOrOpts)) path = prefixOrOpts;
    else if (isObj(prefixOrOpts)) { path = isNil(prefixOrOpts.path) ? '/' : prefixOrOpts.path; host = prefixOrOpts.host; version = prefixOrOpts.version; scope = prefixOrOpts.scope; }
    return function (target) { defMd('path', path, target); defMd('host', host, target); defMd('version', version, target); if (!isNil(scope)) defMd('scope:options', { scope: scope }, target); defMd('__controller__', true, target); };
  }
  function mapping(method) {
    return function (path) {
      return function (target, key, desc) { defMd('path', isNil(path) ? '/' : (isObj(path) && !Array.isArray(path) ? path.path : path), desc.value); defMd('method', method, desc.value); return desc; };
    };
  }
  function addRouteArg(type, data, pipes, extra) {
    return function (target, key, index) {
      var existing = R.getOwnMetadata('__routeArguments__', target.constructor, key) || getMd('__routeArguments__', target.constructor, key) || {};
      var args = Object.assign({}, existing);
      args[type + ':' + index] = Object.assign({ index: index, type: type, data: data, pipes: pipes || [] }, extra);
      defMd('__routeArguments__', args, target.constructor, key);
    };
  }
  function isPipeLike(x) { return isFn(x) || (isObj(x) && isFn(x.transform)); }
  function dataAndPipes(a, rest) { if (isPipeLike(a)) return [undefined, [a].concat(rest)]; return [a, rest]; }
  function paramDec(type) { return function (prop) { var dp = dataAndPipes(prop, [].slice.call(arguments, 1)); return addRouteArg(type, dp[0], dp[1]); }; }
  function Res(opts) { return addRouteArg(PT.RESPONSE, undefined, [], { passthrough: !!(opts && opts.passthrough) }); }
  function Inject(token) {
    return function (target, key, index) {
      if (typeof index === 'number') { var list = (getMd('self:paramtypes', target) || []).slice(); list.push({ index: index, param: isNil(token) ? undefined : token }); defMd('self:paramtypes', list, target); }
      else { var props = (getMd('self:properties_metadata', target.constructor) || []).slice(); props.push({ key: key, type: isNil(token) ? getMd('design:type', target, key) : token }); defMd('self:properties_metadata', props, target.constructor); }
    };
  }
  function Optional() {
    return function (target, key, index) {
      if (typeof index === 'number') { var list = (getMd('optional:paramtypes', target) || []).slice(); list.push(index); defMd('optional:paramtypes', list, target); }
      else { var props = (getMd('optional:properties_metadata', target.constructor) || []).slice(); props.push(key); defMd('optional:properties_metadata', props, target.constructor); }
    };
  }
  function forwardRef(fn) { return { forwardRef: fn }; }
  function enhancer(key) {
    return function () {
      var items = [].slice.call(arguments);
      return function (target, propKey, desc) {
        var t = desc ? desc.value : target;
        defMd(key, (R.getOwnMetadata(key, t) || []).concat(items), t);
        return desc;
      };
    };
  }
  var UseGuards = enhancer('__guards__'), UseInterceptors = enhancer('__interceptors__'), UsePipes = enhancer('__pipes__'), UseFilters = enhancer('__exceptionFilters__');
  function Catch() { var ex = [].slice.call(arguments); return function (target) { defMd('__catch__', ex, target); }; }
  function SetMetadata(key, value) { var d = function (target, propKey, desc) { defMd(key, value, desc ? desc.value : target); return desc || target; }; return d; }
  function HttpCode(code) { return function (t, k, d) { defMd('__httpCode__', code, d.value); return d; }; }
  function Header(name, value) { return function (t, k, d) { var h = (R.getOwnMetadata('__headers__', d.value) || []).concat([{ name: name, value: value }]); defMd('__headers__', h, d.value); return d; }; }
  function Redirect(url, statusCode) { return function (t, k, d) { defMd('__redirect__', { url: url || '', statusCode: statusCode }, d.value); return d; }; }
  function Render(view) { return function (t, k, d) { defMd('__renderTemplate__', view, d.value); return d; }; }
  function Version(v) { return function (t, k, d) { defMd('__version__', v, d.value); return d; }; }
  function createParamDecorator(factory) {
    return function (data) {
      var pipes = [].slice.call(arguments, 1);
      var dp = dataAndPipes(data, pipes);
      return function (target, key, index) { addRouteArg('custom', dp[0], dp[1], { factory: factory })(target, key, index); };
    };
  }
  function applyDecorators() {
    var ds = [].slice.call(arguments);
    return function (target, key, desc) { ds.forEach(function (d) { if (desc) d(target, key, desc); else d(target); }); };
  }

  class Reflector {
    get(k, target) { return getMd(isFn(k) && k.KEY ? k.KEY : k, target); }
    getAll(k, targets) { var self = this; return (targets || []).map(function (t) { return self.get(k, t); }); }
    getAllAndMerge(k, targets) {
      var items = this.getAll(k, targets).filter(function (x) { return x !== undefined; });
      if (items.some(Array.isArray)) return [].concat.apply([], items.map(function (x) { return Array.isArray(x) ? x : [x]; }));
      if (items.some(isObj)) return Object.assign.apply(null, [{}].concat(items.filter(isObj)));
      return items;
    }
    getAllAndOverride(k, targets) { for (var i = 0; i < (targets || []).length; i++) { var r = this.get(k, targets[i]); if (!isNil(r)) return r; } return undefined; }
    static createDecorator(options) {
      var key = (options && options.key) || Math.random().toString(36).slice(2, 12);
      var dec = function (value) { return function (target, k, desc) { defMd(key, options && options.transform ? options.transform(value) : value, desc ? desc.value : target); return desc || target; }; };
      dec.KEY = key; return dec;
    }
  }
  Injectable()(Reflector);

  /* ================================================================== class-transformer */
  var CT = { types: [], exposes: [], excludes: [], transforms: [] };
  function ctChain(ctor) { var out = []; for (var c = ctor; isFn(c) && c !== Function.prototype && c !== Object; c = Object.getPrototypeOf(c)) out.push(c); return out; }
  function ctFind(list, ctor, prop) {
    var chain = ctChain(ctor);
    for (var i = 0; i < chain.length; i++) for (var j = list.length - 1; j >= 0; j--) if (list[j].target === chain[i] && list[j].propertyName === prop) return list[j];
    return undefined;
  }
  function ctAllFor(list, ctor, prop) {
    var chain = ctChain(ctor).reverse(), out = [];
    chain.forEach(function (c) { list.forEach(function (e) { if (e.target === c && e.propertyName === prop) out.push(e); }); });
    return out;
  }
  function ctProps(list, ctor) {
    var chain = ctChain(ctor).reverse(), out = [];
    chain.forEach(function (c) { list.forEach(function (e) { if (e.target === c && e.propertyName !== undefined && out.indexOf(e) === -1) out.push(e); }); });
    return out;
  }
  function onlyFor(opts, mode) { if (!opts) return true; if (opts.toClassOnly && mode !== 'toClass') return false; if (opts.toPlainOnly && mode !== 'toPlain') return false; return true; }
  function ctKeys(mode, ctor, value, opts) {
    var keys = Object.keys(value), strategy = opts.strategy || 'exposeAll';
    if (ctor && !opts.strategy && ctFind(CT.excludes, ctor, undefined)) strategy = 'excludeAll';
    var exposed = ctor ? ctProps(CT.exposes, ctor).filter(function (e) { return onlyFor(e.options, mode); }).map(function (e) { return mode === 'toClass' && e.options && e.options.name ? e.options.name : e.propertyName; }) : [];
    if (strategy === 'excludeAll' || opts.excludeExtraneousValues) keys = exposed.slice();
    else keys = keys.concat(exposed);
    if (ctor) {
      var excluded = ctProps(CT.excludes, ctor).filter(function (e) { return onlyFor(e.options, mode); }).map(function (e) { return e.propertyName; });
      keys = keys.filter(function (k) { if (excluded.indexOf(k) === -1) return true; var ex = ctFind(CT.exposes, ctor, k); return !!ex && onlyFor(ex.options, mode) && strategy === 'excludeAll'; });
    }
    if (opts.excludePrefixes && opts.excludePrefixes.length) keys = keys.filter(function (k) { return !opts.excludePrefixes.some(function (p) { return k.indexOf(p) === 0; }); });
    return keys.filter(function (k, i) { return keys.indexOf(k) === i; });
  }
  function ctTransform(mode, value, targetType, opts, level) {
    if (level > 200) return value;
    if (Array.isArray(value)) return value.map(function (v) { return ctTransform(mode, v, targetType, opts, level + 1); });
    if (targetType === String && !isObj(value)) return isNil(value) ? value : String(value);
    if (targetType === Number && !isObj(value)) return isNil(value) ? value : Number(value);
    if (targetType === Boolean && !isObj(value)) return isNil(value) ? value : Boolean(value);
    if (value instanceof Date || (targetType === Date && !isObj(value))) { if (isNil(value)) return value; return value instanceof Date ? new Date(value.valueOf()) : new Date(value); }
    if (!isObj(value)) return value;
    if (G.Buffer && G.Buffer.isBuffer(value)) return value;
    if (mode === 'toPlain' && !targetType && value.constructor && value.constructor !== Object) targetType = value.constructor;
    var ctor = isFn(targetType) && targetType !== Object ? targetType : undefined;
    var out = mode === 'toClass' && ctor ? new ctor() : {};
    ctKeys(mode, ctor, value, opts).forEach(function (key) {
      var propName = key, newKey = key, em;
      if (ctor) {
        if (mode === 'toClass') { var exps = ctProps(CT.exposes, ctor); for (var i = 0; i < exps.length; i++) if (exps[i].options && exps[i].options.name === key) { em = exps[i]; break; } if (em) { propName = em.propertyName; newKey = propName; } }
        else { em = ctFind(CT.exposes, ctor, key); if (em && em.options && em.options.name) newKey = em.options.name; }
      }
      var subValue = value[key], type;
      var tm = ctor ? ctFind(CT.types, ctor, propName) : undefined;
      if (tm) type = tm.typeFunction({ newObject: out, object: value, property: propName });
      else if (mode === 'toClass' && opts.enableImplicitConversion && ctor) { var dt = getMd('design:type', ctor.prototype, propName); if (dt && dt !== Object && dt !== Array) type = dt; }
      if (mode === 'toClass' && ctor) { var d = Object.getOwnPropertyDescriptor(ctor.prototype, newKey); if ((d && d.get && !d.set) || isFn(out[newKey])) return; }
      var fv = isObj(subValue) || type ? ctTransform(mode, subValue, type, opts, level + 1) : subValue;
      if (ctor) ctAllFor(CT.transforms, ctor, propName).forEach(function (t) { if (onlyFor(t.options, mode)) fv = t.fn({ value: fv, key: propName, obj: value, type: mode === 'toClass' ? 0 : 1, options: opts }); });
      if (fv !== undefined || opts.exposeUnsetFields !== false) out[newKey] = fv;
    });
    return out;
  }
  function plainToInstance(cls, plain, opts) { return ctTransform('toClass', plain, cls, Object.assign({}, opts), 0); }
  function instanceToPlain(obj, opts) { return ctTransform('toPlain', obj, undefined, Object.assign({}, opts), 0); }
  function ctDec(list, extra) { return function () { var args = arguments; return function (target, key) { list.push(Object.assign({ target: key === undefined ? target : target.constructor, propertyName: key }, extra.apply(null, args))); }; }; }
  var Type = ctDec(CT.types, function (fn, options) { return { typeFunction: fn, options: options }; });
  var Expose = ctDec(CT.exposes, function (options) { return { options: options }; });
  var Exclude = ctDec(CT.excludes, function (options) { return { options: options }; });
  var Transform = ctDec(CT.transforms, function (fn, options) { return { fn: fn, options: options }; });

  /* ================================================================== class-validator */
  var cvMeta = new Map();
  function cvAdd(ctor, m) { var a = cvMeta.get(ctor); if (!a) { a = []; cvMeta.set(ctor, a); } a.push(m); }
  function cvGet(ctor) {
    var out = (cvMeta.get(ctor) || []).slice();
    for (var p = Object.getPrototypeOf(ctor); isFn(p) && p !== Function.prototype; p = Object.getPrototypeOf(p)) (cvMeta.get(p) || []).forEach(function (m) { out.push(m); });
    return out;
  }
  function V() { return pg.require('validator'); }
  var VOPT = ['message', 'each', 'groups', 'always', 'context'];
  function isVOpts(x) { return isObj(x) && !Array.isArray(x) && !(x instanceof RegExp) && VOPT.some(function (k) { return k in x; }); }
  function constraintName(cls) {
    var n = cls.name || 'constraint';
    return n.replace(/\.?([A-Z]+)/g, function (x, y) { return '_' + y.toLowerCase(); }).replace(/^_/, '');
  }
  function def(name, validate, message) {
    return function () {
      var a = [].slice.call(arguments), vo;
      if (a.length && isVOpts(a[a.length - 1])) vo = a.pop();
      while (a.length && a[a.length - 1] === undefined) a.pop();
      return function (object, prop) {
        cvAdd(object.constructor, { kind: 'custom', propertyName: prop, name: name, constraints: a, validate: validate, message: vo && vo.message, defaultMessage: message, each: !!(vo && vo.each), groups: vo && vo.groups, always: vo && vo.always });
      };
    };
  }
  function t(s) { return function (e) { return e + s; }; }
  function numOk(v, o) {
    o = o || {};
    if (typeof v !== 'number') return false;
    if (v === Infinity || v === -Infinity) return !!o.allowInfinity;
    if (Number.isNaN(v)) return !!o.allowNaN;
    if (o.maxDecimalPlaces !== undefined) { var s = String(v), i = s.indexOf('.'); if ((i === -1 ? 0 : s.length - i - 1) > o.maxDecimalPlaces) return false; }
    return true;
  }
  function enumValues(entity) { return Object.keys(entity).filter(function (k) { return isNaN(parseInt(k, 10)); }).map(function (k) { return entity[k]; }); }
  var CV = {
    IsString: def('isString', function (v) { return typeof v === 'string'; }, t('$property must be a string')),
    IsNumber: def('isNumber', function (v, c) { return numOk(v, c[0]); }, t('$property must be a number conforming to the specified constraints')),
    IsInt: def('isInt', function (v) { return typeof v === 'number' && Number.isInteger(v); }, t('$property must be an integer number')),
    IsBoolean: def('isBoolean', function (v) { return typeof v === 'boolean'; }, t('$property must be a boolean value')),
    IsEmail: def('isEmail', function (v, c) { return typeof v === 'string' && V().isEmail(v, c[0]); }, t('$property must be an email')),
    IsNotEmpty: def('isNotEmpty', function (v) { return v !== '' && v !== null && v !== undefined; }, t('$property should not be empty')),
    IsEmpty: def('isEmpty', function (v) { return v === '' || v === null || v === undefined; }, t('$property must be empty')),
    IsDefined: def('isDefined', function (v) { return v !== undefined && v !== null; }, function (e) { return e + '$property should not be null or undefined'; }),
    IsEnum: def('isEnum', function (v, c) { return enumValues(c[0]).indexOf(v) !== -1; }, function (e, a) { return e + '$property must be one of the following values: ' + enumValues(a.constraints[0]).join(', '); }),
    IsArray: def('isArray', function (v) { return Array.isArray(v); }, t('$property must be an array')),
    IsObject: def('isObject', function (v) { return v != null && (typeof v === 'object' || typeof v === 'function') && !Array.isArray(v); }, t('$property must be an object')),
    IsNotEmptyObject: def('isNotEmptyObject', function (v) { return isObj(v) && !Array.isArray(v) && Object.keys(v).length > 0; }, t('$property must be a non-empty object')),
    IsDate: def('isDate', function (v) { return v instanceof Date && !isNaN(v.getTime()); }, t('$property must be a Date instance')),
    IsUUID: def('isUuid', function (v, c) { return typeof v === 'string' && V().isUUID(v, c[0]); }, t('$property must be a UUID')),
    IsUrl: def('isUrl', function (v, c) { return typeof v === 'string' && V().isURL(v, c[0]); }, t('$property must be a URL address')),
    Min: def('min', function (v, c) { return typeof v === 'number' && typeof c[0] === 'number' && v >= c[0]; }, t('$property must not be less than $constraint1')),
    Max: def('max', function (v, c) { return typeof v === 'number' && typeof c[0] === 'number' && v <= c[0]; }, t('$property must not be greater than $constraint1')),
    IsPositive: def('isPositive', function (v) { return typeof v === 'number' && v > 0; }, t('$property must be a positive number')),
    IsNegative: def('isNegative', function (v) { return typeof v === 'number' && v < 0; }, t('$property must be a negative number')),
    Length: def('length', function (v, c) { return typeof v === 'string' && v.length >= c[0] && (c[1] === undefined || v.length <= c[1]); }, function (e, a) {
      var min = a.constraints[0], max = a.constraints[1], v = a.value;
      if (!isNil(min) && (!v || v.length < min)) return e + '$property must be longer than or equal to $constraint1 characters';
      if (!isNil(max) && v && v.length > max) return e + '$property must be shorter than or equal to $constraint2 characters';
      return e + '$property must be longer than or equal to $constraint1 and shorter than or equal to $constraint2 characters';
    }),
    MinLength: def('minLength', function (v, c) { return typeof v === 'string' && v.length >= c[0]; }, t('$property must be longer than or equal to $constraint1 characters')),
    MaxLength: def('maxLength', function (v, c) { return typeof v === 'string' && v.length <= c[0]; }, t('$property must be shorter than or equal to $constraint1 characters')),
    Matches: def('matches', function (v, c) { var re = c[0] instanceof RegExp ? c[0] : new RegExp(c[0], c[1]); re.lastIndex = 0; return typeof v === 'string' && re.test(v); }, t('$property must match $constraint1 regular expression')),
    IsIn: def('isIn', function (v, c) { return Array.isArray(c[0]) && c[0].indexOf(v) !== -1; }, t('$property must be one of the following values: $constraint1')),
    IsNotIn: def('isNotIn', function (v, c) { return Array.isArray(c[0]) && c[0].indexOf(v) === -1; }, t('$property should not be one of the following values: $constraint1')),
    ArrayMinSize: def('arrayMinSize', function (v, c) { return Array.isArray(v) && v.length >= c[0]; }, t('$property must contain at least $constraint1 elements')),
    ArrayMaxSize: def('arrayMaxSize', function (v, c) { return Array.isArray(v) && v.length <= c[0]; }, t('$property must contain no more than $constraint1 elements')),
    ArrayNotEmpty: def('arrayNotEmpty', function (v) { return Array.isArray(v) && v.length > 0; }, t('$property should not be empty')),
    ArrayUnique: def('arrayUnique', function (v) { return Array.isArray(v) && new Set(v).size === v.length; }, t("All $property's elements must be unique")),
    IsAlpha: def('isAlpha', function (v) { return typeof v === 'string' && /^[A-Za-z]+$/.test(v); }, t('$property must contain only letters (a-zA-Z)')),
    IsAlphanumeric: def('isAlphanumeric', function (v) { return typeof v === 'string' && /^[0-9A-Za-z]+$/.test(v); }, t('$property must contain only letters and numbers')),
    IsNumberString: def('isNumberString', function (v) { return typeof v === 'string' && V().isNumeric(v); }, t('$property must be a number string')),
    IsBooleanString: def('isBooleanString', function (v) { return typeof v === 'string' && ['true', 'false', '1', '0'].indexOf(v) !== -1; }, t('$property must be a boolean string')),
    IsISO8601: def('isIso8601', function (v) { return typeof v === 'string' && V().isISO8601(v); }, t('$property must be a valid ISO 8601 date string')),
    IsDateString: def('isDateString', function (v) { return typeof v === 'string' && V().isISO8601(v); }, t('$property must be a valid ISO 8601 date string')),
    IsJSON: def('isJson', function (v) { return typeof v === 'string' && V().isJSON(v); }, t('$property must be a json string')),
    IsLowercase: def('isLowercase', function (v) { return typeof v === 'string' && v === v.toLowerCase(); }, t('$property must be a lowercase string')),
    IsUppercase: def('isUppercase', function (v) { return typeof v === 'string' && v === v.toUpperCase(); }, t('$property must be uppercase')),
    Contains: def('contains', function (v, c) { return typeof v === 'string' && v.indexOf(c[0]) !== -1; }, t('$property must contain a $constraint1 string')),
    IsPort: def('isPort', function (v) { return typeof v === 'string' && V().isPort(v); }, t('$property must be a port')),
    IsIP: def('isIp', function (v, c) { return typeof v === 'string' && V().isIP(v, c[0]); }, t('$property must be an ip address')),
    Equals: def('equals', function (v, c) { return v === c[0]; }, t('$property must be equal to $constraint1')),
    NotEquals: def('notEquals', function (v, c) { return v !== c[0]; }, t('$property should not be equal to $constraint1')),
    IsDivisibleBy: def('isDivisibleBy', function (v, c) { return typeof v === 'number' && v % c[0] === 0; }, t('$property must be divisible by $constraint1'))
  };
  CV.IsUrl.alias = 'IsURL';
  function IsOptional(vo) { return function (object, prop) { cvAdd(object.constructor, { kind: 'conditional', propertyName: prop, fn: function (o, v) { return v !== null && v !== undefined; }, groups: vo && vo.groups }); }; }
  function ValidateIf(fn, vo) { return function (object, prop) { cvAdd(object.constructor, { kind: 'conditional', propertyName: prop, fn: fn, groups: vo && vo.groups }); }; }
  function ValidateNested(vo) { return function (object, prop) { cvAdd(object.constructor, { kind: 'nested', propertyName: prop, name: 'nestedValidation', each: !!(vo && vo.each), message: vo && vo.message, groups: vo && vo.groups, always: vo && vo.always }); }; }
  function Allow() { return function (object, prop) { cvAdd(object.constructor, { kind: 'whitelist', propertyName: prop }); }; }
  function ValidatorConstraint(opts) { return function (target) { target.__cvName = (opts && opts.name) || constraintName(target); target.__cvAsync = !!(opts && opts.async); }; }
  function Validate(cls, a, b) {
    var constraints = Array.isArray(a) ? a : [], vo = Array.isArray(a) ? b : a;
    return function (object, prop) {
      var inst = new cls();
      cvAdd(object.constructor, { kind: 'custom', propertyName: prop, name: cls.__cvName || constraintName(cls), constraints: constraints, validate: function (v, c, args) { return inst.validate(v, args); }, defaultMessage: function (e, args) { return isFn(inst.defaultMessage) ? inst.defaultMessage(args) : 'Validation failed on ' + (cls.__cvName || constraintName(cls)); }, message: vo && vo.message, each: !!(vo && vo.each), groups: vo && vo.groups });
    };
  }
  function registerDecorator(o) {
    var v = o.validator, inst = isFn(v) ? new v() : v;
    var name = o.name || (isFn(v) ? v.__cvName || constraintName(v) : 'custom');
    var vo = o.options || {};
    cvAdd(o.target, { kind: 'custom', propertyName: o.propertyName, name: name, constraints: o.constraints || [], validate: function (val, c, args) { return inst.validate(val, args); }, defaultMessage: function (e, args) { return isFn(inst.defaultMessage) ? inst.defaultMessage(args) : 'Validation failed on ' + name; }, message: vo.message, each: !!vo.each, groups: vo.groups, always: vo.always });
  }
  function buildMessage(impl, vo) { return function (args) { return impl((vo && vo.each ? 'each value in ' : ''), args); }; }

  class ValidationError {
    toString(shouldDecorate, hasParent, parentPath, showConstraintMessages) {
      var self = this, name = this.target && this.target.constructor ? this.target.constructor.name : 'object';
      var prop = (parentPath ? parentPath + '.' : '') + this.property;
      if (this.constraints) {
        var cs = showConstraintMessages ? Object.keys(this.constraints).map(function (k) { return self.constraints[k]; }).join(', ') : Object.keys(this.constraints).join(', ');
        return (hasParent ? '' : 'An instance of ' + name + ' has failed the validation:\n') + ' - property ' + prop + ' has failed the following constraints: ' + cs + ' \n';
      }
      var out = hasParent ? '' : 'An instance of ' + name + ' has failed the validation:\n';
      (this.children || []).forEach(function (c) { out += c.toString(shouldDecorate, true, prop, showConstraintMessages); });
      return out;
    }
  }
  function cvGenError(object, value, prop, opts) {
    var e = new ValidationError(), ve = opts.validationError;
    if (!ve || ve.target === undefined || ve.target === true) e.target = object;
    if (!ve || ve.value === undefined || ve.value === true) e.value = value;
    e.property = prop; e.children = [];
    return e;
  }
  function cvTokens(msg, args) {
    msg = String(msg);
    if (args.value !== undefined && args.value !== null && (typeof args.value === 'string' || typeof args.value === 'number' || typeof args.value === 'boolean')) msg = msg.replace(/\$value/g, args.value);
    if (args.property) msg = msg.replace(/\$property/g, args.property);
    if (args.targetName) msg = msg.replace(/\$target/g, args.targetName);
    (args.constraints || []).forEach(function (c, i) { msg = msg.replace(new RegExp('\\$constraint' + (i + 1), 'g'), Array.isArray(c) ? c.join(', ') : String(c)); });
    return msg;
  }
  function cvMessage(m, args) {
    var msg;
    if (m.message !== undefined && m.message !== null) msg = isFn(m.message) ? m.message(args) : m.message;
    else if (m.defaultMessage) msg = m.defaultMessage(m.each ? 'each value in ' : '', args);
    else msg = 'Validation failed';
    return cvTokens(msg, args);
  }
  function cvRunCustom(list, object, value, prop, e, opts, promises) {
    for (var i = 0; i < list.length; i++) {
      var m = list[i];
      if (opts.stopAtFirstError && e.constraints && Object.keys(e.constraints).length) break;
      var args = { value: value, constraints: m.constraints || [], targetName: object.constructor ? object.constructor.name : '', object: object, property: prop };
      var results;
      if (m.each && (Array.isArray(value) || value instanceof Set || value instanceof Map)) results = Array.from(value instanceof Map ? value.values() : value).map(function (x) { return m.validate(x, m.constraints || [], args); });
      else results = [m.validate(value, m.constraints || [], args)];
      var pending = results.filter(function (r) { return r && isFn(r.then); });
      var apply = function (mm, aa, ok) { if (!ok) { e.constraints = e.constraints || {}; e.constraints[mm.name] = cvMessage(mm, aa); } };
      if (pending.length) { promises.push(Promise.all(results).then(function (rs) { apply(m, args, rs.every(Boolean)); })); }
      else apply(m, args, results.every(Boolean));
    }
  }
  function cvPerform(object, value, prop, definedMetas, metas, errs, opts, promises) {
    var customs = metas.filter(function (m) { return m.kind === 'custom'; }), nested = metas.filter(function (m) { return m.kind === 'nested'; }), conds = metas.filter(function (m) { return m.kind === 'conditional'; });
    var e = cvGenError(object, value, prop, opts); errs.push(e);
    if (!conds.every(function (c) { return c.fn(object, value); })) return;
    cvRunCustom(definedMetas, object, value, prop, e, opts, promises);
    if ((value === undefined && opts.skipUndefinedProperties) || (value === null && opts.skipNullProperties) || (isNil(value) && opts.skipMissingProperties)) return;
    cvRunCustom(customs, object, value, prop, e, opts, promises);
    if (isNil(value)) return;
    nested.forEach(function (m) {
      if (Array.isArray(value) || value instanceof Set || value instanceof Map) {
        Array.from(value instanceof Map ? value.values() : value).forEach(function (sub, idx) { cvPerform(value, sub, String(idx), [], nested, e.children, opts, promises); });
      } else if (value instanceof Object) cvExecute(value, opts, e.children, promises);
      else { e.constraints = e.constraints || {}; e.constraints.nestedValidation = cvTokens(m.message || 'nested property $property must be either object or array', { value: value, property: prop }); }
    });
  }
  function cvExecute(object, opts, errors, promises) {
    var ctor = object.constructor, groups = opts.groups;
    var metas = cvGet(ctor).filter(function (m) {
      if (m.always) return true;
      if (opts.strictGroups && (!groups || !groups.length) && m.groups && m.groups.length) return false;
      if (groups && groups.length) return !!m.groups && m.groups.some(function (g) { return groups.indexOf(g) !== -1; });
      return true;
    });
    if (opts.forbidUnknownValues !== false && !metas.length) {
      var u = new ValidationError(); var ve = opts.validationError;
      if (!ve || ve.target === undefined || ve.target === true) u.target = object;
      u.value = undefined; u.property = undefined; u.children = []; u.constraints = { unknownValue: 'an unknown value was passed to the validate function' };
      errors.push(u); return;
    }
    var grouped = new Map();
    metas.forEach(function (m) { if (!grouped.has(m.propertyName)) grouped.set(m.propertyName, []); grouped.get(m.propertyName).push(m); });
    if (opts.whitelist) {
      Object.keys(object).forEach(function (p) {
        if (grouped.has(p) && grouped.get(p).length) return;
        if (opts.forbidNonWhitelisted) {
          var we = cvGenError(object, object[p], p, opts); we.constraints = { whitelistValidation: 'property ' + p + ' should not exist' }; errors.push(we);
        } else delete object[p];
      });
    }
    grouped.forEach(function (list, prop) {
      var defined = list.filter(function (m) { return m.name === 'isDefined'; });
      var rest = list.filter(function (m) { return m.name !== 'isDefined' && m.kind !== 'whitelist'; });
      cvPerform(object, object[prop], prop, defined, rest, errors, opts, promises);
    });
  }
  function cvStrip(errs) {
    return errs.filter(function (e) {
      if (e.children) e.children = cvStrip(e.children);
      if (!e.constraints || Object.keys(e.constraints).length === 0) { if (!e.children || e.children.length === 0) return false; delete e.constraints; }
      return true;
    });
  }
  async function cvValidate(object, opts) {
    if (isStr(object)) { object = arguments[1]; opts = arguments[2]; }
    opts = opts || {}; var errors = [], promises = [];
    if (!isObj(object)) return [];
    cvExecute(object, opts, errors, promises);
    await Promise.all(promises);
    return cvStrip(errors);
  }
  function cvValidateSync(object, opts) {
    if (isStr(object)) { object = arguments[1]; opts = arguments[2]; }
    opts = opts || {}; var errors = [], promises = [];
    if (!isObj(object)) return [];
    cvExecute(object, opts, errors, promises);
    promises.forEach(function (p) { p.catch(function () { }); });
    return cvStrip(errors);
  }
  async function cvValidateOrReject(object, opts) { var errs = await cvValidate(object, opts); if (errs.length) throw errs; }

  /* ================================================================== mapped types */
  function ctCopy(from, to, keep) {
    ['types', 'exposes', 'excludes', 'transforms'].forEach(function (k) {
      ctProps(CT[k], from).forEach(function (e) { if (!keep || keep(e.propertyName)) CT[k].push(Object.assign({}, e, { target: to })); });
    });
  }
  function validatedProps(cls) { var out = []; cvGet(cls).forEach(function (m) { if (out.indexOf(m.propertyName) === -1) out.push(m.propertyName); }); return out; }
  function mapped(cls, keep, partial) {
    var P = class { constructor() { try { Object.assign(this, new cls()); } catch (e) { /* constructor needs arguments */ } } };
    Object.defineProperty(P, 'name', { value: cls.name + 'Mapped' });
    cvGet(cls).forEach(function (m) { if (!keep || keep(m.propertyName)) cvAdd(P, Object.assign({}, m)); });
    ctCopy(cls, P, keep);
    if (partial) validatedProps(cls).forEach(function (p) { if (!keep || keep(p)) cvAdd(P, { kind: 'conditional', propertyName: p, fn: function (o, v) { return v !== null && v !== undefined; } }); });
    return P;
  }
  function PartialType(cls) { return mapped(cls, null, true); }
  function PickType(cls, keys) { return mapped(cls, function (k) { return keys.indexOf(k) !== -1; }); }
  function OmitType(cls, keys) { return mapped(cls, function (k) { return keys.indexOf(k) === -1; }); }
  function IntersectionType(a, b) {
    var Q = class { constructor() { try { Object.assign(this, new a(), new b()); } catch (e) { /* constructors need arguments */ } } };
    [a, b].forEach(function (c) { cvGet(c).forEach(function (m) { cvAdd(Q, Object.assign({}, m)); }); ctCopy(c, Q); });
    return Q;
  }

  /* ================================================================== built-in pipes */
  function errCtor(code) { return HttpErrorByCode[code || 400] || EX.BadRequestException; }
  function pipeBase(options) { options = options || {}; return options.exceptionFactory || function (error) { return new (errCtor(options.errorHttpStatusCode))(error); }; }
  function numeric(v) { return ['string', 'number'].indexOf(typeof v) !== -1 && !isNaN(parseFloat(v)) && isFinite(v); }
  class ParseIntPipe { constructor(o) { this.exceptionFactory = pipeBase(o); } async transform(v) { if (!numeric(v)) throw this.exceptionFactory('Validation failed (numeric string is expected)'); return parseInt(v, 10); } }
  class ParseFloatPipe { constructor(o) { this.exceptionFactory = pipeBase(o); } async transform(v) { if (!numeric(v)) throw this.exceptionFactory('Validation failed (numeric string is expected)'); return parseFloat(v); } }
  class ParseBoolPipe {
    constructor(o) { this.exceptionFactory = pipeBase(o); }
    async transform(v) { if (v === true || v === 'true') return true; if (v === false || v === 'false') return false; throw this.exceptionFactory('Validation failed (boolean string is expected)'); }
  }
  class ParseUUIDPipe {
    constructor(o) { o = o || {}; this.version = o.version; this.exceptionFactory = pipeBase(o); }
    async transform(v) { if (!(isStr(v) && pg.require('validator').isUUID(v, this.version))) throw this.exceptionFactory('Validation failed (uuid' + (this.version ? ' v' + this.version : '') + ' is expected)'); return v; }
  }
  class ParseEnumPipe {
    constructor(enumType, o) { if (!enumType) throw new Error('"ParseEnumPipe" requires "enumType" argument specified (to validate input values).'); this.enumType = enumType; this.exceptionFactory = pipeBase(o); }
    async transform(v) { var self = this; if (Object.keys(this.enumType).map(function (k) { return self.enumType[k]; }).indexOf(v) === -1) throw this.exceptionFactory('Validation failed (enum string is expected)'); return v; }
  }
  class DefaultValuePipe { constructor(d) { this.defaultValue = d; } transform(v) { return isNil(v) || (typeof v === 'number' && isNaN(v)) ? this.defaultValue : v; } }
  class ParseArrayPipe {
    constructor(o) { this.options = o || {}; this.exceptionFactory = pipeBase(o); }
    async transform(value, meta) {
      var o = this.options;
      if (!value && o.optional) return value;
      if (!Array.isArray(value)) { if (!isStr(value)) throw this.exceptionFactory('Validation failed (array string is expected)'); value = value.trim().split(o.separator || ',').map(function (s) { return s.trim(); }); }
      if (o.items) {
        var self = this;
        return Promise.all(value.map(async function (item) {
          if (o.items === Number) { if (!numeric(item)) throw self.exceptionFactory('Validation failed (numeric string is expected)'); return +item; }
          if (o.items === String) return String(item);
          if (o.items === Boolean) { if (item === 'true' || item === true) return true; if (item === 'false' || item === false) return false; throw self.exceptionFactory('Validation failed (boolean string is expected)'); }
          return new ValidationPipe(o).transform(item, { type: 'query', metatype: o.items, data: meta && meta.data });
        }));
      }
      return value;
    }
  }
  function flattenErrors(errors) {
    function mapChildren(error, parentPath) {
      if (!(error.children && error.children.length)) return [error];
      var out = []; parentPath = parentPath ? parentPath + '.' + error.property : error.property;
      error.children.forEach(function (item) {
        if (item.children && item.children.length) out.push.apply(out, mapChildren(item, parentPath));
        var constraints = {}; for (var k in item.constraints) constraints[k] = parentPath + '.' + item.constraints[k];
        out.push(Object.assign({}, item, { constraints: constraints }));
      });
      return out;
    }
    var flat = []; errors.forEach(function (e) { flat.push.apply(flat, mapChildren(e)); });
    var msgs = []; flat.filter(function (i) { return !!i.constraints; }).forEach(function (i) { Object.keys(i.constraints).forEach(function (k) { msgs.push(i.constraints[k]); }); });
    return msgs;
  }
  var PRIMITIVES = [String, Boolean, Number, Array, Object];
  class ValidationPipe {
    constructor(options) {
      var o = Object.assign({}, options), self = this;
      this.isTransformEnabled = !!o.transform; this.transformOptions = o.transformOptions; this.errorHttpStatusCode = o.errorHttpStatusCode || 400;
      this.expectedType = o.expectedType; this.validateCustomDecorators = !!o.validateCustomDecorators; this.isDetailedOutputDisabled = o.disableErrorMessages;
      var exf = o.exceptionFactory;
      ['transform', 'transformOptions', 'errorHttpStatusCode', 'expectedType', 'validateCustomDecorators', 'disableErrorMessages', 'exceptionFactory'].forEach(function (k) { delete o[k]; });
      this.validatorOptions = Object.assign({ forbidUnknownValues: false }, o);
      this.exceptionFactory = exf || function (errors) {
        if (self.isDetailedOutputDisabled) return new (errCtor(self.errorHttpStatusCode))();
        return new (errCtor(self.errorHttpStatusCode))(flattenErrors(errors || []));
      };
    }
    toValidate(meta) { if (meta.type === 'custom' && !this.validateCustomDecorators) return false; return !isNil(meta.metatype) && PRIMITIVES.indexOf(meta.metatype) === -1 && meta.metatype !== Date && !(G.Buffer && meta.metatype === G.Buffer); }
    transformPrimitive(value, meta) {
      if (!meta.data) return value;
      if (meta.type !== 'param' && meta.type !== 'query') return value;
      if (meta.metatype === Boolean) return value === true || value === 'true';
      if (meta.metatype === Number) return +value;
      return value;
    }
    async transform(value, metadata) {
      if (this.expectedType) metadata = Object.assign({}, metadata, { metatype: this.expectedType });
      var metatype = metadata.metatype;
      if (!metatype || !this.toValidate(metadata)) return this.isTransformEnabled ? this.transformPrimitive(value, metadata) : value;
      var original = value;
      value = isNil(value) ? {} : value;
      var isNilValue = value !== original, isPrimitive = ['number', 'boolean', 'bigint', 'string'].indexOf(typeof value) !== -1;
      if (isObj(value)) { delete value.__proto__; }
      var entity = plainToInstance(metatype, value, this.transformOptions), originalEntity = entity;
      var ctorNotEqual = entity.constructor !== metatype;
      if (ctorNotEqual && !isPrimitive) entity.constructor = metatype; else if (ctorNotEqual) entity = { constructor: metatype };
      var errors = await cvValidate(entity, this.validatorOptions);
      if (errors.length > 0) throw await this.exceptionFactory(errors);
      if (isPrimitive) entity = originalEntity;
      if (this.isTransformEnabled) return entity;
      if (isNilValue) return original;
      return Object.keys(this.validatorOptions).length > 0 ? instanceToPlain(entity, this.transformOptions) : value;
    }
  }
  class ClassSerializerInterceptor {
    constructor(reflector, defaultOptions) { this.reflector = reflector; this.defaultOptions = defaultOptions || {}; }
    intercept(context, next) {
      var self = this, opts = Object.assign({}, this.defaultOptions, this.reflector.getAllAndOverride('class_serializer:options', [context.getHandler(), context.getClass()]));
      var ser = function (r) { if (Array.isArray(r)) return r.map(ser); if (!isObj(r) || (G.Buffer && G.Buffer.isBuffer(r))) return r; return instanceToPlain(r, opts); };
      return deferObs(async function () { return ser(await obsToPromise(next.handle())); });
    }
  }
  defMd('design:paramtypes', [Reflector, Object], ClassSerializerInterceptor);
  function SerializeOptions(options) { return SetMetadata('class_serializer:options', options); }
  class StreamableFile { constructor(data, opts) { this.data = data; this.options = opts || {}; } getStream() { return this.data; } getHeaders() { return { type: this.options.type || 'application/octet-stream', disposition: this.options.disposition, length: this.options.length }; } }

  /* ================================================================== DI container */
  class ModuleRef {
    constructor(container, ref) { this._c = container; this._m = ref; }
    get(token, opts) {
      var w = opts && opts.strict === false ? findAny(this._c, token) : lookupProvider(this._c, this._m, token);
      if (!w) throw new Error('Nest could not find ' + tokName(token) + ' element (this provider does not exist in the current context)');
      return w.instance;
    }
    async resolve(token, ctxId, opts) {
      var w = findAny(this._c, token); if (!w) throw new Error('Nest could not find ' + tokName(token) + ' element (this provider does not exist in the current context)');
      return w.transient ? buildInstance(this._c, w) : (await resolveWrapper(this._c, w));
    }
    async create(cls) { var w = makeWrapper(this._m, cls); return buildInstance(this._c, w); }
  }
  class HttpAdapterHost { }
  function Container(overrides) {
    this.modules = new Map(); this.globals = new Set(); this.core = new Map();
    this.overrides = overrides || { providers: new Map(), enhancers: new Map() };
    this.reflector = new Reflector();
    this.core.set(Reflector, { token: Reflector, name: 'Reflector', kind: 'value', value: this.reflector, instance: this.reflector, isResolved: true, host: null });
    this.adapterHost = new HttpAdapterHost();
    this.core.set(HttpAdapterHost, { token: HttpAdapterHost, name: 'HttpAdapterHost', kind: 'value', instance: this.adapterHost, isResolved: true, host: null });
  }
  function makeWrapper(host, p) {
    var w;
    if (isFn(p)) w = { token: p, name: p.name, kind: 'class', metatype: p };
    else if (p && p.provide !== undefined) {
      w = { token: p.provide, name: tokName(p.provide) };
      if ('useValue' in p) { w.kind = 'value'; w.value = p.useValue; }
      else if (p.useFactory) { w.kind = 'factory'; w.factory = p.useFactory; w.inject = p.inject || []; }
      else if ('useExisting' in p) { w.kind = 'existing'; w.existing = p.useExisting; }
      else if (p.useClass) { w.kind = 'class'; w.metatype = p.useClass; }
      else throw new Error('Invalid provider for token ' + w.name + ': expected useClass, useValue, useFactory or useExisting.');
    } else throw new Error('Nest cannot register provider ' + tokName(p) + ' (it is not a class or a custom provider object).');
    w.host = host; w.isResolved = false;
    var so = w.metatype ? getMd('scope:options', w.metatype) : undefined;
    w.scope = p && p.scope !== undefined ? p.scope : (so && so.scope) || 0;
    w.transient = w.scope === Scope.TRANSIENT;
    if (w.kind === 'class') w.instance = Object.create(w.metatype.prototype);
    if (w.kind === 'value') { w.instance = w.value; w.isResolved = true; }
    return w;
  }
  function addProvider(container, ref, p) {
    var token = isFn(p) ? p : p && p.provide;
    var ov = container.overrides.providers.get(token);
    var w = makeWrapper(ref, ov ? Object.assign({ provide: token }, ov) : p);
    var multi = w.token === APP.GUARD || w.token === APP.PIPE || w.token === APP.INTERCEPTOR || w.token === APP.FILTER;
    ref.providers.set(multi ? w.token + '#' + ref.providers.size : w.token, w);
    return w;
  }
  function scanModule(container, mod, depth, parentName, idx) {
    if (mod && mod.forwardRef) mod = mod.forwardRef();
    if (mod && isFn(mod.then)) throw new Error('Async dynamic modules (Promise<DynamicModule>) are not supported in the Learnbyte playground.');
    if (isNil(mod)) throw new Error('Nest cannot create the ' + parentName + ' instance.\nThe module at index [' + idx + '] of the ' + parentName + ' "imports" array is undefined.\n\nPotential causes:\n- A circular dependency between modules. Use forwardRef() to avoid it. Read more: https://docs.nestjs.com/fundamentals/circular-dependency\n- The module at index [' + idx + '] is of type "undefined". Check your import statements and the type of the module.\n\nScope [' + parentName + ']');
    var cls = mod.module || mod, dyn = mod.module ? mod : null;
    if (!isFn(cls)) throw new Error('Nest cannot create the ' + parentName + ' instance.\nThe module at index [' + idx + '] of the ' + parentName + ' "imports" array is not a class or a dynamic module.\n\nScope [' + parentName + ']');
    var key = dyn || cls, ref = container.modules.get(key);
    if (ref) return ref;
    ref = { name: cls.name, metatype: cls, key: key, dynamic: dyn, providers: new Map(), controllers: new Map(), injectables: new Map(), imports: new Set(), exports: new Set(), distance: depth, isGlobal: false };
    container.modules.set(key, ref);
    var md = function (k) { return (getMd(k, cls) || []).concat((dyn && dyn[k]) || []); };
    md('imports').forEach(function (i, n) { ref.imports.add(scanModule(container, i, depth + 1, cls.name, n)); });
    ref.isGlobal = !!getMd('__module:global__', cls) || !!(dyn && dyn.global);
    if (ref.isGlobal) container.globals.add(ref);
    addProvider(container, ref, cls);
    var mr = new ModuleRef(container, ref);
    ref.providers.set(ModuleRef, { token: ModuleRef, name: 'ModuleRef', kind: 'value', instance: mr, isResolved: true, host: ref });
    md('providers').forEach(function (p) { addProvider(container, ref, p); });
    md('controllers').forEach(function (c) { var w = makeWrapper(ref, c); ref.controllers.set(c, w); });
    md('exports').forEach(function (e) { ref.exports.add(e); });
    return ref;
  }
  function exportsToken(e, token) { return e === token || (e && e.provide !== undefined && e.provide === token); }
  function findExported(m, token, seen) {
    if (seen.has(m)) return null; seen.add(m);
    var exps = Array.from(m.exports);
    for (var i = 0; i < exps.length; i++) {
      var e = exps[i], r = null;
      if (exportsToken(e, token)) {
        var w = m.providers.get(token); if (w) return w;
        m.imports.forEach(function (imp) { if (!r) r = findExported(imp, token, seen); });
        if (r) return r;
      } else {
        var found = null;
        m.imports.forEach(function (x) { if (x.key === e || x.metatype === e || (e && e.module && x.metatype === e.module)) found = x; });
        if (found) { r = findExported(found, token, seen); if (r) return r; }
      }
    }
    return null;
  }
  function lookupProvider(container, ref, token) {
    var w = ref.providers.get(token); if (w) return w;
    var r = null;
    ref.imports.forEach(function (imp) { if (!r) r = findExported(imp, token, new Set()); });
    if (r) return r;
    container.globals.forEach(function (g) { if (!r && g !== ref) r = findExported(g, token, new Set()); });
    return r || container.core.get(token) || null;
  }
  function findAny(container, token) {
    var out = null;
    container.modules.forEach(function (ref) { if (out) return; out = ref.providers.get(token) || ref.controllers.get(token) || ref.injectables.get(token) || null; });
    return out || container.core.get(token) || null;
  }
  function depName(t) { return t === undefined ? 'dependency' : tokName(t); }
  function unknownDeps(w, deps, idx) {
    var names = deps.map(function (d, i) { return i === idx ? '?' : tokName(d.token); }).join(', '), dn = depName(deps[idx].token), hn = w.host ? w.host.name : 'Module';
    var msg = "Nest can't resolve dependencies of the " + w.name + ' (' + names + '). Please make sure that the argument ' + dn + ' at index [' + idx + '] is available in the ' + hn + ' context.\n\nPotential solutions:\n- Is ' + hn + ' a valid NestJS module?\n- If ' + dn + ' is a provider, is it part of the current ' + hn + '?\n- If ' + dn + ' is exported from a separate @Module, is that module imported within ' + hn + '?\n  @Module({\n    imports: [ /* the Module containing ' + dn + ' */ ]\n  })\n';
    var e = new Error(msg); return e;
  }
  function classDeps(w) {
    var cls = w.metatype, types = getMd('design:paramtypes', cls) || [], selfs = getMd('self:paramtypes', cls) || [], opt = getMd('optional:paramtypes', cls) || [];
    var n = types.length; selfs.forEach(function (s) { if (s.index + 1 > n) n = s.index + 1; });
    var out = [];
    for (var i = 0; i < n; i++) { var s = selfs.filter(function (x) { return x.index === i; })[0]; out.push({ token: s && s.param !== undefined ? s.param : types[i], optional: opt.indexOf(i) !== -1 }); }
    return out;
  }
  async function resolveDeps(container, w, deps) {
    if (deps.some(function (d) { return d.token && d.token.forwardRef; })) w.hasFwd = true;
    var out = [];
    for (var i = 0; i < deps.length; i++) {
      var d = deps[i], token = d.token, fwd = false;
      if (token && token.forwardRef) { token = token.forwardRef(); fwd = true; }
      if (token === undefined) { if (d.optional) { out.push(undefined); continue; } throw unknownDeps(w, deps, i); }
      var dw = lookupProvider(container, w.host, token);
      if (!dw) { if (d.optional) { out.push(undefined); continue; } throw unknownDeps(w, deps, i); }
      out.push(await resolveDep(container, dw, fwd || w.hasFwd));
    }
    return out;
  }
  async function resolveDep(container, dw, fwd) {
    if (dw.transient) return buildInstance(container, dw);
    if (dw.isResolved) return dw.instance;
    if (dw.resolving) {
      if (fwd || dw.hasFwd) { dw.placeholderUsed = true; return dw.instance; }
      throw new Error('A circular dependency has been detected (' + dw.name + '). Please, make sure that each side of a bidirectional relationships are decorated with "forwardRef()". Also, try to eliminate barrel files because they can lead to an unexpected behavior too.');
    }
    return resolveWrapper(container, dw);
  }
  async function buildInstance(container, w) {
    var args, inst;
    switch (w.kind) {
      case 'value': return w.value;
      case 'existing': { var t = lookupProvider(container, w.host, w.existing); if (!t) throw new Error('Nest could not find ' + tokName(w.existing) + ' element (this provider does not exist in the current context)'); return resolveDep(container, t, false); }
      case 'factory':
        args = await resolveDeps(container, w, w.inject.map(function (x) { return x && x.token !== undefined && !isFn(x) ? { token: x.token, optional: !!x.optional } : { token: x, optional: false }; }));
        return await w.factory.apply(null, args);
      default: {
        args = await resolveDeps(container, w, classDeps(w));
        inst = new w.metatype(...args);
        var props = getMd('self:properties_metadata', w.metatype) || [], optProps = getMd('optional:properties_metadata', w.metatype) || [];
        for (var i = 0; i < props.length; i++) {
          var p = props[i], tk = p.type, fw = false; if (tk && tk.forwardRef) { tk = tk.forwardRef(); fw = true; }
          var pw = lookupProvider(container, w.host, tk);
          if (!pw) { if (optProps.indexOf(p.key) !== -1) continue; throw new Error("Nest can't resolve dependencies of the " + w.name + ' (property ' + String(p.key) + ' = ?). Please make sure that "' + depName(tk) + '" is available in the ' + w.host.name + ' context.'); }
          inst[p.key] = await resolveDep(container, pw, fw || w.hasFwd);
        }
        return inst;
      }
    }
  }
  async function resolveWrapper(container, w) {
    if (w.isResolved) return w.instance;
    if (w.transient) return w.instance;
    w.resolving = true;
    try {
      var inst = await buildInstance(container, w);
      if (w.kind === 'class' && w.placeholderUsed) Object.assign(w.instance, inst); else w.instance = inst;
      w.isResolved = true;
      return w.instance;
    } finally { w.resolving = false; }
  }
  function enhancerClasses(cls) {
    var out = [], add = function (list) { (list || []).forEach(function (x) { if (isFn(x)) out.push(x); }); };
    ['__guards__', '__interceptors__', '__pipes__', '__exceptionFilters__'].forEach(function (k) { add(getMd(k, cls)); });
    walkMethods(cls, function (name, fn) {
      ['__guards__', '__interceptors__', '__pipes__', '__exceptionFilters__'].forEach(function (k) { add(getMd(k, fn)); });
      var args = getMd('__routeArguments__', cls, name) || {};
      Object.keys(args).forEach(function (a) { add(args[a].pipes); });
    });
    return out;
  }
  function walkMethods(cls, cb) {
    var seen = new Set();
    for (var p = cls.prototype; p && p !== Object.prototype; p = Object.getPrototypeOf(p)) {
      Object.getOwnPropertyNames(p).forEach(function (n) {
        if (n === 'constructor' || seen.has(n)) return; seen.add(n);
        var d = Object.getOwnPropertyDescriptor(p, n);
        if (d && isFn(d.value) && getMd('path', d.value) !== undefined && getMd('method', d.value) !== undefined) cb(n, d.value);
      });
    }
  }
  function registerInjectable(container, ref, cls) {
    if (ref.injectables.has(cls)) return;
    var ov = container.overrides.enhancers.get(cls);
    ref.injectables.set(cls, makeWrapper(ref, ov ? Object.assign({ provide: cls }, ov) : cls));
  }
  function collectInjectables(container) {
    container.modules.forEach(function (ref) { ref.controllers.forEach(function (w) { enhancerClasses(w.metatype).forEach(function (c) { registerInjectable(container, ref, c); }); }); });
  }
  async function createInstances(container, log) {
    var names = [];
    for (var ref of container.modules.values()) {
      for (var w of ref.providers.values()) await resolveWrapper(container, w);
      for (var c of ref.controllers.values()) await resolveWrapper(container, c);
      for (var j of ref.injectables.values()) await resolveWrapper(container, j);
      names.push(ref.name);
    }
    if (log) { var first = names.filter(function (n) { return n === 'ConfigHostModule'; }); first.concat(names.filter(function (n) { return n !== 'ConfigHostModule'; })).forEach(function (n) { log.log(n + ' dependencies initialized'); }); }
  }
  function sortedModules(container, deepFirst) {
    var refs = Array.from(container.modules.values());
    return refs.map(function (r, i) { return [r, i]; }).sort(function (a, b) { return (deepFirst ? b[0].distance - a[0].distance : a[0].distance - b[0].distance) || a[1] - b[1]; }).map(function (x) { return x[0]; });
  }
  async function callHook(container, name, arg, deepFirst) {
    var refs = sortedModules(container, deepFirst);
    for (var r = 0; r < refs.length; r++) {
      var ref = refs[r], targets = [];
      ref.controllers.forEach(function (w) { targets.push(w); });
      ref.providers.forEach(function (w) { if (w.token !== ref.metatype && w.token !== ModuleRef) targets.push(w); });
      ref.injectables.forEach(function (w) { targets.push(w); });
      var mw = ref.providers.get(ref.metatype); if (mw) targets.push(mw);
      for (var i = 0; i < targets.length; i++) { var w = targets[i]; if (w.transient || !w.isResolved || w.kind === 'existing') continue; var inst = w.instance; if (inst && isFn(inst[name])) await inst[name](arg); }
    }
  }

  /* ================================================================== routing + application */
  function joinPaths() {
    var parts = [].slice.call(arguments).filter(function (p) { return !isNil(p) && p !== ''; }).map(function (p) { return String(p).replace(/^\/+|\/+$/g, ''); }).filter(Boolean);
    return '/' + parts.join('/');
  }
  function pathToRe(p) { return new RegExp('^' + p.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/:[A-Za-z0-9_]+/g, '[^/]+').replace(/\*/g, '.*') + '/?$'); }
  function makeCtx(req, res, next, cls, fn) {
    var args = [req, res, next];
    return {
      getClass: function () { return cls; }, getHandler: function () { return fn; }, getType: function () { return 'http'; }, getArgs: function () { return args; }, getArgByIndex: function (i) { return args[i]; },
      switchToHttp: function () { return { getRequest: function () { return req; }, getResponse: function () { return res; }, getNext: function () { return next; } }; },
      switchToRpc: function () { throw new Error('RPC context is not available in the Learnbyte playground'); },
      switchToWs: function () { throw new Error('WebSocket context is not available in the Learnbyte playground'); }
    };
  }
  function isHttpErr(e) { return !!e && typeof e.statusCode === 'number' && !!e.message; }
  function defaultException(e, res) {
    if (res.headersSent) { try { res.end(); } catch (x) { /* already ended */ } return; }
    if (e instanceof HttpException) {
      var r = e.getResponse(), body = isObj(r) ? r : { statusCode: e.getStatus(), message: r };
      res.status(e.getStatus()).json(body); return;
    }
    if (isHttpErr(e)) { res.status(e.statusCode).json({ statusCode: e.statusCode, message: e.message }); return; }
    var lg = new Logger('ExceptionsHandler');
    if (e instanceof Error) lg.error(e.message, clean(e)); else lg.error(e);
    res.status(500).json({ statusCode: 500, message: 'Internal server error' });
  }
  async function runFilters(filters, e, host, res) {
    var f = filters.filter(function (x) { var types = getMd('__catch__', x.constructor) || []; return types.length === 0 || types.some(function (T) { return e instanceof T; }); })[0];
    if (f) { try { await f.catch(e, host); return; } catch (e2) { e = e2; } }
    defaultException(e, res);
  }
  async function applyPipes(pipes, value, meta) { for (var i = 0; i < pipes.length; i++) value = await pipes[i].transform(value, meta); return value; }
  async function intercept(list, ctx, call) {
    function build(i) {
      if (i >= list.length) return { handle: function () { return deferObs(async function () { return settle(await call()); }); } };
      return { handle: function () { return deferObs(function () { return Promise.resolve(list[i].intercept(ctx, build(i + 1))).then(settle); }); } };
    }
    return settle(build(0).handle());
  }

  class BaseExceptionFilter {
    constructor(httpAdapter) { this.httpAdapter = httpAdapter; }
    catch(exception, host) { defaultException(exception, host.switchToHttp().getResponse()); }
  }

  class AppContext {
    constructor(container, root, options) { this.container = container; this.root = root; this.options = options || {}; this.isInitialized = false; this.closed = false; }
    get(token, opts) {
      var w = findAny(this.container, token);
      if (!w || (w.kind === 'class' && !w.isResolved && !w.transient)) throw new Error('Nest could not find ' + tokName(token) + ' element (this provider does not exist in the current context)');
      if (opts && opts.strict && !(this.root.providers.get(token) || this.root.controllers.get(token))) throw new Error('Nest could not find ' + tokName(token) + ' element (this provider does not exist in the current context)');
      return w.instance;
    }
    async resolve(token) { var w = findAny(this.container, token); if (!w) throw new Error('Nest could not find ' + tokName(token) + ' element (this provider does not exist in the current context)'); return w.transient ? buildInstance(this.container, w) : resolveWrapper(this.container, w); }
    select(mod) { var key = mod.module || mod, ref = this.container.modules.get(mod) || this.container.modules.get(key); if (!ref) throw new Error('Nest could not select module ' + tokName(key)); var ctx = new AppContext(this.container, ref, this.options); ctx.isInitialized = true; return ctx; }
    async init() {
      if (this.isInitialized) return this;
      await callHook(this.container, 'onModuleInit', undefined, true);
      await callHook(this.container, 'onApplicationBootstrap', undefined, true);
      this.isInitialized = true; return this;
    }
    async close(signal) {
      if (this.closed) return; this.closed = true;
      await callHook(this.container, 'onModuleDestroy', undefined, false);
      if (this._dispose) await this._dispose();
      await callHook(this.container, 'beforeApplicationShutdown', signal, false);
      await callHook(this.container, 'onApplicationShutdown', signal, false);
    }
    useLogger(l) { Logger.overrideLogger(l); }
    enableShutdownHooks() { return this; }
    flushLogs() { }
  }

  class NestApplication extends AppContext {
    constructor(container, root, expressApp, options, adapter) {
      super(container, root, options);
      var http = pg.require('http');
      this.expressApp = expressApp; this.server = http.createServer(expressApp); this.adapter = adapter;
      this.prefix = ''; this.prefixOptions = {}; this.versioning = null; this.gGuards = []; this.gPipes = []; this.gInterceptors = []; this.gFilters = [];
      this.isListening = false; this.logger = flog('NestApplication');
      container.adapterHost.httpAdapter = adapter;
      this._dispose = async function () { var s = this.server; if (s.listening) await new Promise(function (res) { s.close(function () { res(); }); }); this.isListening = false; };
    }
    getHttpServer() { return this.server; }
    getHttpAdapter() { return this.adapter; }
    use() { this.expressApp.use.apply(this.expressApp, arguments); return this; }
    enableCors(opts) { this.expressApp.use(pg.require('cors')(opts)); return this; }
    setGlobalPrefix(prefix, opts) { this.prefix = prefix; this.prefixOptions = opts || {}; return this; }
    enableVersioning(opts) { this.versioning = Object.assign({ type: VersioningType.URI }, opts); return this; }
    useGlobalGuards() { this.gGuards.push.apply(this.gGuards, arguments); return this; }
    useGlobalPipes() { this.gPipes.push.apply(this.gPipes, arguments); return this; }
    useGlobalInterceptors() { this.gInterceptors.push.apply(this.gInterceptors, arguments); return this; }
    useGlobalFilters() { this.gFilters.push.apply(this.gFilters, arguments); return this; }
    useStaticAssets(dir, opts) { var ex = pg.require('express'); this.expressApp.use((opts && opts.prefix) || '/', ex.static(dir, opts)); return this; }
    setBaseViewsDir(dir) { this.expressApp.set('views', dir); return this; }
    setViewEngine(engine) { this.expressApp.set('view engine', engine); return this; }
    enableShutdownHooks() { return this; }
    _global(token) {
      var out = [];
      this.container.modules.forEach(function (ref) { var w = ref.providers.get(token); });
      this.container.modules.forEach(function (ref) { ref.providers.forEach(function (w) { if (w.token === token && w.instance) out.push(w.instance); }); });
      return out;
    }
    _enh(ref, x) { if (!isFn(x)) return x; var w = ref.injectables.get(x); return w && w.instance ? w.instance : new x(); }
    _excluded(p, method) {
      var ex = (this.prefixOptions.exclude || []).map(function (e) { return isStr(e) ? { path: e, method: RequestMethod.ALL } : e; });
      return ex.some(function (e) { return joinPaths(e.path) === p && (e.method === undefined || e.method === RequestMethod.ALL || e.method === method); });
    }
    _explore(ref, w) {
      var cls = w.metatype, self = this, ctrlPaths = [].concat(isNil(getMd('path', cls)) ? '/' : getMd('path', cls)), routes = [];
      var ctrlVersion = getMd('version', cls);
      walkMethods(cls, function (name, fn) {
        var mp = [].concat(getMd('path', fn)), reqMethod = getMd('method', fn), ver = getMd('__version__', fn);
        if (ver === undefined) ver = ctrlVersion; if (ver === undefined && self.versioning) ver = self.versioning.defaultVersion;
        var versions = self.versioning && self.versioning.type === VersioningType.URI ? (ver === undefined || ver === VERSION_NEUTRAL ? [undefined] : [].concat(ver)) : [undefined];
        var paths = [];
        ctrlPaths.forEach(function (cp) { mp.forEach(function (m) { versions.forEach(function (v) {
          var rel = joinPaths(cp, m);
          var pre = self._excluded(rel, reqMethod) ? '' : self.prefix;
          paths.push({ path: joinPaths(pre, v !== undefined ? (self.versioning.prefix === false ? '' : (self.versioning.prefix === undefined ? 'v' : self.versioning.prefix)) + v : '', cp, m), version: v });
        }); }); });
        routes.push({ name: name, fn: fn, reqMethod: reqMethod, paths: paths, headerVersion: self.versioning && self.versioning.type === VersioningType.HEADER ? ver : undefined });
      });
      return routes;
    }
    _handler(ref, w, route) {
      var self = this, cls = w.metatype, name = route.name, fn = route.fn, instance = w.instance;
      var argsMeta = getMd('__routeArguments__', cls, name) || {};
      var params = Object.keys(argsMeta).map(function (k) { return argsMeta[k]; }).sort(function (a, b) { return a.index - b.index; });
      var types = getMd('design:paramtypes', cls.prototype, name) || [];
      var usesRes = params.some(function (p) { return (p.type === PT.RESPONSE && !p.passthrough) || p.type === PT.NEXT; });
      var enh = function (x) { return self._enh(ref, x); };
      var guards = this._global(APP.GUARD).concat(this.gGuards, (getMd('__guards__', cls) || []).map(enh), (getMd('__guards__', fn) || []).map(enh));
      var interceptors = this._global(APP.INTERCEPTOR).concat(this.gInterceptors, (getMd('__interceptors__', cls) || []).map(enh), (getMd('__interceptors__', fn) || []).map(enh));
      var pipes = this._global(APP.PIPE).concat(this.gPipes, (getMd('__pipes__', cls) || []).map(enh), (getMd('__pipes__', fn) || []).map(enh));
      var filters = (getMd('__exceptionFilters__', fn) || []).map(enh).concat((getMd('__exceptionFilters__', cls) || []).map(enh), this.gFilters.concat(this._global(APP.FILTER)).reverse());
      var httpCode = getMd('__httpCode__', fn), headers = getMd('__headers__', fn) || [], redirect = getMd('__redirect__', fn), render = getMd('__renderTemplate__', fn);
      var status = httpCode !== undefined ? httpCode : (route.reqMethod === RequestMethod.POST ? 201 : 200);
      return function nestHandler(req, res, next) {
        if (route.headerVersion !== undefined && self.versioning) { var hv = req.headers[String(self.versioning.header || '').toLowerCase()]; if (hv !== String(route.headerVersion)) return next(); }
        var ctx = makeCtx(req, res, next, cls, fn);
        (async function () {
          try {
            for (var i = 0; i < guards.length; i++) { var ok = await settle(guards[i].canActivate(ctx)); if (!ok) throw new EX.ForbiddenException('Forbidden resource'); }
            var call = async function () {
              var args = [];
              for (var j = 0; j < params.length; j++) {
                var p = params[j], v;
                switch (p.type) {
                  case PT.REQUEST: v = req; break; case PT.RESPONSE: v = res; break; case PT.NEXT: v = next; break;
                  case PT.BODY: v = p.data ? (req.body || {})[p.data] : req.body; break;
                  case PT.RAW_BODY: v = req.rawBody || req.body; break;
                  case PT.QUERY: v = p.data ? (req.query || {})[p.data] : req.query; break;
                  case PT.PARAM: v = p.data ? (req.params || {})[p.data] : req.params; break;
                  case PT.HEADERS: v = p.data ? req.headers[String(p.data).toLowerCase()] : req.headers; break;
                  case PT.SESSION: v = req.session; break; case PT.IP: v = req.ip; break;
                  case PT.HOST: v = p.data ? (req.hosts || {})[p.data] : req.hosts; break;
                  default: v = isFn(p.factory) ? p.factory(p.data, ctx) : undefined;
                }
                var pt = PIPEABLE[p.type] || (p.type === 'custom' ? 'custom' : null);
                if (pt) v = await applyPipes(pipes.concat((p.pipes || []).map(enh)), v, { type: pt, metatype: types[p.index], data: p.data });
                args[p.index] = v;
              }
              return fn.apply(instance, args);
            };
            headers.forEach(function (h) { res.setHeader(h.name, h.value); });
            var result = await intercept(interceptors, ctx, call);
            if (usesRes || res.headersSent) return;
            if (redirect) { var url = redirect.url, st = redirect.statusCode || 302; if (result && result.url) { url = result.url; st = result.statusCode || st; } res.redirect(st, url); return; }
            if (render) { res.status(status); res.render(render, result || {}); return; }
            res.status(status);
            if (isNil(result)) res.send();
            else if (result instanceof StreamableFile) { var h = result.getHeaders(); if (!res.getHeader('Content-Type')) res.setHeader('Content-Type', h.type); res.send(G.Buffer.from(result.data)); }
            else if (isObj(result)) res.json(result);
            else res.send(String(result));
          } catch (e) { await runFilters(filters, e, ctx, res); }
        })();
      };
    }
    async _registerModules() {
      var self = this, refs = Array.from(this.container.modules.values());
      for (var r = 0; r < refs.length; r++) {
        var ref = refs[r], mw = ref.providers.get(ref.metatype), inst = mw && mw.instance;
        if (!inst || !isFn(inst.configure)) continue;
        var configs = [], consumer = {
          apply: function () { var cfg = { middleware: [].concat.apply([], [].slice.call(arguments)), excludes: [], routes: [] }; configs.push(cfg); var proxy = { exclude: function () { cfg.excludes = cfg.excludes.concat([].slice.call(arguments)); return proxy; }, forRoutes: function () { cfg.routes = [].slice.call(arguments); return consumer; } }; return proxy; }
        };
        await inst.configure(consumer);
        for (var c = 0; c < configs.length; c++) await this._applyMiddleware(ref, configs[c]);
      }
    }
    async _applyMiddleware(ref, cfg) {
      var self = this, excludes = cfg.excludes.map(function (e) { var o = isStr(e) ? { path: e, method: RequestMethod.ALL } : e; return { re: pathToRe(joinPaths(self.prefix, o.path)), method: o.method === undefined ? RequestMethod.ALL : o.method }; });
      var infos = [];
      cfg.routes.forEach(function (r) {
        if (isStr(r)) infos.push({ path: r, method: RequestMethod.ALL });
        else if (isFn(r)) { var cw = ref.controllers.get(r) || makeWrapper(ref, r); self._explore(ref, cw).forEach(function (rt) { rt.paths.forEach(function (p) { infos.push({ path: p.path, method: rt.reqMethod, full: true }); }); }); }
        else if (r && r.path !== undefined) infos.push({ path: r.path, method: r.method === undefined ? RequestMethod.ALL : r.method });
      });
      for (var m = 0; m < cfg.middleware.length; m++) {
        var mwDef = cfg.middleware[m], fn;
        if (isFn(mwDef) && isFn(mwDef.prototype && mwDef.prototype.use)) {
          registerInjectable(this.container, ref, mwDef);
          var iw = ref.injectables.get(mwDef); await resolveWrapper(this.container, iw);
          fn = (function (inst) { return function (req, res, next) { return inst.use(req, res, next); }; })(iw.instance);
        } else fn = mwDef;
        var wrapped = (function (f) {
          return function (req, res, next) {
            var p = String(req.originalUrl || req.url).split('?')[0];
            if (excludes.some(function (e) { return e.re.test(p) && (e.method === RequestMethod.ALL || e.method === RequestMethod[req.method]); })) return next();
            try { var r = f(req, res, next); if (r && isFn(r.then)) r.then(undefined, next); } catch (e) { next(e); }
          };
        })(fn);
        infos.forEach(function (i) {
          var path = i.full ? i.path : joinPaths(self.prefix, i.path);
          var any = path === '/*' || path === '/*splat' || path === '/(.*)' || path === '/**';
          if (i.method === RequestMethod.ALL) { if (any) self.expressApp.use(wrapped); else self.expressApp.use(path, wrapped); }
          else self.expressApp[RequestMethod[i.method].toLowerCase()](path, wrapped);
        });
      }
    }
    _registerRoutes() {
      var self = this, resolver = flog('RoutesResolver'), explorer = flog('RouterExplorer');
      this.container.modules.forEach(function (ref) {
        ref.controllers.forEach(function (w) {
          var routes = self._explore(ref, w), cps = [].concat(isNil(getMd('path', w.metatype)) ? '/' : getMd('path', w.metatype));
          resolver.log(w.metatype.name + ' {' + cps.map(function (p) { return joinPaths(self.prefix, p); }).join(',') + '}:');
          routes.forEach(function (rt) {
            var handler = self._handler(ref, w, rt), m = RequestMethod[rt.reqMethod];
            rt.paths.forEach(function (p) {
              self.expressApp[m === 'ALL' ? 'all' : m.toLowerCase()](p.path, handler);
              explorer.log('Mapped {' + p.path + ', ' + m + '} ' + (p.version !== undefined ? '(version: ' + p.version + ') ' : '') + 'route');
            });
          });
        });
      });
    }
    async init() {
      if (this.isInitialized) return this;
      var self = this, ex = pg.require('express');
      if (this.options.bodyParser !== false) { this.expressApp.use(ex.json()); this.expressApp.use(ex.urlencoded({ extended: true })); }
      await this._registerModules();
      this._registerRoutes();
      await callHook(this.container, 'onModuleInit', undefined, true);
      var filters = this.gFilters.concat(this._global(APP.FILTER)).reverse();
      this.expressApp.use(function (req, res, next) { next(new EX.NotFoundException('Cannot ' + req.method + ' ' + req.originalUrl)); });
      this.expressApp.use(function (err, req, res, next) { runFilters(filters, err, makeCtx(req, res, next, undefined, undefined), res); });
      await callHook(this.container, 'onApplicationBootstrap', undefined, true);
      this.isInitialized = true;
      this.logger.log('Nest application successfully started');
      return this;
    }
    async listen(port, hostOrCb, cb) {
      if (!this.isInitialized) await this.init();
      var host = isStr(hostOrCb) ? hostOrCb : undefined, done = isFn(hostOrCb) ? hostOrCb : cb, self = this, server = this.server;
      await new Promise(function (resolve, reject) {
        var onErr = function (err) { reject(err); };
        server.once('error', onErr);
        var ready = function () { server.removeListener('error', onErr); self.isListening = true; self.host = host; self.port = port; if (done) done(); resolve(); };
        if (host) server.listen(port, host, ready); else server.listen(port, ready);
      });
      return server;
    }
    async getUrl() {
      if (!this.isListening) { var m = 'app.listen() needs to be called before calling app.getUrl()'; this.logger.error(m); throw m; }
      var addr = this.server.address(), port = addr && addr.port ? addr.port : this.port;
      var h = this.host; if (!h) return 'http://[::1]:' + port; if (h === '0.0.0.0') h = '127.0.0.1';
      return 'http://' + h + ':' + port;
    }
  }

  /* ================================================================== NestFactory + testing + config */
  function newExpress() { return pg.require('express')(); }
  class ExpressAdapter { constructor(instance) { this.instance = instance || newExpress(); this.__isAdapter = true; } getInstance() { return this.instance; } getType() { return 'express'; } getHttpServer() { return this.httpServer; } }
  function adapterFor(expressApp, server) { var a = new ExpressAdapter(expressApp); a.httpServer = server; return a; }
  function applyLogger(l) { if (l === true || isNil(l)) return; Logger.overrideLogger(l); }
  async function bootstrap(rootModule, options, isApp, adapter) {
    options = options || {};
    applyLogger(options.logger);
    var logger = flog('NestFactory'); logger.log('Starting Nest application...');
    var container = new Container();
    try {
      var root = scanModule(container, rootModule, 0, 'RootModule', 0);
      collectInjectables(container);
      await createInstances(container, flog('InstanceLoader'));
    } catch (e) {
      new Logger('ExceptionHandler').error(e.message, clean(e));
      if (options.abortOnError === false) throw e;
      G.process.exit(1); throw e;
    }
    if (!isApp) { var ctx = new AppContext(container, root, options); return ctx.init(); }
    var expressApp = adapter ? adapter.getInstance() : newExpress();
    var app = new NestApplication(container, root, expressApp, options, adapter || new ExpressAdapter(expressApp));
    app.adapter.httpServer = app.server;
    if (options.cors) app.enableCors(options.cors === true ? undefined : options.cors);
    return app;
  }
  var NestFactory = {
    create: function (mod, a, b) { var adapter = a && a.__isAdapter ? a : undefined; return bootstrap(mod, adapter ? b : a, true, adapter); },
    createApplicationContext: function (mod, options) { return bootstrap(mod, options, false); }
  };
  class TestingLogger extends ConsoleLogger { log() { } warn() { } debug() { } verbose() { } error(m) { ConsoleLogger.prototype.error.apply(this, arguments); } }
  function overrider(owner, map, key) {
    var mk = function (def) { map.set(key, def); return owner; };
    return { useValue: function (v) { return mk({ useValue: v }); }, useClass: function (c) { return mk({ useClass: c }); }, useFactory: function (o) { return mk({ useFactory: o.factory, inject: o.inject || [] }); }, useExisting: function (t) { return mk({ useExisting: t }); } };
  }
  class TestingModuleBuilder {
    constructor(metadata) { this.metadata = metadata || {}; this.overrides = { providers: new Map(), enhancers: new Map() }; }
    overrideProvider(token) { return overrider(this, this.overrides.providers, token); }
    overrideGuard(c) { return overrider(this, this.overrides.enhancers, c); }
    overrideInterceptor(c) { return overrider(this, this.overrides.enhancers, c); }
    overridePipe(c) { return overrider(this, this.overrides.enhancers, c); }
    overrideFilter(c) { return overrider(this, this.overrides.enhancers, c); }
    overrideModule() { throw new Error('overrideModule() is not supported in the Learnbyte playground'); }
    async compile() {
      Logger.overrideLogger(new TestingLogger());
      var md = this.metadata, RootTestModule = class RootTestModule { };
      Module(md)(RootTestModule);
      var container = new Container(this.overrides);
      var root = scanModule(container, RootTestModule, 0, 'RootTestModule', 0);
      collectInjectables(container);
      await createInstances(container, null);
      return new TestingModule(container, root);
    }
  }
  class TestingModule extends AppContext {
    get(token, opts) { var w = findAny(this.container, token); if (!w) throw new Error('Nest could not find ' + tokName(token) + ' element (this provider does not exist in the current context)'); return w.instance; }
    createNestApplication(adapter, options) {
      var a = adapter && adapter.__isAdapter ? adapter : undefined, opts = a ? options : adapter;
      var expressApp = a ? a.getInstance() : newExpress();
      var app = new NestApplication(this.container, this.root, expressApp, opts || {}, a || new ExpressAdapter(expressApp));
      app.adapter.httpServer = app.server; app.logger = new Logger('NestApplication');
      return app;
    }
    createNestApplicationContext() { return this; }
  }
  var Test = { createTestingModule: function (md) { return new TestingModuleBuilder(md); } };

  /* ---- @nestjs/config */
  var CONFIG_HOST = {}, VALIDATED = {};
  function cfgGet(obj, path) { var cur = obj, parts = String(path).split('.'); for (var i = 0; i < parts.length; i++) { if (isNil(cur)) return undefined; cur = cur[parts[i]]; } return cur; }
  class ConfigService {
    constructor(internal) { this.internalConfig = internal || CONFIG_HOST; }
    get(path, defaultValue) {
      if (VALIDATED[path] !== undefined) return VALIDATED[path];
      var env = G.process.env[path]; if (env !== undefined) return env;
      var v = cfgGet(this.internalConfig, path); if (v !== undefined) return v;
      return defaultValue;
    }
    getOrThrow(path, defaultValue) { var v = this.get(path, defaultValue); if (v === undefined) throw new TypeError('Configuration key "' + path + '" does not exist'); return v; }
    set(path, value) { this.internalConfig[path] = value; }
  }
  defMd('design:paramtypes', [Object], ConfigService); defMd('self:paramtypes', [{ index: 0, param: 'CONFIGURATION_TOKEN' }], ConfigService); defMd('optional:paramtypes', [0], ConfigService);
  class ConfigHostModule { }
  Module({ providers: [{ provide: 'CONFIGURATION_TOKEN', useValue: CONFIG_HOST }], exports: ['CONFIGURATION_TOKEN'] })(ConfigHostModule); Global()(ConfigHostModule);
  class ConfigModule {
    static forRoot(options) {
      options = options || {};
      var fs = pg.require('fs'), dotenv = pg.require('dotenv'), files = [].concat(options.envFilePath || '.env'), fileVars = {};
      if (!options.ignoreEnvFile) files.forEach(function (f) { try { var parsed = dotenv.parse(fs.readFileSync(f, 'utf8')); Object.keys(parsed).forEach(function (k) { if (!(k in fileVars)) fileVars[k] = parsed[k]; }); } catch (e) { /* missing env files are skipped */ } });
      var merged = Object.assign({}, fileVars, options.ignoreEnvVars ? {} : G.process.env);
      if (options.validate) { var valid = options.validate(merged); Object.assign(VALIDATED, valid); Object.keys(valid || {}).forEach(function (k) { if (G.process.env[k] === undefined && valid[k] !== undefined) G.process.env[k] = String(valid[k]); }); }
      Object.keys(fileVars).forEach(function (k) { if (G.process.env[k] === undefined) G.process.env[k] = fileVars[k]; });
      var providers = [ConfigService], exportsList = [ConfigService];
      (options.load || []).forEach(function (factory) {
        var result = factory();
        if (factory.KEY) { CONFIG_HOST[factory.KEY.replace(/^CONFIGURATION\((.*)\)$/, '$1')] = result; providers.push({ provide: factory.KEY, useValue: result }); exportsList.push(factory.KEY); }
        else Object.assign(CONFIG_HOST, result);
      });
      return { module: ConfigModule, global: !!options.isGlobal, imports: [ConfigHostModule], providers: providers, exports: exportsList };
    }
    static forFeature(factory) {
      var result = factory(); CONFIG_HOST[factory.KEY.replace(/^CONFIGURATION\((.*)\)$/, '$1')] = result;
      return { module: ConfigModule, providers: [{ provide: factory.KEY, useValue: result }], exports: [factory.KEY] };
    }
  }
  Module({})(ConfigModule);
  function registerAs(token, factory) {
    var f = function () { return factory(); }; f.KEY = 'CONFIGURATION(' + token + ')';
    f.asProvider = function () { return { imports: [ConfigModule.forFeature(f)], useFactory: function (c) { return c; }, inject: [f.KEY] }; };
    return f;
  }

  /* ================================================================== module registration */
  var common = {
    Injectable: Injectable, Global: Global, Module: Module, Controller: Controller, Get: mapping(RequestMethod.GET), Post: mapping(RequestMethod.POST), Put: mapping(RequestMethod.PUT), Patch: mapping(RequestMethod.PATCH), Delete: mapping(RequestMethod.DELETE), Options: mapping(RequestMethod.OPTIONS), Head: mapping(RequestMethod.HEAD), All: mapping(RequestMethod.ALL),
    Param: paramDec(PT.PARAM), Query: paramDec(PT.QUERY), Body: paramDec(PT.BODY), Headers: paramDec(PT.HEADERS), Session: paramDec(PT.SESSION), RawBody: paramDec(PT.RAW_BODY), HostParam: paramDec(PT.HOST),
    Req: function () { return addRouteArg(PT.REQUEST); }, Request: function () { return addRouteArg(PT.REQUEST); }, Res: Res, Response: Res, Next: function () { return addRouteArg(PT.NEXT); }, Ip: function () { return addRouteArg(PT.IP); },
    Inject: Inject, Optional: Optional, forwardRef: forwardRef, UseGuards: UseGuards, UseInterceptors: UseInterceptors, UsePipes: UsePipes, UseFilters: UseFilters, Catch: Catch, SetMetadata: SetMetadata,
    HttpCode: HttpCode, Header: Header, Redirect: Redirect, Render: Render, Version: Version, createParamDecorator: createParamDecorator, applyDecorators: applyDecorators,
    HttpStatus: HttpStatus, RequestMethod: RequestMethod, Scope: Scope, VersioningType: VersioningType, VERSION_NEUTRAL: VERSION_NEUTRAL,
    ValidationPipe: ValidationPipe, ParseIntPipe: ParseIntPipe, ParseFloatPipe: ParseFloatPipe, ParseBoolPipe: ParseBoolPipe, ParseArrayPipe: ParseArrayPipe, ParseUUIDPipe: ParseUUIDPipe, ParseEnumPipe: ParseEnumPipe, DefaultValuePipe: DefaultValuePipe,
    ClassSerializerInterceptor: ClassSerializerInterceptor, SerializeOptions: SerializeOptions, StreamableFile: StreamableFile, Logger: Logger, ConsoleLogger: ConsoleLogger, Reflector: Reflector,
    ValidationError: ValidationError
  };
  Object.keys(EX).forEach(function (k) { common[k] = EX[k]; });
  pg.define('reflect-metadata', function (require, module) { module.exports = {}; });
  pg.define('@nestjs/common', function (require, module) { module.exports = common; });
  pg.define('@nestjs/core', function (require, module) {
    module.exports = { NestFactory: NestFactory, Reflector: Reflector, ModuleRef: ModuleRef, BaseExceptionFilter: BaseExceptionFilter, HttpAdapterHost: HttpAdapterHost, APP_GUARD: APP.GUARD, APP_PIPE: APP.PIPE, APP_INTERCEPTOR: APP.INTERCEPTOR, APP_FILTER: APP.FILTER, REQUEST: 'REQUEST', INQUIRER: 'INQUIRER' };
  });
  pg.define('@nestjs/platform-express', function (require, module) { module.exports = { ExpressAdapter: ExpressAdapter, NestExpressApplication: function NestExpressApplication() { } }; });
  pg.define('@nestjs/testing', function (require, module) { module.exports = { Test: Test, TestingModule: TestingModule }; });
  pg.define('@nestjs/config', function (require, module) { module.exports = { ConfigModule: ConfigModule, ConfigService: ConfigService, registerAs: registerAs, ConfigHostModule: ConfigHostModule }; });
  pg.define('@nestjs/mapped-types', function (require, module) { module.exports = { PartialType: PartialType, PickType: PickType, OmitType: OmitType, IntersectionType: IntersectionType }; });
  pg.define('class-transformer', function (require, module) {
    module.exports = { plainToInstance: plainToInstance, plainToClass: plainToInstance, instanceToPlain: instanceToPlain, classToPlain: instanceToPlain, instanceToInstance: function (o, opts) { return plainToInstance(o.constructor, instanceToPlain(o, opts), opts); }, Type: Type, Expose: Expose, Exclude: Exclude, Transform: Transform };
  });
  pg.define('class-validator', function (require, module) {
    var out = { validate: cvValidate, validateSync: cvValidateSync, validateOrReject: cvValidateOrReject, ValidationError: ValidationError, IsOptional: IsOptional, ValidateIf: ValidateIf, ValidateNested: ValidateNested, Allow: Allow, ValidatorConstraint: ValidatorConstraint, Validate: Validate, registerDecorator: registerDecorator, buildMessage: buildMessage };
    Object.keys(CV).forEach(function (k) { out[k] = CV[k]; });
    out.IsURL = CV.IsUrl; out.IsIn = CV.IsIn;
    module.exports = out;
  });
  pg.define('rxjs', function (require, module) { if (!G.rxjs) throw new Error("Cannot find module 'rxjs' (add the rxjs library to this project)"); module.exports = G.rxjs; });
  pg.define('rxjs/operators', function (require, module) { if (!G.rxjs) throw new Error("Cannot find module 'rxjs/operators' (add the rxjs library to this project)"); module.exports = G.rxjs.operators; });

})(typeof globalThis !== 'undefined' ? globalThis : self);
