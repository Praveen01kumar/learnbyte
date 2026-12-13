/*
 * Learnbyte playground - Angular 16 emulation.
 *
 * A compact JIT-style mini framework that runs real-looking Angular code (decorators, standalone
 * components, NgModules, DI, RxJS, forms, HttpClient) inside the sandbox without a bundler.
 * Load order inside the iframe: core.js, rxjs.umd.min.js, angular-lib.js, then the user's modules.
 *
 * It is NOT Angular. Highlights of what differs: change detection is "check everything after every
 * event/timer/promise/http response" (OnPush is accepted but ignored), no AOT/template type checks,
 * no animations, templateUrl/styleUrls are not supported, the router is a compact in-memory one.
 *
 * Host contract: globalThis.__pgAngular = { destroyAll() }.
 */
(function (G) {
  'use strict';

  var pg = G.__pg;
  if (!pg || typeof pg.define !== 'function') throw new Error('angular-lib.js must be loaded after core.js');
  var rx = G.rxjs;
  if (!rx) throw new Error('angular-lib.js needs RxJS: load rxjs.umd.min.js before angular-lib.js');

  /* ==================================================================== utils */

  const hasOwn = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
  const isFn = (v) => typeof v === 'function';
  const isObj = (v) => v !== null && typeof v === 'object';
  const noop = () => {};
  const EMPTY_VARS = Object.freeze(Object.create(null));
  const NOT_FOUND = Symbol('NOT_FOUND');
  const THROW = { toString() { return 'THROW_IF_NOT_FOUND'; } };
  let uid = 0;

  function makeError(name, message) {
    const e = new Error(message);
    e.name = name;
    if (typeof e.stack === 'string') e.stack = e.stack.replace(/^Error/, name);
    return e;
  }
  const ngError = (code, msg) => new Error(code + ': ' + msg);

  function stringify(t) {
    if (t === null || t === undefined) return String(t);
    if (typeof t === 'string') return t;
    if (isFn(t)) return t.name || 'anonymous';
    if (isObj(t) && isFn(t.toString) && t.toString !== Object.prototype.toString) return t.toString();
    return String(t);
  }

  const apps = [];
  function report(err) {
    try {
      const a = apps.find((x) => x.injector);
      if (a && a.injector) {
        const h = a.injector.get(ErrorHandler, null);
        if (h && h.handleError !== ErrorHandler.prototype.handleError) { h.handleError(err); return; }
      }
    } catch (e) { /* fall through */ }
    pg.reportError(err, 'ERROR ');
  }
  function safeFn(fn) {
    let last = null;
    return function () {
      try { const r = fn.apply(this, arguments); last = null; return r; }
      catch (e) {
        const m = e && e.message;
        if (m !== last) { last = m; report(e); }
      }
    };
  }

  /* overlay for template compile / bootstrap errors */
  function showOverlay(title, message) {
    const d = G.document;
    if (!d || !d.body) return;
    let box = d.getElementById('pg-ng-overlay');
    if (!box) {
      box = d.createElement('div');
      box.id = 'pg-ng-overlay';
      box.setAttribute('role', 'alert');
      box.style.cssText = 'position:fixed;left:8px;right:8px;bottom:8px;max-height:45%;overflow:auto;z-index:2147483647;background:#7f1d1d;color:#fff;font:12px/1.5 ui-monospace,Consolas,monospace;padding:10px 36px 10px 12px;border-radius:6px;box-shadow:0 4px 18px rgba(0,0,0,.4);white-space:pre-wrap';
      const close = d.createElement('button');
      close.textContent = '×';
      close.setAttribute('aria-label', 'Dismiss');
      close.style.cssText = 'position:absolute;top:4px;right:8px;background:none;border:0;color:#fff;font-size:20px;cursor:pointer';
      close.addEventListener('click', () => { box.remove(); });
      box.appendChild(close);
      d.body.appendChild(box);
    }
    const item = d.createElement('div');
    item.style.cssText = 'margin:0 0 8px';
    item.textContent = (title ? title + '\n' : '') + message;
    box.appendChild(item);
  }
  function fail(err, title) {
    report(err);
    showOverlay(title || 'Angular error', (err && err.message) || String(err));
  }

  /* ==================================================================== Reflect.metadata polyfill */

  (function () {
    const R = G.Reflect;
    if (!R || isFn(R.metadata)) return;
    const store = new WeakMap();
    const slot = (t, p, create) => {
      let m = store.get(t);
      if (!m) { if (!create) return null; m = new Map(); store.set(t, m); }
      const k = p === undefined ? '' : p;
      let pm = m.get(k);
      if (!pm) { if (!create) return null; pm = new Map(); m.set(k, pm); }
      return pm;
    };
    R.defineMetadata = (k, v, t, p) => { slot(t, p, true).set(k, v); };
    R.hasOwnMetadata = (k, t, p) => { const s = slot(t, p, false); return !!s && s.has(k); };
    R.getOwnMetadata = (k, t, p) => { const s = slot(t, p, false); return s ? s.get(k) : undefined; };
    R.hasMetadata = (k, t, p) => { for (let o = t; o !== null && o !== undefined; o = Object.getPrototypeOf(o)) if (R.hasOwnMetadata(k, o, p)) return true; return false; };
    R.getMetadata = (k, t, p) => { for (let o = t; o !== null && o !== undefined; o = Object.getPrototypeOf(o)) if (R.hasOwnMetadata(k, o, p)) return R.getOwnMetadata(k, o, p); return undefined; };
    R.getOwnMetadataKeys = (t, p) => { const s = slot(t, p, false); return s ? [...s.keys()] : []; };
    R.getMetadataKeys = R.getOwnMetadataKeys;
    R.deleteMetadata = (k, t, p) => { const s = slot(t, p, false); return !!s && s.delete(k); };
    R.metadata = (k, v) => (t, p) => { R.defineMetadata(k, v, t, p); };
  })();

  /* ==================================================================== decorator metadata */

  const META = Symbol('ng.meta');
  const declaredIn = new WeakMap();
  const metaOf = (c) => (isFn(c) && hasOwn(c, META) ? c[META] : null);
  function ensureMeta(c) {
    if (!hasOwn(c, META)) {
      Object.defineProperty(c, META, {
        value: { kind: null, def: null, inputs: [], outputs: [], hostBindings: [], hostListeners: [], viewQueries: [], contentQueries: [], params: [], injectable: null, ngModule: null },
        writable: true, configurable: true
      });
    }
    return c[META];
  }
  function lineage(c) { const a = []; for (let k = c; isFn(k) && k !== Function.prototype; k = Object.getPrototypeOf(k)) a.unshift(k); return a; }
  function inherited(c, field) {
    const m = new Map();
    for (const k of lineage(c)) { const mm = metaOf(k); if (mm) for (const e of mm[field]) m.set(e.key || e.prop, e); }
    return [...m.values()];
  }
  /** nearest decorated class info: { kind, def, cls } */
  function declOf(c) {
    for (let k = c; isFn(k) && k !== Function.prototype; k = Object.getPrototypeOf(k)) {
      const m = metaOf(k);
      if (m && m.kind) return { kind: m.kind, def: m.def, cls: k };
    }
    return null;
  }

  function parseIO(list) {
    return (list || []).map((s) => {
      if (isObj(s)) return s;
      const parts = String(s).split(':').map((x) => x.trim());
      return { prop: parts[0], alias: parts[1] || parts[0] };
    });
  }

  function Component(def) { def = def || {}; return function (cls) { const m = ensureMeta(cls); m.kind = 'component'; m.def = def; }; }
  function Directive(def) { def = def || {}; return function (cls) { const m = ensureMeta(cls); m.kind = 'directive'; m.def = def; }; }
  function Pipe(def) { return function (cls) { const m = ensureMeta(cls); m.kind = 'pipe'; m.def = def || {}; }; }
  function Injectable(opts) { return function (cls) { const m = ensureMeta(cls); m.injectable = opts || {}; }; }
  function NgModule(def) {
    def = def || {};
    return function (cls) {
      const m = ensureMeta(cls); m.ngModule = def;
      flatten(def.declarations || []).forEach((d) => { if (isFn(d)) declaredIn.set(d, cls); });
    };
  }
  function Input(arg) {
    return function (target, prop) {
      let alias = prop, required = false, transform;
      if (typeof arg === 'string') alias = arg;
      else if (arg) { alias = arg.alias || prop; required = !!arg.required; transform = arg.transform; }
      ensureMeta(target.constructor).inputs.push({ prop, alias, required, transform });
    };
  }
  function Output(alias) { return function (target, prop) { ensureMeta(target.constructor).outputs.push({ prop, alias: alias || prop }); }; }
  function HostBinding(name) { return function (target, prop) { ensureMeta(target.constructor).hostBindings.push({ prop, target: name || prop, key: prop + '|' + (name || prop) }); }; }
  function HostListener(event, args) { return function (target, method) { ensureMeta(target.constructor).hostListeners.push({ event, method, args: args || [], key: method + '|' + event }); }; }
  function queryDecorator(list, first) {
    return function (selector, opts) {
      return function (target, prop) {
        ensureMeta(target.constructor)[list].push({ prop, selector, first, static: !!(opts && opts.static), read: opts && opts.read, descendants: !opts || opts.descendants !== false });
      };
    };
  }
  const ViewChild = queryDecorator('viewQueries', true);
  const ViewChildren = queryDecorator('viewQueries', false);
  const ContentChild = queryDecorator('contentQueries', true);
  const ContentChildren = queryDecorator('contentQueries', false);

  const F = { Default: 0, Host: 1, Self: 2, SkipSelf: 4, Optional: 8 };
  function paramDecorator(apply, flag) {
    const make = function (arg) {
      const d = function (target, key, index) {
        if (key !== undefined) return;
        const m = ensureMeta(target);
        const info = m.params[index] || (m.params[index] = {});
        apply(info, arg);
      };
      d.__injFlag = flag || 0;
      return d;
    };
    return make;
  }
  const Inject = paramDecorator((i, t) => { i.token = t; });
  const Optional = paramDecorator((i) => { i.flags = (i.flags || 0) | F.Optional; }, F.Optional);
  const Self = paramDecorator((i) => { i.flags = (i.flags || 0) | F.Self; }, F.Self);
  const SkipSelf = paramDecorator((i) => { i.flags = (i.flags || 0) | F.SkipSelf; }, F.SkipSelf);
  const Host = paramDecorator((i) => { i.flags = (i.flags || 0) | F.Host; }, F.Host);
  const Attribute = paramDecorator((i, n) => { i.attribute = n; });

  class InjectionToken {
    constructor(desc, opts) {
      this._desc = desc;
      this._prov = opts && opts.providedIn ? { providedIn: opts.providedIn, factory: opts.factory } : null;
    }
    toString() { return 'InjectionToken ' + this._desc; }
  }
  function forwardRef(fn) { fn.__forward_ref__ = forwardRef; return fn; }
  function resolveForwardRef(t) { return isFn(t) && hasOwn(t, '__forward_ref__') && t.__forward_ref__ === forwardRef ? t() : t; }

  function flatten(v, out) {
    out = out || [];
    if (Array.isArray(v)) v.forEach((x) => flatten(x, out));
    else if (v && v.__providers) flatten(v.__providers, out);
    else if (v !== undefined && v !== null) out.push(v);
    return out;
  }

  /* ==================================================================== dependency injection */

  class Injector {
    static create(a, b) {
      const o = Array.isArray(a) ? { providers: a, parent: b } : a || {};
      return new NodeInjector(o.providers || [], o.parent || null, { name: o.name });
    }
    get() { throw new Error('Injector.get is abstract'); }
  }
  Injector.THROW_IF_NOT_FOUND = THROW;
  Injector.NULL = { get(t, nf) { if (nf === undefined || nf === THROW) throw makeError('NullInjectorError', 'No provider for ' + stringify(t) + '!'); return nf; } };
  class EnvironmentInjector extends Injector {}
  const INJECTOR = new InjectionToken('INJECTOR');

  let currentInj = null;
  function withInjector(inj, fn) { const prev = currentInj; currentInj = inj; try { return fn(); } finally { currentInj = prev; } }

  function inject(token, opts) {
    if (!currentInj) throw ngError('NG0203', 'inject() must be called from an injection context such as a constructor, a factory function, a field initializer, or a function used with `runInInjectionContext`.');
    let flags = 0;
    if (typeof opts === 'number') flags = opts;
    else if (opts) { if (opts.optional) flags |= F.Optional; if (opts.self) flags |= F.Self; if (opts.skipSelf) flags |= F.SkipSelf; if (opts.host) flags |= F.Host; }
    return currentInj.get(token, undefined, flags);
  }
  function runInInjectionContext(inj, fn) { return withInjector(inj, fn); }

  function resolveParams(cls, inj) {
    const R = G.Reflect;
    const types = (R.getMetadata && R.getMetadata('design:paramtypes', cls)) || [];
    const own = metaOf(cls);
    const pinfo = (own && own.params) || [];
    const n = Math.max(types.length, pinfo.length);
    if (n === 0 && cls.length > 0) throw ngError('NG0204', "Can't resolve all parameters for " + cls.name + ': (' + Array(cls.length).fill('?').join(', ') + ').');
    const out = [], names = []; let bad = false;
    for (let i = 0; i < n; i++) {
      const info = pinfo[i] || {};
      if (info.attribute !== undefined) { out.push(inj.getAttribute(info.attribute)); names.push('@Attribute'); continue; }
      const token = info.token !== undefined ? resolveForwardRef(info.token) : types[i];
      if (token === undefined || token === null || token === Object || token === String || token === Number || token === Boolean || token === Array || token === Function || token === Symbol) {
        bad = true; names.push('?'); out.push(undefined); continue;
      }
      names.push(stringify(token));
      out.push(NodeInjector.prototype.get.call(inj, token, undefined, info.flags || 0));
    }
    if (bad) throw ngError('NG0204', "Can't resolve all parameters for " + cls.name + ': (' + names.join(', ') + ').');
    return out;
  }

  class NodeInjector extends EnvironmentInjector {
    constructor(providers, parent, opts) {
      super();
      this.parent = parent || null;
      this.records = new Map();
      this.created = [];
      this.specials = null;
      this.isRoot = !!(opts && opts.root);
      this.isHost = !!(opts && opts.host);
      this.el = null;
      this.owner = null;
      this.name = (opts && opts.name) || '';
      this.destroyed = false;
      this.addProviders(providers || []);
    }
    root() { let i = this; while (i.parent) i = i.parent; return i; }
    getAttribute(name) { return this.el && this.el.getAttribute ? this.el.getAttribute(name) : null; }
    addProviders(list) { flatten(list).forEach((p) => this.addProvider(p)); }
    addProvider(p) {
      if (isFn(p)) { this.records.set(p, { factory: () => this.instantiate(p, true) }); return; }
      if (!isObj(p) || p.provide === undefined) throw new Error('Invalid provider: ' + stringify(p));
      const token = resolveForwardRef(p.provide);
      const factory = this.factoryFor(p, token);
      if (p.multi) {
        let rec = this.records.get(token);
        if (!rec || !rec.multi) { rec = { multi: true, factories: [], resolved: false }; this.records.set(token, rec); }
        rec.factories.push(factory); rec.resolved = false;
      } else this.records.set(token, { factory });
    }
    factoryFor(p, token) {
      if (hasOwn(p, 'useValue')) return () => p.useValue;
      if (p.useFactory) {
        return () => withInjector(this, () => p.useFactory(...(p.deps || []).map((d) => this.depValue(d))));
      }
      if (p.useExisting) return () => this.get(resolveForwardRef(p.useExisting));
      if (p.useClass) return () => this.instantiate(resolveForwardRef(p.useClass), true);
      if (isFn(token)) return () => this.instantiate(token, true);
      throw new Error('Invalid provider for ' + stringify(token));
    }
    depValue(d) {
      if (Array.isArray(d)) {
        let flags = 0, tok;
        d.forEach((x) => { if (isFn(x) && x.__injFlag !== undefined) flags |= x.__injFlag; else tok = x; });
        return this.get(tok, undefined, flags);
      }
      return this.get(d);
    }
    instantiate(cls, track) {
      const inst = withInjector(this, () => new cls(...resolveParams(cls, this)));
      if (track && isFn(inst && inst.ngOnDestroy)) this.created.push(inst);
      return inst;
    }
    get(token, nf, flags) {
      flags = flags || 0;
      const r = this.lookup(resolveForwardRef(token), flags, true);
      if (r !== NOT_FOUND) return r;
      if (flags & F.Optional) return null;
      if (nf !== undefined && nf !== THROW) return nf;
      throw makeError('NullInjectorError', 'No provider for ' + stringify(token) + '!');
    }
    lookup(token, flags, first) {
      if (!(flags & F.SkipSelf)) {
        if (first && this.specials) { const sp = this.specials.get(token); if (sp) return sp(); }
        if (first && token === Injector) return this;
        if (token === EnvironmentInjector || token === INJECTOR) return this.root();
        const rec = this.records.get(token);
        if (rec) return this.resolveRecord(rec, token);
        if (this.isRoot) {
          const v = this.providedIn(token);
          if (v !== NOT_FOUND) return v;
        }
      }
      if (flags & F.Self) return NOT_FOUND;
      if (!this.parent) return NOT_FOUND;
      if ((flags & F.Host) && this.isHost) return NOT_FOUND;
      return this.parent.lookup(token, flags & ~F.SkipSelf, false);
    }
    providedIn(token) {
      let opts = null;
      if (token instanceof InjectionToken) opts = token._prov;
      else if (isFn(token)) { const m = metaOf(token); opts = m && m.injectable; }
      if (!opts) return NOT_FOUND;
      const pin = opts.providedIn;
      if (pin !== 'root' && pin !== 'any' && pin !== 'platform' && !isFn(pin)) return NOT_FOUND;
      const p = token instanceof InjectionToken ? { provide: token, useFactory: opts.factory } : opts.useClass || opts.useFactory || opts.useExisting || hasOwn(opts, 'useValue') ? Object.assign({ provide: token }, opts) : null;
      if (token instanceof InjectionToken && !isFn(opts.factory)) return NOT_FOUND;
      if (p) this.addProvider(p); else this.records.set(token, { factory: () => this.instantiate(token, true) });
      return this.resolveRecord(this.records.get(token), token);
    }
    resolveRecord(rec, token) {
      if (rec.multi) {
        if (!rec.resolved) { rec.value = rec.factories.map((f) => f()); rec.resolved = true; }
        return rec.value;
      }
      if (rec.resolved) return rec.value;
      if (rec.resolving) throw ngError('NG0200', 'Circular dependency in DI detected for ' + stringify(token));
      rec.resolving = true;
      try { rec.value = rec.factory(); rec.resolved = true; } finally { rec.resolving = false; }
      return rec.value;
    }
    destroy() {
      if (this.destroyed) return;
      this.destroyed = true;
      this.created.forEach((i) => { try { i.ngOnDestroy(); } catch (e) { report(e); } });
      this.created = [];
    }
    runInContext(fn) { return withInjector(this, fn); }
  }

  /* ==================================================================== basic tokens / classes */

  class ElementRef { constructor(nativeElement) { this.nativeElement = nativeElement; } }
  class SimpleChange {
    constructor(previousValue, currentValue, firstChange) { this.previousValue = previousValue; this.currentValue = currentValue; this.firstChange = firstChange; }
    isFirstChange() { return this.firstChange; }
  }
  const ChangeDetectionStrategy = { OnPush: 0, Default: 1 };
  ChangeDetectionStrategy[0] = 'OnPush'; ChangeDetectionStrategy[1] = 'Default';
  const ViewEncapsulation = { Emulated: 0, None: 2, ShadowDom: 3 };
  ViewEncapsulation[0] = 'Emulated'; ViewEncapsulation[2] = 'None'; ViewEncapsulation[3] = 'ShadowDom';
  const NO_ERRORS_SCHEMA = { name: 'no-errors-schema' };
  const CUSTOM_ELEMENTS_SCHEMA = { name: 'custom-elements' };
  const APP_INITIALIZER = new InjectionToken('Application Initializer');
  const PLATFORM_ID = new InjectionToken('PlatformId');
  const DOCUMENT = new InjectionToken('DocumentToken');
  const LOCALE_ID = new InjectionToken('LocaleId');

  class ErrorHandler { handleError(error) { pg.reportError(error, 'ERROR '); } }
  Injectable({ providedIn: 'root' })(ErrorHandler);

  class DestroyRef {
    constructor(owner) { this._cbs = []; this._owner = owner; }
    onDestroy(cb) { this._cbs.push(cb); return () => { const i = this._cbs.indexOf(cb); if (i >= 0) this._cbs.splice(i, 1); }; }
    _run() { const c = this._cbs; this._cbs = []; c.forEach((f) => { try { f(); } catch (e) { report(e); } }); }
  }

  class QueryList {
    constructor() { this._results = []; this.changes = new rx.Subject(); this.dirty = true; }
    get length() { return this._results.length; }
    get first() { return this._results[0]; }
    get last() { return this._results[this._results.length - 1]; }
    get(i) { return this._results[i]; }
    toArray() { return this._results.slice(); }
    map(f) { return this._results.map(f); }
    filter(f) { return this._results.filter(f); }
    find(f) { return this._results.find(f); }
    forEach(f) { this._results.forEach(f); }
    some(f) { return this._results.some(f); }
    reduce(f, i) { return this._results.reduce(f, i); }
    toString() { return this._results.toString(); }
    reset(list) { this._results = flatten(list); this.dirty = false; }
    notifyOnChanges() { this.changes.next(this); }
    destroy() { this.changes.complete(); }
    [Symbol.iterator]() { return this._results[Symbol.iterator](); }
  }

  class EventEmitter extends rx.Subject {
    constructor(isAsync) { super(); this.__isAsync = !!isAsync; }
    emit(value) { if (this.__isAsync) setTimeout(() => super.next(value), 0); else super.next(value); }
  }

  /* ==================================================================== zone + change detection scheduling */

  const nativeSetTimeout = G.setTimeout ? G.setTimeout.bind(G) : null;
  const nativeThen = G.Promise.prototype.then;
  const nativeAddEL = G.EventTarget ? G.EventTarget.prototype.addEventListener : null;
  const nativeRemoveEL = G.EventTarget ? G.EventTarget.prototype.removeEventListener : null;
  const zone = { outside: 0 };
  let cdRunning = false, cdAgain = false, microScheduled = false, macroScheduled = false, zonePatched = false;
  const pendingEffects = new Set();

  function requestTick() {
    if (apps.length === 0 && pendingEffects.size === 0) return;
    if (cdRunning) { cdAgain = true; return; }
    if (zone.outside > 0) return;
    if (!microScheduled) {
      microScheduled = true;
      nativeThen.call(Promise.resolve(), () => { if (microScheduled) { microScheduled = false; tick(); } });
    }
    if (!macroScheduled && nativeSetTimeout) {
      macroScheduled = true;
      nativeSetTimeout(() => { macroScheduled = false; tick(); }, 0);
    }
  }
  function requestMicro() {
    if (microScheduled || cdRunning) return;
    microScheduled = true;
    nativeThen.call(Promise.resolve(), () => { if (microScheduled) { microScheduled = false; tick(); } });
  }
  function flushEffects() {
    let n = 0;
    while (pendingEffects.size && n++ < 100) {
      const list = [...pendingEffects];
      pendingEffects.clear();
      list.forEach((e) => e.run());
    }
  }
  function tick() {
    if (cdRunning) { cdAgain = true; return; }
    microScheduled = false;
    cdRunning = true;
    try {
      let guard = 0;
      do {
        cdAgain = false;
        flushEffects();
        for (const a of apps.slice()) {
          if (a.destroyed || !a.view) continue;
          try { a.view.update(); } catch (e) { report(e); }
        }
      } while (cdAgain && ++guard < 5);
    } finally { cdRunning = false; }
    if (zoneInst && zoneInst.onStable.observers.length) { try { zoneInst.onMicrotaskEmpty.emit(null); zoneInst.onStable.emit(null); } catch (e) { report(e); } }
  }

  function installZone() {
    if (zonePatched) return;
    zonePatched = true;
    const wrapTask = (fn) => {
      const outside = zone.outside;
      return function () {
        const prev = zone.outside;
        zone.outside = outside;
        try { return fn.apply(this, arguments); }
        finally { zone.outside = prev; if (!outside) requestTick(); }
      };
    };
    ['setTimeout', 'setInterval', 'requestAnimationFrame'].forEach((name) => {
      const orig = G[name];
      if (!isFn(orig)) return;
      G[name] = function (fn) {
        const args = Array.prototype.slice.call(arguments);
        if (isFn(fn)) args[0] = wrapTask(fn);
        return orig.apply(G, args);
      };
    });
    const pp = G.Promise.prototype;
    const then = pp.then;
    pp.then = function (a, b) { return then.call(this, isFn(a) ? wrapTask(a) : a, isFn(b) ? wrapTask(b) : b); };
    if (nativeAddEL) {
      const ET = G.EventTarget.prototype;
      const inMap = new WeakMap(), outMap = new WeakMap();
      const wrapEvt = (l) => {
        const outside = zone.outside > 0;
        const map = outside ? outMap : inMap;
        let w = map.get(l);
        if (!w) {
          const after = () => { if (!outside && !cdRunning) tick(); };
          w = isFn(l)
            ? function () { try { return l.apply(this, arguments); } finally { after(); } }
            : { handleEvent(ev) { try { return l.handleEvent(ev); } finally { after(); } } };
          map.set(l, w);
        }
        return w;
      };
      ET.addEventListener = function (type, l, o) { return nativeAddEL.call(this, type, l && (isFn(l) || isFn(l.handleEvent)) ? wrapEvt(l) : l, o); };
      ET.removeEventListener = function (type, l, o) {
        if (l && (isFn(l) || isFn(l.handleEvent))) { nativeRemoveEL.call(this, type, inMap.get(l) || l, o); nativeRemoveEL.call(this, type, outMap.get(l) || l, o); } else nativeRemoveEL.call(this, type, l, o);
      };
    }
    if (isFn(G.fetch)) {
      const f = G.fetch;
      G.fetch = function () {
        const p = f.apply(G, arguments);
        const t = () => requestTick();
        try { nativeThen.call(p, t, t); } catch (e) { /* ignore */ }
        return p;
      };
    }
  }
  pg.hooks.beforeRun.push(installZone);

  let zoneInst = null;
  class NgZone {
    constructor() {
      this.onStable = new EventEmitter(); this.onMicrotaskEmpty = new EventEmitter(); this.onUnstable = new EventEmitter(); this.onError = new EventEmitter();
      this.isStable = true; this.hasPendingMicrotasks = false; this.hasPendingMacrotasks = false;
    }
    run(fn, thisArg, args) {
      const prev = zone.outside; zone.outside = 0;
      try { return fn.apply(thisArg, args || []); } finally { zone.outside = prev; if (!prev) tick(); }
    }
    runGuarded(fn, thisArg, args) { return this.run(fn, thisArg, args); }
    runTask(fn, thisArg, args) { return this.run(fn, thisArg, args); }
    runOutsideAngular(fn) { zone.outside++; try { return fn(); } finally { zone.outside--; } }
    static isInAngularZone() { return zone.outside === 0; }
    static assertInAngularZone() { if (zone.outside !== 0) throw new Error('Expected to be in Angular Zone, but it is not!'); }
    static assertNotInAngularZone() { if (zone.outside === 0) throw new Error('Expected to not be in Angular Zone, but it is!'); }
  }
  function getZone() { return zoneInst || (zoneInst = new NgZone()); }

  class ApplicationRef {
    constructor() { this.components = []; this.isStable = new rx.BehaviorSubject(true); this._views = []; }
    get viewCount() { return this._views.length; }
    tick() { tick(); }
    attachView(v) { this._views.push(v); }
    detachView(v) { const i = this._views.indexOf(v); if (i >= 0) this._views.splice(i, 1); }
    onDestroy(cb) { const a = apps.find((x) => x.appRef === this); if (a) a.destroyers.push(cb); }
  }

  /* ==================================================================== signals */

  const SIGNAL = Symbol('SIGNAL');
  let activeConsumer = null, writeForbidden = false;
  const track = (node) => { if (activeConsumer && activeConsumer !== node) { node.consumers.add(activeConsumer); activeConsumer.sources.add(node); } };
  const notify = (node) => { [...node.consumers].forEach((c) => c.onDirty()); };
  const unlink = (node) => { node.sources.forEach((s) => s.consumers.delete(node)); node.sources.clear(); };

  function signal(initial, opts) {
    const node = { value: initial, consumers: new Set(), sources: new Set(), equal: (opts && opts.equal) || Object.is };
    const sig = function () { track(node); return node.value; };
    sig.set = (v) => {
      if (writeForbidden) throw ngError('NG0600', 'Writing to signals is not allowed in a `computed` or an `effect` by default. Use `allowSignalWrites` in the `CreateEffectOptions` to enable this inside effects.');
      if (node.equal(node.value, v)) return;
      node.value = v; notify(node); requestTick();
    };
    sig.update = (fn) => sig.set(fn(node.value));
    sig.mutate = (fn) => { fn(node.value); notify(node); requestTick(); };
    sig.asReadonly = () => { const r = function () { return sig(); }; r[SIGNAL] = node; return r; };
    sig[SIGNAL] = node;
    return sig;
  }
  function computed(fn, opts) {
    const node = {
      value: undefined, dirty: true, computing: false, consumers: new Set(), sources: new Set(),
      equal: (opts && opts.equal) || Object.is,
      onDirty() { if (!node.dirty) { node.dirty = true; notify(node); } }
    };
    const c = function () {
      track(node);
      if (node.dirty) {
        if (node.computing) throw new Error('Detected cycle in computations.');
        unlink(node);
        const prev = activeConsumer, pw = writeForbidden;
        activeConsumer = node; writeForbidden = true; node.computing = true;
        try { node.value = fn(); node.dirty = false; } finally { activeConsumer = prev; writeForbidden = pw; node.computing = false; }
      }
      return node.value;
    };
    c[SIGNAL] = node;
    return c;
  }
  function effect(fn, opts) {
    const node = { sources: new Set(), consumers: new Set(), cleanup: null, destroyed: false, allowWrites: !!(opts && opts.allowSignalWrites) };
    node.onDirty = () => { if (!node.destroyed) { pendingEffects.add(node); requestMicro(); } };
    node.run = () => {
      if (node.destroyed) return;
      if (node.cleanup) { const c = node.cleanup; node.cleanup = null; try { c(); } catch (e) { report(e); } }
      unlink(node);
      const prev = activeConsumer, pw = writeForbidden;
      activeConsumer = node; writeForbidden = !node.allowWrites;
      try { fn((cb) => { node.cleanup = cb; }); } catch (e) { report(e); }
      finally { activeConsumer = prev; writeForbidden = pw; }
    };
    pendingEffects.add(node);
    requestMicro();
    const ref = { destroy() { node.destroyed = true; pendingEffects.delete(node); unlink(node); if (node.cleanup) { const c = node.cleanup; node.cleanup = null; try { c(); } catch (e) { report(e); } } } };
    const owner = opts && opts.manualCleanup ? null : currentInj && currentInj.owner;
    if (owner) owner.destroyers.push(() => ref.destroy());
    return ref;
  }
  function untracked(fn) { const prev = activeConsumer; activeConsumer = null; try { return fn(); } finally { activeConsumer = prev; } }
  const isSignal = (v) => isFn(v) && v[SIGNAL] !== undefined;

  function toSignal(source, opts) {
    const hasInit = !!opts && 'initialValue' in opts;
    const state = signal({ kind: hasInit ? 1 : 0, value: hasInit ? opts.initialValue : undefined });
    const sub = source.subscribe({
      next: (v) => state.set({ kind: 1, value: v }),
      error: (e) => state.set({ kind: 2, error: e })
    });
    const owner = currentInj && currentInj.owner;
    if (owner) owner.destroyers.push(() => sub.unsubscribe());
    return computed(() => {
      const st = state();
      if (st.kind === 2) throw st.error;
      return st.value;
    });
  }
  function toObservable(sig) {
    const subj = new rx.ReplaySubject(1);
    const ref = effect(() => { subj.next(sig()); }, { allowSignalWrites: true });
    const inj = currentInj && currentInj.owner;
    if (inj) inj.destroyers.push(() => { ref.destroy(); subj.complete(); });
    return subj.asObservable();
  }
  function takeUntilDestroyed(destroyRef) {
    if (!destroyRef) {
      if (!currentInj) throw ngError('NG0203', 'takeUntilDestroyed() can only be used in an injection context such as a constructor, or you must pass a DestroyRef.');
      destroyRef = currentInj.get(DestroyRef);
    }
    const subj = new rx.Subject();
    destroyRef.onDestroy(() => { subj.next(); subj.complete(); });
    return (source) => source.pipe(rx.operators.takeUntil(subj));
  }

  /* ==================================================================== template expressions */
  /* Real tokenizer + Pratt-style parser + closure compiler. No eval / new Function. */

  const EOF = { t: 'eof', v: '', p: 0 };
  const OPS3 = ['===', '!=='];
  const OPS2 = ['==', '!=', '<=', '>=', '&&', '||', '??', '?.'];
  const ESC = { n: '\n', t: '\t', r: '\r', b: '\b', f: '\f', v: '\v', '0': '\0' };

  function lex(src) {
    const out = [];
    let i = 0;
    const n = src.length;
    const fail = (m) => { throw new Error('Lexer Error: ' + m + ' at column ' + (i + 1) + ' in expression [' + src + ']'); };
    while (i < n) {
      const c = src[i];
      if (/\s/.test(c)) { i++; continue; }
      if (/[A-Za-z_$]/.test(c)) {
        let j = i + 1;
        while (j < n && /[\w$]/.test(src[j])) j++;
        out.push({ t: 'id', v: src.slice(i, j), p: i }); i = j; continue;
      }
      if (/[0-9]/.test(c) || (c === '.' && /[0-9]/.test(src[i + 1] || ''))) {
        const m = /^(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?/.exec(src.slice(i));
        out.push({ t: 'num', v: parseFloat(m[0]), p: i }); i += m[0].length; continue;
      }
      if (c === '"' || c === "'") {
        let j = i + 1, s = '';
        for (;;) {
          if (j >= n) fail('Unterminated quote');
          const d = src[j];
          if (d === c) break;
          if (d === '\\') {
            const e = src[j + 1];
            if (e === 'u') { s += String.fromCharCode(parseInt(src.slice(j + 2, j + 6), 16)); j += 6; continue; }
            s += hasOwn(ESC, e) ? ESC[e] : e; j += 2; continue;
          }
          s += d; j++;
        }
        out.push({ t: 'str', v: s, p: i }); i = j + 1; continue;
      }
      const three = src.substr(i, 3), two = src.substr(i, 2);
      if (OPS3.indexOf(three) >= 0) { out.push({ t: 'op', v: three, p: i }); i += 3; continue; }
      if (OPS2.indexOf(two) >= 0 && !(two === '?.' && /[0-9]/.test(src[i + 2] || ''))) { out.push({ t: 'op', v: two, p: i }); i += 2; continue; }
      if ('+-*/%!<>=?:.,;()[]{}|'.indexOf(c) >= 0) { out.push({ t: 'op', v: c, p: i }); i++; continue; }
      fail('Unexpected character [' + c + ']');
    }
    out.push({ t: 'eof', v: '', p: n });
    return out;
  }

  const PREC = { '||': 1, '&&': 2, '??': 3, '==': 4, '!=': 4, '===': 4, '!==': 4, '<': 5, '>': 5, '<=': 5, '>=': 5, '+': 6, '-': 6, '*': 7, '/': 7, '%': 7 };

  class Parser {
    constructor(src) { this.src = src; this.toks = lex(src); this.i = 0; }
    peek(o) { return this.toks[this.i + (o || 0)] || EOF; }
    isOp(v, o) { const t = this.peek(o); return t.t === 'op' && t.v === v; }
    isId(v) { const t = this.peek(); return t.t === 'id' && t.v === v; }
    eat(v) { if (this.isOp(v)) { this.i++; return true; } return false; }
    expect(v) { if (!this.eat(v)) this.fail('Missing expected ' + v); }
    fail(msg) { throw new Error('Parser Error: ' + msg + ' at column ' + (this.peek().p + 1) + ' in [' + this.src + ']'); }
    done() { return this.peek().t === 'eof'; }
    ident() { const t = this.peek(); if (t.t !== 'id') this.fail('Unexpected token ' + (t.v === '' ? 'end of input' : t.v) + ', expected identifier'); this.i++; return t.v; }

    parsePipe() {
      let e = this.parseTernary();
      while (this.isOp('|')) {
        this.i++;
        const name = this.ident();
        const args = [];
        while (this.eat(':')) args.push(this.parseTernary());
        e = { k: 'pipe', e, name, args };
      }
      return e;
    }
    parseTernary() {
      const c = this.parseBinary(1);
      if (this.isOp('?')) {
        this.i++;
        const a = this.parsePipe();
        this.expect(':');
        const b = this.parsePipe();
        return { k: 'cond', c, a, b };
      }
      if (this.isOp('=')) {
        if (c.k !== 'id' && c.k !== 'member' && c.k !== 'index') this.fail('Unexpected token =');
        this.i++;
        return { k: 'assign', target: c, value: this.parseTernary() };
      }
      return c;
    }
    parseBinary(min) {
      let l = this.parseUnary();
      for (;;) {
        const t = this.peek();
        if (t.t !== 'op') break;
        const p = PREC[t.v];
        if (!p || p < min) break;
        this.i++;
        const r = this.parseBinary(p + 1);
        l = { k: 'bin', op: t.v, l, r };
      }
      return l;
    }
    parseUnary() {
      const t = this.peek();
      if (t.t === 'op' && (t.v === '!' || t.v === '-' || t.v === '+')) { this.i++; return { k: 'unary', op: t.v, e: this.parseUnary() }; }
      if (t.t === 'id' && t.v === 'typeof') { this.i++; return { k: 'unary', op: 'typeof', e: this.parseUnary() }; }
      return this.parseChain();
    }
    parseChain() {
      let e = this.parsePrimary();
      for (;;) {
        if (this.eat('.')) { e = { k: 'member', obj: e, name: this.ident(), safe: false }; continue; }
        if (this.isOp('?.')) {
          this.i++;
          if (this.isOp('(')) { this.i++; e = { k: 'call', fn: e, args: this.parseArgs(), safe: true }; continue; }
          if (this.eat('[')) { const key = this.parsePipe(); this.expect(']'); e = { k: 'index', obj: e, key, safe: true }; continue; }
          e = { k: 'member', obj: e, name: this.ident(), safe: true }; continue;
        }
        if (this.eat('[')) { const key = this.parsePipe(); this.expect(']'); e = { k: 'index', obj: e, key, safe: false }; continue; }
        if (this.eat('(')) { e = { k: 'call', fn: e, args: this.parseArgs(), safe: false }; continue; }
        if (this.isOp('!') ) { this.i++; e = { k: 'nonnull', e }; continue; }
        break;
      }
      return e;
    }
    parseArgs() {
      const args = [];
      if (!this.isOp(')')) { do { args.push(this.parsePipe()); } while (this.eat(',')); }
      this.expect(')');
      return args;
    }
    parsePrimary() {
      const t = this.peek();
      if (t.t === 'num' || t.t === 'str') { this.i++; return { k: 'lit', v: t.v }; }
      if (t.t === 'id') {
        this.i++;
        switch (t.v) {
          case 'true': return { k: 'lit', v: true };
          case 'false': return { k: 'lit', v: false };
          case 'null': return { k: 'lit', v: null };
          case 'undefined': return { k: 'lit', v: undefined };
          case 'this': return { k: 'this' };
          default: return { k: 'id', name: t.v };
        }
      }
      if (t.t === 'op') {
        if (t.v === '(') { this.i++; const e = this.parsePipe(); this.expect(')'); return e; }
        if (t.v === '[') {
          this.i++;
          const items = [];
          if (!this.isOp(']')) { do { if (this.isOp(']')) break; items.push(this.parsePipe()); } while (this.eat(',')); }
          this.expect(']');
          return { k: 'arr', items };
        }
        if (t.v === '{') {
          this.i++;
          const props = [];
          if (!this.isOp('}')) {
            do {
              if (this.isOp('}')) break;
              const kt = this.peek();
              if (kt.t !== 'id' && kt.t !== 'str' && kt.t !== 'num') this.fail('Unexpected token ' + kt.v + ', expected identifier, keyword, or string');
              this.i++;
              const key = String(kt.v);
              if (this.eat(':')) props.push({ key, value: this.parsePipe() });
              else if (kt.t === 'id') props.push({ key, value: { k: 'id', name: key } });
              else this.fail('Missing expected :');
            } while (this.eat(','));
          }
          this.expect('}');
          return { k: 'obj', props };
        }
      }
      this.fail('Unexpected token ' + (t.t === 'eof' ? 'end of expression' : t.v));
    }

    /* microsyntax of structural directives: "let x of xs; index as i; trackBy: fn" */
    parseMicro(dir) {
      const inputs = [], vars = [];
      const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
      if (!this.done() && !this.isId('let')) {
        inputs.push({ name: dir, expr: this.parsePipe() });
        if (this.isId('as')) { this.i++; vars.push({ name: this.ident(), key: dir }); }
      }
      while (!this.done()) {
        if (this.eat(';') || this.eat(',')) continue;
        if (this.isId('let')) {
          this.i++;
          const name = this.ident();
          let key = '$implicit';
          if (this.eat('=')) key = this.ident();
          vars.push({ name, key });
          continue;
        }
        const key = this.ident();
        this.eat(':');
        if (this.isId('as')) { this.i++; vars.push({ name: this.ident(), key }); continue; }
        const input = dir + cap(key);
        inputs.push({ name: input, expr: this.parsePipe() });
        if (this.isId('as')) { this.i++; vars.push({ name: this.ident(), key: input }); }
      }
      return { inputs, vars };
    }
  }

  const SHORT = Symbol('short-circuit');
  const unshort = (f) => (env) => { const v = f(env); return v === SHORT ? undefined : v; };
  function describe(a) {
    if (a.k === 'id') return '_ctx.' + a.name;
    if (a.k === 'this') return '_ctx';
    if (a.k === 'member') return describe(a.obj) + '.' + a.name;
    if (a.k === 'index') return describe(a.obj) + '[...]';
    if (a.k === 'call') return describe(a.fn) + '(...)';
    return 'expression';
  }
  const sameList = (a, b) => { if (a.length !== b.length) return false; for (let i = 0; i < a.length; i++) if (!Object.is(a[i], b[i])) return false; return true; };

  /** compile AST to (env) => value. env = { ctx, vars, view } */
  function C(a, info, chain) {
    switch (a.k) {
      case 'lit': { const v = a.v; return () => v; }
      case 'this': return (env) => env.ctx;
      case 'id': { const n = a.name; return (env) => { const v = env.vars; return n in v ? v[n] : env.ctx[n]; }; }
      case 'nonnull': return C(a.e, info, chain);
      case 'member': {
        const o = C(a.obj, info, true), n = a.name, safe = a.safe;
        const f = (env) => { const ov = o(env); if (ov === SHORT) return SHORT; if (safe && (ov === null || ov === undefined)) return SHORT; return ov[n]; };
        return chain ? f : unshort(f);
      }
      case 'index': {
        const o = C(a.obj, info, true), k = C(a.key, info), safe = a.safe;
        const f = (env) => { const ov = o(env); if (ov === SHORT) return SHORT; if (safe && (ov === null || ov === undefined)) return SHORT; return ov[k(env)]; };
        return chain ? f : unshort(f);
      }
      case 'call': {
        const args = a.args.map((x) => C(x, info));
        const cal = a.fn, safeCall = a.safe;
        const text = describe(cal);
        const callIt = (fn, self, env) => {
          if (safeCall && (fn === null || fn === undefined)) return SHORT;
          if (!isFn(fn)) throw new TypeError(text + ' is not a function');
          return fn.apply(self, args.map((g) => g(env)));
        };
        let f;
        if (cal.k === 'member' || cal.k === 'index') {
          const recv = C(cal.obj, info, true), kf = cal.k === 'index' ? C(cal.key, info) : null, nm = cal.name, rsafe = cal.safe;
          f = (env) => {
            const r = recv(env);
            if (r === SHORT) return SHORT;
            if (rsafe && (r === null || r === undefined)) return SHORT;
            return callIt(r[kf ? kf(env) : nm], r, env);
          };
        } else if (cal.k === 'id') {
          const nm = cal.name;
          f = (env) => {
            if (nm === '$any') return args[0](env);
            const v = env.vars;
            if (nm in v) return callIt(v[nm], undefined, env);
            return callIt(env.ctx[nm], env.ctx, env);
          };
        } else {
          const fc = C(cal, info, true);
          f = (env) => { const fn = fc(env); if (fn === SHORT) return SHORT; return callIt(fn, undefined, env); };
        }
        return chain ? f : unshort(f);
      }
      case 'unary': {
        const e = C(a.e, info);
        switch (a.op) {
          case '!': return (env) => !e(env);
          case '-': return (env) => -e(env);
          case '+': return (env) => +e(env);
          default: return (env) => typeof e(env);
        }
      }
      case 'bin': {
        const l = C(a.l, info), r = C(a.r, info);
        switch (a.op) {
          case '&&': return (env) => l(env) && r(env);
          case '||': return (env) => l(env) || r(env);
          case '??': return (env) => { const v = l(env); return v === null || v === undefined ? r(env) : v; };
          case '==': return (env) => l(env) == r(env); // eslint-disable-line eqeqeq
          case '!=': return (env) => l(env) != r(env); // eslint-disable-line eqeqeq
          case '===': return (env) => l(env) === r(env);
          case '!==': return (env) => l(env) !== r(env);
          case '<': return (env) => l(env) < r(env);
          case '>': return (env) => l(env) > r(env);
          case '<=': return (env) => l(env) <= r(env);
          case '>=': return (env) => l(env) >= r(env);
          case '+': return (env) => l(env) + r(env);
          case '-': return (env) => l(env) - r(env);
          case '*': return (env) => l(env) * r(env);
          case '/': return (env) => l(env) / r(env);
          default: return (env) => l(env) % r(env);
        }
      }
      case 'cond': { const c = C(a.c, info), x = C(a.a, info), y = C(a.b, info); return (env) => (c(env) ? x(env) : y(env)); }
      case 'assign': {
        const val = C(a.value, info), t = a.target;
        if (t.k === 'id') { const n = t.name; return (env) => { const v = val(env); env.ctx[n] = v; return v; }; }
        const o = C(t.obj, info);
        if (t.k === 'member') { const n = t.name; return (env) => { const ov = o(env); const v = val(env); ov[n] = v; return v; }; }
        const k = C(t.key, info);
        return (env) => { const ov = o(env); const kv = k(env); const v = val(env); ov[kv] = v; return v; };
      }
      case 'arr': { const items = a.items.map((x) => C(x, info)); return (env) => items.map((g) => g(env)); }
      case 'obj': {
        const props = a.props.map((p) => ({ key: p.key, g: C(p.value, info) }));
        return (env) => { const o = {}; for (const p of props) o[p.key] = p.g(env); return o; };
      }
      case 'chain': { const s = a.stmts.map((x) => C(x, info)); return (env) => { let v; for (const g of s) v = g(env); return v; }; }
      case 'pipe': {
        const input = C(a.e, info), args = a.args.map((x) => C(x, info)), slot = { name: a.name };
        if (info && info.pipes) info.pipes.add(a.name);
        return (env) => {
          const view = env.view;
          let st = view.pipeSlots.get(slot);
          if (!st) { st = createPipe(view, a.name); view.pipeSlots.set(slot, st); }
          const iv = input(env), av = args.map((g) => g(env));
          if (st.pure && st.has && Object.is(st.lastIn, iv) && sameList(st.lastArgs, av)) return st.result;
          st.result = st.inst.transform(iv, ...av);
          st.has = true; st.lastIn = iv; st.lastArgs = av;
          return st.result;
        };
      }
      default: throw new Error('Unsupported expression node ' + a.k);
    }
  }
  function compileBinding(src, info) {
    const p = new Parser(src);
    if (p.done()) return () => undefined;
    const ast = p.parsePipe();
    if (!p.done()) p.fail('Unexpected token ' + p.peek().v);
    return C(ast, info);
  }
  function compileAction(src, info) {
    const p = new Parser(src);
    const stmts = [];
    while (!p.done()) {
      if (p.eat(';')) continue;
      stmts.push(p.parseTernary());
      if (!p.done() && !p.isOp(';')) p.fail('Unexpected token ' + p.peek().v);
    }
    if (!stmts.length) return () => undefined;
    return C({ k: 'chain', stmts }, info);
  }
  function splitInterp(text) {
    const parts = [], exprs = [];
    let i = 0, last = 0;
    for (;;) {
      const s = text.indexOf('{{', i);
      if (s < 0) break;
      let j = s + 2, q = null;
      for (; j < text.length; j++) {
        const c = text[j];
        if (q) { if (c === '\\') j++; else if (c === q) q = null; }
        else if (c === "'" || c === '"') q = c;
        else if (c === '}' && text[j + 1] === '}') break;
      }
      if (j >= text.length) break;
      parts.push(text.slice(last, s)); exprs.push(text.slice(s + 2, j));
      last = j + 2; i = last;
    }
    if (!exprs.length) return null;
    parts.push(text.slice(last));
    return { parts, exprs };
  }
  const toText = (v) => (v === null || v === undefined ? '' : typeof v === 'string' ? v : String(v));

  /* ==================================================================== selectors, html parser, css scoping */

  function parseSelector(text) {
    return String(text || '').split(/,(?![^()]*\))/).map((s) => parseSimpleSel(s.trim())).filter((s) => s.tag !== undefined);
  }
  function parseSimpleSel(s) {
    const sel = { tag: null, classes: [], attrs: [], nots: [] };
    if (!s) { sel.tag = undefined; return sel; }
    let i = 0;
    while (i < s.length) {
      const c = s[i];
      if (c === '[') {
        const j = s.indexOf(']', i);
        const m = /^([^=~|^$*\s]+)(?:\s*[~|^$*]?=\s*(?:"([^"]*)"|'([^']*)'|(.*)))?$/.exec(s.slice(i + 1, j).trim());
        if (m) sel.attrs.push({ n: m[1], v: m[2] !== undefined ? m[2] : m[3] !== undefined ? m[3] : m[4] !== undefined ? m[4] : null });
        i = j + 1;
      } else if (c === '.') {
        const m = /^[\w-]+/.exec(s.slice(i + 1)); sel.classes.push(m[0]); i += 1 + m[0].length;
      } else if (c === ':' && s.startsWith(':not(', i)) {
        let depth = 1, j = i + 5;
        while (j < s.length && depth) { if (s[j] === '(') depth++; else if (s[j] === ')') depth--; j++; }
        sel.nots.push(parseSimpleSel(s.slice(i + 5, j - 1))); i = j;
      } else if (c === '*') i++;
      else {
        const m = /^[\w-]+/.exec(s.slice(i));
        if (!m) { i++; continue; }
        sel.tag = m[0]; i += m[0].length;
      }
    }
    return sel;
  }
  function selMatch(sel, info) {
    if (sel.tag && sel.tag.toLowerCase() !== info.tag) return false;
    for (const c of sel.classes) if (!info.classes.has(c)) return false;
    for (const a of sel.attrs) {
      if (!info.attrs.has(a.n)) return false;
      if (a.v !== null && info.attrs.get(a.n) !== a.v) return false;
    }
    for (const n of sel.nots) if (selMatch(n, info)) return false;
    return true;
  }
  function domInfo(node) {
    if (node.__pgSel) return node.__pgSel;
    const attrs = new Map();
    (node.getAttributeNames ? node.getAttributeNames() : []).forEach((n) => attrs.set(n, node.getAttribute(n)));
    return { tag: String(node.localName || '').toLowerCase(), attrs, classes: new Set(node.classList ? [...node.classList] : []) };
  }

  const VOID = new Set('area base br col embed hr img input link meta param source track wbr'.split(' '));
  const AUTOCLOSE = { li: ['li'], dt: ['dt', 'dd'], dd: ['dt', 'dd'], tr: ['tr'], td: ['td', 'th'], th: ['td', 'th'], option: ['option'], optgroup: ['optgroup'] };
  const P_CLOSERS = new Set('address article aside blockquote div dl fieldset footer form h1 h2 h3 h4 h5 h6 header hr main nav ol p pre section table ul'.split(' '));

  function parseHtml(src) {
    const root = { type: 'root', tag: '#root', children: [] };
    const stack = [root];
    const n = src.length;
    let i = 0;
    const top = () => stack[stack.length - 1];
    const addText = (t) => { if (t) top().children.push({ type: 'text', text: t }); };
    const reEnd = /<\/\s*([A-Za-z][^\s>]*)\s*>/y;
    const reName = /[A-Za-z][^\s/>]*/y;
    const reAttr = /[^\s=/>"']+/y;
    const reUnq = /[^\s>]+/y;
    while (i < n) {
      if (src.startsWith('<!--', i)) { const j = src.indexOf('-->', i + 4); i = j < 0 ? n : j + 3; continue; }
      if (src[i] === '<' && src[i + 1] === '/') {
        reEnd.lastIndex = i;
        const m = reEnd.exec(src);
        if (m) {
          const name = m[1].toLowerCase();
          for (let k = stack.length - 1; k > 0; k--) if (stack[k].tag.toLowerCase() === name) { stack.length = k; break; }
          i += m[0].length; continue;
        }
      }
      if (src[i] === '<' && /[A-Za-z]/.test(src[i + 1] || '')) {
        reName.lastIndex = i + 1;
        const tag = reName.exec(src)[0];
        let p = reName.lastIndex;
        const attrs = [];
        let selfClose = false;
        for (;;) {
          while (p < n && /\s/.test(src[p])) p++;
          if (p >= n) break;
          if (src[p] === '>') { p++; break; }
          if (src[p] === '/' && src[p + 1] === '>') { selfClose = true; p += 2; break; }
          if (src[p] === '/') { p++; continue; }
          reAttr.lastIndex = p;
          const m = reAttr.exec(src);
          if (!m) { p++; continue; }
          const name = m[0];
          p = reAttr.lastIndex;
          let q = p;
          while (q < n && /\s/.test(src[q])) q++;
          let value = null;
          if (src[q] === '=') {
            q++;
            while (q < n && /\s/.test(src[q])) q++;
            const qc = src[q];
            if (qc === '"' || qc === "'") { let e = src.indexOf(qc, q + 1); if (e < 0) e = n; value = src.slice(q + 1, e); p = e + 1; }
            else { reUnq.lastIndex = q; const um = reUnq.exec(src); value = um ? um[0] : ''; p = q + value.length; }
          }
          attrs.push({ name, value });
        }
        const lower = tag.toLowerCase();
        while (top().tag !== '#root' && AUTOCLOSE[top().tag.toLowerCase()] && AUTOCLOSE[top().tag.toLowerCase()].indexOf(lower) >= 0) stack.pop();
        if (top().tag.toLowerCase() === 'p' && P_CLOSERS.has(lower)) stack.pop();
        const el = { type: 'el', tag, attrs, children: [] };
        top().children.push(el);
        i = p;
        if (lower === 'style' || lower === 'script') {
          const re = new RegExp('</' + lower + '\\s*>', 'i');
          const rest = src.slice(i);
          const m = re.exec(rest);
          const body = m ? rest.slice(0, m.index) : rest;
          if (body) el.children.push({ type: 'text', text: body });
          i += m ? m.index + m[0].length : rest.length;
        } else if (!selfClose && !VOID.has(lower)) stack.push(el);
        continue;
      }
      let j = i + 1;
      while (j < n) {
        if (src[j] === '<' && (src.startsWith('<!--', j) || /[A-Za-z/]/.test(src[j + 1] || ''))) break;
        if (src[j] === '{' && src[j + 1] === '{') { const k = src.indexOf('}}', j + 2); if (k >= 0) { j = k + 2; continue; } }
        j++;
      }
      addText(src.slice(i, j));
      i = j;
    }
    return root;
  }

  let decoder = null;
  function decodeEntities(s) {
    if (s.indexOf('&') < 0) return s;
    decoder = decoder || G.document.createElement('textarea');
    decoder.innerHTML = s.replace(/</g, '&lt;');
    return decoder.value;
  }

  /* css scoping (emulated view encapsulation) */
  function scopeCss(css, cid) {
    const host = '[_nghost-' + cid + ']', cont = '[_ngcontent-' + cid + ']';
    css = css.replace(/\/\*[\s\S]*?\*\//g, '');
    const scopeCompound = (c) => {
      if (!c || c.indexOf('_nghost-') >= 0) return c;
      let depth = 0, idx = -1;
      for (let i = 0; i < c.length; i++) {
        const ch = c[i];
        if (ch === '(' || ch === '[') depth++; else if (ch === ')' || ch === ']') depth--;
        else if (ch === ':' && depth === 0) { idx = i; break; }
      }
      return idx < 0 ? c + cont : c.slice(0, idx) + cont + c.slice(idx);
    };
    const scopeSelector = (sel) => {
      sel = sel.trim();
      if (!sel) return sel;
      let head = sel, tail = '';
      const dm = /(::ng-deep|\/deep\/|>>>)/.exec(sel);
      if (dm) { head = sel.slice(0, dm.index); tail = ' ' + sel.slice(dm.index + dm[0].length).trim(); }
      let alts = [head];
      const hc = /:host-context\(([^)]*)\)/.exec(head);
      if (hc) { const post = head.slice(hc.index + hc[0].length); alts = [hc[1] + host + post, hc[1] + ' ' + host + post]; }
      return alts.map((a) => {
        a = a.replace(/:host\(([^)]*)\)/g, (m, inner) => host + inner).replace(/:host/g, host);
        const parts = a.split(/(\s*[>+~]\s*|\s+)/);
        return parts.map((p, i) => (i % 2 ? p : scopeCompound(p))).join('') + tail;
      }).join(', ');
    };
    const block = (text) => {
      let out = '', i = 0;
      while (i < text.length) {
        let m;
        while ((m = /^\s*@(?:import|charset|namespace)[^;{]*;/.exec(text.slice(i)))) { out += m[0]; i += m[0].length; }
        const open = text.indexOf('{', i);
        if (open < 0) { out += text.slice(i); break; }
        const header = text.slice(i, open).trim();
        let depth = 1, j = open + 1;
        while (j < text.length && depth) { if (text[j] === '{') depth++; else if (text[j] === '}') depth--; j++; }
        const body = text.slice(open + 1, j - 1);
        if (header[0] === '@') out += /^@(media|supports|document|layer|container)/.test(header) ? header + '{' + block(body) + '}' : header + '{' + body + '}';
        else out += header.split(/,(?![^()]*\))/).map(scopeSelector).join(', ') + '{' + body + '}';
        i = j;
      }
      return out;
    };
    return block(css);
  }

  /* ==================================================================== template compiler (html -> node definitions) */

  const KEY_ALIAS = { esc: 'escape', del: 'delete', up: 'arrowup', down: 'arrowdown', left: 'arrowleft', right: 'arrowright', space: ' ' };
  const SVG_NS = 'http://www.w3.org/2000/svg';

  function compileInterp(sp, info) {
    const fns = sp.exprs.map((e) => compileBinding(e, info));
    const parts = sp.parts;
    return (env) => { let s = parts[0]; for (let i = 0; i < fns.length; i++) s += toText(fns[i](env)) + parts[i + 1]; return s; };
  }

  function compileTemplate(source) {
    const info = { pipes: new Set(), slotSelects: [], styles: [] };
    const tree = parseHtml(source);
    const nodes = transformList(tree.children, info, { pre: false, svg: false });
    return { nodes, pipes: info.pipes, slotSelects: info.slotSelects, styles: info.styles };
  }

  function transformList(list, info, ctx) {
    const out = [];
    for (const n of list) {
      if (n.type === 'text') { out.push(...textDefs(n.text, info, ctx.pre)); continue; }
      const d = transformEl(n, info, ctx);
      if (d) out.push(d);
    }
    return out;
  }
  function textDefs(raw, info, pre) {
    const sp = splitInterp(raw);
    const norm = (s) => { s = decodeEntities(s); return pre ? s : s.replace(/[ \t\r\n\f]+/g, ' '); };
    if (!sp) {
      const t = norm(raw);
      if (!pre && !/[^ ]/.test(t)) return [];
      return t ? [{ t: 5, value: t }] : [];
    }
    return [{ t: 6, parts: sp.parts.map(norm), fn: compileInterp({ parts: sp.parts.map(norm), exprs: sp.exprs }, info) }];
  }

  function parseBindingName(name) {
    if (name.startsWith('attr.')) return { kind: 'attr', name: name.slice(5) };
    if (name.startsWith('class.')) return { kind: 'class', name: name.slice(6) };
    if (name.startsWith('style.')) {
      const rest = name.slice(6), m = /^(.*?)\.([a-z%]+)$/.exec(rest);
      return m ? { kind: 'style', name: m[1], unit: m[2] } : { kind: 'style', name: rest };
    }
    return { kind: 'prop', name };
  }
  function parseOutputName(spec) {
    let target = null, ev = spec;
    const m = /^(window|document|body):(.+)$/.exec(spec);
    if (m) { target = m[1]; ev = m[2]; }
    const parts = ev.split('.');
    const keys = parts.length > 1 && /^key(down|up|press)$/.test(parts[0]) ? parts.slice(1).map((k) => KEY_ALIAS[k.toLowerCase()] || k.toLowerCase()) : [];
    return { raw: spec, event: keys.length ? parts[0] : ev, keys, target };
  }

  function classify(node, info) {
    const o = { attrs: [], inputs: [], outputs: [], refs: [], letVars: [], structural: null, names: new Map(), classes: new Set() };
    const setName = (n, v) => { if (!o.names.has(n)) o.names.set(n, v); };
    for (const a of node.attrs) {
      const n = a.name;
      const v = a.value === null ? '' : decodeEntities(a.value);
      let m;
      if (n[0] === '*') { o.structural = { name: n.slice(1), value: v }; continue; }
      if ((m = /^\[\((.+)\)\]$/.exec(n)) || (m = /^bindon-(.+)$/.exec(n))) {
        const pb = parseBindingName(m[1]);
        o.inputs.push({ name: pb.name, kind: pb.kind, unit: pb.unit, fn: compileBinding(v, info) });
        const out = parseOutputName(m[1] + 'Change');
        out.handler = compileAction(v + ' = $event', info);
        o.outputs.push(out); setName(m[1], ''); setName(m[1] + 'Change', ''); continue;
      }
      if ((m = /^\[(.+)\]$/.exec(n)) || (m = /^bind-(.+)$/.exec(n))) {
        const pb = parseBindingName(m[1]);
        o.inputs.push({ name: pb.name, kind: pb.kind, unit: pb.unit, fn: compileBinding(v, info) });
        if (pb.kind === 'prop') setName(pb.name, ''); continue;
      }
      if ((m = /^\((.+)\)$/.exec(n)) || (m = /^on-(.+)$/.exec(n))) {
        const out = parseOutputName(m[1]);
        out.handler = compileAction(v, info);
        o.outputs.push(out); setName(m[1], ''); continue;
      }
      if (n[0] === '#') { o.refs.push({ name: n.slice(1), exportAs: v }); continue; }
      if (n.startsWith('ref-')) { o.refs.push({ name: n.slice(4), exportAs: v }); continue; }
      if (n.startsWith('let-')) { o.letVars.push({ name: n.slice(4), key: v || '$implicit' }); continue; }
      if (n[0] === '@' || n.startsWith('i18n')) continue;
      const sp = v.indexOf('{{') >= 0 ? splitInterp(v) : null;
      if (sp) { o.inputs.push({ name: n, kind: 'prop', fn: compileInterp(sp, info), interp: true }); setName(n, ''); continue; }
      o.attrs.push([n, v]); o.names.set(n, v);
      if (n === 'class') v.split(/\s+/).filter(Boolean).forEach((c) => o.classes.add(c));
    }
    return o;
  }

  function transformEl(node, info, ctx) {
    const tag = node.tag, lower = tag.toLowerCase();
    if (lower === 'script') return null;
    if (lower === 'style') { node.children.forEach((c) => { if (c.type === 'text') info.styles.push(c.text); }); return null; }
    if (lower === 'ng-content') {
      const sel = node.attrs.find((a) => a.name === 'select');
      const select = sel && sel.value ? sel.value : null;
      info.slotSelects.push(select);
      return { t: 4, select };
    }
    const o = classify(node, info);
    const isTpl = lower === 'ng-template', isCont = lower === 'ng-container';
    const svg = ctx.svg || lower === 'svg';
    const childCtx = { pre: ctx.pre || lower === 'pre' || lower === 'textarea', svg: svg && lower !== 'foreignobject' };
    const nodeInfo = { tag: lower, attrs: o.names, classes: o.classes };
    const def = {
      t: isTpl ? 2 : isCont ? 3 : 1, tag, svg, attrs: o.attrs, inputs: o.inputs, outputs: o.outputs, refs: o.refs, letVars: o.letVars,
      children: transformList(node.children, info, childCtx), nodeInfo, mc: new Map()
    };
    if (!o.structural) return def;
    const p = new Parser(o.structural.value);
    const mic = p.parseMicro(o.structural.name);
    const names = new Map([[o.structural.name, '']]);
    mic.inputs.forEach((i) => names.set(i.name, ''));
    return {
      t: 2, tag: 'ng-template', svg, attrs: [], structural: true,
      inputs: mic.inputs.map((i) => ({ name: i.name, kind: 'prop', fn: C(i.expr, info) })),
      outputs: [], refs: [], letVars: mic.vars, children: [def],
      nodeInfo: { tag: 'ng-template', attrs: names, classes: new Set() }, projInfo: nodeInfo, mc: new Map()
    };
  }

  /* ==================================================================== directive / component info + scopes */

  const dirCache = new WeakMap();
  const scopeCache = new WeakMap();
  const cmpCache = new WeakMap();

  function collectIO(cls, field) {
    const m = new Map();
    for (const k of lineage(cls)) {
      const mm = metaOf(k);
      if (!mm) continue;
      if (mm.def && mm.kind && mm.def[field]) parseIO(mm.def[field]).forEach((x) => m.set(x.prop, { prop: x.prop, alias: x.alias, required: false }));
      mm[field].forEach((x) => m.set(x.prop, x));
    }
    return [...m.values()];
  }
  function dirInfo(cls) {
    let d = dirCache.get(cls);
    if (d) return d;
    const decl = declOf(cls);
    if (!decl || (decl.kind !== 'component' && decl.kind !== 'directive')) return null;
    const def = decl.def;
    d = {
      cls, def, id: ++uid, kind: decl.kind, isComponent: decl.kind === 'component',
      selectors: parseSelector(def.selector || ''),
      inputs: collectIO(cls, 'inputs'), outputs: collectIO(cls, 'outputs'),
      hostBindings: inherited(cls, 'hostBindings'), hostListeners: inherited(cls, 'hostListeners'),
      viewQueries: inherited(cls, 'viewQueries'), contentQueries: inherited(cls, 'contentQueries'),
      exportAs: String(def.exportAs || '').split(',').map((s) => s.trim()).filter(Boolean),
      providers: def.providers || [], viewProviders: def.viewProviders || [], hostCompiled: null
    };
    dirCache.set(cls, d);
    return d;
  }
  function hostSpecs(di) {
    if (di.hostCompiled) return di.hostCompiled;
    const h = { bindings: [], listeners: [], attrs: [] };
    const info = { pipes: new Set() };
    const host = di.def.host || {};
    Object.keys(host).forEach((k) => {
      const v = String(host[k]);
      let m;
      if ((m = /^\[(.+)\]$/.exec(k))) h.bindings.push({ spec: parseBindingName(m[1]), fn: compileBinding(v, info) });
      else if ((m = /^\((.+)\)$/.exec(k))) { const out = parseOutputName(m[1]); out.handler = compileAction(v, info); h.listeners.push(out); }
      else h.attrs.push([k, v]);
    });
    di.hostBindings.forEach((b) => { const prop = b.prop; h.bindings.push({ spec: parseBindingName(b.target), fn: (env) => env.ctx[prop] }); });
    di.hostListeners.forEach((l) => {
      const out = parseOutputName(l.event);
      const args = l.args.map((a) => compileBinding(a, info));
      out.handler = (env) => env.ctx[l.method](...args.map((g) => g(env)));
      h.listeners.push(out);
    });
    di.hostCompiled = h;
    return h;
  }

  function addToScope(item, scope, seen) {
    if (Array.isArray(item)) { item.forEach((i) => addToScope(i, scope, seen)); return; }
    if (item && item.ngModule) item = item.ngModule;
    if (!isFn(item) || seen.has(item)) return;
    seen.add(item);
    const m = metaOf(item);
    if (m && m.ngModule) { flatten(m.ngModule.exports || []).forEach((e) => addToScope(e, scope, seen)); return; }
    const decl = declOf(item);
    if (!decl) return;
    if (decl.kind === 'pipe') { if (decl.def.name) scope.pipes.set(decl.def.name, item); }
    else scope.directives.push(dirInfo(item));
  }
  function getScope(cls) {
    let sc = scopeCache.get(cls);
    if (sc) return sc;
    const decl = declOf(cls);
    sc = { directives: [], pipes: new Map(), schemas: [], standalone: false, modName: '' };
    const seen = new Set();
    if (decl.def.standalone === true) {
      sc.standalone = true;
      sc.schemas = flatten(decl.def.schemas || []);
      addToScope(cls, sc, seen);
      addToScope(decl.def.imports || [], sc, seen);
    } else {
      const mod = declaredIn.get(cls);
      if (!mod) throw new Error("Component '" + cls.name + "' is not part of any NgModule or the module has not been imported into your module. Declare it in an @NgModule, or make it standalone: true.");
      const md = metaOf(mod).ngModule;
      sc.modName = mod.name;
      sc.schemas = flatten(md.schemas || []);
      flatten(md.declarations || []).forEach((x) => addToScope([x], sc, new Set()));
      addToScope(md.imports || [], sc, seen);
    }
    scopeCache.set(cls, sc);
    return sc;
  }
  function matchDirs(d, scope) {
    let r = d.mc.get(scope);
    if (r) return r;
    r = scope.directives.filter((di) => di.selectors.some((s) => selMatch(s, d.nodeInfo)));
    r.sort((a, b) => (b.isComponent ? 1 : 0) - (a.isComponent ? 1 : 0));
    d.mc.set(scope, r);
    return r;
  }

  const loggedNg = new Set();
  function logNg(msg) { if (loggedNg.has(msg)) return; loggedNg.add(msg); try { G.console.error(msg); } catch (e) { /* ignore */ } }

  function getCmpInfo(cls) {
    let ci = cmpCache.get(cls);
    if (ci) return ci;
    const di = dirInfo(cls), def = di.def;
    if (def.templateUrl) throw new Error("Component '" + cls.name + "' uses templateUrl, which is not supported in the playground. Put the HTML in an inline `template` string (a template literal works for multi-line HTML).");
    if (def.styleUrls || def.styleUrl) throw new Error("Component '" + cls.name + "' uses styleUrls, which is not supported in the playground. Use `styles: [`...`]` or the global styles.css tab.");
    const scope = getScope(cls);
    const tpl = compileTemplate(typeof def.template === 'string' ? def.template : '');
    tpl.pipes.forEach((n) => { if (!scope.pipes.has(n)) throw ngError('NG0302', "The pipe '" + n + "' could not be found in the '" + cls.name + "' component!"); });
    const styles = [].concat(def.styles || [], tpl.styles).filter((s) => typeof s === 'string' && s.trim());
    const none = def.encapsulation === ViewEncapsulation.None;
    ci = { cls, scope, nodes: tpl.nodes, slotSelects: tpl.slotSelects, cid: styles.length && !none ? 'c' + (++uid) : null, styles, none, injected: false, name: cls.name };
    cmpCache.set(cls, ci);
    return ci;
  }
  function injectStyles(ci) {
    if (ci.injected || !ci.styles.length) return;
    ci.injected = true;
    const d = G.document;
    const st = d.createElement('style');
    st.setAttribute('data-pg-ng', ci.name);
    st.textContent = ci.styles.map((s) => (ci.none ? s : scopeCss(s, ci.cid))).join('\n');
    (d.head || d.body).appendChild(st);
  }

  /* ==================================================================== views */

  const allNodes = (view, out) => {
    out = out || [];
    for (const n of view.rootNodes) {
      out.push(n);
      const c = n.__pgContainer;
      if (c) for (const v of c.views) allNodes(v, out);
    }
    return out;
  };

  class View {
    constructor(o) {
      this.parent = o.parent || null;
      this.ctx = o.ctx;
      this.vars = o.vars;
      this.injector = o.injector;
      this.scope = o.scope;
      this.cmp = o.cmp || null;
      this.context = o.context || null;
      this.env = { ctx: o.ctx, vars: o.vars, view: this };
      this.ops = []; this.containers = []; this.childComps = []; this.contentHooks = []; this.viewHooks = []; this.destroyers = []; this.records = [];
      this.rootNodes = []; this.pipeSlots = new Map(); this.letVars = [];
      this.destroyed = false; this.detached = false; this.container = null; this.content = null; this.recSink = null; this.queries = null; this.isComp = !!o.isComp;
    }
    setCtx(c) { this.ctx = c; this.env.ctx = c; }
    applyLets() { for (const lv of this.letVars) this.vars[lv.name] = this.context ? this.context[lv.key] : undefined; }
    update() {
      if (this.destroyed || this.detached) return;
      if (this.letVars.length) this.applyLets();
      for (const op of this.ops) op();
      for (const c of this.containers) for (const v of c.views.slice()) v.update();
      for (const h of this.contentHooks) h();
      for (const ci of this.childComps) ci.view.update();
      if (this.queries) refreshViewQueries(this);
      for (const h of this.viewHooks) h();
    }
    detectChanges() { this.update(); }
    markForCheck() { requestTick(); }
    checkNoChanges() {}
    detach() { this.detached = true; }
    reattach() { this.detached = false; }
    onDestroy(cb) { this.destroyers.push(cb); }
    destroy() {
      if (this.destroyed) return;
      if (this.container) { const c = this.container; c.remove(c.views.indexOf(this)); return; }
      this._destroy();
    }
    _destroy() {
      if (this.destroyed) return;
      this.destroyed = true;
      for (const ci of this.childComps) ci.view._destroy();
      for (const c of this.containers) c.clear();
      const d = this.destroyers; this.destroyers = [];
      d.forEach((f) => { try { f(); } catch (e) { report(e); } });
    }
  }
  class ChangeDetectorRef {}

  class TemplateRef {
    constructor(def, view, inj, anchor) { this._def = def; this._view = view; this._inj = inj; this.elementRef = new ElementRef(anchor); }
    createEmbeddedView(context) { return createEmbedded(this, context || {}); }
  }
  function createEmbedded(tpl, context) {
    const decl = tpl._view, def = tpl._def;
    const v = new View({ parent: decl, ctx: decl.ctx, vars: Object.create(decl.vars), injector: tpl._inj, scope: decl.scope, cmp: decl.cmp, context });
    v.letVars = def.letVars;
    v.content = decl.content;
    v.applyLets();
    const frag = G.document.createDocumentFragment();
    buildNodes(def.children, frag, v, tpl._inj);
    v.rootNodes = Array.from(frag.childNodes);
    return v;
  }

  class ViewContainer {
    constructor(anchor, hostView, inj) {
      this.anchor = anchor; this.hostView = hostView; this.inj = inj; this.views = [];
      anchor.__pgContainer = this;
      this.ref = new ViewContainerRef(this);
    }
    insert(view, index) {
      if (view.container) view.container.detach(view.container.views.indexOf(view));
      if (index === undefined || index < 0 || index > this.views.length) index = this.views.length;
      let prev = this.anchor;
      for (let k = index - 1; k >= 0; k--) { const n = allNodes(this.views[k]); if (n.length) { prev = n[n.length - 1]; break; } }
      const frag = G.document.createDocumentFragment();
      allNodes(view).forEach((n) => frag.appendChild(n));
      const parent = prev.parentNode;
      if (parent) parent.insertBefore(frag, prev.nextSibling);
      this.views.splice(index, 0, view);
      view.container = this;
      return view;
    }
    detach(index) {
      const i = index === undefined ? this.views.length - 1 : index;
      const v = this.views[i];
      if (!v) return null;
      allNodes(v).forEach((n) => { if (n.parentNode) n.parentNode.removeChild(n); });
      this.views.splice(i, 1);
      v.container = null;
      return v;
    }
    remove(index) {
      const i = index === undefined ? this.views.length - 1 : index;
      const v = this.views[i];
      if (!v) return;
      const nodes = allNodes(v);
      this.views.splice(i, 1);
      v.container = null;
      v._destroy();
      nodes.forEach((n) => { if (n.parentNode) n.parentNode.removeChild(n); });
    }
    move(view, index) {
      const cur = this.views.indexOf(view);
      if (cur === index || cur < 0) return;
      this.views.splice(cur, 1);
      view.container = null;
      this.insert(view, index);
    }
    clear() { while (this.views.length) this.remove(this.views.length - 1); }
    createEmbeddedView(tpl, context, index) {
      const v = tpl.createEmbeddedView(context || {});
      return this.insert(v, typeof index === 'number' ? index : undefined);
    }
  }
  class ViewContainerRef {
    constructor(c) { this._c = c; }
    get element() { return new ElementRef(this._c.anchor); }
    get injector() { return this._c.inj; }
    get parentInjector() { return this._c.inj; }
    get length() { return this._c.views.length; }
    get(i) { return this._c.views[i] || null; }
    indexOf(v) { return this._c.views.indexOf(v); }
    insert(v, i) { return this._c.insert(v, i); }
    move(v, i) { this._c.move(v, i); return v; }
    detach(i) { return this._c.detach(i); }
    remove(i) { this._c.remove(i); }
    clear() { this._c.clear(); }
    createEmbeddedView(tpl, ctx, idx) { return this._c.createEmbeddedView(tpl, ctx, typeof idx === 'number' ? idx : idx && idx.index); }
    createComponent() { throw new Error('ViewContainerRef.createComponent is not supported in the playground yet.'); }
  }

  class Content {
    constructor(nodes, slotSelects) {
      this.nodes = nodes;
      this.explicit = slotSelects.filter(Boolean).map((s) => parseSelector(s));
      this.cache = new Map(); this.claimed = new Set();
    }
    isEl(n) { return n.nodeType === 1 || !!n.__pgSel; }
    take(def) {
      if (this.cache.has(def)) return this.cache.get(def);
      let res;
      if (def.select) {
        const sels = parseSelector(def.select);
        res = this.nodes.filter((n) => !this.claimed.has(n) && this.isEl(n) && sels.some((s) => selMatch(s, domInfo(n))));
        res.forEach((n) => this.claimed.add(n));
      } else {
        res = this.nodes.filter((n) => !this.claimed.has(n) && !(this.isEl(n) && this.explicit.some((g) => g.some((s) => selMatch(s, domInfo(n))))));
      }
      this.cache.set(def, res);
      return res;
    }
  }

  /* ==================================================================== DOM binding helpers */

  const PROP_MAP = { class: 'className', for: 'htmlFor', readonly: 'readOnly', tabindex: 'tabIndex', maxlength: 'maxLength', minlength: 'minLength', colspan: 'colSpan', rowspan: 'rowSpan', contenteditable: 'contentEditable' };
  const kebab = (s) => s.replace(/[A-Z]/g, (m) => '-' + m.toLowerCase());
  function toClassList(v) {
    if (v === null || v === undefined || v === false) return [];
    if (typeof v === 'string') return v.split(/\s+/).filter(Boolean);
    if (Array.isArray(v)) return v.reduce((a, x) => a.concat(toClassList(x)), []);
    if (isObj(v)) return Object.keys(v).filter((k) => v[k]).reduce((a, k) => a.concat(k.split(/\s+/).filter(Boolean)), []);
    return [String(v)];
  }
  function setStyleProp(el, name, val) {
    const st = el.style;
    if (!st) return;
    if (val === '' || val === null || val === undefined) st.removeProperty(kebab(name)); else st.setProperty(kebab(name), String(val));
  }
  function makeSetter(el, kind, name, unit) {
    if (kind === 'attr') return (v) => { if (v === null || v === undefined) el.removeAttribute(name); else el.setAttribute(name, String(v)); };
    if (kind === 'class') return (v) => { el.classList.toggle(name, !!v); };
    if (kind === 'style') return (v) => { setStyleProp(el, name, v === null || v === undefined || v === false ? '' : unit ? v + unit : v); };
    if (name === 'class' || name === 'className') {
      let prev = [];
      return (v) => { const next = toClassList(v); prev.filter((c) => next.indexOf(c) < 0).forEach((c) => el.classList.remove(c)); next.forEach((c) => el.classList.add(c)); prev = next; };
    }
    if (name === 'style') {
      let prev = [];
      return (v) => {
        let obj = v;
        if (typeof v === 'string') { obj = {}; v.split(';').forEach((p) => { const i = p.indexOf(':'); if (i > 0) obj[p.slice(0, i).trim()] = p.slice(i + 1).trim(); }); }
        obj = obj || {};
        prev.filter((k) => !(k in obj)).forEach((k) => setStyleProp(el, k, ''));
        Object.keys(obj).forEach((k) => { const m = /^(.*)\.([a-z%]+)$/.exec(k); setStyleProp(el, m ? m[1] : k, obj[k] === null || obj[k] === undefined ? '' : m ? obj[k] + m[2] : obj[k]); });
        prev = Object.keys(obj).map((k) => { const m = /^(.*)\.([a-z%]+)$/.exec(k); return m ? m[1] : k; });
      };
    }
    const p = PROP_MAP[name] || name;
    if (el.namespaceURI === SVG_NS && !(p in el)) return (v) => { if (v === null || v === undefined) el.removeAttribute(name); else el.setAttribute(name, String(v)); };
    if (p === 'innerHTML') return (v) => { el.innerHTML = v === null || v === undefined ? '' : String(v); };
    return (v) => { el[p] = v; };
  }
  function keyMatch(ev, keys) {
    const key = String(ev.key || '').toLowerCase();
    const mods = { shift: ev.shiftKey, control: ev.ctrlKey, ctrl: ev.ctrlKey, alt: ev.altKey, meta: ev.metaKey };
    const main = keys.filter((k) => !(k in mods));
    if (main.length && main[0] !== key) return false;
    return keys.filter((k) => k in mods).every((k) => mods[k]);
  }
  function addDomListener(view, el, out, run) {
    const target = out.target === 'window' ? G : out.target === 'document' ? G.document : out.target === 'body' ? G.document.body : el;
    const fn = (ev) => { if (out.keys.length && !keyMatch(ev, out.keys)) return; run(ev); };
    const add = nativeAddEL || target.addEventListener, rem = nativeRemoveEL || target.removeEventListener;
    add.call(target, out.event, fn);
    view.destroyers.push(() => rem.call(target, out.event, fn));
  }
  function handlerRunner(view, handler, ctxOverride) {
    return (ev) => {
      const vars = Object.create(view.vars || null);
      vars.$event = ev;
      try {
        const r = handler({ ctx: ctxOverride || view.ctx, vars, view });
        if (r === false && ev && isFn(ev.preventDefault)) ev.preventDefault();
      } catch (e) { report(e); }
      tick();
    };
  }

  /* ==================================================================== renderer, pipes */

  class Renderer2 {
    constructor() { this.data = {}; }
    createElement(name, ns) { return ns ? G.document.createElementNS(ns === 'svg' ? SVG_NS : ns, name) : G.document.createElement(name); }
    createComment(v) { return G.document.createComment(v); }
    createText(v) { return G.document.createTextNode(v); }
    appendChild(p, c) { p.appendChild(c); }
    insertBefore(p, c, ref) { p.insertBefore(c, ref); }
    removeChild(p, c) { const par = p || c.parentNode; if (c.parentNode === par && par) par.removeChild(c); }
    selectRootElement(sel) { return typeof sel === 'string' ? G.document.querySelector(sel) : sel; }
    parentNode(n) { return n.parentNode; }
    nextSibling(n) { return n.nextSibling; }
    setAttribute(el, n, v) { el.setAttribute(n, v); }
    removeAttribute(el, n) { el.removeAttribute(n); }
    addClass(el, n) { el.classList.add(n); }
    removeClass(el, n) { el.classList.remove(n); }
    setStyle(el, s, v) { setStyleProp(el, s, v); }
    removeStyle(el, s) { setStyleProp(el, s, ''); }
    setProperty(el, n, v) { el[n] = v; }
    setValue(node, v) { node.nodeValue = v; }
    listen(target, event, cb) {
      const t = target === 'window' ? G : target === 'document' ? G.document : target === 'body' ? G.document.body : target;
      const fn = (ev) => { try { if (cb(ev) === false) ev.preventDefault(); } catch (e) { report(e); } tick(); };
      (nativeAddEL || t.addEventListener).call(t, event, fn);
      return () => (nativeRemoveEL || t.removeEventListener).call(t, event, fn);
    }
    destroy() {}
  }
  const rendererInst = new Renderer2();

  function createPipe(view, name) {
    const cls = view.scope.pipes.get(name);
    if (!cls) throw ngError('NG0302', "The pipe '" + name + "' could not be found!");
    const pdef = declOf(cls).def;
    const pi = new NodeInjector([], view.injector, {});
    pi.owner = view; pi.specials = new Map([[ChangeDetectorRef, () => view]]);
    const inst = pi.instantiate(cls, false);
    if (isFn(inst.ngOnDestroy)) view.destroyers.push(() => inst.ngOnDestroy());
    return { inst, pure: pdef.pure !== false, has: false, lastIn: undefined, lastArgs: [], result: undefined };
  }

  /* ==================================================================== queries */

  function collectRecords(items, out) {
    for (const it of items) {
      if (it.kind === 'node') out.push(it);
      else for (const v of it.container.views) collectRecords(v.records, out);
    }
    return out;
  }
  function readRec(read, rec, dflt) {
    if (!read) return dflt;
    if (read === ElementRef) return rec.elRef || (rec.elRef = new ElementRef(rec.el));
    if (read === ViewContainerRef) return rec.getVC ? rec.getVC() : undefined;
    if (read === TemplateRef) return rec.tpl;
    const hit = rec.instances.find((x) => x.inst instanceof read);
    return hit ? hit.inst : rec.inj ? rec.inj.get(read, null) : undefined;
  }
  function matchRec(q, rec) {
    const sel = resolveForwardRef(q.selector);
    if (typeof sel === 'string') { const r = rec.refs[sel]; return r ? readRec(q.read, rec, r.qv) : NOT_FOUND; }
    if (sel === TemplateRef) return rec.tpl ? rec.tpl : NOT_FOUND;
    if (sel === ElementRef) return new ElementRef(rec.el);
    if (isFn(sel)) {
      const hit = rec.instances.find((x) => x.inst instanceof sel);
      return hit ? readRec(q.read, rec, hit.inst) : NOT_FOUND;
    }
    return NOT_FOUND;
  }
  function applyQuery(inst, qs, results) {
    if (qs.q.first) {
      const v = results.length ? results[0] : undefined;
      if (!qs.set || v !== qs.last) { qs.set = true; qs.last = v; inst[qs.q.prop] = v; }
    } else {
      if (!qs.set) { qs.set = true; inst[qs.q.prop] = qs.list; }
      if (!sameList(qs.list._results, results)) { qs.list.reset(results); qs.list.notifyOnChanges(); }
    }
  }
  function runQueries(inst, qss, items, onlyStatic) {
    if (!qss.length) return;
    const recs = collectRecords(items, []);
    for (const qs of qss) {
      if (onlyStatic && !qs.q.static) { if (!qs.set) applyQuery(inst, qs, []); continue; }
      const res = [];
      for (const r of recs) { const v = matchRec(qs.q, r); if (v !== NOT_FOUND) res.push(v); }
      applyQuery(inst, qs, res);
    }
  }
  function refreshViewQueries(view) { runQueries(view.ctx, view.queries, view.records, false); }
  function makeQueryStates(list) { return list.map((q) => ({ q, list: q.first ? null : new QueryList(), set: false, last: undefined })); }

  /* ==================================================================== building views */

  function evalGuard(it, env) {
    try { const v = it.fn(env); it.err = null; return { ok: true, v }; }
    catch (e) { if (it.err !== e.message) { it.err = e.message; report(e); } return { ok: false }; }
  }
  function dirOp(view, entry) {
    const env = view.env, inst = entry.inst;
    return safeFn(() => {
      let changes = null;
      for (const it of entry.items) {
        let v;
        if (it.fn) { const r = evalGuard(it, env); if (!r.ok) continue; v = r.v; } else v = it.value;
        if (it.has && Object.is(v, it.last)) continue;
        const first = !it.has, prev = it.last;
        it.has = true; it.last = v;
        inst[it.prop] = it.transform ? it.transform(v) : v;
        (changes || (changes = {}))[it.prop] = new SimpleChange(prev, v, first);
      }
      if (changes && isFn(inst.ngOnChanges)) inst.ngOnChanges(changes);
      if (!entry.inited) { entry.inited = true; if (isFn(inst.ngOnInit)) inst.ngOnInit(); }
      if (isFn(inst.ngDoCheck)) inst.ngDoCheck();
    });
  }
  function bindOp(view, fn, setter) {
    const env = view.env;
    let has = false, last;
    const it = { fn };
    return () => {
      const r = evalGuard(it, env);
      if (!r.ok) return;
      if (!has || !Object.is(r.v, last)) { has = true; last = r.v; try { setter(r.v); } catch (e) { report(e); } }
    };
  }

  function buildNodes(defs, parent, view, inj) {
    const doc = G.document;
    for (const d of defs) {
      switch (d.t) {
        case 5: parent.appendChild(doc.createTextNode(d.value)); break;
        case 6: {
          const tn = doc.createTextNode('');
          parent.appendChild(tn);
          const fn = d.fn, env = view.env;
          let last;
          view.ops.push(safeFn(() => { const s = fn(env); if (s !== last) { last = s; tn.nodeValue = s; } }));
          break;
        }
        case 4: { if (view.content) view.content.take(d).forEach((n) => parent.appendChild(n)); break; }
        default: buildNode(d, parent, view, inj, null);
      }
    }
  }

  function unknownElement(d, el, view) {
    if (view.scope.schemas.indexOf(NO_ERRORS_SCHEMA) >= 0 || el.namespaceURI === SVG_NS) return;
    const tag = d.tag;
    const dashed = tag.indexOf('-') >= 0;
    if (dashed && view.scope.schemas.indexOf(CUSTOM_ELEMENTS_SCHEMA) >= 0) return;
    if (!dashed && !(G.HTMLUnknownElement && el instanceof G.HTMLUnknownElement)) return;
    const where = view.scope.standalone ? "it is included in the '@Component.imports' of this component" : 'it is part of this module';
    logNg("NG0304: '" + tag + "' is not a known element" + (view.cmp ? " (used in the '" + view.cmp.name + "' component template)" : '') + ':\n1. If \'' + tag + "' is an Angular component, then verify that " + where + '.' + (dashed ? "\n2. If '" + tag + "' is a Web Component then add 'CUSTOM_ELEMENTS_SCHEMA' to the '" + (view.scope.standalone ? '@Component' : '@NgModule') + ".schemas' of this component to suppress this message." : '') + "\n" + (dashed ? '3' : '2') + ". To allow any element add 'NO_ERRORS_SCHEMA' to the '" + (view.scope.standalone ? '@Component' : '@NgModule') + ".schemas' of this component.");
  }
  function unknownProp(d, name, view, el) {
    if (view.scope.schemas.indexOf(NO_ERRORS_SCHEMA) >= 0) return;
    if (d.tag.indexOf('-') >= 0 && view.scope.schemas.indexOf(CUSTOM_ELEMENTS_SCHEMA) >= 0) return;
    if (el && (PROP_MAP[name] || name) in el) return;
    if (el && el.namespaceURI === SVG_NS) return;
    const where = view.scope.standalone ? "it is included in the '@Component.imports' of this component" : 'it is part of this module';
    logNg("NG0303: Can't bind to '" + name + "' since it isn't a known property of '" + d.tag + "'" + (view.cmp ? " (used in the '" + view.cmp.name + "' component template)" : '') + ".\n1. If '" + d.tag + "' is an Angular component and it has the '" + name + "' input, then verify that " + where + ".\n2. To allow any property add 'NO_ERRORS_SCHEMA' to the '" + (view.scope.standalone ? '@Component' : '@NgModule') + ".schemas' of this component.");
  }

  /** builds an element (t=1), ng-template (t=2) or ng-container (t=3), with directive wiring */
  function buildNode(d, parent, view, inj, opts) {
    const doc = G.document;
    const isEl = d.t === 1;
    let node;
    if (opts && opts.existing) node = opts.existing;
    else if (isEl) {
      node = d.svg ? doc.createElementNS(SVG_NS, d.tag) : doc.createElement(d.tag);
      for (const a of d.attrs) { try { node.setAttribute(a[0], a[1]); } catch (e) { /* invalid attribute name */ } }
      if (view.cmp && view.cmp.cid) node.setAttribute('_ngcontent-' + view.cmp.cid, '');
      parent.appendChild(node);
    } else {
      node = doc.createComment(d.t === 2 ? (d.structural ? 'container' : 'ng-template') : 'ng-container');
      if (d.projInfo) node.__pgSel = d.projInfo;
      parent.appendChild(node);
    }
    const matches = opts && opts.forced ? opts.forced : matchDirs(d, view.scope);
    const rec = { kind: 'node', el: node, refs: {}, instances: [], comp: null, content: null, tpl: null, inj: null, elRef: null, getVC: null };
    let vc = null;
    let elInj = inj, tplRef = null, cv = null, compEntry = null;
    const entries = [];
    try {
      if (isEl && !matches.length && !(opts && opts.existing)) unknownElement(d, node, view);
      if (d.t === 2) {
        vc = new ViewContainer(node, view, null);
        view.containers.push(vc);
        tplRef = new TemplateRef(d, view, inj, node);
        rec.tpl = tplRef;
      } else if (d.t === 3) { vc = new ViewContainer(node, view, null); view.containers.push(vc); }
      rec.getVC = () => {
        if (!vc) { vc = new ViewContainer(node, view, elInj); view.containers.push(vc); view.records.push({ kind: 'container', container: vc }); }
        return vc.ref;
      };

      const compDi = matches.length && matches[0].isComponent ? matches[0] : null;
      let cmpi = null;
      if (compDi) { cmpi = getCmpInfo(compDi.cls); injectStyles(cmpi); if (cmpi.cid) node.setAttribute('_nghost-' + cmpi.cid, ''); }
      if (matches.length) {
        elInj = new NodeInjector([], inj, { host: !!compDi });
        elInj.owner = view; elInj.el = isEl ? node : null;
        rec.inj = elInj;
        if (compDi) cv = new View({ parent: view, ctx: null, vars: Object.create(null), injector: elInj, scope: cmpi.scope, cmp: cmpi, isComp: true });
        const elRef = new ElementRef(node);
        let dref = null;
        const sp = new Map();
        sp.set(ElementRef, () => elRef);
        sp.set(Renderer2, () => rendererInst);
        sp.set(ChangeDetectorRef, () => cv || view);
        sp.set(ViewContainerRef, () => rec.getVC());
        if (tplRef) sp.set(TemplateRef, () => tplRef);
        sp.set(DestroyRef, () => { if (!dref) { dref = new DestroyRef(view); view.destroyers.push(() => dref._run()); } return dref; });
        elInj.specials = sp;
        matches.forEach((di) => { elInj.records.set(di.cls, { factory: () => elInj.instantiate(di.cls, false) }); });
        matches.forEach((di) => { elInj.addProviders(di.providers); if (di.isComponent) elInj.addProviders(di.viewProviders); });
        if (vc) vc.inj = elInj;
        matches.forEach((di) => {
          const inst = elInj.get(di.cls, undefined, F.Self);
          const e = { di, inst, items: [], inited: false };
          entries.push(e);
          rec.instances.push({ cls: di.cls, inst });
          if (di.isComponent) { rec.comp = inst; cv.setCtx(inst); compEntry = e; }
        });
      } else if (vc) vc.inj = inj;
      if (tplRef) tplRef._inj = elInj;

      /* refs */
      for (const r of d.refs) {
        let value, qv;
        if (r.exportAs) {
          const hit = entries.find((e) => e.di.exportAs.indexOf(r.exportAs) >= 0);
          if (!hit) throw ngError('NG0301', "Export of name '" + r.exportAs + "' not found!");
          value = qv = hit.inst;
        } else if (compEntry) value = qv = compEntry.inst;
        else if (tplRef) value = qv = tplRef;
        else if (isEl) { value = node; qv = new ElementRef(node); } else { value = qv = node; }
        view.vars[r.name] = value;
        rec.refs[r.name] = { tv: value, qv };
      }
      view.records.push(rec);
      if (view.recSink) view.recSink.push(rec);
      if (vc && d.t !== 1) { const item = { kind: 'container', container: vc }; view.records.push(item); if (view.recSink) view.recSink.push(item); }

      /* static attributes as directive inputs */
      for (const a of d.attrs) for (const e of entries) {
        const io = e.di.inputs.find((x) => x.alias === a[0]);
        if (io) e.items.push({ prop: io.prop, value: a[1], transform: io.transform });
      }
      /* bindings */
      const domOps = [];
      for (const inp of d.inputs) {
        let matched = false;
        if (inp.kind === 'prop') {
          for (const e of entries) {
            const io = e.di.inputs.find((x) => x.alias === inp.name);
            if (io) { e.items.push({ prop: io.prop, fn: inp.fn, transform: io.transform }); matched = true; }
          }
        }
        if (matched) continue;
        if (!isEl) { unknownProp(d, inp.name, view, null); continue; }
        if (inp.kind === 'prop') unknownProp(d, inp.name, view, node);
        domOps.push(bindOp(view, inp.fn, makeSetter(node, inp.kind, inp.name, inp.unit)));
      }
      entries.forEach((e) => {
        e.di.inputs.forEach((io) => {
          if (io.required && !e.items.some((it) => it.prop === io.prop)) logNg("NG8008: Required input '" + io.alias + "' from component " + e.di.cls.name + ' must be specified.');
        });
        view.ops.push(dirOp(view, e));
      });
      domOps.forEach((op) => view.ops.push(safeFn(op)));

      /* outputs */
      for (const out of d.outputs) {
        const run = handlerRunner(view, out.handler);
        const targets = entries.filter((e) => e.di.outputs.some((o) => o.alias === out.raw));
        if (targets.length) {
          targets.forEach((e) => {
            const io = e.di.outputs.find((o) => o.alias === out.raw);
            const src = e.inst[io.prop];
            if (src && isFn(src.subscribe)) { const sub = src.subscribe((v) => run(v)); view.destroyers.push(() => sub.unsubscribe()); }
          });
        } else if (isEl) addDomListener(view, node, out, run);
      }
      if (isEl && d.tag.toLowerCase() === 'form' && nativeAddEL) {
        nativeAddEL.call(node, 'submit', (ev) => { if (!node.hasAttribute('action')) ev.preventDefault(); });
      }

      /* host bindings / listeners / lifecycle hooks */
      entries.forEach((e) => {
        const di = e.di, inst = e.inst;
        const h = hostSpecs(di);
        const henv = { ctx: inst, vars: EMPTY_VARS, view };
        h.attrs.forEach(([n, v]) => { if (n === 'class') v.split(/\s+/).filter(Boolean).forEach((c) => node.classList.add(c)); else if (isEl) node.setAttribute(n, v); });
        if (isEl) {
          h.bindings.forEach((b) => { view.ops.push(safeFn(bindOp({ env: henv }, b.fn, makeSetter(node, b.spec.kind, b.spec.name, b.spec.unit)))); });
          h.listeners.forEach((l) => addDomListener(view, node, l, handlerRunner(view, l.handler, inst)));
        }
        if (isFn(inst.ngAfterContentInit) || isFn(inst.ngAfterContentChecked) || di.contentQueries.length) {
          let qss = null, done = false;
          if (di.contentQueries.length) { qss = makeQueryStates(di.contentQueries); e.contentQss = qss; }
          view.contentHooks.push(safeFn(() => {
            if (qss) runQueries(inst, qss, rec.content || [], false);
            if (!done) { done = true; if (isFn(inst.ngAfterContentInit)) inst.ngAfterContentInit(); }
            if (isFn(inst.ngAfterContentChecked)) inst.ngAfterContentChecked();
          }));
        }
        if (isFn(inst.ngAfterViewInit) || isFn(inst.ngAfterViewChecked)) {
          let done = false;
          view.viewHooks.push(safeFn(() => {
            if (!done) { done = true; if (isFn(inst.ngAfterViewInit)) inst.ngAfterViewInit(); }
            if (isFn(inst.ngAfterViewChecked)) inst.ngAfterViewChecked();
          }));
        }
        if (isFn(inst.ngOnDestroy)) view.destroyers.push(safeFn(() => inst.ngOnDestroy()));
      });
      if (elInj !== inj && elInj.created) view.destroyers.push(() => elInj.destroy());

      /* children */
      const needSink = entries.some((e) => e.contentQss);
      if (compEntry) {
        const frag = doc.createDocumentFragment();
        const saved = view.recSink;
        rec.content = [];
        view.recSink = rec.content;
        buildNodes(d.children, frag, view, elInj);
        view.recSink = saved;
        cv.content = new Content(Array.from(frag.childNodes), cv.cmp.slotSelects);
        buildNodes(cv.cmp.nodes, node, cv, elInj);
        view.childComps.push({ view: cv, inst: compEntry.inst });
        const vq = compEntry.di.viewQueries;
        if (vq.length) { cv.queries = makeQueryStates(vq); runQueries(compEntry.inst, cv.queries, cv.records, true); }
      } else if (d.t !== 2) {
        const saved = view.recSink;
        if (needSink) { rec.content = []; view.recSink = rec.content; }
        buildNodes(d.children, d.t === 1 ? node : parent, view, elInj);
        view.recSink = saved;
      }
      entries.forEach((e) => { if (e.contentQss) runQueries(e.inst, e.contentQss, rec.content || [], true); });
    } catch (e) {
      if (opts && opts.rethrow) throw e;
      fail(e, 'Error while building <' + d.tag + '>' + (view.cmp ? ' in ' + view.cmp.name : ''));
    }
  }

  /* ==================================================================== bootstrapping */

  function moduleProviders(item, out, seen, mods) {
    if (Array.isArray(item)) { item.forEach((i) => moduleProviders(i, out, seen, mods)); return; }
    let extra = null;
    if (item && item.ngModule) { extra = item.providers; item = item.ngModule; }
    if (!isFn(item) || seen.has(item)) { if (extra) out.push(extra); return; }
    seen.add(item);
    const m = metaOf(item);
    if (m && m.ngModule) {
      const md = m.ngModule;
      moduleProviders(md.imports || [], out, seen, mods);
      out.push(item); // the module class itself (constructor DI)
      if (mods) mods.push(item);
      out.push(md.providers || []);
    } else {
      const decl = declOf(item);
      if (decl && decl.def && decl.def.imports) moduleProviders(decl.def.imports, out, seen, mods);
    }
    if (extra) out.push(extra);
  }
  function envProviders(extra) {
    const out = [];
    const zoneI = getZone();
    const appRef = new ApplicationRef();
    out.push({ provide: NgZone, useValue: zoneI }, { provide: ApplicationRef, useValue: appRef }, { provide: DOCUMENT, useValue: G.document }, { provide: PLATFORM_ID, useValue: 'browser' }, { provide: LOCALE_ID, useValue: 'en-US' });
    return { list: out, appRef, extra };
  }
  function createEnv(providers, rootName) {
    const base = envProviders();
    const root = new NodeInjector(base.list, null, { root: true, name: rootName });
    root.addProviders(providers);
    const app = { view: null, injector: root, destroyed: false, destroyers: [], appRef: base.appRef, hosts: [], views: [] };
    root.owner = app;
    const dref = new DestroyRef(app);
    root.specials = new Map([[DestroyRef, () => dref]]);
    app.destroyers.push(() => dref._run());
    return app;
  }
  function runInitializers(root) {
    (root.get(ENVIRONMENT_INITIALIZER, []) || []).forEach((f) => withInjector(root, () => f()));
    const inits = root.get(APP_INITIALIZER, []) || [];
    const results = inits.map((f) => withInjector(root, () => f()));
    return Promise.all(results.filter((r) => r && isFn(r.then)));
  }
  function findHost(cls) {
    const di = dirInfo(cls);
    if (!di || !di.isComponent) throw new Error("Cannot bootstrap '" + stringify(cls) + "': it is not a component. Decorate it with @Component.");
    const sel = (di.selectors[0]) || { tag: null, classes: [], attrs: [] };
    const d = G.document;
    let host = null;
    try { if (di.def.selector) host = d.querySelector(di.def.selector.split(',')[0].trim()); } catch (e) { host = null; }
    let created = false;
    if (!host) {
      host = d.createElement(sel.tag || 'div');
      sel.classes.forEach((c) => host.classList.add(c));
      sel.attrs.forEach((a) => host.setAttribute(a.n, a.v === null ? '' : a.v));
      d.body.appendChild(host);
      created = true;
    }
    return { di, host, created };
  }
  function bootstrapRoot(app, cls) {
    const { di, host, created } = findHost(cls);
    if (!app.view) {
      app.view = new View({ parent: null, ctx: {}, vars: Object.create(null), injector: app.injector, scope: { directives: [], pipes: new Map(), schemas: [], standalone: true }, cmp: null });
      app.view.destroyers.push(() => app.injector.destroy());
    }
    const def = { t: 1, tag: host.localName, svg: false, attrs: [], inputs: [], outputs: [], refs: [], letVars: [], children: [], nodeInfo: { tag: host.localName, attrs: new Map(), classes: new Set() }, mc: new Map() };
    const before = app.view.childComps.length;
    buildNode(def, null, app.view, app.injector, { existing: host, forced: [di], rethrow: true });
    if (app.view.childComps.length === before) throw new Error('Failed to create the root component ' + cls.name + '. See the error above.');
    app.hosts.push({ host, created });
    app.appRef.components.push({ instance: app.view.childComps[before].inst, location: new ElementRef(host), destroy() {} });
    return app.view.childComps[before].inst;
  }
  function destroyApp(app) {
    if (app.destroyed) return;
    app.destroyed = true;
    try { if (app.view) app.view._destroy(); } catch (e) { report(e); }
    app.destroyers.forEach((f) => { try { f(); } catch (e) { report(e); } });
    app.hosts.forEach((h) => { if (h.created) { try { h.host.remove(); } catch (e) { /* ignore */ } } else { try { h.host.innerHTML = ''; } catch (e) { /* ignore */ } } });
    const i = apps.indexOf(app);
    if (i >= 0) apps.splice(i, 1);
  }
  G.__pgAngular = {
    destroyAll() {
      apps.slice().forEach(destroyApp);
      const ov = G.document && G.document.getElementById('pg-ng-overlay');
      if (ov) ov.remove();
      if (G.document) G.document.querySelectorAll('style[data-pg-ng]').forEach((s) => s.remove());
      pendingEffects.clear();
    }
  };

  /* ==================================================================== @angular/common */

  /** helpers to declare directives/pipes on plain JS classes */
  function declDir(cls, meta, deps) {
    Directive(meta)(cls);
    if (deps) ctorDeps(cls, deps);
    return cls;
  }
  function ctorDeps(cls, deps) {
    const m = ensureMeta(cls);
    G.Reflect.defineMetadata('design:paramtypes', deps.map((d) => (Array.isArray(d) ? d[0] : d)), cls);
    deps.forEach((d, i) => { if (Array.isArray(d)) { const info = m.params[i] || (m.params[i] = {}); info.flags = d[1]; if (d.length > 2) info.token = d[2]; } });
  }
  function declPipe(cls, name, pure, deps) {
    Pipe({ name, pure: pure !== false })(cls);
    if (deps) ctorDeps(cls, deps);
    return cls;
  }

  class NgIfContext { constructor() { this.$implicit = null; this.ngIf = null; } }
  class NgIf {
    constructor(vc, tpl) { this._vc = vc; this._then = tpl; this._else = null; this._thenView = null; this._elseView = null; this._context = new NgIfContext(); }
    set ngIf(c) { this._context.$implicit = this._context.ngIf = c; this._update(); }
    set ngIfThen(t) { this._then = t; this._thenView = null; this._update(); }
    set ngIfElse(t) { this._else = t; this._elseView = null; this._update(); }
    _update() {
      if (this._context.$implicit) {
        if (!this._thenView) { this._vc.clear(); this._elseView = null; if (this._then) this._thenView = this._vc.createEmbeddedView(this._then, this._context); }
      } else if (!this._elseView) {
        this._vc.clear(); this._thenView = null;
        if (this._else) this._elseView = this._vc.createEmbeddedView(this._else, this._context);
      }
    }
  }
  declDir(NgIf, { selector: '[ngIf]', inputs: ['ngIf', 'ngIfThen', 'ngIfElse'], standalone: true }, [ViewContainerRef, TemplateRef]);

  class NgForOfContext {
    constructor($implicit, ngForOf, index, count) { this.$implicit = $implicit; this.ngForOf = ngForOf; this.index = index; this.count = count; }
    get first() { return this.index === 0; }
    get last() { return this.index === this.count - 1; }
    get even() { return this.index % 2 === 0; }
    get odd() { return !this.even; }
  }
  class NgForOf {
    constructor(vc, tpl) { this._vc = vc; this._tpl = tpl; this.ngForOf = null; this.ngForTrackBy = null; }
    set ngForTemplate(t) { if (t) this._tpl = t; }
    ngDoCheck() {
      let items = this.ngForOf;
      if (items === null || items === undefined) items = [];
      else if (!Array.isArray(items)) {
        if (typeof items === 'object' && isFn(items[Symbol.iterator])) items = Array.from(items);
        else throw ngError('NG0900', "Error trying to diff '" + items + "'. Only arrays and iterables are allowed");
      }
      const tb = this.ngForTrackBy;
      if (tb !== null && tb !== undefined && !isFn(tb)) logNg('NG0901: trackBy must be a function, but received ' + JSON.stringify(tb) + '.');
      const keyOf = isFn(tb) ? tb : (i, it) => it;
      const n = items.length, cont = this._vc._c;
      const keys = items.map((it, i) => keyOf(i, it));
      const old = new Map();
      cont.views.forEach((v) => { const l = old.get(v.__key); if (l) l.push(v); else old.set(v.__key, [v]); });
      const next = keys.map((k) => { const l = old.get(k); return l && l.length ? l.shift() : null; });
      const keep = new Set(next.filter(Boolean));
      cont.views.slice().forEach((v) => { if (!keep.has(v)) cont.remove(cont.views.indexOf(v)); });
      for (let i = 0; i < n; i++) {
        let v = next[i];
        if (!v) { v = cont.createEmbeddedView(this._tpl, new NgForOfContext(items[i], this.ngForOf, i, n), i); v.__key = keys[i]; }
        else {
          if (cont.views[i] !== v) cont.move(v, i);
          const c = v.context; c.$implicit = items[i]; c.ngForOf = this.ngForOf; c.index = i; c.count = n;
        }
      }
    }
  }
  declDir(NgForOf, { selector: '[ngFor][ngForOf]', inputs: ['ngForOf', 'ngForTrackBy', 'ngForTemplate'], standalone: true }, [ViewContainerRef, TemplateRef]);
  const NgFor = NgForOf;

  class SwitchView {
    constructor(vc, tpl) { this._vc = vc; this._tpl = tpl; this._created = false; }
    enforceState(created) {
      if (created && !this._created) { this._created = true; this._vc.createEmbeddedView(this._tpl); }
      else if (!created && this._created) { this._created = false; this._vc.clear(); }
    }
  }
  class NgSwitch {
    constructor() { this._defaultViews = []; this._defaultUsed = false; this._caseCount = 0; this._lastCaseCheckIndex = 0; this._lastCasesMatched = false; this._ngSwitch = undefined; }
    set ngSwitch(v) { this._ngSwitch = v; if (this._caseCount === 0) this._updateDefaultCases(true); }
    _addCase() { return this._caseCount++; }
    _addDefault(v) { this._defaultViews.push(v); }
    _matchCase(value) {
      const matched = value == this._ngSwitch; // eslint-disable-line eqeqeq
      this._lastCasesMatched = this._lastCasesMatched || matched;
      this._lastCaseCheckIndex++;
      if (this._lastCaseCheckIndex === this._caseCount) { this._updateDefaultCases(!this._lastCasesMatched); this._lastCaseCheckIndex = 0; this._lastCasesMatched = false; }
      return matched;
    }
    _updateDefaultCases(use) {
      if (this._defaultViews.length > 0 && use !== this._defaultUsed) { this._defaultUsed = use; this._defaultViews.forEach((v) => v.enforceState(use)); }
    }
  }
  declDir(NgSwitch, { selector: '[ngSwitch]', inputs: ['ngSwitch'], standalone: true });
  class NgSwitchCase {
    constructor(vc, tpl, sw) { this.ngSwitch = sw; if (sw) sw._addCase(); this._view = new SwitchView(vc, tpl); }
    ngDoCheck() { if (this.ngSwitch) this._view.enforceState(this.ngSwitch._matchCase(this.ngSwitchCase)); }
  }
  declDir(NgSwitchCase, { selector: '[ngSwitchCase]', inputs: ['ngSwitchCase'], standalone: true }, [ViewContainerRef, TemplateRef, [NgSwitch, F.Optional | F.Host]]);
  class NgSwitchDefault { constructor(vc, tpl, sw) { if (sw) sw._addDefault(new SwitchView(vc, tpl)); } }
  declDir(NgSwitchDefault, { selector: '[ngSwitchDefault]', standalone: true }, [ViewContainerRef, TemplateRef, [NgSwitch, F.Optional | F.Host]]);

  class NgClass {
    constructor(el) { this._el = el.nativeElement; this._prev = new Set(); this.ngClass = null; }
    set klass(v) { /* static class attribute handled by the DOM */ }
    ngDoCheck() {
      const next = new Set(toClassList(this.ngClass));
      this._prev.forEach((c) => { if (!next.has(c)) this._el.classList.remove(c); });
      next.forEach((c) => { if (!this._prev.has(c)) this._el.classList.add(c); });
      this._prev = next;
    }
  }
  declDir(NgClass, { selector: '[ngClass]', inputs: ['ngClass'], standalone: true }, [ElementRef]);

  class NgStyle {
    constructor(el) { this._el = el.nativeElement; this._prev = {}; this.ngStyle = null; }
    ngDoCheck() {
      const next = {};
      const src = this.ngStyle || {};
      Object.keys(src).forEach((k) => { const m = /^(.*)\.([a-z%]+)$/.exec(k); const v = src[k]; next[m ? m[1] : k] = v === null || v === undefined || v === '' ? '' : m ? v + m[2] : v; });
      Object.keys(this._prev).forEach((k) => { if (!(k in next)) setStyleProp(this._el, k, ''); });
      Object.keys(next).forEach((k) => { if (this._prev[k] !== next[k]) setStyleProp(this._el, k, next[k]); });
      this._prev = next;
    }
  }
  declDir(NgStyle, { selector: '[ngStyle]', inputs: ['ngStyle'], standalone: true }, [ElementRef]);

  class NgTemplateOutlet {
    constructor(vc) { this._vc = vc; this._view = null; this._keys = ''; }
    ngOnChanges(ch) {
      const ctx = this.ngTemplateOutletContext || {};
      const keys = Object.keys(ctx).join(',');
      if (this._view && ('ngTemplateOutlet' in ch || keys !== this._keys)) { this._vc.clear(); this._view = null; }
      this._keys = keys;
      if (this.ngTemplateOutlet) {
        if (!this._view) this._view = this._vc.createEmbeddedView(this.ngTemplateOutlet, ctx);
        else if (this._view.context !== ctx) Object.assign(this._view.context, ctx);
      }
    }
  }
  declDir(NgTemplateOutlet, { selector: '[ngTemplateOutlet]', inputs: ['ngTemplateOutlet', 'ngTemplateOutletContext', 'ngTemplateOutletInjector'], standalone: true }, [ViewContainerRef]);

  class NgOptimizedImage {
    constructor(el) { this._el = el.nativeElement; this.priority = false; }
    ngOnChanges() {
      const e = this._el;
      if (this.ngSrc) e.setAttribute('src', this.ngSrc);
      if (this.ngSrcset) e.setAttribute('srcset', this.ngSrcset);
      if (this.width !== undefined && !this.fill) e.setAttribute('width', String(this.width));
      if (this.height !== undefined && !this.fill) e.setAttribute('height', String(this.height));
      e.setAttribute('loading', this.loading || (this.priority ? 'eager' : 'lazy'));
      if (this.priority) e.setAttribute('fetchpriority', 'high');
    }
  }
  declDir(NgOptimizedImage, { selector: 'img[ngSrc]', inputs: ['ngSrc', 'ngSrcset', 'width', 'height', 'loading', 'priority', 'fill', 'sizes', 'placeholder', 'loaderParams'], standalone: true }, [ElementRef]);

  /* ---- AsyncPipe ---- */
  class AsyncPipe {
    constructor(cdr) { this._cdr = cdr; this._latest = null; this._sub = null; this._obj = null; }
    transform(obj) {
      if (!this._obj) { if (obj) this._subscribe(obj); return this._latest; }
      if (obj !== this._obj) { this._dispose(); return this.transform(obj); }
      return this._latest;
    }
    _subscribe(obj) {
      this._obj = obj;
      if (isFn(obj.subscribe)) this._sub = obj.subscribe({ next: (v) => this._update(obj, v), error: (e) => report(e) });
      else if (isFn(obj.then)) obj.then((v) => this._update(obj, v), (e) => report(e));
      else { this._obj = null; throw ngError('NG02100', "InvalidPipeArgument: '" + obj + "' for pipe 'AsyncPipe'"); }
    }
    _update(obj, v) { if (obj === this._obj) { this._latest = v; this._cdr.markForCheck(); } }
    _dispose() { if (this._sub) this._sub.unsubscribe(); this._sub = null; this._latest = null; this._obj = null; }
    ngOnDestroy() { this._dispose(); }
  }
  declPipe(AsyncPipe, 'async', false, [ChangeDetectorRef]);

  /* ---- number / currency / date formatting ---- */
  function parseDigits(info, dMin, dFracMin, dFracMax) {
    let minInt = dMin, minFrac = dFracMin, maxFrac = dFracMax;
    if (info) {
      const m = /^(\d+)?\.((\d+)(-(\d+))?)?$/.exec(info);
      if (!m) throw new Error(info + ' is not a valid digit info');
      if (m[1] !== undefined) minInt = parseInt(m[1], 10);
      if (m[3] !== undefined) minFrac = parseInt(m[3], 10);
      if (m[5] !== undefined) maxFrac = parseInt(m[5], 10); else if (m[3] !== undefined && minFrac > maxFrac) maxFrac = minFrac;
    }
    if (maxFrac < minFrac) throw new Error('The minimum number of digits after fraction (' + minFrac + ') is higher than the maximum (' + maxFrac + ').');
    return { minInt, minFrac, maxFrac };
  }
  function toNumber(value, pipe) {
    if (value === null || value === undefined || value === '') return null;
    if (typeof value === 'string' && !isNaN(Number(value) - parseFloat(value))) return Number(value);
    if (typeof value !== 'number') throw ngError('NG02100', "InvalidPipeArgument: '" + value + "' is not a number for pipe '" + pipe + "'");
    if (typeof value === 'number' && isNaN(value)) return value;
    return value;
  }
  function fmtNum(n, d) {
    if (isNaN(n)) return 'NaN';
    if (!isFinite(n)) return n < 0 ? '-∞' : '∞';
    return new Intl.NumberFormat('en-US', { minimumIntegerDigits: d.minInt, minimumFractionDigits: d.minFrac, maximumFractionDigits: d.maxFrac, useGrouping: true }).format(n);
  }
  const CUR_SYMBOLS = { USD: '$', EUR: '€', GBP: '£', JPY: '¥', INR: '₹', CNY: 'CN¥', KRW: '₩', CAD: 'CA$', AUD: 'A$', BRL: 'R$', MXN: 'MX$', ILS: '₪', VND: '₫', NZD: 'NZ$', HKD: 'HK$', TWD: 'NT$', PHP: '₱' };
  const CUR_NARROW = { USD: '$', EUR: '€', GBP: '£', JPY: '¥', INR: '₹', CNY: '¥', KRW: '₩', CAD: '$', AUD: '$', BRL: 'R$', MXN: '$', RUB: '₽', NZD: '$', HKD: '$', TWD: '$', PHP: '₱', ILS: '₪' };
  const CUR_DIGITS = { JPY: 0, KRW: 0, VND: 0, CLP: 0, ISK: 0, HUF: 2, BHD: 3, KWD: 3, JOD: 3, OMR: 3, TND: 3 };
  function formatNumber(value, locale, digitsInfo) { const n = toNumber(value, 'DecimalPipe'); return n === null ? null : fmtNum(n, parseDigits(digitsInfo, 1, 0, 3)); }
  function formatPercent(value, locale, digitsInfo) { const n = toNumber(value, 'PercentPipe'); return n === null ? null : fmtNum(n * 100, parseDigits(digitsInfo, 1, 0, 0)) + '%'; }
  function formatCurrency(value, locale, currency, currencyCode, digitsInfo) {
    const n = toNumber(value, 'CurrencyPipe');
    if (n === null) return null;
    const code = currencyCode || 'USD';
    const dd = hasOwn(CUR_DIGITS, code) ? CUR_DIGITS[code] : 2;
    const body = fmtNum(Math.abs(n), parseDigits(digitsInfo, 1, dd, dd));
    return (n < 0 ? '-' : '') + currency + body;
  }
  class DecimalPipe { transform(v, d, l) { return formatNumber(v, l, d); } }
  declPipe(DecimalPipe, 'number');
  class PercentPipe { transform(v, d, l) { return formatPercent(v, l, d); } }
  declPipe(PercentPipe, 'percent');
  class CurrencyPipe {
    transform(v, code, display, d, l) {
      if (v === null || v === undefined || v === '') return null;
      code = code || 'USD';
      let sym;
      if (display === undefined || display === 'symbol' || display === true) sym = hasOwn(CUR_SYMBOLS, code) ? CUR_SYMBOLS[code] : code;
      else if (display === 'symbol-narrow') sym = hasOwn(CUR_NARROW, code) ? CUR_NARROW[code] : hasOwn(CUR_SYMBOLS, code) ? CUR_SYMBOLS[code] : code;
      else if (display === 'code' || display === false) sym = code;
      else sym = String(display);
      return formatCurrency(v, l, sym, code, d);
    }
  }
  declPipe(CurrencyPipe, 'currency');

  const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const NAMED_FORMATS = {
    short: 'M/d/yy, h:mm a', medium: 'MMM d, y, h:mm:ss a', long: 'MMMM d, y, h:mm:ss a z', full: 'EEEE, MMMM d, y, h:mm:ss a zzzz',
    shortDate: 'M/d/yy', mediumDate: 'MMM d, y', longDate: 'MMMM d, y', fullDate: 'EEEE, MMMM d, y',
    shortTime: 'h:mm a', mediumTime: 'h:mm:ss a', longTime: 'h:mm:ss a z', fullTime: 'h:mm:ss a zzzz'
  };
  function toDate(v) {
    if (v instanceof Date) return v;
    if (typeof v === 'number') return new Date(v);
    if (typeof v === 'string') {
      const s = v.trim();
      if (/^\d+$/.test(s)) return new Date(parseInt(s, 10));
      const m = /^(\d{4})-?(\d{1,2})-?(\d{1,2})$/.exec(s);
      if (m) return new Date(+m[1], +m[2] - 1, +m[3]);
      const d = new Date(s);
      if (!isNaN(d.getTime())) return d;
    }
    throw ngError('NG02100', "InvalidPipeArgument: 'Unable to convert \"" + v + "\" into a date' for pipe 'DatePipe'");
  }
  const pad = (n, l) => { let s = String(Math.abs(n)); while (s.length < l) s = '0' + s; return (n < 0 ? '-' : '') + s; };
  function formatDate(value, format, locale, timezone) {
    const real = toDate(value);
    if (isNaN(real.getTime())) throw ngError('NG02100', "InvalidPipeArgument: 'Unable to convert \"" + value + "\" into a date' for pipe 'DatePipe'");
    format = NAMED_FORMATS[format] || format || 'mediumDate';
    let utc = false, offsetMin = null;
    if (timezone === 'UTC' || timezone === 'GMT' || timezone === 'Z') utc = true;
    else if (timezone && /^[+-]\d{2}:?\d{2}$/.test(timezone)) { const m = /^([+-])(\d{2}):?(\d{2})$/.exec(timezone); offsetMin = (m[1] === '-' ? -1 : 1) * (+m[2] * 60 + +m[3]); }
    const d = offsetMin !== null ? new Date(real.getTime() + offsetMin * 60000) : real;
    const useU = utc || offsetMin !== null;
    const Y = useU ? d.getUTCFullYear() : d.getFullYear(), Mo = useU ? d.getUTCMonth() : d.getMonth(), D = useU ? d.getUTCDate() : d.getDate();
    const Wd = useU ? d.getUTCDay() : d.getDay(), H = useU ? d.getUTCHours() : d.getHours(), Mi = useU ? d.getUTCMinutes() : d.getMinutes(), S = useU ? d.getUTCSeconds() : d.getSeconds(), Ms = useU ? d.getUTCMilliseconds() : d.getMilliseconds();
    const off = utc ? 0 : offsetMin !== null ? offsetMin : -real.getTimezoneOffset();
    const offStr = (sep, short) => { const a = Math.abs(off); const h = Math.floor(a / 60), mm = a % 60; return (off < 0 ? '-' : '+') + (short ? String(h) + (mm ? sep + pad(mm, 2) : '') : pad(h, 2) + sep + pad(mm, 2)); };
    const re = /'([^']|'')*'|(G{1,5}|y{1,4}|[ML]{1,5}|d{1,2}|E{1,6}|a{1,5}|B{1,5}|h{1,2}|H{1,2}|m{1,2}|s{1,2}|S{1,3}|z{1,4}|Z{1,5}|O{1,4})/g;
    return format.replace(re, (tok) => {
      if (tok[0] === "'") return tok.slice(1, -1).replace(/''/g, "'");
      const c = tok[0], n = tok.length;
      switch (c) {
        case 'G': return Y > 0 ? (n === 4 ? 'Anno Domini' : n === 5 ? 'A' : 'AD') : (n === 4 ? 'Before Christ' : n === 5 ? 'B' : 'BC');
        case 'y': return n === 2 ? pad(Y % 100, 2) : n === 1 ? String(Y) : pad(Y, n);
        case 'M': case 'L': return n <= 2 ? pad(Mo + 1, n) : n === 3 ? MONTHS[Mo].slice(0, 3) : n === 4 ? MONTHS[Mo] : MONTHS[Mo][0];
        case 'd': return pad(D, n);
        case 'E': return n <= 3 ? WEEKDAYS[Wd].slice(0, 3) : n === 4 ? WEEKDAYS[Wd] : n === 5 ? WEEKDAYS[Wd][0] : WEEKDAYS[Wd].slice(0, 2);
        case 'a': case 'B': return H < 12 ? 'AM' : 'PM';
        case 'h': return pad(H % 12 === 0 ? 12 : H % 12, n);
        case 'H': return pad(H, n);
        case 'm': return pad(Mi, n);
        case 's': return pad(S, n);
        case 'S': return pad(Ms, 3).slice(0, n);
        case 'z': return utc ? 'UTC' : 'GMT' + (off === 0 ? '' : offStr(':', true));
        case 'O': return 'GMT' + (off === 0 && n < 4 ? '' : n === 4 ? offStr(':', false) : offStr(':', true));
        case 'Z': return n < 4 ? offStr('', false) : n === 4 ? 'GMT' + offStr(':', false) : offStr(':', false);
        default: return tok;
      }
    });
  }
  class DatePipe {
    transform(v, format, tz, locale) {
      if (v === null || v === undefined || v === '' || v !== v) return null; // eslint-disable-line no-self-compare
      return formatDate(v, format || 'mediumDate', locale, tz);
    }
  }
  declPipe(DatePipe, 'date');

  class UpperCasePipe { transform(v) { if (v === null || v === undefined) return null; if (typeof v !== 'string') throw ngError('NG02100', "InvalidPipeArgument: '" + v + "' for pipe 'UpperCasePipe'"); return v.toUpperCase(); } }
  declPipe(UpperCasePipe, 'uppercase');
  class LowerCasePipe { transform(v) { if (v === null || v === undefined) return null; if (typeof v !== 'string') throw ngError('NG02100', "InvalidPipeArgument: '" + v + "' for pipe 'LowerCasePipe'"); return v.toLowerCase(); } }
  declPipe(LowerCasePipe, 'lowercase');
  class TitleCasePipe { transform(v) { if (v === null || v === undefined) return null; if (typeof v !== 'string') throw ngError('NG02100', "InvalidPipeArgument: '" + v + "' for pipe 'TitleCasePipe'"); return v.replace(/[A-Za-zÀ-ɏ]\S*/g, (w) => w[0].toUpperCase() + w.slice(1).toLowerCase()); } }
  declPipe(TitleCasePipe, 'titlecase');
  class JsonPipe { transform(v) { return JSON.stringify(v, null, 2); } }
  declPipe(JsonPipe, 'json', false);
  class SlicePipe {
    transform(v, start, end) {
      if (v === null || v === undefined) return null;
      if (typeof v !== 'string' && !Array.isArray(v)) throw ngError('NG02100', "InvalidPipeArgument: '" + v + "' for pipe 'SlicePipe'");
      return v.slice(start, end);
    }
  }
  declPipe(SlicePipe, 'slice', false);
  function defaultKvCompare(a, b) {
    const x = a.key, y = b.key;
    if (x === y) return 0;
    if (x === undefined) return 1;
    if (y === undefined) return -1;
    if (x === null) return 1;
    if (y === null) return -1;
    if (typeof x === 'string' && typeof y === 'string') return x < y ? -1 : 1;
    if (typeof x === 'number' && typeof y === 'number') return x - y;
    if (typeof x === 'boolean' && typeof y === 'boolean') return +x - +y;
    return String(x) < String(y) ? -1 : 1;
  }
  class KeyValuePipe {
    constructor() { this._prev = null; this._input = null; }
    transform(input, cmp) {
      if (!input || (!(input instanceof Map) && typeof input !== 'object')) return null;
      const entries = input instanceof Map ? [...input.entries()].map(([key, value]) => ({ key, value })) : Object.keys(input).map((key) => ({ key, value: input[key] }));
      entries.sort(cmp || defaultKvCompare);
      const p = this._prev;
      if (p && p.length === entries.length && p.every((e, i) => Object.is(e.key, entries[i].key) && Object.is(e.value, entries[i].value))) return p;
      this._prev = entries;
      return entries;
    }
  }
  declPipe(KeyValuePipe, 'keyvalue', false);
  class I18nPluralPipe {
    transform(v, map) {
      if (v === null || v === undefined) return '';
      const key = '=' + v;
      const s = hasOwn(map, key) ? map[key] : map.other;
      return String(s === undefined ? '' : s).replace(/#/g, String(v));
    }
  }
  declPipe(I18nPluralPipe, 'i18nPlural');
  class I18nSelectPipe { transform(v, map) { if (v === null || v === undefined) return ''; return hasOwn(map, v) ? map[v] : map.other === undefined ? '' : map.other; } }
  declPipe(I18nSelectPipe, 'i18nSelect');

  const COMMON_DIRECTIVES = [NgIf, NgForOf, NgSwitch, NgSwitchCase, NgSwitchDefault, NgClass, NgStyle, NgTemplateOutlet, NgOptimizedImage, AsyncPipe, DecimalPipe, PercentPipe, CurrencyPipe, DatePipe, UpperCasePipe, LowerCasePipe, TitleCasePipe, JsonPipe, SlicePipe, KeyValuePipe, I18nPluralPipe, I18nSelectPipe];
  class CommonModule {}
  NgModule({ exports: COMMON_DIRECTIVES })(CommonModule);

  /* ==================================================================== @angular/forms */

  const NG_VALUE_ACCESSOR = new InjectionToken('NgValueAccessor');
  const NG_VALIDATORS = new InjectionToken('NgValidators');
  const NG_ASYNC_VALIDATORS = new InjectionToken('NgAsyncValidators');
  const isEmptyValue = (v) => v === null || v === undefined || ((typeof v === 'string' || Array.isArray(v)) && v.length === 0);
  const hasLen = (v) => v !== null && v !== undefined && typeof v.length === 'number';
  const EMAIL_RE = /^(?=.{1,254}$)(?=.{1,64}@)[a-zA-Z0-9!#$%&'*+/=?^_`{|}~-]+(?:\.[a-zA-Z0-9!#$%&'*+/=?^_`{|}~-]+)*@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/;
  const mergeErrors = (arr) => { const res = {}; arr.forEach((e) => { if (e) Object.assign(res, e); }); return Object.keys(res).length === 0 ? null : res; };
  const normValidator = (v) => (isFn(v) ? v : (c) => v.validate(c));
  const normAsync = (v) => (isFn(v) ? v : (c) => v.validate(c));
  const toObs = (r) => (r && isFn(r.then) ? rx.from(r) : r);

  class Validators {
    static min(min) { return (c) => { if (isEmptyValue(c.value) || isEmptyValue(min)) return null; const v = parseFloat(c.value); return !isNaN(v) && v < parseFloat(min) ? { min: { min, actual: c.value } } : null; }; }
    static max(max) { return (c) => { if (isEmptyValue(c.value) || isEmptyValue(max)) return null; const v = parseFloat(c.value); return !isNaN(v) && v > parseFloat(max) ? { max: { max, actual: c.value } } : null; }; }
    static required(c) { return isEmptyValue(c.value) ? { required: true } : null; }
    static requiredTrue(c) { return c.value === true ? null : { required: true }; }
    static email(c) { if (isEmptyValue(c.value)) return null; return EMAIL_RE.test(c.value) ? null : { email: true }; }
    static minLength(n) { return (c) => { if (isEmptyValue(c.value) || !hasLen(c.value)) return null; return c.value.length < n ? { minlength: { requiredLength: n, actualLength: c.value.length } } : null; }; }
    static maxLength(n) { return (c) => (hasLen(c.value) && c.value.length > n ? { maxlength: { requiredLength: n, actualLength: c.value.length } } : null); }
    static pattern(p) {
      if (!p) return Validators.nullValidator;
      let regex, str;
      if (typeof p === 'string') { str = (p[0] !== '^' ? '^' : '') + p + (p[p.length - 1] !== '$' ? '$' : ''); regex = new RegExp(str); } else { str = p.toString(); regex = p; }
      return (c) => { if (isEmptyValue(c.value)) return null; const v = c.value; return regex.test(v) ? null : { pattern: { requiredPattern: str, actualValue: v } }; };
    }
    static nullValidator() { return null; }
    static compose(vs) {
      if (!vs) return null;
      const present = vs.filter((v) => v !== null && v !== undefined);
      if (!present.length) return null;
      return (c) => mergeErrors(present.map((v) => normValidator(v)(c)));
    }
    static composeAsync(vs) {
      if (!vs) return null;
      const present = vs.filter((v) => v !== null && v !== undefined);
      if (!present.length) return null;
      return (c) => rx.forkJoin(present.map((v) => rx.from(toObs(normAsync(v)(c))).pipe(rx.operators.take(1)))).pipe(rx.operators.map(mergeErrors));
    }
  }
  const coerceV = (v) => (Array.isArray(v) ? Validators.compose(v.map(normValidator)) : v ? normValidator(v) : null);
  const coerceA = (v) => (Array.isArray(v) ? Validators.composeAsync(v.map(normAsync)) : v ? normAsync(v) : null);
  const pickV = (o) => (o && !isFn(o) && !Array.isArray(o) && isObj(o) && !('validate' in o) ? o.validators || null : o || null);
  const pickA = (o, a) => (o && !isFn(o) && !Array.isArray(o) && isObj(o) && !('validate' in o) ? o.asyncValidators || null : a || null);

  class AbstractControl {
    constructor(validators, asyncValidators) {
      this._rawValidators = validators; this._rawAsyncValidators = asyncValidators;
      this._composedValidatorFn = coerceV(validators); this._composedAsyncValidatorFn = coerceA(asyncValidators);
      this._onCollectionChange = noop; this._onDisabledChange = [];
      this._parent = null; this._pendingDirty = false; this._pendingTouched = false; this._hasOwnPendingAsyncValidator = false;
      this.pristine = true; this.touched = false; this.value = null; this.status = 'VALID'; this.errors = null;
      this.valueChanges = new EventEmitter(); this.statusChanges = new EventEmitter();
    }
    get parent() { return this._parent; }
    get validator() { return this._composedValidatorFn; }
    set validator(v) { this._rawValidators = this._composedValidatorFn = v; }
    get asyncValidator() { return this._composedAsyncValidatorFn; }
    set asyncValidator(v) { this._rawAsyncValidators = this._composedAsyncValidatorFn = v; }
    get root() { let x = this; while (x._parent) x = x._parent; return x; }
    get valid() { return this.status === 'VALID'; }
    get invalid() { return this.status === 'INVALID'; }
    get pending() { return this.status === 'PENDING'; }
    get disabled() { return this.status === 'DISABLED'; }
    get enabled() { return this.status !== 'DISABLED'; }
    get dirty() { return !this.pristine; }
    get untouched() { return !this.touched; }
    get updateOn() { return 'change'; }
    setValidators(v) { this._rawValidators = v; this._composedValidatorFn = coerceV(v); }
    setAsyncValidators(v) { this._rawAsyncValidators = v; this._composedAsyncValidatorFn = coerceA(v); }
    addValidators(v) { this.setValidators([].concat(this._rawValidators || [], v)); }
    addAsyncValidators(v) { this.setAsyncValidators([].concat(this._rawAsyncValidators || [], v)); }
    removeValidators(v) { const rm = [].concat(v); this.setValidators([].concat(this._rawValidators || []).filter((x) => rm.indexOf(x) < 0)); }
    hasValidator(v) { return [].concat(this._rawValidators || []).indexOf(v) >= 0; }
    clearValidators() { this.validator = null; }
    clearAsyncValidators() { this.asyncValidator = null; }
    markAsTouched(o) { o = o || {}; this.touched = true; if (this._parent && !o.onlySelf) this._parent.markAsTouched(o); }
    markAllAsTouched() { this.markAsTouched({ onlySelf: true }); this._forEachChild((c) => c.markAllAsTouched()); }
    markAsUntouched(o) { o = o || {}; this.touched = false; this._pendingTouched = false; this._forEachChild((c) => c.markAsUntouched({ onlySelf: true })); if (this._parent && !o.onlySelf) this._parent._updateTouched(o); }
    markAsDirty(o) { o = o || {}; this.pristine = false; if (this._parent && !o.onlySelf) this._parent.markAsDirty(o); }
    markAsPristine(o) { o = o || {}; this.pristine = true; this._pendingDirty = false; this._forEachChild((c) => c.markAsPristine({ onlySelf: true })); if (this._parent && !o.onlySelf) this._parent._updatePristine(o); }
    markAsPending(o) { o = o || {}; this.status = 'PENDING'; if (o.emitEvent !== false) this.statusChanges.emit(this.status); if (this._parent && !o.onlySelf) this._parent.markAsPending(o); }
    disable(o) {
      o = o || {};
      const skip = this._parentMarkedDirty(o.onlySelf);
      this.status = 'DISABLED'; this.errors = null;
      this._forEachChild((c) => c.disable(Object.assign({}, o, { onlySelf: true })));
      this._updateValue();
      if (o.emitEvent !== false) { this.valueChanges.emit(this.value); this.statusChanges.emit(this.status); }
      this._updateAncestors(Object.assign({}, o, { skipPristineCheck: skip }));
      this._onDisabledChange.forEach((f) => f(true));
    }
    enable(o) {
      o = o || {};
      const skip = this._parentMarkedDirty(o.onlySelf);
      this.status = 'VALID';
      this._forEachChild((c) => c.enable(Object.assign({}, o, { onlySelf: true })));
      this.updateValueAndValidity({ onlySelf: true, emitEvent: o.emitEvent });
      this._updateAncestors(Object.assign({}, o, { skipPristineCheck: skip }));
      this._onDisabledChange.forEach((f) => f(false));
    }
    _updateAncestors(o) {
      if (this._parent && !o.onlySelf) {
        this._parent.updateValueAndValidity(o);
        if (!o.skipPristineCheck) this._parent._updatePristine();
        this._parent._updateTouched();
      }
    }
    setParent(p) { this._parent = p; }
    updateValueAndValidity(o) {
      o = o || {};
      this._setInitialStatus();
      this._updateValue();
      if (this.enabled) {
        this._cancelExistingSubscription();
        this.errors = this._runValidator();
        this.status = this._calculateStatus();
        if (this.status === 'VALID' || this.status === 'PENDING') this._runAsyncValidator(o.emitEvent);
      }
      if (o.emitEvent !== false) { this.valueChanges.emit(this.value); this.statusChanges.emit(this.status); }
      if (this._parent && !o.onlySelf) this._parent.updateValueAndValidity(o);
    }
    _updateTreeValidity(o) { o = o || { emitEvent: true }; this._forEachChild((c) => c._updateTreeValidity && c._updateTreeValidity(o)); this.updateValueAndValidity({ onlySelf: true, emitEvent: o.emitEvent }); }
    _setInitialStatus() { this.status = this._allControlsDisabled() ? 'DISABLED' : 'VALID'; }
    _runValidator() { return this.validator ? this.validator(this) : null; }
    _runAsyncValidator(emitEvent) {
      if (this.asyncValidator) {
        this.status = 'PENDING'; this._hasOwnPendingAsyncValidator = true;
        const obs = rx.from(toObs(this.asyncValidator(this)));
        this._asyncSub = obs.pipe(rx.operators.take(1)).subscribe((errors) => { this._hasOwnPendingAsyncValidator = false; this.setErrors(errors, { emitEvent }); });
      }
    }
    _cancelExistingSubscription() { if (this._asyncSub) { this._asyncSub.unsubscribe(); this._hasOwnPendingAsyncValidator = false; this._asyncSub = null; } }
    setErrors(errors, o) { o = o || {}; this.errors = errors; this._updateControlsErrors(o.emitEvent !== false); }
    getError(code, path) { const c = path ? this.get(path) : this; return c && c.errors ? c.errors[code] : null; }
    hasError(code, path) { return !!this.getError(code, path); }
    get(path) {
      if (path === null || path === undefined) return null;
      if (!Array.isArray(path)) path = String(path).split('.');
      if (path.length === 0) return null;
      let cur = this;
      for (const name of path) {
        if (cur instanceof FormGroup) cur = hasOwn(cur.controls, name) ? cur.controls[name] : null;
        else if (cur instanceof FormArray) cur = cur.at(parseInt(name, 10)) || null;
        else cur = null;
        if (!cur) return null;
      }
      return cur;
    }
    _updateControlsErrors(emit) { this.status = this._calculateStatus(); if (emit) this.statusChanges.emit(this.status); if (this._parent) this._parent._updateControlsErrors(emit); }
    _calculateStatus() {
      if (this._allControlsDisabled()) return 'DISABLED';
      if (this.errors) return 'INVALID';
      if (this._hasOwnPendingAsyncValidator || this._anyControlsHaveStatus('PENDING')) return 'PENDING';
      if (this._anyControlsHaveStatus('INVALID')) return 'INVALID';
      return 'VALID';
    }
    _anyControlsHaveStatus(s) { return this._anyControls((c) => c.status === s); }
    _anyControlsDirty() { return this._anyControls((c) => c.dirty); }
    _anyControlsTouched() { return this._anyControls((c) => c.touched); }
    _updatePristine(o) { o = o || {}; this.pristine = !this._anyControlsDirty(); if (this._parent && !o.onlySelf) this._parent._updatePristine(o); }
    _updateTouched(o) { o = o || {}; this.touched = this._anyControlsTouched(); if (this._parent && !o.onlySelf) this._parent._updateTouched(o); }
    _parentMarkedDirty(onlySelf) { const p = this._parent; return !onlySelf && !!p && p.dirty && !p._anyControlsDirty(); }
    _registerOnCollectionChange(fn) { this._onCollectionChange = fn; }
    _forEachChild() {}
  }

  const isBoxed = (v) => isObj(v) && Object.keys(v).length === 2 && 'value' in v && 'disabled' in v;
  class FormControl extends AbstractControl {
    constructor(formState, validatorOrOpts, asyncValidator) {
      super(pickV(validatorOrOpts), pickA(validatorOrOpts, asyncValidator));
      this._onChange = [];
      this.defaultValue = null;
      this._applyFormState(formState === undefined ? null : formState);
      this.updateValueAndValidity({ onlySelf: true, emitEvent: false });
      if (isObj(validatorOrOpts) && !isFn(validatorOrOpts) && !Array.isArray(validatorOrOpts) && validatorOrOpts.nonNullable) this.defaultValue = this.value;
    }
    setValue(value, o) {
      o = o || {};
      this.value = this._pendingValue = value;
      if (this._onChange.length && o.emitModelToViewChange !== false) this._onChange.forEach((cb) => cb(this.value, o.emitViewToModelChange !== false));
      this.updateValueAndValidity(o);
    }
    patchValue(v, o) { this.setValue(v, o); }
    reset(formState, o) {
      o = o || {};
      this._applyFormState(formState === undefined ? this.defaultValue : formState);
      this.markAsPristine(o); this.markAsUntouched(o);
      this.setValue(this.value, o);
      this._pendingChange = false;
    }
    _updateValue() {}
    _anyControls() { return false; }
    _allControlsDisabled() { return this.disabled; }
    registerOnChange(fn) { this._onChange.push(fn); }
    _unregisterOnChange(fn) { const i = this._onChange.indexOf(fn); if (i >= 0) this._onChange.splice(i, 1); }
    registerOnDisabledChange(fn) { this._onDisabledChange.push(fn); }
    _applyFormState(s) {
      if (isBoxed(s)) {
        this.value = this._pendingValue = s.value;
        if (s.disabled) this.disable({ onlySelf: true, emitEvent: false }); else this.enable({ onlySelf: true, emitEvent: false });
      } else this.value = this._pendingValue = s;
    }
    getRawValue() { return this.value; }
  }

  class FormGroup extends AbstractControl {
    constructor(controls, validatorOrOpts, asyncValidator) {
      super(pickV(validatorOrOpts), pickA(validatorOrOpts, asyncValidator));
      this.controls = controls;
      this._forEachChild((c) => { c.setParent(this); c._registerOnCollectionChange(this._onCollectionChange); });
      this.updateValueAndValidity({ onlySelf: true, emitEvent: false });
    }
    registerControl(name, c) { if (this.controls[name]) return this.controls[name]; this.controls[name] = c; c.setParent(this); c._registerOnCollectionChange(this._onCollectionChange); return c; }
    addControl(name, c, o) { this.registerControl(name, c); this.updateValueAndValidity({ emitEvent: (o || {}).emitEvent }); this._onCollectionChange(); }
    removeControl(name, o) { if (this.controls[name]) this.controls[name]._registerOnCollectionChange(noop); delete this.controls[name]; this.updateValueAndValidity({ emitEvent: (o || {}).emitEvent }); this._onCollectionChange(); }
    setControl(name, c, o) { if (this.controls[name]) this.controls[name]._registerOnCollectionChange(noop); delete this.controls[name]; if (c) this.registerControl(name, c); this.updateValueAndValidity({ emitEvent: (o || {}).emitEvent }); this._onCollectionChange(); }
    contains(name) { return hasOwn(this.controls, name) && this.controls[name].enabled; }
    setValue(value, o) {
      o = o || {};
      this._forEachChild((c, name) => { if (value[name] === undefined) throw new Error("NG01002: Must supply a value for form control with name: '" + name + "'."); });
      Object.keys(value).forEach((name) => {
        if (!this.controls[name]) throw new Error("NG01001: Cannot find form control with name: " + name + '.');
        this.controls[name].setValue(value[name], { onlySelf: true, emitEvent: o.emitEvent });
      });
      this.updateValueAndValidity(o);
    }
    patchValue(value, o) {
      o = o || {};
      if (value === null || value === undefined) return;
      Object.keys(value).forEach((name) => { const c = this.controls[name]; if (c) c.patchValue(value[name], { onlySelf: true, emitEvent: o.emitEvent }); });
      this.updateValueAndValidity(o);
    }
    reset(value, o) {
      value = value || {}; o = o || {};
      this._forEachChild((c, name) => { c.reset(value[name], { onlySelf: true, emitEvent: o.emitEvent }); });
      this._updatePristine(o); this._updateTouched(o);
      this.updateValueAndValidity(o);
    }
    getRawValue() { const acc = {}; this._forEachChild((c, name) => { acc[name] = c.getRawValue(); }); return acc; }
    _forEachChild(cb) { Object.keys(this.controls).forEach((k) => { const c = this.controls[k]; if (c) cb(c, k); }); }
    _updateValue() { const acc = {}; this._forEachChild((c, name) => { if (c.enabled || this.disabled) acc[name] = c.value; }); this.value = acc; }
    _anyControls(cb) { return Object.keys(this.controls).some((name) => this.contains(name) && cb(this.controls[name])); }
    _allControlsDisabled() { const ks = Object.keys(this.controls); for (const k of ks) if (this.controls[k].enabled) return false; return ks.length > 0 || this.disabled; }
  }
  class FormArray extends AbstractControl {
    constructor(controls, validatorOrOpts, asyncValidator) {
      super(pickV(validatorOrOpts), pickA(validatorOrOpts, asyncValidator));
      this.controls = controls;
      this._forEachChild((c) => { c.setParent(this); c._registerOnCollectionChange(this._onCollectionChange); });
      this.updateValueAndValidity({ onlySelf: true, emitEvent: false });
    }
    at(i) { return this.controls[i < 0 ? i + this.controls.length : i]; }
    push(c, o) { this.controls.push(c); this._registerControl(c); this.updateValueAndValidity({ emitEvent: (o || {}).emitEvent }); this._onCollectionChange(); }
    insert(i, c, o) { this.controls.splice(i, 0, c); this._registerControl(c); this.updateValueAndValidity({ emitEvent: (o || {}).emitEvent }); }
    removeAt(i, o) { const idx = i < 0 ? i + this.controls.length : i; if (this.controls[idx]) this.controls[idx]._registerOnCollectionChange(noop); this.controls.splice(idx, 1); this.updateValueAndValidity({ emitEvent: (o || {}).emitEvent }); }
    setControl(i, c, o) { const idx = i < 0 ? i + this.controls.length : i; if (this.controls[idx]) this.controls[idx]._registerOnCollectionChange(noop); this.controls.splice(idx, 1); if (c) { this.controls.splice(idx, 0, c); this._registerControl(c); } this.updateValueAndValidity({ emitEvent: (o || {}).emitEvent }); this._onCollectionChange(); }
    get length() { return this.controls.length; }
    setValue(value, o) {
      o = o || {};
      value.forEach((v, i) => { if (!this.at(i)) throw new Error('NG01001: Cannot find form control at index ' + i); this.at(i).setValue(v, { onlySelf: true, emitEvent: o.emitEvent }); });
      this.updateValueAndValidity(o);
    }
    patchValue(value, o) { o = o || {}; if (value === null || value === undefined) return; value.forEach((v, i) => { if (this.at(i)) this.at(i).patchValue(v, { onlySelf: true, emitEvent: o.emitEvent }); }); this.updateValueAndValidity(o); }
    reset(value, o) { value = value || []; o = o || {}; this._forEachChild((c, i) => { c.reset(value[i], { onlySelf: true, emitEvent: o.emitEvent }); }); this._updatePristine(o); this._updateTouched(o); this.updateValueAndValidity(o); }
    getRawValue() { return this.controls.map((c) => c.getRawValue()); }
    clear(o) { if (this.controls.length < 1) return; this._forEachChild((c) => c._registerOnCollectionChange(noop)); this.controls.splice(0); this.updateValueAndValidity({ emitEvent: (o || {}).emitEvent }); }
    _registerControl(c) { c.setParent(this); c._registerOnCollectionChange(this._onCollectionChange); }
    _forEachChild(cb) { this.controls.forEach((c, i) => cb(c, i)); }
    _updateValue() { this.value = this.controls.filter((c) => c.enabled || this.disabled).map((c) => c.value); }
    _anyControls(cb) { return this.controls.some((c) => c.enabled && cb(c)); }
    _allControlsDisabled() { for (const c of this.controls) if (c.enabled) return false; return this.controls.length > 0 || this.disabled; }
  }
  const FormRecord = FormGroup;

  class FormBuilder {
    constructor() { this.useNonNullable = false; }
    get nonNullable() { const f = new FormBuilder(); f.useNonNullable = true; return f; }
    group(cfg, options) {
      const controls = {};
      Object.keys(cfg).forEach((k) => { controls[k] = this._create(cfg[k]); });
      let validators = null, asyncValidators = null;
      if (options) {
        if (isObj(options) && ('validators' in options || 'asyncValidators' in options || 'updateOn' in options)) { validators = options.validators || null; asyncValidators = options.asyncValidators || null; }
        else { validators = options.validator || null; asyncValidators = options.asyncValidator || null; }
      }
      return new FormGroup(controls, { validators, asyncValidators });
    }
    record(cfg, options) { return this.group(cfg, options); }
    control(state, validatorOrOpts, asyncValidator) {
      if (this.useNonNullable) {
        const opts = isObj(validatorOrOpts) && !Array.isArray(validatorOrOpts) && !isFn(validatorOrOpts) && ('validators' in validatorOrOpts || 'asyncValidators' in validatorOrOpts) ? validatorOrOpts : { validators: validatorOrOpts, asyncValidators: asyncValidator };
        return new FormControl(state, Object.assign({}, opts, { nonNullable: true }));
      }
      return new FormControl(state, validatorOrOpts, asyncValidator);
    }
    array(cfg, validatorOrOpts, asyncValidator) { return new FormArray(cfg.map((c) => this._create(c)), validatorOrOpts, asyncValidator); }
    _create(c) {
      if (c instanceof AbstractControl) return c;
      if (Array.isArray(c)) return this.control(c[0], c.length > 1 ? c[1] : null, c.length > 2 ? c[2] : null);
      return this.control(c);
    }
  }
  Injectable({ providedIn: 'root' })(FormBuilder);

  /* ---- directives ---- */
  class AbstractControlDirective {
    get value() { return this.control ? this.control.value : null; }
    get valid() { return this.control ? this.control.valid : null; }
    get invalid() { return this.control ? this.control.invalid : null; }
    get pending() { return this.control ? this.control.pending : null; }
    get disabled() { return this.control ? this.control.disabled : null; }
    get enabled() { return this.control ? this.control.enabled : null; }
    get errors() { return this.control ? this.control.errors : null; }
    get pristine() { return this.control ? this.control.pristine : null; }
    get dirty() { return this.control ? this.control.dirty : null; }
    get touched() { return this.control ? this.control.touched : null; }
    get status() { return this.control ? this.control.status : null; }
    get untouched() { return this.control ? this.control.untouched : null; }
    get statusChanges() { return this.control ? this.control.statusChanges : null; }
    get valueChanges() { return this.control ? this.control.valueChanges : null; }
    get path() { return null; }
    reset(value) { if (this.control) this.control.reset(value); }
    hasError(code, path) { return this.control ? this.control.hasError(code, path) : false; }
    getError(code, path) { return this.control ? this.control.getError(code, path) : null; }
  }
  class ControlContainer extends AbstractControlDirective {
    get formDirective() { return null; }
  }
  class NgControl extends AbstractControlDirective {
    constructor() { super(); this.name = null; this.valueAccessor = null; this._rawValidators = []; this._rawAsyncValidators = []; }
    get validator() { return Validators.compose(this._rawValidators.map(normValidator)); }
    get asyncValidator() { return Validators.composeAsync(this._rawAsyncValidators.map(normAsync)); }
  }
  const controlPath = (name, parent) => [].concat(parent.path, [name]);
  const isPropUpdated = (changes, viewModel) => {
    if (!hasOwn(changes, 'model')) return false;
    const c = changes.model;
    return c.isFirstChange() ? true : !Object.is(viewModel, c.currentValue);
  };
  const boolAttr = (v) => v !== null && v !== undefined && v !== false && String(v) !== 'false';

  function selectValueAccessor(dir, accessors) {
    if (!accessors) return null;
    let def = null, builtin = null, custom = null;
    accessors.forEach((a) => {
      if (a instanceof DefaultValueAccessor) def = a;
      else if (a instanceof CheckboxControlValueAccessor || a instanceof NumberValueAccessor || a instanceof RangeValueAccessor || a instanceof SelectControlValueAccessor || a instanceof RadioControlValueAccessor) {
        if (builtin) throw new Error('NG01200: More than one built-in value accessor matches form control with unspecified name attribute');
        builtin = a;
      } else {
        if (custom) throw new Error('NG01200: More than one custom value accessor matches form control with unspecified name attribute');
        custom = a;
      }
    });
    return custom || builtin || def || null;
  }
  function dirLabel(dir) { return dir.name !== null && dir.name !== undefined ? "with name: '" + dir.name + "'" : 'with unspecified name attribute'; }
  function setUpControl(control, dir) {
    if (!control) throw new Error('NG01201: Cannot find control ' + dirLabel(dir));
    const acc = dir.valueAccessor;
    if (!acc) throw new Error('NG01203: No value accessor for form control ' + dirLabel(dir) + '.');
    const dv = dir.validator, da = dir.asyncValidator;
    if (dv) control.setValidators([].concat(control._rawValidators || [], dv));
    if (da) control.setAsyncValidators([].concat(control._rawAsyncValidators || [], da));
    (dir._rawValidators || []).forEach((v) => { if (v && isFn(v.registerOnValidatorChange)) v.registerOnValidatorChange(() => control.updateValueAndValidity()); });
    acc.writeValue(control.value);
    if (isFn(acc.setDisabledState)) acc.setDisabledState(control.disabled);
    acc.registerOnChange((nv) => {
      control._pendingValue = nv; control._pendingChange = true; control._pendingDirty = true;
      control.markAsDirty();
      control.setValue(nv, { emitModelToViewChange: false });
      dir.viewToModelUpdate(nv);
    });
    acc.registerOnTouched(() => { control._pendingTouched = true; control.markAsTouched(); });
    const mc = (nv, emit) => { acc.writeValue(nv); if (emit) dir.viewToModelUpdate(nv); };
    control.registerOnChange(mc);
    dir._cleanup = () => { control._unregisterOnChange(mc); };
    if (isFn(acc.setDisabledState)) control.registerOnDisabledChange((d) => acc.setDisabledState(d));
  }
  function cleanUpControl(control, dir) { if (dir._cleanup) { dir._cleanup(); dir._cleanup = null; } }
  function setUpContainer(control, dir) {
    const dv = dir.validator;
    if (dv && control) control.setValidators([].concat(control._rawValidators || [], dv));
  }

  /* value accessors */
  class DefaultValueAccessor {
    constructor(el) { this._el = el.nativeElement; this.onChange = noop; this.onTouched = noop; this._composing = false; }
    writeValue(v) { this._el.value = v === null || v === undefined ? '' : v; }
    registerOnChange(fn) { this.onChange = fn; }
    registerOnTouched(fn) { this.onTouched = fn; }
    setDisabledState(d) { this._el.disabled = d; }
    _handleInput(v) { if (!this._composing) this.onChange(v); }
    _compositionStart() { this._composing = true; }
    _compositionEnd(v) { this._composing = false; this.onChange(v); }
  }
  declDir(DefaultValueAccessor, {
    selector: 'input:not([type=checkbox])[formControlName],textarea[formControlName],input:not([type=checkbox])[formControl],textarea[formControl],input:not([type=checkbox])[ngModel],textarea[ngModel],[ngDefaultControl]',
    host: { '(input)': '_handleInput($event.target.value)', '(blur)': 'onTouched()', '(compositionstart)': '_compositionStart()', '(compositionend)': '_compositionEnd($event.target.value)' },
    providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => DefaultValueAccessor), multi: true }]
  }, [ElementRef]);

  class NumberValueAccessor extends DefaultValueAccessor {
    writeValue(v) { this._el.value = v === null || v === undefined ? '' : v; }
    registerOnChange(fn) { this.onChange = (v) => fn(v === '' ? null : parseFloat(v)); }
  }
  declDir(NumberValueAccessor, {
    selector: 'input[type=number][formControlName],input[type=number][formControl],input[type=number][ngModel]',
    host: { '(input)': 'onChange($event.target.value)', '(change)': 'onChange($event.target.value)', '(blur)': 'onTouched()' },
    providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => NumberValueAccessor), multi: true }]
  }, [ElementRef]);
  class RangeValueAccessor extends NumberValueAccessor {
    writeValue(v) { this._el.value = String(v); }
  }
  declDir(RangeValueAccessor, {
    selector: 'input[type=range][formControlName],input[type=range][formControl],input[type=range][ngModel]',
    host: { '(change)': 'onChange($event.target.value)', '(input)': 'onChange($event.target.value)', '(blur)': 'onTouched()' },
    providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => RangeValueAccessor), multi: true }]
  }, [ElementRef]);
  class CheckboxControlValueAccessor extends DefaultValueAccessor {
    writeValue(v) { this._el.checked = !!v; }
  }
  declDir(CheckboxControlValueAccessor, {
    selector: 'input[type=checkbox][formControlName],input[type=checkbox][formControl],input[type=checkbox][ngModel]',
    host: { '(change)': 'onChange($event.target.checked)', '(blur)': 'onTouched()' },
    providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => CheckboxControlValueAccessor), multi: true }]
  }, [ElementRef]);

  const buildValueString = (id, value) => { if (id === null || id === undefined) return String(value); if (value && typeof value === 'object') value = 'Object'; return (id + ': ' + value).slice(0, 50); };
  class SelectControlValueAccessor extends DefaultValueAccessor {
    constructor(el) { super(el); this._optionMap = new Map(); this._idCounter = 0; this.value = null; this.compareWith = Object.is; }
    writeValue(value) {
      this.value = value;
      const id = this._getOptionId(value);
      this._el.value = buildValueString(id, value);
    }
    registerOnChange(fn) { this.onChange = (valueString) => { this.value = this._getOptionValue(valueString); fn(this.value); }; }
    _registerOption() { return (this._idCounter++).toString(); }
    _getOptionId(value) { for (const id of this._optionMap.keys()) if (this.compareWith(this._optionMap.get(id), value)) return id; return null; }
    _getOptionValue(vs) { const id = String(vs).split(':')[0]; return this._optionMap.has(id) ? this._optionMap.get(id) : vs; }
  }
  declDir(SelectControlValueAccessor, {
    selector: 'select:not([multiple])[formControlName],select:not([multiple])[formControl],select:not([multiple])[ngModel]',
    inputs: ['compareWith'],
    host: { '(change)': 'onChange($event.target.value)', '(blur)': 'onTouched()' },
    providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => SelectControlValueAccessor), multi: true }]
  }, [ElementRef]);
  class NgSelectOption {
    constructor(el, select) { this._el = el.nativeElement; this._select = select; if (select) this.id = select._registerOption(); }
    set ngValue(v) {
      if (!this._select) return;
      this._select._optionMap.set(this.id, v);
      this._el.value = buildValueString(this.id, v);
      this._select.writeValue(this._select.value);
    }
    set value(v) { this._el.value = v; if (this._select) this._select.writeValue(this._select.value); }
    ngOnDestroy() { if (this._select) { this._select._optionMap.delete(this.id); this._select.writeValue(this._select.value); } }
  }
  declDir(NgSelectOption, { selector: 'option', inputs: ['ngValue', 'value'] }, [ElementRef, [SelectControlValueAccessor, F.Optional | F.Host]]);

  class RadioControlRegistry {
    constructor() { this._accessors = []; }
    add(control, acc) { this._accessors.push([control, acc]); }
    remove(acc) { for (let i = this._accessors.length - 1; i >= 0; --i) if (this._accessors[i][1] === acc) { this._accessors.splice(i, 1); return; } }
    select(acc) {
      this._accessors.forEach((p) => { if (p[0].control && acc._control.control && p[0]._parent === acc._control._parent && p[1].name === acc.name && p[1] !== acc) p[1].fireUncheck(acc.value); });
    }
  }
  Injectable({ providedIn: 'root' })(RadioControlRegistry);
  class RadioControlValueAccessor extends DefaultValueAccessor {
    constructor(el, registry, injector) { super(el); this._registry = registry; this._injector = injector; this._state = false; this.name = undefined; this.value = undefined; }
    ngOnInit() { this._control = this._injector.get(NgControl); if (!this.name && this.formControlName) this.name = this.formControlName; this._registry.add(this._control, this); }
    ngOnDestroy() { this._registry.remove(this); }
    writeValue(v) { this._state = v === this.value; this._el.checked = this._state; }
    registerOnChange(fn) { this._fn = fn; this.onChange = () => { fn(this.value); this._registry.select(this); }; }
    fireUncheck(v) { this.writeValue(v); }
  }
  declDir(RadioControlValueAccessor, {
    selector: 'input[type=radio][formControlName],input[type=radio][formControl],input[type=radio][ngModel]',
    inputs: ['name', 'formControlName', 'value'],
    host: { '(change)': 'onChange()', '(blur)': 'onTouched()' },
    providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => RadioControlValueAccessor), multi: true }]
  }, [ElementRef, RadioControlRegistry, Injector]);

  /* status classes */
  class NgControlStatus {
    constructor(cd) { this._cd = cd; }
    get c() { return this._cd && this._cd.control; }
    get isUntouched() { return !!this.c && this.c.untouched; }
    get isTouched() { return !!this.c && this.c.touched; }
    get isPristine() { return !!this.c && this.c.pristine; }
    get isDirty() { return !!this.c && this.c.dirty; }
    get isValid() { return !!this.c && this.c.valid; }
    get isInvalid() { return !!this.c && this.c.invalid; }
    get isPending() { return !!this.c && this.c.pending; }
  }
  const STATUS_HOST = { '[class.ng-untouched]': 'isUntouched', '[class.ng-touched]': 'isTouched', '[class.ng-pristine]': 'isPristine', '[class.ng-dirty]': 'isDirty', '[class.ng-valid]': 'isValid', '[class.ng-invalid]': 'isInvalid', '[class.ng-pending]': 'isPending' };
  declDir(NgControlStatus, { selector: '[formControlName],[ngModel],[formControl]', host: STATUS_HOST }, [[NgControl, F.Self]]);
  class NgControlStatusGroup extends NgControlStatus {
    get isSubmitted() { return !!this._cd && !!this._cd.submitted; }
  }
  declDir(NgControlStatusGroup, { selector: '[formGroupName],[formArrayName],[ngModelGroup],[formGroup],form:not([ngNoForm]),[ngForm]', host: Object.assign({}, STATUS_HOST, { '[class.ng-submitted]': 'isSubmitted' }) }, [[ControlContainer, F.Optional | F.Self]]);
  class NgNoValidate {}
  declDir(NgNoValidate, { selector: 'form:not([ngNoForm]):not([ngNativeValidate])', host: { novalidate: '' } });

  /* validator directives */
  class ValidatorDirective {
    registerOnValidatorChange(fn) { this._onChange = fn; }
    _changed() { if (this._onChange) this._onChange(); }
  }
  const VSEL = (attr, extra) => ['formControlName', 'formControl', 'ngModel'].map((c) => (extra || '') + '[' + attr + '][' + c + ']').join(',');
  const validatorProvider = (cls) => [{ provide: NG_VALIDATORS, useExisting: forwardRef(() => cls), multi: true }];
  class RequiredValidator extends ValidatorDirective {
    get required() { return this._required; }
    set required(v) { this._required = boolAttr(v); this._changed(); }
    validate(c) { return this._required ? Validators.required(c) : null; }
  }
  declDir(RequiredValidator, { selector: VSEL('required', ':not([type=checkbox])'), inputs: ['required'], host: { '[attr.required]': "_required ? '' : null" }, providers: validatorProvider(RequiredValidator) });
  class CheckboxRequiredValidator extends RequiredValidator {
    validate(c) { return this._required ? Validators.requiredTrue(c) : null; }
  }
  declDir(CheckboxRequiredValidator, { selector: VSEL('required', 'input[type=checkbox]'), inputs: ['required'], host: { '[attr.required]': "_required ? '' : null" }, providers: validatorProvider(CheckboxRequiredValidator) });
  class MinLengthValidator extends ValidatorDirective {
    set minlength(v) { this._v = v; this._changed(); }
    validate(c) { return this._v !== null && this._v !== undefined && this._v !== '' ? Validators.minLength(parseInt(this._v, 10))(c) : null; }
  }
  declDir(MinLengthValidator, { selector: VSEL('minlength'), inputs: ['minlength'], host: { '[attr.minlength]': '_v' }, providers: validatorProvider(MinLengthValidator) });
  class MaxLengthValidator extends ValidatorDirective {
    set maxlength(v) { this._v = v; this._changed(); }
    validate(c) { return this._v !== null && this._v !== undefined && this._v !== '' ? Validators.maxLength(parseInt(this._v, 10))(c) : null; }
  }
  declDir(MaxLengthValidator, { selector: VSEL('maxlength'), inputs: ['maxlength'], host: { '[attr.maxlength]': '_v' }, providers: validatorProvider(MaxLengthValidator) });
  class PatternValidator extends ValidatorDirective {
    set pattern(v) { this._p = v; this._fn = Validators.pattern(v); this._changed(); }
    validate(c) { return this._fn ? this._fn(c) : null; }
  }
  declDir(PatternValidator, { selector: VSEL('pattern'), inputs: ['pattern'], host: { '[attr.pattern]': '_p' }, providers: validatorProvider(PatternValidator) });
  class EmailValidator extends ValidatorDirective {
    set email(v) { this._enabled = v === '' || v === true || v === 'true'; this._changed(); }
    validate(c) { return this._enabled ? Validators.email(c) : null; }
  }
  declDir(EmailValidator, { selector: VSEL('email'), inputs: ['email'], providers: validatorProvider(EmailValidator) });
  class MinValidator extends ValidatorDirective {
    set min(v) { this._v = v; this._changed(); }
    validate(c) { return this._v !== null && this._v !== undefined && this._v !== '' ? Validators.min(parseFloat(this._v))(c) : null; }
  }
  declDir(MinValidator, { selector: VSEL('min', 'input[type=number]'), inputs: ['min'], host: { '[attr.min]': '_v' }, providers: validatorProvider(MinValidator) });
  class MaxValidator extends ValidatorDirective {
    set max(v) { this._v = v; this._changed(); }
    validate(c) { return this._v !== null && this._v !== undefined && this._v !== '' ? Validators.max(parseFloat(this._v))(c) : null; }
  }
  declDir(MaxValidator, { selector: VSEL('max', 'input[type=number]'), inputs: ['max'], host: { '[attr.max]': '_v' }, providers: validatorProvider(MaxValidator) });

  /* template-driven */
  const resolvedPromise = Promise.resolve(null);
  const ngControlProvider = (cls) => [{ provide: NgControl, useExisting: forwardRef(() => cls) }];
  class NgModel extends NgControl {
    constructor(parent, validators, asyncValidators, accessors, cdr) {
      super();
      this.control = new FormControl();
      this._registered = false;
      this.update = new EventEmitter();
      this._parent = parent; this._rawValidators = validators || []; this._rawAsyncValidators = asyncValidators || [];
      this.valueAccessor = selectValueAccessor(this, accessors);
      this._cdr = cdr;
    }
    ngOnChanges(changes) {
      this._checkForErrors();
      if (!this._registered || 'options' in changes) this._setUpControl();
      if ('isDisabled' in changes) this._updateDisabled(changes);
      if (isPropUpdated(changes, this.viewModel)) { this._updateValue(this.model); this.viewModel = this.model; }
    }
    ngOnDestroy() { if (this.formDirective) this.formDirective.removeControl(this); }
    get path() { return this._parent ? controlPath(this.name, this._parent) : [this.name]; }
    get formDirective() { return this._parent ? this._parent.formDirective : null; }
    viewToModelUpdate(v) { this.viewModel = v; this.update.emit(v); }
    _setUpControl() { this._isStandalone() ? this._setUpStandalone() : this.formDirective.addControl(this); this._registered = true; }
    _setUpStandalone() { setUpControl(this.control, this); this.control.updateValueAndValidity({ emitEvent: false }); }
    _isStandalone() { return !this._parent || !!(this.options && this.options.standalone); }
    _checkForErrors() {
      if (this.options && this.options.name) this.name = this.options.name;
      if (!this._isStandalone() && !this.name) throw new Error("NG01352: If ngModel is used within a form tag, either the name attribute must be set or the form control must be defined as 'standalone' in ngModelOptions.\n\nExample 1: <input [(ngModel)]=\"person.firstName\" name=\"first\">\nExample 2: <input [(ngModel)]=\"person.firstName\" [ngModelOptions]=\"{standalone: true}\">");
    }
    _updateValue(value) { resolvedPromise.then(() => { this.control.setValue(value, { emitViewToModelChange: false }); if (this._cdr) this._cdr.markForCheck(); }); }
    _updateDisabled(changes) {
      const dv = changes.isDisabled.currentValue;
      const isDisabled = dv !== 0 && boolAttr(dv);
      resolvedPromise.then(() => { if (isDisabled && !this.control.disabled) this.control.disable(); else if (!isDisabled && this.control.disabled) this.control.enable(); if (this._cdr) this._cdr.markForCheck(); });
    }
  }
  declDir(NgModel, {
    selector: '[ngModel]:not([formControlName]):not([formControl])',
    inputs: ['name', 'isDisabled: disabled', 'model: ngModel', 'options: ngModelOptions'], outputs: ['update: ngModelChange'], exportAs: 'ngModel',
    providers: ngControlProvider(NgModel)
  }, [[ControlContainer, F.Optional | F.Host], [NG_VALIDATORS, F.Optional | F.Self, NG_VALIDATORS], [NG_ASYNC_VALIDATORS, F.Optional | F.Self, NG_ASYNC_VALIDATORS], [NG_VALUE_ACCESSOR, F.Optional | F.Self, NG_VALUE_ACCESSOR], ChangeDetectorRef]);

  class NgForm extends ControlContainer {
    constructor(validators, asyncValidators) {
      super();
      this.submitted = false; this._directives = new Set(); this.ngSubmit = new EventEmitter();
      this.form = new FormGroup({}, { validators: validators ? Validators.compose(validators.map(normValidator)) : null, asyncValidators: null });
    }
    get formDirective() { return this; }
    get control() { return this.form; }
    get path() { return []; }
    get controls() { return this.form.controls; }
    addControl(dir) {
      resolvedPromise.then(() => {
        const container = this._findContainer(dir.path);
        dir.control = container.registerControl(dir.name, dir.control);
        setUpControl(dir.control, dir);
        dir.control.updateValueAndValidity({ emitEvent: false });
        this._directives.add(dir);
      });
    }
    getControl(dir) { return this.form.get(dir.path); }
    removeControl(dir) { resolvedPromise.then(() => { const c = this._findContainer(dir.path); if (c) c.removeControl(dir.name); this._directives.delete(dir); }); }
    addFormGroup(dir) { resolvedPromise.then(() => { const c = this._findContainer(dir.path); const g = new FormGroup({}); setUpContainer(g, dir); c.registerControl(dir.name, g); g.updateValueAndValidity({ emitEvent: false }); }); }
    removeFormGroup(dir) { resolvedPromise.then(() => { const c = this._findContainer(dir.path); if (c) c.removeControl(dir.name); }); }
    getFormGroup(dir) { return this.form.get(dir.path); }
    updateModel(dir, value) { resolvedPromise.then(() => { this.form.get(dir.path).setValue(value); }); }
    setValue(value) { this.control.setValue(value); }
    onSubmit($event) { this.submitted = true; this.ngSubmit.emit($event); return false; }
    onReset() { this.resetForm(); }
    resetForm(value) { this.form.reset(value); this.submitted = false; }
    _findContainer(path) { path = path.slice(); path.pop(); return path.length ? this.form.get(path) : this.form; }
  }
  declDir(NgForm, {
    selector: 'form:not([ngNoForm]):not([formGroup]),ng-form,[ngForm]', inputs: ['options: ngFormOptions'], outputs: ['ngSubmit'], exportAs: 'ngForm',
    host: { '(submit)': 'onSubmit($event)', '(reset)': 'onReset()' }, providers: [{ provide: ControlContainer, useExisting: forwardRef(() => NgForm) }]
  }, [[NG_VALIDATORS, F.Optional | F.Self, NG_VALIDATORS], [NG_ASYNC_VALIDATORS, F.Optional | F.Self, NG_ASYNC_VALIDATORS]]);

  class AbstractFormGroupDirective extends ControlContainer {
    get control() { return this.formDirective.getFormGroup(this); }
    get path() { return controlPath(this.name === null || this.name === undefined ? this.name : String(this.name), this._parent); }
    get formDirective() { return this._parent ? this._parent.formDirective : null; }
    get validator() { return Validators.compose((this._rawValidators || []).map(normValidator)); }
    get asyncValidator() { return null; }
    ngOnInit() { this.formDirective.addFormGroup(this); }
    ngOnDestroy() { if (this.formDirective) this.formDirective.removeFormGroup(this); }
  }
  class NgModelGroup extends AbstractFormGroupDirective {
    constructor(parent, validators) { super(); this._parent = parent; this._rawValidators = validators || []; }
  }
  declDir(NgModelGroup, { selector: '[ngModelGroup]', inputs: ['name: ngModelGroup'], exportAs: 'ngModelGroup', providers: [{ provide: ControlContainer, useExisting: forwardRef(() => NgModelGroup) }] },
    [[ControlContainer, F.Host | F.SkipSelf], [NG_VALIDATORS, F.Optional | F.Self, NG_VALIDATORS]]);

  /* reactive */
  class FormControlDirective extends NgControl {
    constructor(validators, asyncValidators, accessors) {
      super();
      this._rawValidators = validators || []; this._rawAsyncValidators = asyncValidators || [];
      this.valueAccessor = selectValueAccessor(this, accessors);
      this.update = new EventEmitter();
    }
    ngOnChanges(changes) {
      if (hasOwn(changes, 'form')) {
        const prev = changes.form.previousValue;
        if (prev) cleanUpControl(prev, this);
        setUpControl(this.form, this);
        this.form.updateValueAndValidity({ emitEvent: false });
      }
      if (isPropUpdated(changes, this.viewModel)) { this.form.setValue(this.model); this.viewModel = this.model; }
    }
    ngOnDestroy() { if (this.form) cleanUpControl(this.form, this); }
    get path() { return []; }
    get control() { return this.form; }
    viewToModelUpdate(v) { this.viewModel = v; this.update.emit(v); }
  }
  declDir(FormControlDirective, { selector: '[formControl]', inputs: ['form: formControl', 'model: ngModel'], outputs: ['update: ngModelChange'], exportAs: 'ngForm', providers: ngControlProvider(FormControlDirective) },
    [[NG_VALIDATORS, F.Optional | F.Self, NG_VALIDATORS], [NG_ASYNC_VALIDATORS, F.Optional | F.Self, NG_ASYNC_VALIDATORS], [NG_VALUE_ACCESSOR, F.Optional | F.Self, NG_VALUE_ACCESSOR]]);

  class FormGroupDirective extends ControlContainer {
    constructor(validators) {
      super();
      this.submitted = false; this.directives = []; this.form = null; this.ngSubmit = new EventEmitter();
      this._rawValidators = validators || [];
    }
    get validator() { return Validators.compose(this._rawValidators.map(normValidator)); }
    get asyncValidator() { return null; }
    ngOnChanges(changes) {
      if (!this.form) throw new Error('NG01052: formGroup expects a FormGroup instance. Please pass one in.\n\nExample:\n\n<div [formGroup]="myGroup">\n  <input formControlName="firstName">\n</div>\n\nIn your class:\n\nthis.myGroup = new FormGroup({\n  firstName: new FormControl()\n});');
      if (hasOwn(changes, 'form')) {
        const dv = this.validator;
        if (dv) this.form.setValidators([].concat(this.form._rawValidators || [], dv));
        this._updateDomValue();
      }
    }
    get formDirective() { return this; }
    get control() { return this.form; }
    get path() { return []; }
    addControl(dir) { const ctrl = this.form.get(dir.path); setUpControl(ctrl, dir); ctrl.updateValueAndValidity({ emitEvent: false }); this.directives.push(dir); return ctrl; }
    getControl(dir) { return this.form.get(dir.path); }
    removeControl(dir) { cleanUpControl(dir.control, dir); const i = this.directives.indexOf(dir); if (i >= 0) this.directives.splice(i, 1); }
    addFormGroup(dir) { const ctrl = this.form.get(dir.path); setUpContainer(ctrl, dir); ctrl.updateValueAndValidity({ emitEvent: false }); }
    removeFormGroup() {}
    getFormGroup(dir) { return this.form.get(dir.path); }
    addFormArray(dir) { const ctrl = this.form.get(dir.path); setUpContainer(ctrl, dir); ctrl.updateValueAndValidity({ emitEvent: false }); }
    removeFormArray() {}
    getFormArray(dir) { return this.form.get(dir.path); }
    updateModel(dir, value) { this.form.get(dir.path).setValue(value); }
    onSubmit($event) { this.submitted = true; this.ngSubmit.emit($event); return false; }
    onReset() { this.resetForm(); }
    resetForm(value) { this.form.reset(value); this.submitted = false; }
    _updateDomValue() {
      this.directives.forEach((dir) => {
        const oldCtrl = dir.control, newCtrl = this.form.get(dir.path);
        if (oldCtrl !== newCtrl) { cleanUpControl(oldCtrl, dir); if (newCtrl instanceof FormControl) { setUpControl(newCtrl, dir); dir.control = newCtrl; } }
      });
      this.form._updateTreeValidity({ emitEvent: false });
    }
  }
  declDir(FormGroupDirective, { selector: '[formGroup]', inputs: ['form: formGroup'], outputs: ['ngSubmit'], exportAs: 'ngForm', host: { '(submit)': 'onSubmit($event)', '(reset)': 'onReset()' }, providers: [{ provide: ControlContainer, useExisting: forwardRef(() => FormGroupDirective) }] },
    [[NG_VALIDATORS, F.Optional | F.Self, NG_VALIDATORS]]);

  class FormControlName extends NgControl {
    constructor(parent, validators, asyncValidators, accessors) {
      super();
      this._parent = parent; this._rawValidators = validators || []; this._rawAsyncValidators = asyncValidators || [];
      this.valueAccessor = selectValueAccessor(this, accessors);
      this._added = false; this.update = new EventEmitter();
    }
    ngOnChanges(changes) {
      if (!this._added) this._setUpControl();
      if (isPropUpdated(changes, this.viewModel)) { this.viewModel = this.model; this.formDirective.updateModel(this, this.model); }
    }
    ngOnDestroy() { if (this.formDirective) this.formDirective.removeControl(this); }
    viewToModelUpdate(v) { this.viewModel = v; this.update.emit(v); }
    get path() { return controlPath(this.name === null || this.name === undefined ? this.name : String(this.name), this._parent); }
    get formDirective() { return this._parent ? this._parent.formDirective : null; }
    _setUpControl() {
      if (!this._parent || !this.formDirective) throw new Error('NG01050: formControlName must be used with a parent formGroup directive.  You\'ll want to add a formGroup\ndirective and pass it an existing FormGroup instance (you can create one in your class).\n\nExample:\n\n<div [formGroup]="myGroup">\n  <input formControlName="firstName">\n</div>');
      this.control = this.formDirective.addControl(this);
      this._added = true;
    }
  }
  declDir(FormControlName, { selector: '[formControlName]', inputs: ['name: formControlName', 'isDisabled: disabled', 'model: ngModel'], outputs: ['update: ngModelChange'], providers: ngControlProvider(FormControlName) },
    [[ControlContainer, F.Optional | F.Host | F.SkipSelf], [NG_VALIDATORS, F.Optional | F.Self, NG_VALIDATORS], [NG_ASYNC_VALIDATORS, F.Optional | F.Self, NG_ASYNC_VALIDATORS], [NG_VALUE_ACCESSOR, F.Optional | F.Self, NG_VALUE_ACCESSOR]]);

  class FormGroupName extends AbstractFormGroupDirective {
    constructor(parent, validators) { super(); this._parent = parent; this._rawValidators = validators || []; }
  }
  declDir(FormGroupName, { selector: '[formGroupName]', inputs: ['name: formGroupName'], providers: [{ provide: ControlContainer, useExisting: forwardRef(() => FormGroupName) }] },
    [[ControlContainer, F.Optional | F.Host | F.SkipSelf], [NG_VALIDATORS, F.Optional | F.Self, NG_VALIDATORS]]);
  class FormArrayName extends ControlContainer {
    constructor(parent, validators) { super(); this._parent = parent; this._rawValidators = validators || []; }
    ngOnInit() { this.formDirective.addFormArray(this); }
    ngOnDestroy() { if (this.formDirective) this.formDirective.removeFormArray(this); }
    get control() { return this.formDirective.getFormArray(this); }
    get formDirective() { return this._parent ? this._parent.formDirective : null; }
    get path() { return controlPath(this.name === null || this.name === undefined ? this.name : String(this.name), this._parent); }
    get validator() { return Validators.compose((this._rawValidators || []).map(normValidator)); }
    get asyncValidator() { return null; }
  }
  declDir(FormArrayName, { selector: '[formArrayName]', inputs: ['name: formArrayName'], providers: [{ provide: ControlContainer, useExisting: forwardRef(() => FormArrayName) }] },
    [[ControlContainer, F.Optional | F.Host | F.SkipSelf], [NG_VALIDATORS, F.Optional | F.Self, NG_VALIDATORS]]);

  const SHARED_FORM_DIRECTIVES = [NgNoValidate, NgSelectOption, DefaultValueAccessor, NumberValueAccessor, RangeValueAccessor, CheckboxControlValueAccessor, SelectControlValueAccessor, RadioControlValueAccessor, NgControlStatus, NgControlStatusGroup, RequiredValidator, MinLengthValidator, MaxLengthValidator, PatternValidator, CheckboxRequiredValidator, EmailValidator, MinValidator, MaxValidator];
  class FormsModule {}
  NgModule({ exports: [NgModel, NgModelGroup, NgForm].concat(SHARED_FORM_DIRECTIVES) })(FormsModule);
  class ReactiveFormsModule {}
  NgModule({ exports: [FormControlDirective, FormGroupDirective, FormControlName, FormGroupName, FormArrayName].concat(SHARED_FORM_DIRECTIVES) })(ReactiveFormsModule);

  /* ==================================================================== @angular/common/http */

  const HttpEventType = { Sent: 0, UploadProgress: 1, ResponseHeader: 2, DownloadProgress: 3, Response: 4, User: 5 };
  const HttpStatusCode = { Continue: 100, Ok: 200, Created: 201, Accepted: 202, NoContent: 204, MovedPermanently: 301, Found: 302, NotModified: 304, BadRequest: 400, Unauthorized: 401, Forbidden: 403, NotFound: 404, MethodNotAllowed: 405, Conflict: 409, UnprocessableEntity: 422, TooManyRequests: 429, InternalServerError: 500, BadGateway: 502, ServiceUnavailable: 503 };

  class HttpHeaders {
    constructor(init) {
      this._map = new Map();
      if (!init) return;
      if (init instanceof HttpHeaders) init._map.forEach((v, k) => this._map.set(k, { name: v.name, values: v.values.slice() }));
      else if (typeof init === 'string') init.split('\n').forEach((line) => { const i = line.indexOf(':'); if (i > 0) this._add(line.slice(0, i).trim(), [line.slice(i + 1).trim()]); });
      else if (typeof init.forEach === 'function' && !Array.isArray(init) && !(init.constructor === Object)) init.forEach((v, k) => this._add(k, Array.isArray(v) ? v : [v]));
      else Object.keys(init).forEach((k) => { const v = init[k]; this._add(k, Array.isArray(v) ? v.map(String) : [String(v)]); });
    }
    _add(name, values) { const k = name.toLowerCase(); const e = this._map.get(k); if (e) e.values.push(...values); else this._map.set(k, { name, values: values.slice() }); }
    _clone() { return new HttpHeaders(this); }
    has(n) { return this._map.has(n.toLowerCase()); }
    get(n) { const e = this._map.get(n.toLowerCase()); return e && e.values.length ? e.values[0] : null; }
    keys() { return [...this._map.values()].map((e) => e.name); }
    getAll(n) { const e = this._map.get(n.toLowerCase()); return e ? e.values.slice() : null; }
    append(n, v) { const c = this._clone(); c._add(n, [].concat(v).map(String)); return c; }
    set(n, v) { const c = this._clone(); c._map.set(n.toLowerCase(), { name: n, values: [].concat(v).map(String) }); return c; }
    delete(n) { const c = this._clone(); c._map.delete(n.toLowerCase()); return c; }
  }
  const stdEncode = (v) => encodeURIComponent(v).replace(/%40/gi, '@').replace(/%3A/gi, ':').replace(/%24/gi, '$').replace(/%2C/gi, ',').replace(/%3B/gi, ';').replace(/%3D/gi, '=').replace(/%3F/gi, '?').replace(/%2F/gi, '/');
  class HttpParams {
    constructor(opts) {
      this._map = new Map();
      opts = opts || {};
      if (opts.fromString) opts.fromString.replace(/^\?/, '').split('&').filter(Boolean).forEach((p) => { const i = p.indexOf('='); const k = decodeURIComponent(i < 0 ? p : p.slice(0, i)), v = i < 0 ? '' : decodeURIComponent(p.slice(i + 1)); const l = this._map.get(k) || []; l.push(v); this._map.set(k, l); });
      else if (opts.fromObject) Object.keys(opts.fromObject).forEach((k) => { const v = opts.fromObject[k]; this._map.set(k, (Array.isArray(v) ? v : [v]).map(String)); });
    }
    _clone() { const c = new HttpParams(); this._map.forEach((v, k) => c._map.set(k, v.slice())); return c; }
    has(k) { return this._map.has(k); }
    get(k) { const v = this._map.get(k); return v ? v[0] : null; }
    getAll(k) { return this._map.get(k) || null; }
    keys() { return [...this._map.keys()]; }
    append(k, v) { const c = this._clone(); const l = c._map.get(k) || []; l.push(String(v)); c._map.set(k, l); return c; }
    appendAll(o) { let c = this; Object.keys(o).forEach((k) => { [].concat(o[k]).forEach((v) => { c = c.append(k, v); }); }); return c; }
    set(k, v) { const c = this._clone(); c._map.set(k, [String(v)]); return c; }
    delete(k) { const c = this._clone(); c._map.delete(k); return c; }
    toString() { return this.keys().map((k) => this._map.get(k).map((v) => stdEncode(k) + '=' + stdEncode(v)).join('&')).filter(Boolean).join('&'); }
  }
  class HttpContext { constructor() { this._m = new Map(); } set(t, v) { this._m.set(t, v); return this; } get(t) { return this._m.has(t) ? this._m.get(t) : t.defaultValue(); } delete(t) { this._m.delete(t); return this; } has(t) { return this._m.has(t); } keys() { return this._m.keys(); } }
  class HttpContextToken { constructor(d) { this.defaultValue = d; } }

  class HttpRequest {
    constructor(method, url, third, fourth) {
      this.url = url; this.body = null; this.reportProgress = false; this.withCredentials = false; this.responseType = 'json';
      this.method = method.toUpperCase();
      let opts;
      if (/^(post|put|patch)$/i.test(method) || !!fourth) { this.body = third !== undefined ? third : null; opts = fourth; }
      else opts = third;
      if (opts) {
        this.reportProgress = !!opts.reportProgress; this.withCredentials = !!opts.withCredentials;
        if (opts.responseType) this.responseType = opts.responseType;
        if (opts.headers) this.headers = opts.headers;
        if (opts.context) this.context = opts.context;
        if (opts.params) this.params = opts.params;
      }
      if (!this.headers) this.headers = new HttpHeaders();
      if (!this.context) this.context = new HttpContext();
      if (!this.params) { this.params = new HttpParams(); this.urlWithParams = url; }
      else {
        const p = this.params.toString();
        if (p.length === 0) this.urlWithParams = url;
        else { const i = url.indexOf('?'); this.urlWithParams = url + (i === -1 ? '?' : i < url.length - 1 ? '&' : '') + p; }
      }
    }
    serializeBody() {
      const b = this.body;
      if (b === null) return null;
      if (typeof b === 'string' || (G.ArrayBuffer && b instanceof G.ArrayBuffer) || (G.Blob && b instanceof G.Blob) || (G.FormData && b instanceof G.FormData) || (G.URLSearchParams && b instanceof G.URLSearchParams)) return b;
      if (b instanceof HttpParams) return b.toString();
      if (typeof b === 'object' || typeof b === 'boolean' || Array.isArray(b)) return JSON.stringify(b);
      return String(b);
    }
    detectContentTypeHeader() {
      const b = this.body;
      if (b === null) return null;
      if (typeof b === 'string') return 'text/plain';
      if (G.FormData && b instanceof G.FormData) return null;
      if (G.Blob && b instanceof G.Blob) return b.type || null;
      if (b instanceof HttpParams || (G.URLSearchParams && b instanceof G.URLSearchParams)) return 'application/x-www-form-urlencoded;charset=UTF-8';
      if (typeof b === 'object' || typeof b === 'number' || typeof b === 'boolean') return 'application/json';
      return null;
    }
    clone(u) {
      u = u || {};
      const method = u.method || this.method, url = u.url || this.url, responseType = u.responseType || this.responseType;
      const body = u.body !== undefined ? u.body : this.body;
      let headers = u.headers || this.headers, params = u.params || this.params;
      if (u.setHeaders) headers = Object.keys(u.setHeaders).reduce((h, k) => h.set(k, u.setHeaders[k]), headers);
      if (u.setParams) params = Object.keys(u.setParams).reduce((p, k) => p.set(k, u.setParams[k]), params);
      return new HttpRequest(method, url, body, { params, headers, context: this.context, reportProgress: u.reportProgress !== undefined ? u.reportProgress : this.reportProgress, responseType, withCredentials: u.withCredentials !== undefined ? u.withCredentials : this.withCredentials });
    }
  }
  class HttpResponseBase {
    constructor(init, defStatus, defText) {
      this.headers = init.headers || new HttpHeaders();
      this.status = init.status !== undefined ? init.status : defStatus;
      this.statusText = init.statusText || defText;
      this.url = init.url || null;
      this.ok = this.status >= 200 && this.status < 300;
    }
  }
  class HttpResponse extends HttpResponseBase {
    constructor(init) { super(init || {}, 200, 'OK'); this.type = HttpEventType.Response; this.body = init && init.body !== undefined ? init.body : null; }
    clone(u) { u = u || {}; return new HttpResponse({ body: u.body !== undefined ? u.body : this.body, headers: u.headers || this.headers, status: u.status !== undefined ? u.status : this.status, statusText: u.statusText || this.statusText, url: u.url || this.url || undefined }); }
  }
  class HttpHeaderResponse extends HttpResponseBase {
    constructor(init) { super(init || {}, 200, 'OK'); this.type = HttpEventType.ResponseHeader; }
  }
  class HttpErrorResponse extends HttpResponseBase {
    constructor(init) {
      super(init || {}, 0, 'Unknown Error');
      this.name = 'HttpErrorResponse'; this.ok = false; this.type = undefined;
      this.message = this.status >= 200 && this.status < 300 ? 'Http failure during parsing for ' + (init.url || '(unknown url)') : 'Http failure response for ' + (init.url || '(unknown url)') + ': ' + this.status + ' ' + this.statusText;
      this.error = init.error || null;
      if (init.status === undefined) { this.status = 0; }
    }
  }

  class HttpHandler { handle() { throw new Error('HttpHandler.handle is abstract'); } }
  class HttpBackend extends HttpHandler {}
  const HTTP_INTERCEPTORS = new InjectionToken('HTTP_INTERCEPTORS');
  const HTTP_INTERCEPTOR_FNS = new InjectionToken('HTTP_INTERCEPTOR_FNS');
  const HTTP_DI_INTERCEPTORS = new InjectionToken('HTTP_DI_INTERCEPTORS_ENABLED');

  class FetchBackend extends HttpBackend {
    handle(req) {
      return new rx.Observable((observer) => {
        const ctrl = typeof G.AbortController === 'function' ? new G.AbortController() : null;
        const headers = {};
        req.headers.keys().forEach((k) => { headers[k] = req.headers.getAll(k).join(','); });
        const init = { method: req.method, headers, credentials: req.withCredentials ? 'include' : 'same-origin' };
        if (ctrl) init.signal = ctrl.signal;
        if (!req.headers.has('Accept')) headers.Accept = 'application/json, text/plain, */*';
        const body = req.serializeBody();
        if (body !== null && req.method !== 'GET' && req.method !== 'HEAD') {
          init.body = body;
          if (!req.headers.has('Content-Type')) { const ct = req.detectContentTypeHeader(); if (ct) headers['Content-Type'] = ct; }
        }
        let done = false;
        observer.next({ type: HttpEventType.Sent });
        const fetchFn = G.fetch;
        if (!isFn(fetchFn)) { observer.error(new HttpErrorResponse({ error: new Error('fetch is not available in this sandbox'), status: 0, statusText: 'Unknown Error', url: req.urlWithParams })); return undefined; }
        fetchFn.call(G, req.urlWithParams, init).then((res) => {
          const rh = new HttpHeaders();
          let hs = rh;
          res.headers.forEach((v, k) => { hs = hs.set(k, v); });
          const status = res.status, statusText = res.statusText || 'OK', url = res.url || req.urlWithParams;
          let reader;
          if (req.responseType === 'blob') reader = res.blob(); else if (req.responseType === 'arraybuffer') reader = res.arrayBuffer(); else reader = res.text();
          return reader.then((raw) => {
            let b = raw, ok = res.ok, error = null;
            if (req.responseType === 'json' && typeof raw === 'string') {
              const text = raw;
              if (text === '') b = null;
              else { try { b = JSON.parse(text); } catch (e) { if (ok) { ok = false; error = { error: e, text }; b = null; } else b = text; } }
            }
            done = true;
            if (ok) { observer.next(new HttpResponse({ body: b, headers: hs, status, statusText, url })); observer.complete(); }
            else observer.error(new HttpErrorResponse({ error: error || b, headers: hs, status, statusText, url }));
          });
        }).catch((err) => { done = true; observer.error(new HttpErrorResponse({ error: err, status: 0, statusText: 'Unknown Error', url: req.urlWithParams })); });
        return () => { if (!done && ctrl) ctrl.abort(); };
      });
    }
  }
  class HttpInterceptorHandler extends HttpHandler {
    constructor(backend, injector) { super(); this.backend = backend; this.injector = injector; }
    handle(req) {
      const inj = this.injector;
      const fns = inj.get(HTTP_INTERCEPTOR_FNS, []) || [];
      const di = inj.get(HTTP_DI_INTERCEPTORS, false) ? (inj.get(HTTP_INTERCEPTORS, []) || []) : [];
      const all = fns.map((f) => (r, next) => withInjector(inj, () => f(r, next))).concat(di.map((i) => (r, next) => i.intercept(r, { handle: next })));
      let chain = (r) => this.backend.handle(r);
      for (let k = all.length - 1; k >= 0; k--) { const f = all[k], nxt = chain; chain = (r) => f(r, nxt); }
      return chain(req);
    }
  }
  ctorDeps(HttpInterceptorHandler, [HttpBackend, Injector]);

  class HttpClient {
    constructor(handler) { this.handler = handler; }
    request(first, url, options) {
      options = options || {};
      let req;
      if (first instanceof HttpRequest) req = first;
      else {
        const headers = options.headers instanceof HttpHeaders ? options.headers : new HttpHeaders(options.headers);
        const params = options.params instanceof HttpParams ? options.params : options.params ? new HttpParams({ fromObject: options.params }) : undefined;
        req = new HttpRequest(first, url, options.body !== undefined ? options.body : null, { headers, context: options.context, params, reportProgress: options.reportProgress, responseType: options.responseType || 'json', withCredentials: options.withCredentials });
      }
      const events$ = rx.of(req).pipe(rx.operators.concatMap((r) => this.handler.handle(r)));
      if (first instanceof HttpRequest || options.observe === 'events') return events$;
      const res$ = events$.pipe(rx.operators.filter((e) => e instanceof HttpResponse));
      return options.observe === 'response' ? res$ : res$.pipe(rx.operators.map((r) => r.body));
    }
    get(url, o) { return this.request('GET', url, o); }
    delete(url, o) { return this.request('DELETE', url, o); }
    head(url, o) { return this.request('HEAD', url, o); }
    options(url, o) { return this.request('OPTIONS', url, o); }
    post(url, body, o) { return this.request('POST', url, Object.assign({}, o, { body })); }
    put(url, body, o) { return this.request('PUT', url, Object.assign({}, o, { body })); }
    patch(url, body, o) { return this.request('PATCH', url, Object.assign({}, o, { body })); }
    jsonp() { throw new Error('HttpClient.jsonp is not supported in the playground.'); }
  }
  ctorDeps(HttpClient, [HttpHandler]);

  const httpCore = () => [
    HttpClient,
    { provide: HttpHandler, useClass: HttpInterceptorHandler },
    { provide: HttpBackend, useClass: FetchBackend }
  ];
  function provideHttpClient(...features) {
    const list = httpCore();
    features.forEach((f) => { if (f && f.providers) list.push(...f.providers); });
    return { __providers: list };
  }
  const withInterceptors = (fns) => ({ kind: 'interceptors', providers: fns.map((f) => ({ provide: HTTP_INTERCEPTOR_FNS, useValue: f, multi: true })) });
  const withInterceptorsFromDi = () => ({ kind: 'legacy', providers: [{ provide: HTTP_DI_INTERCEPTORS, useValue: true }] });
  const noFeature = () => ({ kind: 'noop', providers: [] });
  class HttpClientModule {}
  NgModule({ providers: [httpCore(), { provide: HTTP_DI_INTERCEPTORS, useValue: true }] })(HttpClientModule);
  class HttpClientJsonpModule {}
  NgModule({})(HttpClientJsonpModule);
  class HttpClientXsrfModule { static disable() { return HttpClientXsrfModule; } static withOptions() { return HttpClientXsrfModule; } }
  NgModule({})(HttpClientXsrfModule);

  /* ==================================================================== @angular/platform-browser */

  class Title {
    getTitle() { return G.document.title; }
    setTitle(t) { G.document.title = t; }
  }
  Injectable({ providedIn: 'root' })(Title);
  class Meta {
    _sel(tag) { return 'meta[' + (tag.name ? 'name="' + tag.name + '"' : tag.property ? 'property="' + tag.property + '"' : 'http-equiv="' + tag.httpEquiv + '"') + ']'; }
    addTag(tag, force) {
      const d = G.document;
      let el = force ? null : d.querySelector(this._sel(tag));
      if (!el) { el = d.createElement('meta'); (d.head || d.body).appendChild(el); }
      Object.keys(tag).forEach((k) => el.setAttribute(k === 'httpEquiv' ? 'http-equiv' : k, tag[k]));
      return el;
    }
    addTags(tags, force) { return tags.map((t) => this.addTag(t, force)); }
    getTag(sel) { return G.document.querySelector('meta[' + sel + ']'); }
    getTags(sel) { return [...G.document.querySelectorAll('meta[' + sel + ']')]; }
    updateTag(tag, sel) { const el = sel ? this.getTag(sel) : G.document.querySelector(this._sel(tag)); return el ? (Object.keys(tag).forEach((k) => el.setAttribute(k, tag[k])), el) : this.addTag(tag); }
    removeTag(sel) { const el = this.getTag(sel); if (el) el.remove(); }
    removeTagElement(el) { el.remove(); }
  }
  Injectable({ providedIn: 'root' })(Meta);
  class DomSanitizer {
    sanitize(ctx, v) { return v === null || v === undefined ? null : String(v); }
    _t(v) { return { changingThisBreaksApplicationSecurity: v, toString() { return String(v); } }; }
    bypassSecurityTrustHtml(v) { return this._t(v); }
    bypassSecurityTrustStyle(v) { return this._t(v); }
    bypassSecurityTrustScript(v) { return this._t(v); }
    bypassSecurityTrustUrl(v) { return this._t(v); }
    bypassSecurityTrustResourceUrl(v) { return this._t(v); }
  }
  Injectable({ providedIn: 'root' })(DomSanitizer);
  class BrowserModule { static withServerTransition() { return BrowserModule; } }
  NgModule({ exports: [CommonModule] })(BrowserModule);
  class BrowserAnimationsModule { static withConfig() { return BrowserAnimationsModule; } }
  NgModule({ exports: [BrowserModule] })(BrowserAnimationsModule);
  class NoopAnimationsModule {}
  NgModule({ exports: [BrowserModule] })(NoopAnimationsModule);

  function makeAppRef(app) {
    const r = app.appRef;
    Object.defineProperty(r, 'injector', { get() { return app.injector; }, configurable: true });
    r.destroy = () => { destroyApp(app); pg.release(); };
    return r;
  }
  function bootstrapApplication(root, options) {
    return (async () => {
      installZone();
      const out = [];
      moduleProviders([root], out, new Set());
      const app = createEnv(out.concat([(options && options.providers) || []]), 'Standalone[' + stringify(root) + ']');
      apps.push(app);
      pg.keepAlive();
      try {
        await runInitializers(app.injector);
        bootstrapRoot(app, root);
        tick();
      } catch (e) {
        showOverlay('Bootstrap failed', (e && e.message) || String(e));
        throw e;
      }
      return makeAppRef(app);
    })();
  }
  function platformBrowserDynamic() {
    return {
      bootstrapModule(mod, opts) {
        return (async () => {
          installZone();
          const m = metaOf(mod);
          if (!m || !m.ngModule) throw new Error("bootstrapModule expects an @NgModule class, got '" + stringify(mod) + "'.");
          const out = [], mods = [];
          moduleProviders([mod], out, new Set(), mods);
          const app = createEnv(out, mod.name);
          apps.push(app);
          pg.keepAlive();
          try {
            mods.forEach((c) => app.injector.get(c));
            await runInitializers(app.injector);
            const comps = flatten(m.ngModule.bootstrap || []);
            if (!comps.length) throw new Error('The module ' + mod.name + ' was bootstrapped, but it does not declare "@NgModule.bootstrap" components.');
            comps.forEach((c) => bootstrapRoot(app, c));
            tick();
          } catch (e) {
            showOverlay('Bootstrap failed', (e && e.message) || String(e));
            throw e;
          }
          const ref = { injector: app.injector, instance: app.injector.get(mod), destroy() { destroyApp(app); pg.release(); }, onDestroy(cb) { app.destroyers.push(cb); } };
          return ref;
        })();
      },
      destroy() { apps.slice().forEach(destroyApp); },
      get injector() { return apps.length ? apps[0].injector : null; }
    };
  }

  /* ==================================================================== module registration */

  const ENVIRONMENT_INITIALIZER = new InjectionToken('ENVIRONMENT_INITIALIZER');
  const APP_BASE_HREF = new InjectionToken('appBaseHref');
  const envProv = (list) => ({ __providers: list });
  const VERSION = { full: '16.2.12', major: '16', minor: '2', patch: '12' };

  const coreExports = {
    Component, Directive, Pipe, Injectable, NgModule, Input, Output, EventEmitter, HostListener, HostBinding,
    ViewChild, ViewChildren, ContentChild, ContentChildren, QueryList, Inject, InjectionToken, Optional, Self, SkipSelf, Host, Attribute,
    inject, Injector, EnvironmentInjector, ElementRef, ChangeDetectorRef, NgZone, ApplicationRef,
    signal, computed, effect, untracked, isSignal,
    ChangeDetectionStrategy, ViewEncapsulation, Renderer2, TemplateRef, ViewContainerRef, ViewRef: View, EmbeddedViewRef: View,
    provideZoneChangeDetection: () => envProv([]), enableProdMode: noop, isDevMode: () => true,
    APP_INITIALIZER, ENVIRONMENT_INITIALIZER, PLATFORM_ID, LOCALE_ID, SimpleChange, forwardRef, resolveForwardRef,
    importProvidersFrom: (...src) => { const out = []; moduleProviders(src, out, new Set()); return envProv(out); },
    makeEnvironmentProviders: (list) => envProv(list),
    runInInjectionContext, DestroyRef, ErrorHandler, NO_ERRORS_SCHEMA, CUSTOM_ELEMENTS_SCHEMA, VERSION,
    Type: Function, INJECTOR
  };
  pg.define('@angular/core', () => coreExports);
  pg.define('@angular/core/rxjs-interop', () => ({ takeUntilDestroyed, toSignal, toObservable }));
  pg.define('rxjs', () => rx);
  pg.define('rxjs/operators', () => rx.operators);
  pg.define('rxjs/ajax', () => rx.ajax);
  pg.define('rxjs/webSocket', () => ({ webSocket: rx.webSocket, WebSocketSubject: rx.WebSocketSubject }));
  pg.define('rxjs/fetch', () => ({ fromFetch: rx.fromFetch }));
  pg.define('reflect-metadata', () => ({}));
  pg.define('zone.js', () => ({}));
  pg.define('@angular/common', () => Object.assign({
    CommonModule, NgIf, NgIfContext, NgFor, NgForOf, NgForOfContext, NgSwitch, NgSwitchCase, NgSwitchDefault, NgClass, NgStyle, NgTemplateOutlet, NgOptimizedImage,
    AsyncPipe, DecimalPipe, PercentPipe, CurrencyPipe, DatePipe, UpperCasePipe, LowerCasePipe, TitleCasePipe, JsonPipe, SlicePipe, KeyValuePipe, I18nPluralPipe, I18nSelectPipe,
    DOCUMENT, APP_BASE_HREF, formatDate, formatNumber, formatPercent, formatCurrency,
    isPlatformBrowser: (id) => id === 'browser', isPlatformServer: (id) => id === 'server', registerLocaleData: noop, getLocaleId: () => 'en-US'
  }));
  pg.define('@angular/common/http', () => ({
    HttpClient, HttpClientModule, HttpClientJsonpModule, HttpClientXsrfModule, provideHttpClient, withInterceptors, withInterceptorsFromDi, withFetch: noFeature, withJsonpSupport: noFeature, withXsrfConfiguration: noFeature, withNoXsrfProtection: noFeature, withRequestsMadeViaParent: noFeature,
    HttpHeaders, HttpParams, HttpRequest, HttpResponse, HttpErrorResponse, HttpHeaderResponse, HttpEventType, HttpStatusCode, HttpHandler, HttpBackend, HttpContext, HttpContextToken,
    HTTP_INTERCEPTORS
  }));
  pg.define('@angular/forms', () => ({
    FormsModule, ReactiveFormsModule, AbstractControl, AbstractControlDirective, FormControl, FormGroup, FormArray, FormRecord, FormBuilder, Validators,
    UntypedFormControl: FormControl, UntypedFormGroup: FormGroup, UntypedFormArray: FormArray, UntypedFormBuilder: FormBuilder,
    NgModel, NgForm, NgModelGroup, NgControl, ControlContainer, NgControlStatus, NgControlStatusGroup, FormControlDirective, FormGroupDirective, FormControlName, FormGroupName, FormArrayName,
    DefaultValueAccessor, CheckboxControlValueAccessor, SelectControlValueAccessor, NumberValueAccessor, RangeValueAccessor, RadioControlValueAccessor, NgSelectOption,
    RequiredValidator, MinLengthValidator, MaxLengthValidator, PatternValidator, EmailValidator, MinValidator, MaxValidator, CheckboxRequiredValidator,
    NG_VALUE_ACCESSOR, NG_VALIDATORS, NG_ASYNC_VALIDATORS
  }));
  pg.define('@angular/platform-browser', () => ({ BrowserModule, bootstrapApplication, Title, Meta, DomSanitizer }));
  pg.define('@angular/platform-browser/animations', () => ({ BrowserAnimationsModule, NoopAnimationsModule, provideAnimations: () => envProv([]), provideNoopAnimations: () => envProv([]) }));
  pg.define('@angular/platform-browser-dynamic', () => ({ platformBrowserDynamic }));
  const animStub = () => ({});
  pg.define('@angular/animations', () => ({ trigger: animStub, state: animStub, style: animStub, transition: animStub, animate: animStub, keyframes: animStub, query: animStub, stagger: animStub, group: animStub, sequence: animStub, animateChild: animStub, AUTO_STYLE: '*' }));
  pg.define('@angular/router', () => { throw new Error("@angular/router is not available in the playground yet. Use *ngIf / *ngSwitch to switch between views instead."); });
  pg.define('@angular/platform-server', () => { throw new Error('@angular/platform-server is not available in the playground.'); });
})(typeof globalThis !== 'undefined' ? globalThis : typeof self !== 'undefined' ? self : this);
