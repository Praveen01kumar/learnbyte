/*
 * Learnbyte playground - in-memory Sequelize v6 emulation.
 *
 * Everything lives in memory (one store per Sequelize instance). The dialect only changes the SQL text that
 * `logging` prints and a few dialect-specific error messages. This is teaching software, not a database.
 */
(function (G) {
  'use strict';
  var PG = G.__pg;
  PG.define('sequelize', function (require, module, exports, pg) {
    'use strict';

    /* ================================================================== utils */
    const tick = () => Promise.resolve();
    const isObj = (v) => v !== null && typeof v === 'object';
    const isPlain = (v) => { if (!isObj(v)) return false; const p = Object.getPrototypeOf(v); return p === Object.prototype || p === null; };
    const hasOwn = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
    const isFn = (v) => typeof v === 'function';
    const isStr = (v) => typeof v === 'string';
    const upperFirst = (s) => s.charAt(0).toUpperCase() + s.slice(1);
    const lowerFirst = (s) => s.charAt(0).toLowerCase() + s.slice(1);
    const uniq = (a) => Array.from(new Set(a));
    const camelize = (s) => s.trim().replace(/[-_\s]+(.)?/g, (m, c) => (c ? c.toUpperCase() : ''));
    const underscore = (s) => s.replace(/([a-z\d])([A-Z])/g, '$1_$2').replace(/([A-Z]+)([A-Z][a-z])/g, '$1_$2').replace(/[-\s]+/g, '_').toLowerCase();
    const ownKeys = (o) => Reflect.ownKeys(o).filter((k) => Object.prototype.propertyIsEnumerable.call(o, k));

    function clone(v) {
      if (v === null || typeof v !== 'object') return v;
      if (v instanceof Date) return new Date(v.getTime());
      if (Array.isArray(v)) return v.map(clone);
      if (ArrayBuffer.isView(v)) return typeof v.slice === 'function' ? v.slice() : v;
      if (isPlain(v)) { const o = Object.getPrototypeOf(v) === null ? Object.create(null) : {}; for (const k of ownKeys(v)) o[k] = clone(v[k]); return o; }
      return v;
    }
    function deepEqual(a, b) {
      if (a === b) return true;
      if (typeof a === 'number' && typeof b === 'number') return a !== a && b !== b;
      if (!isObj(a) || !isObj(b)) return false;
      if (a instanceof Date || b instanceof Date) return a instanceof Date && b instanceof Date && a.getTime() === b.getTime();
      if (Array.isArray(a) !== Array.isArray(b)) return false;
      if (ArrayBuffer.isView(a) || ArrayBuffer.isView(b)) return ArrayBuffer.isView(a) && ArrayBuffer.isView(b) && a.length === b.length && Array.prototype.every.call(a, (x, i) => x === b[i]);
      const ka = ownKeys(a), kb = ownKeys(b);
      if (ka.length !== kb.length) return false;
      return ka.every((k) => hasOwn(b, k) && deepEqual(a[k], b[k]));
    }
    function uuid4() {
      const c = G.crypto;
      if (c && typeof c.randomUUID === 'function') { try { return c.randomUUID(); } catch (e) { /* insecure context */ } }
      return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (ch) => { const r = Math.random() * 16 | 0; return (ch === 'x' ? r : (r & 3) | 8).toString(16); });
    }
    function uuid1() {
      return 'xxxxxxxx-xxxx-1xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (ch) => { const r = Math.random() * 16 | 0; return (ch === 'x' ? r : (r & 3) | 8).toString(16); });
    }

    /* tiny English inflector - enough for model names */
    const IRREG = { person: 'people', man: 'men', woman: 'women', child: 'children', mouse: 'mice', goose: 'geese', foot: 'feet', tooth: 'teeth', ox: 'oxen', leaf: 'leaves', life: 'lives', knife: 'knives', wife: 'wives', wolf: 'wolves', shelf: 'shelves', thief: 'thieves', datum: 'data', criterion: 'criteria', index: 'indices', matrix: 'matrices', vertex: 'vertices' };
    const UNCOUNT = /^(equipment|information|rice|money|species|series|fish|sheep|news|data|metadata|police|jeans|media)$/i;
    const IRREG_REV = {}; Object.keys(IRREG).forEach((k) => { IRREG_REV[IRREG[k]] = k; });
    function matchCase(word, repl) { return word.charAt(0) === word.charAt(0).toUpperCase() && word.charAt(0) !== word.charAt(0).toLowerCase() ? upperFirst(repl) : repl; }
    function splitWord(str) { const m = /([A-Z]?[a-z]+|[A-Z]+(?![a-z])|\d+)$/.exec(str); return m ? [str.slice(0, m.index), m[0]] : ['', str]; }
    function pluralize(str) {
      const parts = splitWord(str); const head = parts[0], w = parts[1], lw = w.toLowerCase();
      if (UNCOUNT.test(lw)) return str;
      if (IRREG[lw]) return head + matchCase(w, IRREG[lw]);
      if (IRREG_REV[lw]) return str;
      let r;
      if (/(quiz)$/i.test(w)) r = w + 'zes';
      else if (/(matr|vert|ind)ix$|ex$/i.test(w)) r = w.replace(/(matr|vert|ind)ix$|ex$/i, '$1ices');
      else if (/(x|ch|ss|sh)$/i.test(w)) r = w + 'es';
      else if (/([^aeiouy]|qu)y$/i.test(w)) r = w.slice(0, -1) + 'ies';
      else if (/(?:([^f])fe|([lr])f)$/i.test(w)) r = w.replace(/(?:([^f])fe|([lr])f)$/i, '$1$2ves');
      else if (/sis$/i.test(w)) r = w.replace(/sis$/i, 'ses');
      else if (/(buffal|tomat|potat|hero)o$/i.test(w)) r = w + 'es';
      else if (/(bu)s$/i.test(w)) r = w + 'es';
      else if (/(alias|status|campus)$/i.test(w)) r = w + 'es';
      else if (/(octop|vir)us$/i.test(w)) r = w.replace(/us$/i, 'i');
      else if (/s$/i.test(w)) r = w;
      else r = w + 's';
      return head + r;
    }
    function singularize(str) {
      const parts = splitWord(str); const head = parts[0], w = parts[1], lw = w.toLowerCase();
      if (UNCOUNT.test(lw)) return str;
      if (IRREG_REV[lw]) return head + matchCase(w, IRREG_REV[lw]);
      if (IRREG[lw]) return str;
      let r;
      if (/(quiz)zes$/i.test(w)) r = w.slice(0, -3);
      else if (/(matr|vert|ind)ices$/i.test(w)) r = w.replace(/ices$/i, 'ix');
      else if (/(alias|status|campus)es$/i.test(w)) r = w.slice(0, -2);
      else if (/(octop|vir)i$/i.test(w)) r = w.replace(/i$/i, 'us');
      else if (/(x|ch|ss|sh)es$/i.test(w)) r = w.slice(0, -2);
      else if (/([^aeiouy]|qu)ies$/i.test(w)) r = w.slice(0, -3) + 'y';
      else if (/([lr])ves$/i.test(w)) r = w.slice(0, -3) + 'f';
      else if (/([^f])ves$/i.test(w)) r = w.slice(0, -3) + 'fe';
      else if (/(analy|ba|diagno|parenthe|progno|synop|the)ses$/i.test(w)) r = w.slice(0, -2) + 'is';
      else if (/(buffal|tomat|potat|hero)es$/i.test(w)) r = w.slice(0, -2);
      else if (/(bu)ses$/i.test(w)) r = w.slice(0, -2);
      else if (/ss$/i.test(w) || /us$/i.test(w) || /is$/i.test(w)) r = w;
      else if (/s$/i.test(w)) r = w.slice(0, -1);
      else r = w;
      return head + r;
    }

    /* ================================================================== errors */
    class BaseError extends Error { constructor(message) { super(message); } }
    BaseError.prototype.name = 'SequelizeBaseError';
    function defErr(Parent, name) { const C = class extends Parent {}; C.prototype.name = name; return C; }

    class ValidationErrorItem {
      constructor(message, type, path, value, instance, validatorKey, fnName, fnArgs) {
        this.message = message || '';
        this.type = null; this.path = path || null; this.value = value !== undefined ? value : null;
        this.origin = null;
        Object.defineProperty(this, 'instance', { value: instance || null, enumerable: false, writable: true, configurable: true });
        this.validatorKey = validatorKey || null; this.validatorName = fnName || null; this.validatorArgs = fnArgs || null;
        if (type) {
          if (ValidationErrorItem.Origins[type]) this.origin = type;
          else {
            const lowercaseType = String(type).toLowerCase().trim();
            const realType = ValidationErrorItem.TypeStringMap[lowercaseType];
            if (realType && ValidationErrorItem.Origins[realType]) { this.origin = realType; this.type = type; } else this.type = type;
          }
        }
      }
      get isValidationErrorItem() { return true; }
      getValidatorKey(useTypeAsNS, NSSeparator) {
        const useTANS = useTypeAsNS === undefined || !!useTypeAsNS; const NSSep = NSSeparator === undefined ? '.' : NSSeparator;
        const type = this.origin; const key = this.validatorKey || this.validatorName; const useNS = useTANS && type && ValidationErrorItem.Origins[type];
        return (useNS ? [type, key] : [key]).join(NSSep);
      }
    }
    ValidationErrorItem.Origins = { CORE: 'CORE', DB: 'DB', FUNCTION: 'FUNCTION' };
    ValidationErrorItem.TypeStringMap = { 'notnull violation': 'CORE', 'string violation': 'CORE', 'unique violation': 'DB', 'validation error': 'FUNCTION' };

    class ValidationError extends BaseError {
      constructor(message, errors, options) {
        super(message);
        this.errors = errors || [];
        if (!message && this.errors.length > 0) this.message = this.errors.map((err) => (err.type || err.origin) + ': ' + err.message).join(',\n');
      }
      get(path) { return this.errors.reduce((reduced, error) => { if (error.path === path) reduced.push(error); return reduced; }, []); }
    }
    ValidationError.prototype.name = 'SequelizeValidationError';
    const mkParent = (msg, extra) => Object.assign(new Error(msg), extra || {});
    class DatabaseError extends BaseError {
      constructor(parent, options) {
        super(parent.message);
        this.parent = parent; this.original = parent; this.sql = (options && options.sql) || parent.sql; this.parameters = parent.parameters;
      }
    }
    DatabaseError.prototype.name = 'SequelizeDatabaseError';
    class UniqueConstraintError extends ValidationError {
      constructor(options) {
        options = options || {}; options.parent = options.parent || { sql: '' };
        options.message = options.message || options.parent.message || 'Validation error';
        options.errors = options.errors || [];
        super(options.message, options.errors);
        this.parent = options.parent; this.original = options.parent; this.fields = options.fields; this.sql = options.parent.sql;
      }
    }
    UniqueConstraintError.prototype.name = 'SequelizeUniqueConstraintError';
    class ForeignKeyConstraintError extends DatabaseError {
      constructor(options) {
        options = options || {}; options.parent = options.parent || { sql: '' };
        super(options.parent);
        this.message = options.message || options.parent.message || 'Database Error';
        this.fields = options.fields; this.table = options.table; this.value = options.value; this.index = options.index; this.reltype = options.reltype;
      }
    }
    ForeignKeyConstraintError.prototype.name = 'SequelizeForeignKeyConstraintError';
    class ExclusionConstraintError extends DatabaseError {}
    ExclusionConstraintError.prototype.name = 'SequelizeExclusionConstraintError';
    class UnknownConstraintError extends DatabaseError {}
    UnknownConstraintError.prototype.name = 'SequelizeUnknownConstraintError';
    class ConnectionError extends BaseError { constructor(parent) { super(parent ? parent.message : ''); this.parent = parent; this.original = parent; } }
    ConnectionError.prototype.name = 'SequelizeConnectionError';
    const ConnectionRefusedError = defErr(ConnectionError, 'SequelizeConnectionRefusedError');
    const AccessDeniedError = defErr(ConnectionError, 'SequelizeAccessDeniedError');
    const HostNotFoundError = defErr(ConnectionError, 'SequelizeHostNotFoundError');
    const HostNotReachableError = defErr(ConnectionError, 'SequelizeHostNotReachableError');
    const InvalidConnectionError = defErr(ConnectionError, 'SequelizeInvalidConnectionError');
    const ConnectionTimedOutError = defErr(ConnectionError, 'SequelizeConnectionTimedOutError');
    const TimeoutError = defErr(DatabaseError, 'SequelizeTimeoutError');
    const EmptyResultError = defErr(BaseError, 'SequelizeEmptyResultError');
    const InstanceError = defErr(BaseError, 'SequelizeInstanceError');
    const QueryError = defErr(BaseError, 'SequelizeQueryError');
    const AssociationError = defErr(BaseError, 'SequelizeAssociationError');
    const EagerLoadingError = defErr(BaseError, 'SequelizeEagerLoadingError');
    const OptimisticLockError = defErr(BaseError, 'SequelizeOptimisticLockError');
    const SequelizeScopeError = defErr(BaseError, 'SequelizeScopeError');
    const BulkRecordError = defErr(BaseError, 'SequelizeBulkRecordError');
    class AggregateError extends BaseError {
      constructor(errors) { super(); this.errors = errors; }
      toString() {
        const message = 'AggregateError of:\n' + this.errors.map((error) => (error === this ? '[Circular AggregateError]' : error.toString())).join('\n').replace(/^/gm, '  ') + '\n';
        return message;
      }
    }
    AggregateError.prototype.name = 'AggregateError';
    const Errors = { BaseError, ValidationError, ValidationErrorItem, DatabaseError, UniqueConstraintError, ForeignKeyConstraintError, ExclusionConstraintError, UnknownConstraintError, ConnectionError, ConnectionRefusedError, AccessDeniedError, HostNotFoundError, HostNotReachableError, InvalidConnectionError, ConnectionTimedOutError, TimeoutError, EmptyResultError, InstanceError, QueryError, AssociationError, EagerLoadingError, OptimisticLockError, SequelizeScopeError, BulkRecordError, AggregateError };

    /* ================================================================== Op and SQL helpers */
    const OpNames = ['eq', 'ne', 'gte', 'gt', 'lte', 'lt', 'not', 'is', 'in', 'notIn', 'like', 'notLike', 'iLike', 'notILike', 'startsWith', 'endsWith', 'substring', 'regexp', 'notRegexp', 'iRegexp', 'notIRegexp', 'between', 'notBetween', 'overlap', 'contains', 'contained', 'adjacent', 'strictLeft', 'strictRight', 'noExtendRight', 'noExtendLeft', 'and', 'or', 'any', 'all', 'values', 'col', 'placeholder', 'join', 'match'];
    const Op = {};
    OpNames.forEach((n) => { Op[n] = Symbol.for(n); });
    Object.freeze(Op);
    const OpKey = new Map(OpNames.map((n) => [Op[n], n]));

    class SequelizeMethod {}
    class Fn extends SequelizeMethod { constructor(fn, args) { super(); this.fn = fn; this.args = args; } clone() { return new Fn(this.fn, this.args); } }
    class Col extends SequelizeMethod { constructor(col, ...others) { super(); this.col = others.length > 0 ? [col].concat(others).join('.') : col; } }
    class Literal extends SequelizeMethod { constructor(val) { super(); this.val = val; } }
    class Cast extends SequelizeMethod { constructor(val, type, json) { super(); this.val = val; this.type = String(type && type.toSql ? type.toSql('sqlite') : type); this.json = !!json; } }
    class Where extends SequelizeMethod {
      constructor(attribute, comparator, logic) {
        super();
        if (logic === undefined) { logic = comparator; comparator = '='; }
        this.attribute = attribute; this.comparator = comparator; this.logic = logic;
      }
    }
    class Json extends SequelizeMethod { constructor(conditionsOrPath, value) { super(); this.conditions = conditionsOrPath; this.value = value; } }
    const fnHelper = (name, ...args) => new Fn(name, args);
    const colHelper = (name, ...rest) => new Col(name, ...rest);
    const literalHelper = (v) => new Literal(v);
    const whereHelper = (a, c, l) => new Where(a, c, l);
    const castHelper = (v, t) => new Cast(v, t);

    /* ================================================================== dialect helpers */
    const dq = (d) => (d === 'postgres' || d === 'mssql' || d === 'oracle' || d === 'db2' || d === 'snowflake' ? '"' : '`');
    function qi(d, id) { const q = dq(d); return q + String(id).split(q).join(q + q) + q; }
    function qcol(d, table, col) { return table ? qi(d, table) + '.' + qi(d, col) : qi(d, col); }
    const pad = (n, w) => String(n).padStart(w || 2, '0');
    function fmtDate(dt, d) {
      const s = dt.getUTCFullYear() + '-' + pad(dt.getUTCMonth() + 1) + '-' + pad(dt.getUTCDate()) + ' ' + pad(dt.getUTCHours()) + ':' + pad(dt.getUTCMinutes()) + ':' + pad(dt.getUTCSeconds());
      return d === 'mysql' || d === 'mariadb' ? s : s + '.' + pad(dt.getUTCMilliseconds(), 3) + ' +00:00';
    }
    function fmtDateOnly(dt) { return dt.getFullYear() + '-' + pad(dt.getMonth() + 1) + '-' + pad(dt.getDate()); }
    function escapeValue(v, d) {
      if (v === null || v === undefined) return 'NULL';
      if (typeof v === 'number') return String(v);
      if (typeof v === 'bigint') return String(v);
      if (typeof v === 'boolean') return d === 'postgres' ? String(v) : (v ? '1' : '0');
      if (v instanceof Date) return "'" + fmtDate(v, d) + "'";
      if (Array.isArray(v)) return d === 'postgres' ? 'ARRAY[' + v.map((x) => escapeValue(x, d)).join(',') + ']' : '(' + v.map((x) => escapeValue(x, d)).join(', ') + ')';
      if (ArrayBuffer.isView(v)) return "X'" + Array.prototype.map.call(v, (b) => pad(b.toString(16))).join('') + "'";
      if (v instanceof Literal) return v.val;
      if (v instanceof Col) return v.col.split('.').map((p) => qi(d, p)).join('.');
      if (v instanceof Fn) return renderFn(v, d);
      if (isObj(v)) v = JSON.stringify(v);
      v = String(v);
      return d === 'mysql' || d === 'mariadb' ? "'" + v.replace(/\\/g, '\\\\').replace(/'/g, "\\'") + "'" : "'" + v.replace(/'/g, "''") + "'";
    }
    function renderFn(f, d, tbl) {
      return f.fn + '(' + f.args.map((a) => (a instanceof Col ? (tbl && a.col.indexOf('.') === -1 ? qcol(d, tbl, a.col) : a.col.split('.').map((p) => qi(d, p)).join('.')) : a instanceof Fn ? renderFn(a, d, tbl) : a === '*' ? '*' : escapeValue(a, d))).join(', ') + ')';
    }

    /* ================================================================== validators (subset of validator.js) */
    const RE_EMAIL = /^[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?)+$/;
    const RE_URL = /^(?:https?|ftp):\/\/(?:[^\s:@/]+(?::[^\s@/]*)?@)?(?:(?:[a-z0-9¡-￿-]+\.)+[a-z¡-￿]{2,}|\d{1,3}(?:\.\d{1,3}){3})(?::\d{2,5})?(?:[/?#]\S*)?$/i;
    const RE_UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
    const optObj = (a) => (isPlain(a) ? a : {});
    const V = {
      isEmail: (s) => RE_EMAIL.test(s),
      isUrl: (s) => RE_URL.test(s), isURL: (s) => RE_URL.test(s),
      isIP: (s) => V.isIPv4(s) || V.isIPv6(s),
      isIPv4: (s) => /^(?:25[0-5]|2[0-4]\d|1?\d?\d)(?:\.(?:25[0-5]|2[0-4]\d|1?\d?\d)){3}$/.test(s),
      isIPv6: (s) => /^[0-9a-f:]+$/i.test(s) && s.indexOf(':') !== -1 && s.split(':').length <= 8,
      isAlpha: (s) => /^[A-Za-zÀ-ɏ]+$/.test(s),
      isAlphanumeric: (s) => /^[0-9A-Za-zÀ-ɏ]+$/.test(s),
      isNumeric: (s) => /^[+-]?([0-9]*[.])?[0-9]+$/.test(s),
      isInt: (s, o) => { o = optObj(o); if (!/^(?:[-+]?(?:0|[1-9][0-9]*))$/.test(s)) return false; const n = parseInt(s, 10); return (o.min === undefined || n >= o.min) && (o.max === undefined || n <= o.max) && (o.gt === undefined || n > o.gt) && (o.lt === undefined || n < o.lt); },
      isFloat: (s, o) => { o = optObj(o); if (!/^(?:[-+])?(?:[0-9]+)?(?:\.[0-9]*)?(?:[eE][+-]?[0-9]+)?$/.test(s) || s === '' || s === '.' || s === '-' || s === '+') return false; const n = parseFloat(s); return (o.min === undefined || n >= o.min) && (o.max === undefined || n <= o.max); },
      isDecimal: (s) => /^[-+]?([0-9]+|\.[0-9]+|[0-9]+\.[0-9]+)$/.test(s),
      isLowercase: (s) => s === s.toLowerCase(),
      isUppercase: (s) => s === s.toUpperCase(),
      isNull: (s) => s.length === 0,
      notEmpty: (s) => !/^[\s\t\r\n]*$/.test(s),
      equals: (s, c) => s === String(c),
      contains: (s, seed) => s.indexOf(String(seed)) >= 0,
      notContains: (s, seed) => s.indexOf(String(seed)) < 0,
      isIn: (s, list) => (Array.isArray(list) ? list.map(String).indexOf(s) >= 0 : typeof list === 'string' ? list.indexOf(s) >= 0 : false),
      notIn: (s, list) => !V.isIn(s, list),
      len: (s, min, max) => { const n = s.length; return n >= min && (max === undefined || max === null || n <= max); },
      min: (s, m) => parseFloat(s) >= m,
      max: (s, m) => parseFloat(s) <= m,
      is: (s, p, m) => (p instanceof RegExp ? p : new RegExp(p, m)).test(s),
      not: (s, p, m) => !(p instanceof RegExp ? p : new RegExp(p, m)).test(s),
      isDate: (s) => !isNaN(Date.parse(s)),
      isAfter: (s, d) => { const t = Date.parse(s), c = Date.parse(d === undefined || d === true ? new Date().toString() : d); return !isNaN(t) && !isNaN(c) && t > c; },
      isBefore: (s, d) => { const t = Date.parse(s), c = Date.parse(d === undefined || d === true ? new Date().toString() : d); return !isNaN(t) && !isNaN(c) && t < c; },
      isUUID: (s, v) => RE_UUID.test(s) && (typeof v !== 'number' && typeof v !== 'string' || new RegExp('^.{14}' + v).test(s)),
      isCreditCard: (s) => { const d = s.replace(/[- ]+/g, ''); if (!/^\d{12,19}$/.test(d)) return false; let sum = 0, dbl = false; for (let i = d.length - 1; i >= 0; i--) { let n = +d[i]; if (dbl) { n *= 2; if (n > 9) n -= 9; } sum += n; dbl = !dbl; } return sum % 10 === 0; },
      isHexColor: (s) => /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.test(s),
      isJSON: (s) => { try { JSON.parse(s); return true; } catch (e) { return false; } },
      isArray: (s, v) => Array.isArray(v),
      isAscii: (s) => /^[\x00-\x7F]+$/.test(s),
      isByteLength: (s, min, max) => { const n = unescape(encodeURIComponent(s)).length; return n >= min && (max === undefined || n <= max); }
    };
    function validatorString(v) {
      if (typeof v === 'string') return v;
      if (v instanceof Date) return v.toISOString();
      if (isObj(v) && !Array.isArray(v)) return JSON.stringify(v);
      return String(v);
    }

    /* ================================================================== data types */
    const rawOf = new Map(); // proxy -> class
    const typeClasses = {};
    class DataType {
      constructor(opts) { this.options = opts || {}; }
      get key() { return this.constructor.key; }
      toSql(d) { return this.constructor.key; }
      toString(d) { return this.toSql(d || 'sqlite'); }
      validate() { return true; }
      sanitize(v) { return v; }
      parse(v) { return v; }
      get isDataType() { return true; }
    }
    function defType(key, Base, init, sql, extra) {
      const C = class extends (Base || DataType) {
        constructor(...args) { super(); this.options = {}; if (init) init.apply(this, args); }
      };
      Object.defineProperty(C, 'name', { value: key });
      C.key = key;
      if (sql) C.prototype.toSql = sql;
      if (extra) Object.getOwnPropertyNames(extra).forEach((k) => Object.defineProperty(C.prototype, k, Object.getOwnPropertyDescriptor(extra, k)));
      typeClasses[key] = C;
      return C;
    }
    const argOpts = (a, names) => { if (isPlain(a[0])) return a[0]; const o = {}; names.forEach((n, i) => { if (a[i] !== undefined) o[n] = a[i]; }); return o; };
    const mix = (...objs) => { const r = {}; objs.forEach((o) => Object.getOwnPropertyNames(o).forEach((k) => Object.defineProperty(r, k, Object.getOwnPropertyDescriptor(o, k)))); return r; };
    const flagGetters = (names) => { const g = {}; names.forEach((n) => { Object.defineProperty(g, n, { get() { this.options[n.toLowerCase()] = true; return this; }, configurable: true, enumerable: false }); }); return g; };
    function addStaticFlags(C, names) { names.forEach((n) => Object.defineProperty(C, n, { get() { const i = new C(); i.options[n.toLowerCase()] = true; return i; }, configurable: true })); }

    const STRING = defType('STRING', null, function (...a) { this.options = argOpts(a, ['length', 'binary']); this._length = this.options.length || 255; this._binary = !!this.options.binary; },
      function (d) { return 'VARCHAR(' + this._length + ')' + (this._binary ? (d === 'postgres' ? '' : ' BINARY') : ''); },
      { sanitize(v) { return typeof v === 'number' || typeof v === 'bigint' ? String(v) : v; } });
    Object.defineProperty(STRING.prototype, 'BINARY', { get() { this._binary = true; return this; }, configurable: true });
    Object.defineProperty(STRING, 'BINARY', { get() { return new STRING({ binary: true }); }, configurable: true });
    defType('CHAR', STRING, function (...a) { this.options = argOpts(a, ['length', 'binary']); this._length = this.options.length || 255; }, function (d) { return 'CHAR(' + this._length + ')' + (this._binary && d !== 'postgres' ? ' BINARY' : ''); });
    defType('TEXT', null, function (...a) { this.options = argOpts(a, ['length']); this._length = (this.options.length || '').toString().toLowerCase(); },
      function (d) { return this._length === 'tiny' ? 'TINYTEXT' : this._length === 'medium' ? 'MEDIUMTEXT' : this._length === 'long' ? 'LONGTEXT' : 'TEXT'; }, { sanitize(v) { return typeof v === 'number' ? String(v) : v; } });
    defType('CITEXT', null, null, function (d) { return d === 'postgres' ? 'CITEXT' : 'TEXT'; });

    const numSql = (base) => function (d) {
      let s = base; const o = this.options;
      if (o.length && d !== 'postgres' && d !== 'sqlite') s += '(' + o.length + (o.decimals ? ',' + o.decimals : '') + ')';
      if (o.unsigned && d !== 'postgres') s += ' UNSIGNED';
      if (o.zerofill && d !== 'postgres') s += ' ZEROFILL';
      return s;
    };
    const numSanitize = { sanitize(v) { if (typeof v === 'string' && v.trim() !== '' && isFinite(Number(v))) return Number(v); if (typeof v === 'boolean') return v ? 1 : 0; return v; } };
    const numFlags = ['UNSIGNED', 'ZEROFILL'];
    function numType(key, sql, validateMsg, isInt) {
      const C = defType(key, null, function (...a) { this.options = argOpts(a, ['length', 'decimals']); }, typeof sql === 'function' ? sql : numSql(sql),
        mix(flagGetters(numFlags), { sanitize: numSanitize.sanitize, validate(v) {
          if (typeof v === 'number' && isFinite(v)) return true;
          if (typeof v === 'bigint') return true;
          if (typeof v === 'string' && (isInt ? V.isInt(v) || V.isFloat(v) : V.isFloat(v))) return true;
          const e = new ValidationError(JSON.stringify(v) + ' is not a valid ' + validateMsg); throw e;
        } }));
      addStaticFlags(C, numFlags);
      return C;
    }
    numType('INTEGER', 'INTEGER', 'integer', true);
    numType('BIGINT', 'BIGINT', 'bigint', true);
    numType('SMALLINT', 'SMALLINT', 'integer', true);
    numType('TINYINT', 'TINYINT', 'integer', true);
    numType('MEDIUMINT', 'MEDIUMINT', 'integer', true);
    numType('FLOAT', function (d) { return numSql('FLOAT').call(this, d); }, 'float');
    numType('REAL', 'REAL', 'float');
    numType('DOUBLE', function (d) { return d === 'mysql' || d === 'mariadb' ? numSql('DOUBLE').call(this, d) : 'DOUBLE PRECISION'; }, 'float');
    defType('DECIMAL', typeClasses.INTEGER, function (...a) { this.options = argOpts(a, ['precision', 'scale']); this._precision = this.options.precision; this._scale = this.options.scale; },
      function (d) { return this._precision || this._scale ? 'DECIMAL(' + [this._precision, this._scale].filter((x) => x !== undefined).join(',') + ')' : 'DECIMAL'; },
      { validate(v) { if (typeof v === 'number' || typeof v === 'string' && V.isDecimal(v) || typeof v === 'bigint') return true; throw new ValidationError(JSON.stringify(v) + ' is not a valid decimal'); } });
    defType('BOOLEAN', null, null, function (d) { return d === 'postgres' ? 'BOOLEAN' : 'TINYINT(1)'; }, {
      sanitize(v) { if (typeof v === 'string') return v === 'true' || v === '1' ? true : v === 'false' || v === '0' ? false : v; if (typeof v === 'number') return v === 1 ? true : v === 0 ? false : v; return v; },
      validate(v) { if (typeof v === 'boolean') return true; throw new ValidationError(JSON.stringify(v) + ' is not a valid boolean'); }
    });
    defType('DATE', null, function (...a) { this.options = argOpts(a, ['length']); this._length = this.options.length || ''; },
      function (d) { return d === 'postgres' ? 'TIMESTAMP WITH TIME ZONE' : 'DATETIME' + (this._length && d !== 'sqlite' ? '(' + this._length + ')' : ''); }, {
        sanitize(v) { if (v === null || v === undefined || v === '' || v instanceof Date || typeof v === 'object' && v instanceof Literal) return v; return new Date(v); },
        parse(v) { return typeof v === 'string' || typeof v === 'number' ? new Date(v) : v; },
        validate(v) { if (v instanceof Date && !isNaN(v.getTime())) return true; throw new ValidationError('"' + (v instanceof Date ? 'Invalid Date' : String(v)) + '" is not a valid date'); }
      });
    defType('DATEONLY', null, null, () => 'DATE', {
      sanitize(v) {
        if (!v) return v;
        if (v instanceof Date) return isNaN(v.getTime()) ? v : fmtDateOnly(v);
        if (typeof v === 'string' && /^\d{4}-\d{2}-\d{2}/.test(v)) return v.slice(0, 10);
        const dt = new Date(v); return isNaN(dt.getTime()) ? v : fmtDateOnly(dt);
      },
      parse(v) { return v instanceof Date ? fmtDateOnly(v) : v; },
      validate(v) { if (typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v) && !isNaN(Date.parse(v))) return true; throw new ValidationError('"' + String(v) + '" is not a valid date'); }
    });
    defType('TIME', null, null, () => 'TIME');
    defType('UUID', null, null, (d) => (d === 'mysql' || d === 'mariadb' ? 'CHAR(36) BINARY' : 'UUID'));
    defType('UUIDV1', null, null, () => 'UUID');
    defType('UUIDV4', null, null, () => 'UUID');
    defType('NOW', null, null, () => 'DATETIME');
    defType('JSON', null, null, (d) => 'JSON');
    defType('JSONB', typeClasses.JSON, null, (d) => (d === 'postgres' ? 'JSONB' : 'JSON'));
    defType('BLOB', null, function (...a) { this.options = argOpts(a, ['length']); this._length = this.options.length || ''; }, function (d) { return d === 'postgres' ? 'BYTEA' : (this._length ? String(this._length).toUpperCase() : '') + 'BLOB'; });
    defType('INET', null, null, () => 'INET');
    defType('GEOMETRY', null, null, () => 'GEOMETRY');
    defType('ENUM', null, function (...a) {
      const first = a[0];
      this.values = isPlain(first) ? first.values : a.reduce((r, e) => r.concat(Array.isArray(e) ? e : [e]), []);
      this.options = { values: this.values };
      if (!this.values.length) throw new Error('Values for ENUM have not been defined.');
    }, function (d) {
      if (d === 'postgres') return 'ENUM(' + this.values.map((v) => "'" + v + "'").join(', ') + ')';
      if (d === 'mysql' || d === 'mariadb') return 'ENUM(' + this.values.map((v) => "'" + v + "'").join(', ') + ')';
      return 'TEXT';
    }, { validate(v) { if (this.values.indexOf(v) === -1) throw new ValidationError(JSON.stringify(v) + ' is not a valid choice in ' + JSON.stringify(this.values)); return true; } });
    defType('ARRAY', null, function (t) {
      const o = isPlain(t) ? t : { type: t }; this.type = normalizeType(o.type); this.options = { type: this.type };
      if (!this.type) throw new Error('ARRAY is missing type definition for its values.');
    }, function (d) { return this.type.toSql(d) + '[]'; }, {
      sanitize(v) { return Array.isArray(v) ? v.map((x) => this.type.sanitize(x)) : v; },
      validate(v) { if (!Array.isArray(v)) throw new ValidationError(JSON.stringify(v) + ' is not a valid array'); v.forEach((x) => this.type.validate(x)); return true; }
    });
    defType('VIRTUAL', null, function (rt, fields) {
      if (isPlain(rt)) { fields = rt.fields; rt = rt.type; }
      this.returnType = rt ? normalizeType(rt) : undefined; this.fields = fields || []; this.options = { returnType: this.returnType, fields: this.fields };
    }, () => '');

    const DataTypes = {};
    Object.keys(typeClasses).forEach((k) => {
      const px = new Proxy(typeClasses[k], { apply: (t, thisArg, args) => new t(...args) });
      rawOf.set(px, typeClasses[k]);
      DataTypes[k] = px;
    });
    DataTypes.DOUBLE_PRECISION = DataTypes.DOUBLE;
    function isTypeLike(t) { return t instanceof DataType || isFn(t) && (rawOf.has(t) || t.prototype instanceof DataType); }
    function normalizeType(t) {
      if (t instanceof DataType) return t;
      if (isFn(t)) { const C = rawOf.get(t) || t; if (C.prototype instanceof DataType) return new C(); }
      if (isStr(t)) {
        const up = t.toUpperCase().replace(/\(.*\)$/, '');
        const m = /^(\w+)\((\d+)(?:,\s*(\d+))?\)$/.exec(t.toUpperCase());
        const key = up === 'VARCHAR' ? 'STRING' : up === 'INT' ? 'INTEGER' : up === 'DATETIME' ? 'DATE' : up === 'DOUBLE PRECISION' ? 'DOUBLE' : up;
        if (typeClasses[key]) return m ? new typeClasses[key](+m[2], m[3] ? +m[3] : undefined) : new typeClasses[key]();
      }
      return undefined;
    }
    const isTypeRef = (v, key) => v instanceof typeClasses[key] || (isFn(v) && (rawOf.get(v) === typeClasses[key]));

    /* ================================================================== store (tables, constraints) */
    function resolveDefault(v) {
      if (v === undefined) return undefined;
      if (isTypeRef(v, 'NOW')) return new Date();
      if (isTypeRef(v, 'UUIDV4')) return uuid4();
      if (isTypeRef(v, 'UUIDV1')) return uuid1();
      if (v instanceof Literal) return v.val === 'CURRENT_TIMESTAMP' || /^(datetime\(.now.\)|now\(\))$/i.test(v.val) ? new Date() : v.val;
      if (isFn(v) && !isTypeLike(v)) return v();
      return clone(v);
    }
    function refTableName(m) { return isStr(m) ? m : m && isFn(m.getTableName) ? tblName(m.getTableName()) : m && m.tableName ? m.tableName : String(m); }
    const tblName = (t) => (isObj(t) && t.tableName ? t.tableName : String(t));

    function dbError(d, kind, a, sql) {
      const e = (msg, code, errno) => { const p = mkParent(msg, { sql: sql }); if (d === 'sqlite') { p.errno = errno; p.code = code; } else if (d === 'mysql' || d === 'mariadb') { p.code = code; p.errno = errno; p.sqlState = '42S02'; } return p; };
      if (kind === 'noTable') return new DatabaseError(e(d === 'postgres' ? 'relation "' + a.table + '" does not exist' : d === 'sqlite' ? 'SQLITE_ERROR: no such table: ' + a.table : "Table '" + (a.db || 'database') + '.' + a.table + "' doesn't exist", d === 'sqlite' ? 'SQLITE_ERROR' : 'ER_NO_SUCH_TABLE', d === 'sqlite' ? 1 : 1146), { sql });
      if (kind === 'noColumn') return new DatabaseError(e(d === 'postgres' ? 'column "' + a.col + '" does not exist' : d === 'sqlite' ? (a.insert ? 'SQLITE_ERROR: table ' + a.table + ' has no column named ' + a.col : 'SQLITE_ERROR: no such column: ' + (a.qual ? a.qual + '.' : '') + a.col) : "Unknown column '" + (a.qual ? a.qual + '.' : '') + a.col + "' in '" + (a.clause || 'field list') + "'", d === 'sqlite' ? 'SQLITE_ERROR' : 'ER_BAD_FIELD_ERROR', d === 'sqlite' ? 1 : 1054), { sql });
      if (kind === 'notNull') return new DatabaseError(e(d === 'postgres' ? 'null value in column "' + a.col + '" of relation "' + a.table + '" violates not-null constraint' : d === 'sqlite' ? 'SQLITE_CONSTRAINT: NOT NULL constraint failed: ' + a.table + '.' + a.col : "Column '" + a.col + "' cannot be null", d === 'sqlite' ? 'SQLITE_CONSTRAINT' : 'ER_BAD_NULL_ERROR', d === 'sqlite' ? 19 : 1048), { sql });
      if (kind === 'unique') {
        const cols = a.cols, vals = a.vals;
        const msg = d === 'sqlite' ? 'SQLITE_CONSTRAINT: UNIQUE constraint failed: ' + cols.map((c) => a.table + '.' + c).join(', ')
          : d === 'postgres' ? 'duplicate key value violates unique constraint "' + a.name + '"' : "Duplicate entry '" + vals.join('-') + "' for key '" + a.table + '.' + a.name + "'";
        const parent = e(msg, d === 'sqlite' ? 'SQLITE_CONSTRAINT' : d === 'postgres' ? '23505' : 'ER_DUP_ENTRY', d === 'sqlite' ? 19 : 1062);
        const errors = cols.map((c, i) => new ValidationErrorItem(a.messages && a.messages[c] || c + ' must be unique', 'unique violation', c, vals[i], a.instance || null, 'not_unique', null, null));
        errors.forEach((x) => { x.origin = 'DB'; });
        let fields;
        if (d === 'sqlite') fields = cols.slice(); else { fields = {}; cols.forEach((c, i) => { fields[c] = vals[i]; }); }
        return new UniqueConstraintError({ message: 'Validation error', errors, parent, fields });
      }
      if (kind === 'fk') {
        const msg = d === 'sqlite' ? 'SQLITE_CONSTRAINT: FOREIGN KEY constraint failed'
          : d === 'postgres' ? (a.del ? 'update or delete on table "' + a.refTable + '" violates foreign key constraint "' + a.table + '_' + a.col + '_fkey" on table "' + a.table + '"' : 'insert or update on table "' + a.table + '" violates foreign key constraint "' + a.table + '_' + a.col + '_fkey"')
            : (a.del ? 'Cannot delete or update a parent row: a foreign key constraint fails (`' + a.table + '`, CONSTRAINT `' + a.table + '_ibfk_1` FOREIGN KEY (`' + a.col + '`) REFERENCES `' + a.refTable + '` (`' + a.refKey + '`))' : 'Cannot add or update a child row: a foreign key constraint fails (`' + a.table + '`, CONSTRAINT `' + a.table + '_ibfk_1` FOREIGN KEY (`' + a.col + '`) REFERENCES `' + a.refTable + '` (`' + a.refKey + '`))');
        const parent = e(msg, d === 'sqlite' ? 'SQLITE_CONSTRAINT' : d === 'postgres' ? '23503' : 'ER_NO_REFERENCED_ROW_2', d === 'sqlite' ? 19 : 1452);
        return new ForeignKeyConstraintError({ parent, table: a.refTable, fields: d === 'sqlite' ? undefined : [a.col], value: a.value, index: a.table + '_' + a.col + '_fkey', reltype: a.del ? 'children' : 'parent' });
      }
      return new Error(kind);
    }

    class Table {
      constructor(name) { this.name = name; this.cols = new Map(); this.rows = []; this.seq = 0; this.extraUniques = []; this.indexes = []; this.comment = undefined; }
      pk() { return Array.from(this.cols.values()).filter((c) => c.primaryKey).map((c) => c.name); }
      uniques() {
        const out = []; const groups = {};
        const pk = this.pk(); if (pk.length) out.push({ name: this.name + '_pkey', fields: pk });
        for (const c of this.cols.values()) {
          if (!c.unique) continue;
          const u = c.unique;
          const nm = isObj(u) ? u.name : isStr(u) ? u : null;
          if (nm) { (groups[nm] = groups[nm] || { name: nm, fields: [], msg: isObj(u) ? u.msg : undefined }).fields.push(c.name); } else out.push({ name: this.name + '_' + c.name + '_unique', fields: [c.name], msg: isObj(u) ? u.msg : undefined });
        }
        Object.keys(groups).forEach((k) => out.push(groups[k]));
        return out.concat(this.extraUniques);
      }
      fks() { const out = []; for (const c of this.cols.values()) if (c.references) out.push({ col: c.name, table: refTableName(c.references.model), key: c.references.key || 'id', onDelete: c.onDelete, onUpdate: c.onUpdate }); return out; }
    }
    function makeCol(name, def) {
      const type = normalizeType(def.type) || new typeClasses.STRING();
      const pk = !!def.primaryKey;
      return { name, type, allowNull: pk ? false : def.allowNull !== false, primaryKey: pk, autoIncrement: !!def.autoIncrement, defaultValue: def.defaultValue, unique: def.unique || false, references: def.references ? (isStr(def.references) ? { model: def.references, key: 'id' } : { model: def.references.model, key: def.references.key || 'id' }) : null, onDelete: def.onDelete, onUpdate: def.onUpdate, comment: def.comment };
    }

    class Store {
      constructor(seq) { this.seq = seq; this.tables = new Map(); }
      get d() { return this.seq.dialect; }
      find(name) {
        if (this.tables.has(name)) return this.tables.get(name);
        const low = String(name).toLowerCase();
        for (const [k, t] of this.tables) if (k.toLowerCase() === low) return t;
        return null;
      }
      table(name) { const t = this.find(name); if (!t) throw dbError(this.d, 'noTable', { table: name, db: this.seq.config.database }, this.seq._sql); return t; }
      create(name, defs) { const t = new Table(name); Object.keys(defs).forEach((k) => t.cols.set(k, makeCol(k, defs[k]))); this.tables.set(name, t); return t; }
      snapshot() {
        const out = [];
        this.tables.forEach((t, k) => out.push([k, t, { rows: clone(t.rows), seq: t.seq, cols: new Map(t.cols), extra: t.extraUniques.slice(), indexes: t.indexes.slice() }]));
        return out;
      }
      restore(snap) {
        this.tables = new Map();
        snap.forEach((e) => { const t = e[1], s = e[2]; t.rows = clone(s.rows); t.seq = s.seq; t.cols = new Map(s.cols); t.extraUniques = s.extra.slice(); t.indexes = s.indexes.slice(); this.tables.set(e[0], t); });
      }
      coerce(col, v) { return v === null || v === undefined ? null : clone(col.type.sanitize ? col.type.sanitize(v) : v); }
      sameKey(a, b) {
        if (a instanceof Date || b instanceof Date) return new Date(a).getTime() === new Date(b).getTime();
        if (typeof a === 'number' && typeof b === 'string' && b.trim() !== '') return a === Number(b);
        if (typeof b === 'number' && typeof a === 'string' && a.trim() !== '') return b === Number(a);
        return deepEqual(a, b);
      }
      checkUnique(t, row, self) {
        for (const u of t.uniques()) {
          if (u.fields.some((f) => row[f] === null || row[f] === undefined)) continue;
          const other = t.rows.find((r) => r !== self && u.fields.every((f) => this.sameKey(r[f], row[f])));
          if (other) {
            const messages = {}; if (u.msg) u.fields.forEach((f) => { messages[f] = u.msg; });
            throw dbError(this.d, 'unique', { table: t.name, cols: u.fields, vals: u.fields.map((f) => row[f]), name: u.name, messages }, this.seq._sql);
          }
        }
      }
      checkFkOut(t, row, onlyCols) {
        for (const fk of t.fks()) {
          if (onlyCols && onlyCols.indexOf(fk.col) === -1) continue;
          const v = row[fk.col]; if (v === null || v === undefined) continue;
          const rt = this.find(fk.table); if (!rt) continue;
          if (!rt.rows.some((r) => this.sameKey(r[fk.key], v))) throw dbError(this.d, 'fk', { table: t.name, col: fk.col, refTable: rt.name, refKey: fk.key, value: v }, this.seq._sql);
        }
      }
      insert(t, values) {
        const row = {};
        for (const k of Object.keys(values)) if (!t.cols.has(k)) throw dbError(this.d, 'noColumn', { table: t.name, col: k, insert: true }, this.seq._sql);
        for (const [name, col] of t.cols) {
          let v = values[name];
          if (v === undefined) v = resolveDefault(col.defaultValue);
          if (v === undefined) v = null;
          if (col.autoIncrement && v === null) v = ++t.seq;
          else if (col.autoIncrement && typeof v === 'number' && v > t.seq) t.seq = v;
          if (v === null && !col.allowNull) throw dbError(this.d, 'notNull', { table: t.name, col: name }, this.seq._sql);
          row[name] = this.coerce(col, v);
        }
        this.checkUnique(t, row, null); this.checkFkOut(t, row);
        t.rows.push(row);
        return row;
      }
      references(t) { // [{table, fk}] for every FK pointing at t
        const out = [];
        this.tables.forEach((c) => { c.fks().forEach((fk) => { if (fk.table === t.name) out.push({ table: c, fk }); }); });
        return out;
      }
      update(t, rows, changes) {
        const backups = [];
        const refs = this.references(t);
        try {
          for (const row of rows) {
            const next = Object.assign({}, row); const changed = [];
            for (const k of Object.keys(changes)) {
              const col = t.cols.get(k); if (!col) throw dbError(this.d, 'noColumn', { table: t.name, col: k, insert: true }, this.seq._sql);
              const v = this.coerce(col, changes[k]);
              if (v === null && !col.allowNull) throw dbError(this.d, 'notNull', { table: t.name, col: k }, this.seq._sql);
              if (!this.sameKey(next[k], v) || (next[k] === null) !== (v === null)) changed.push(k);
              next[k] = v;
            }
            if (!changed.length) continue;
            this.checkUnique(t, next, row); this.checkFkOut(t, next, changed);
            backups.push([row, Object.assign({}, row)]);
            refs.forEach((rf) => {
              if (changed.indexOf(rf.fk.key) === -1) return;
              const kids = rf.table.rows.filter((r) => this.sameKey(r[rf.fk.col], row[rf.fk.key]));
              if (!kids.length) return;
              const act = String(rf.fk.onUpdate || 'NO ACTION').toUpperCase();
              if (act === 'CASCADE') this.update(rf.table, kids, { [rf.fk.col]: next[rf.fk.key] });
              else if (act === 'SET NULL') this.update(rf.table, kids, { [rf.fk.col]: null });
              else throw dbError(this.d, 'fk', { table: rf.table.name, col: rf.fk.col, refTable: t.name, refKey: rf.fk.key, del: true, value: row[rf.fk.key] }, this.seq._sql);
            });
            Object.assign(row, next);
          }
        } catch (e) { backups.forEach((b) => { Object.keys(b[1]).forEach((k) => { b[0][k] = b[1][k]; }); }); throw e; }
        return rows.length;
      }
      remove(t, rows) {
        const refs = this.references(t);
        const snap = refs.length ? this.snapshot() : null;
        try { this._remove(t, rows, refs); } catch (e) { if (snap) this.restore(snap); throw e; }
        return rows.length;
      }
      _remove(t, rows, refs) {
        for (const row of rows) {
          refs.forEach((rf) => {
            const kids = rf.table.rows.filter((r) => this.sameKey(r[rf.fk.col], row[rf.fk.key]) && r !== row);
            if (!kids.length) return;
            const act = String(rf.fk.onDelete || 'NO ACTION').toUpperCase();
            if (act === 'CASCADE') this._remove(rf.table, kids, this.references(rf.table));
            else if (act === 'SET NULL' || act === 'SET DEFAULT') this.update(rf.table, kids, { [rf.fk.col]: null });
            else throw dbError(this.d, 'fk', { table: rf.table.name, col: rf.fk.col, refTable: t.name, refKey: rf.fk.key, del: true, value: row[rf.fk.key] }, this.seq._sql);
          });
          const i = t.rows.indexOf(row); if (i !== -1) t.rows.splice(i, 1);
        }
      }
    }

    /* ================================================================== value comparison */
    function toNum(v) { return typeof v === 'string' && v.trim() !== '' && isFinite(Number(v)) ? Number(v) : v; }
    function cmpValues(a, b) { // sqlite-ish ordering: null < numbers < text
      if (a === null || a === undefined) return b === null || b === undefined ? 0 : -1;
      if (b === null || b === undefined) return 1;
      if (a instanceof Date || b instanceof Date) { const x = new Date(a).getTime(), y = new Date(b).getTime(); return x < y ? -1 : x > y ? 1 : 0; }
      if (typeof a === 'boolean') a = a ? 1 : 0; if (typeof b === 'boolean') b = b ? 1 : 0;
      if (typeof a === 'number' && typeof b === 'string') { const nb = toNum(b); if (typeof nb === 'number') b = nb; else return -1; }
      else if (typeof b === 'number' && typeof a === 'string') { const na = toNum(a); if (typeof na === 'number') a = na; else return 1; }
      return a < b ? -1 : a > b ? 1 : 0;
    }
    function likeRegex(p, ci) {
      let re = '';
      for (let i = 0; i < p.length; i++) { const c = p[i]; if (c === '\\' && i + 1 < p.length) { re += p[++i].replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); } else if (c === '%') re += '[\\s\\S]*'; else if (c === '_') re += '[\\s\\S]'; else re += c.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }
      return new RegExp('^' + re + '$', ci ? 'i' : '');
    }

    /* ================================================================== SQL subset interpreter */
    const SQL_SUBSET = 'This playground supports a subset of SQL: SELECT (WHERE, JOIN, GROUP BY, HAVING, ORDER BY, LIMIT/OFFSET, COUNT/SUM/AVG/MIN/MAX), INSERT, UPDATE, DELETE and basic CREATE TABLE / DROP TABLE.';
    const unsupported = (detail) => new Error(SQL_SUBSET + (detail ? ' (' + detail + ')' : ''));
    const RESERVED = /^(FROM|WHERE|GROUP|ORDER|HAVING|LIMIT|OFFSET|JOIN|INNER|LEFT|RIGHT|CROSS|OUTER|ON|UNION|AND|OR|NOT|AS|SET|VALUES|SELECT|INTO|BY|IS|IN|LIKE|BETWEEN|NATURAL|USING|RETURNING|WHEN|THEN|ELSE|END|ASC|DESC)$/;
    const AGG = { COUNT: 1, SUM: 1, AVG: 1, MIN: 1, MAX: 1, TOTAL: 1, GROUP_CONCAT: 1 };

    function tokenize(sql) {
      const toks = []; let i = 0; const n = sql.length;
      while (i < n) {
        const c = sql[i];
        if (/\s/.test(c)) { i++; continue; }
        if (c === '-' && sql[i + 1] === '-') { while (i < n && sql[i] !== '\n') i++; continue; }
        if (c === '/' && sql[i + 1] === '*') { const e = sql.indexOf('*/', i + 2); i = e < 0 ? n : e + 2; continue; }
        const s = i;
        if (c === "'") {
          let str = ''; i++;
          while (i < n) { if (sql[i] === "'") { if (sql[i + 1] === "'") { str += "'"; i += 2; continue; } break; } str += sql[i++]; }
          if (i >= n) throw unsupported('unterminated string');
          i++; toks.push({ t: 'str', v: str, s, e: i }); continue;
        }
        if (c === '`' || c === '"' || c === '[') {
          const close = c === '[' ? ']' : c; const j = sql.indexOf(close, i + 1);
          if (j < 0) throw unsupported('unterminated identifier');
          toks.push({ t: 'id', v: sql.slice(i + 1, j), s, e: j + 1 }); i = j + 1; continue;
        }
        if (/[0-9]/.test(c) || (c === '.' && /[0-9]/.test(sql[i + 1] || ''))) {
          const m = /^(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?/.exec(sql.slice(i)); i += m[0].length; toks.push({ t: 'num', v: Number(m[0]), s, e: i }); continue;
        }
        if (/[A-Za-z_]/.test(c)) { const m = /^[A-Za-z0-9_$]+/.exec(sql.slice(i)); i += m[0].length; toks.push({ t: 'word', v: m[0], u: m[0].toUpperCase(), s, e: i }); continue; }
        if (c === '?') { i++; toks.push({ t: 'param', kind: 'pos', s, e: i }); continue; }
        if (c === ':' && sql[i + 1] !== ':' && /[A-Za-z_]/.test(sql[i + 1] || '')) { const m = /^[A-Za-z0-9_]+/.exec(sql.slice(i + 1)); i += 1 + m[0].length; toks.push({ t: 'param', kind: 'named', v: m[0], s, e: i }); continue; }
        if (c === '$' && /[A-Za-z0-9_]/.test(sql[i + 1] || '')) { const m = /^[A-Za-z0-9_]+/.exec(sql.slice(i + 1)); i += 1 + m[0].length; toks.push({ t: 'param', kind: 'bind', v: m[0], s, e: i }); continue; }
        const two = sql.slice(i, i + 2);
        if (['<=', '>=', '<>', '!=', '==', '||'].indexOf(two) !== -1) { toks.push({ t: 'op', v: two, s, e: i + 2 }); i += 2; continue; }
        if ('=<>+-*/%(),.;'.indexOf(c) !== -1) { toks.push({ t: 'op', v: c, s, e: i + 1 }); i++; continue; }
        throw unsupported('unexpected character "' + c + '"');
      }
      return toks;
    }

    class SqlParser {
      constructor(sql, opts) { this.sql = sql; this.toks = tokenize(sql); this.i = 0; this.reps = opts && opts.replacements; this.binds = opts && opts.bind; this.pi = 0; this.d = (opts && opts.dialect) || 'sqlite'; this.display = sql; this.splices = []; }
      get tok() { return this.toks[this.i]; }
      isKw(...ws) { const t = this.toks[this.i]; return !!t && t.t === 'word' && ws.indexOf(t.u) !== -1; }
      eatKw(w) { if (this.isKw(w)) { this.i++; return true; } return false; }
      expectKw(w) { if (!this.eatKw(w)) throw this.err(); }
      isOp(o) { const t = this.toks[this.i]; return !!t && t.t === 'op' && t.v === o; }
      eatOp(o) { if (this.isOp(o)) { this.i++; return true; } return false; }
      expectOp(o) { if (!this.eatOp(o)) throw this.err(); }
      err() { const t = this.toks[this.i]; return unsupported(t ? 'near "' + this.sql.slice(t.s, t.s + 24) + '"' : 'unexpected end of statement'); }
      ident() { const t = this.toks[this.i]; if (t && (t.t === 'id' || t.t === 'word')) { this.i++; return t.v; } throw this.err(); }
      finalSql() { let out = this.sql; this.splices.slice().sort((a, b) => b.s - a.s).forEach((x) => { out = out.slice(0, x.s) + x.text + out.slice(x.e); }); return out; }

      parseStatement() {
        let st;
        if (this.isKw('SELECT')) st = this.parseSelect();
        else if (this.isKw('INSERT', 'REPLACE')) st = this.parseInsert();
        else if (this.isKw('UPDATE')) st = this.parseUpdate();
        else if (this.isKw('DELETE')) st = this.parseDelete();
        else if (this.isKw('CREATE')) st = this.parseCreate();
        else if (this.isKw('DROP')) { this.i++; if (this.eatKw('INDEX')) { while (this.tok && !this.isOp(';')) this.i++; st = { k: 'noop' }; } else { this.expectKw('TABLE'); const ifx = this.eatKw('IF') && this.eatKw('EXISTS'); st = { k: 'drop', name: this.ident(), ifExists: !!ifx }; } }
        else if (this.isKw('PRAGMA', 'BEGIN', 'COMMIT', 'ROLLBACK', 'SAVEPOINT', 'RELEASE', 'START', 'END')) { this.i = this.toks.length; st = { k: 'noop' }; }
        else throw unsupported(this.tok ? 'statement starting with ' + this.tok.v : 'empty statement');
        this.eatOp(';');
        if (this.tok) throw this.err();
        return st;
      }

      parseSelect() {
        this.expectKw('SELECT');
        const q = { k: 'select', distinct: false, items: [], from: null, joins: [], where: null, group: null, having: null, order: [], limit: null, offset: null };
        if (this.eatKw('DISTINCT')) q.distinct = true; else this.eatKw('ALL');
        do { q.items.push(this.parseSelItem()); } while (this.eatOp(','));
        if (this.eatKw('FROM')) {
          q.from = this.parseTableRef();
          for (;;) {
            let type = null;
            if (this.eatOp(',')) type = 'CROSS';
            else if (this.isKw('JOIN', 'INNER', 'LEFT', 'CROSS')) { type = this.isKw('LEFT') ? 'LEFT' : 'INNER'; if (this.eatKw('LEFT')) this.eatKw('OUTER'); else if (this.eatKw('INNER')) { /* inner */ } else if (this.eatKw('CROSS')) type = 'CROSS'; this.expectKw('JOIN'); }
            else if (this.isKw('RIGHT', 'FULL', 'NATURAL')) throw unsupported('RIGHT/FULL/NATURAL JOIN');
            else break;
            const ref = this.parseTableRef(); let on = null;
            if (this.eatKw('ON')) on = this.parseExpr();
            q.joins.push({ type, ref, on });
          }
        }
        if (this.eatKw('WHERE')) q.where = this.parseExpr();
        if (this.eatKw('GROUP')) { this.expectKw('BY'); q.group = []; do { q.group.push(this.parseExpr()); } while (this.eatOp(',')); }
        if (this.eatKw('HAVING')) q.having = this.parseExpr();
        if (this.isKw('UNION', 'INTERSECT', 'EXCEPT')) throw unsupported('UNION / INTERSECT / EXCEPT');
        if (this.eatKw('ORDER')) {
          this.expectKw('BY');
          do { const e = this.parseExpr(); let dir = 'ASC'; if (this.eatKw('DESC')) dir = 'DESC'; else this.eatKw('ASC'); q.order.push({ e, dir }); } while (this.eatOp(','));
        }
        if (this.eatKw('LIMIT')) {
          const a = this.parseExpr();
          if (this.eatKw('OFFSET')) { q.limit = a; q.offset = this.parseExpr(); } else if (this.eatOp(',')) { q.offset = a; q.limit = this.parseExpr(); } else q.limit = a;
        }
        return q;
      }
      parseSelItem() {
        const t = this.tok;
        if (this.isOp('*')) { this.i++; return { star: true }; }
        if (t && (t.t === 'word' || t.t === 'id') && this.toks[this.i + 1] && this.toks[this.i + 1].v === '.' && this.toks[this.i + 2] && this.toks[this.i + 2].v === '*' && this.toks[this.i + 2].t === 'op') { this.i += 3; return { star: true, t: t.v }; }
        const start = this.tok ? this.tok.s : 0;
        const e = this.parseExpr(); const end = this.toks[this.i - 1].e;
        let alias = null;
        if (this.eatKw('AS')) { const a = this.tok; if (a && a.t === 'str') { this.i++; alias = a.v; } else alias = this.ident(); }
        else if (this.tok && (this.tok.t === 'id' || (this.tok.t === 'word' && !RESERVED.test(this.tok.u)))) alias = this.ident();
        return { e, alias, src: this.sql.slice(start, end) };
      }
      parseTableRef() {
        if (this.isOp('(')) throw unsupported('subquery in FROM');
        let name = this.ident();
        while (this.eatOp('.')) name = this.ident();
        let alias = name;
        if (this.eatKw('AS')) alias = this.ident(); else if (this.tok && (this.tok.t === 'id' || (this.tok.t === 'word' && !RESERVED.test(this.tok.u)))) alias = this.ident();
        return { name, alias };
      }
      parseInsert() {
        const replace = this.isKw('REPLACE'); this.i++;
        let mode = replace ? 'REPLACE' : null;
        if (!replace) { if (this.eatKw('OR')) mode = this.ident().toUpperCase(); }
        this.expectKw('INTO');
        let name = this.ident(); while (this.eatOp('.')) name = this.ident();
        let cols = null;
        if (this.isOp('(')) { this.i++; cols = []; do { cols.push(this.ident()); } while (this.eatOp(',')); this.expectOp(')'); }
        const q = { k: 'insert', name, cols, rows: [], mode, select: null };
        if (this.isKw('SELECT')) { q.select = this.parseSelect(); return q; }
        this.expectKw('VALUES');
        do { this.expectOp('('); const row = []; do { row.push(this.parseExpr()); } while (this.eatOp(',')); this.expectOp(')'); q.rows.push(row); } while (this.eatOp(','));
        if (this.eatKw('RETURNING')) { while (this.tok && !this.isOp(';')) this.i++; }
        return q;
      }
      parseUpdate() {
        this.expectKw('UPDATE'); if (this.eatKw('OR')) this.ident();
        let name = this.ident(); while (this.eatOp('.')) name = this.ident();
        this.expectKw('SET'); const sets = [];
        do { let c = this.ident(); while (this.eatOp('.')) c = this.ident(); this.expectOp('='); sets.push({ col: c, e: this.parseExpr() }); } while (this.eatOp(','));
        const q = { k: 'update', name, sets, where: null };
        if (this.eatKw('WHERE')) q.where = this.parseExpr();
        if (this.eatKw('RETURNING')) { while (this.tok && !this.isOp(';')) this.i++; }
        return q;
      }
      parseDelete() {
        this.expectKw('DELETE'); this.expectKw('FROM');
        let name = this.ident(); while (this.eatOp('.')) name = this.ident();
        const q = { k: 'delete', name, where: null };
        if (this.eatKw('WHERE')) q.where = this.parseExpr();
        if (this.eatKw('RETURNING')) { while (this.tok && !this.isOp(';')) this.i++; }
        return q;
      }
      parseCreate() {
        this.expectKw('CREATE');
        const uniq = this.eatKw('UNIQUE');
        if (this.eatKw('INDEX')) {
          if (this.eatKw('IF')) { this.expectKw('NOT'); this.expectKw('EXISTS'); }
          const iname = this.ident(); this.expectKw('ON'); const tname = this.ident(); this.expectOp('(');
          const cols = []; do { cols.push(this.ident()); if (this.isKw('ASC', 'DESC')) this.i++; } while (this.eatOp(',')); this.expectOp(')');
          return { k: 'index', name: iname, table: tname, cols, unique: uniq };
        }
        if (!this.eatKw('TABLE')) { if (this.isKw('TEMP', 'TEMPORARY')) { this.i++; this.expectKw('TABLE'); } else throw this.err(); }
        let ine = false; if (this.eatKw('IF')) { this.expectKw('NOT'); this.expectKw('EXISTS'); ine = true; }
        const name = this.ident(); this.expectOp('(');
        const cols = []; const extra = [];
        do {
          if (this.isKw('PRIMARY', 'UNIQUE', 'FOREIGN', 'CONSTRAINT', 'CHECK')) {
            if (this.eatKw('CONSTRAINT')) this.ident();
            if (this.eatKw('PRIMARY')) { this.expectKw('KEY'); extra.push({ pk: this.identList() }); }
            else if (this.eatKw('UNIQUE')) extra.push({ unique: this.identList() });
            else if (this.eatKw('FOREIGN')) { this.expectKw('KEY'); const c = this.identList(); this.expectKw('REFERENCES'); const rt = this.ident(); const rk = this.isOp('(') ? this.identList()[0] : 'id'; const acts = this.parseRefActions(); extra.push({ fk: c[0], table: rt, key: rk, onDelete: acts.onDelete, onUpdate: acts.onUpdate }); }
            else throw unsupported('CHECK constraint');
            continue;
          }
          const cname = this.ident(); let typeText = '';
          while (this.tok && !this.isOp(',') && !this.isOp(')') && !this.isKw('PRIMARY', 'NOT', 'NULL', 'UNIQUE', 'DEFAULT', 'REFERENCES', 'AUTOINCREMENT', 'AUTO_INCREMENT', 'CHECK', 'COLLATE', 'COMMENT')) { typeText += this.sql.slice(this.tok.s, this.tok.e) + ' '; this.i++; }
          const col = { name: cname, type: normalizeType(typeText.trim()) || (/INT/i.test(typeText) ? new typeClasses.INTEGER() : /CHAR|CLOB|TEXT/i.test(typeText) ? new typeClasses.TEXT() : /REAL|FLOA|DOUB/i.test(typeText) ? new typeClasses.FLOAT() : /BOOL/i.test(typeText) ? new typeClasses.BOOLEAN() : /DATE|TIME/i.test(typeText) ? new typeClasses.DATE() : new typeClasses.STRING()), allowNull: true };
          while (this.tok && !this.isOp(',') && !this.isOp(')')) {
            if (this.eatKw('PRIMARY')) { this.expectKw('KEY'); col.primaryKey = true; if (this.isKw('ASC', 'DESC')) this.i++; }
            else if (this.eatKw('AUTOINCREMENT') || this.eatKw('AUTO_INCREMENT')) col.autoIncrement = true;
            else if (this.eatKw('NOT')) { this.expectKw('NULL'); col.allowNull = false; }
            else if (this.eatKw('NULL')) col.allowNull = true;
            else if (this.eatKw('UNIQUE')) col.unique = true;
            else if (this.eatKw('DEFAULT')) { const e = this.parsePrimary(); col.defaultValue = e.k === 'lit' ? e.v : e.k === 'col' && /CURRENT_TIMESTAMP/i.test(e.n) ? DataTypes.NOW : undefined; }
            else if (this.eatKw('REFERENCES')) { const rt = this.ident(); const rk = this.isOp('(') ? this.identList()[0] : 'id'; const acts = this.parseRefActions(); col.references = { model: rt, key: rk }; col.onDelete = acts.onDelete; col.onUpdate = acts.onUpdate; }
            else if (this.eatKw('COLLATE') || this.eatKw('COMMENT')) this.i++;
            else throw this.err();
          }
          if (col.primaryKey && col.autoIncrement === undefined && col.type.key === 'INTEGER' && this.d === 'sqlite') col.autoIncrement = true;
          cols.push(col);
        } while (this.eatOp(','));
        this.expectOp(')');
        while (this.tok && !this.isOp(';')) this.i++;
        return { k: 'create', name, cols, extra, ifNotExists: ine };
      }
      identList() { this.expectOp('('); const out = []; do { out.push(this.ident()); } while (this.eatOp(',')); this.expectOp(')'); return out; }
      parseRefActions() {
        const o = {};
        while (this.isKw('ON')) { this.i++; const which = this.ident().toUpperCase(); let act = this.ident().toUpperCase(); if (act === 'SET' || act === 'NO') act += ' ' + this.ident().toUpperCase(); o[which === 'DELETE' ? 'onDelete' : 'onUpdate'] = act; }
        return o;
      }

      /* ---- expressions ---- */
      parseExpr() { return this.parseOr(); }
      parseOr() { let l = this.parseAnd(); while (this.eatKw('OR')) l = { k: 'or', l, r: this.parseAnd() }; return l; }
      parseAnd() { let l = this.parseNot(); while (this.eatKw('AND')) l = { k: 'and', l, r: this.parseNot() }; return l; }
      parseNot() { if (this.eatKw('NOT')) return { k: 'not', e: this.parseNot() }; return this.parseCmp(); }
      parseCmp() {
        let l = this.parseAdd();
        for (;;) {
          const t = this.tok; if (!t) return l;
          if (t.t === 'op' && ['=', '==', '!=', '<>', '<', '<=', '>', '>='].indexOf(t.v) !== -1) { this.i++; l = { k: 'bin', op: t.v === '==' ? '=' : t.v === '!=' ? '<>' : t.v, l, r: this.parseAdd() }; continue; }
          if (this.isKw('IS')) {
            this.i++; const neg = this.eatKw('NOT');
            if (this.eatKw('NULL')) l = { k: 'isnull', e: l, neg };
            else if (this.isKw('TRUE', 'FALSE')) { const v = this.tok.u === 'TRUE'; this.i++; l = { k: 'istruth', e: l, v, neg }; }
            else { l = { k: 'isdist', l, r: this.parseAdd(), neg }; }
            continue;
          }
          let neg = false; const save = this.i;
          if (this.isKw('NOT')) { neg = true; this.i++; }
          if (this.eatKw('IN')) {
            this.expectOp('(');
            if (this.isKw('SELECT')) { const sub = this.parseSelect(); this.expectOp(')'); l = { k: 'in', e: l, sub, neg }; }
            else { const list = []; if (!this.isOp(')')) do { list.push(this.parseExpr()); } while (this.eatOp(',')); this.expectOp(')'); l = { k: 'in', e: l, list, neg }; }
            continue;
          }
          if (this.isKw('LIKE', 'ILIKE', 'GLOB', 'REGEXP')) { const kw = this.tok.u; this.i++; l = { k: 'like', e: l, p: this.parseAdd(), neg, kw }; if (this.eatKw('ESCAPE')) this.i++; continue; }
          if (this.eatKw('BETWEEN')) { const lo = this.parseAdd(); this.expectKw('AND'); const hi = this.parseAdd(); l = { k: 'between', e: l, lo, hi, neg }; continue; }
          this.i = save; return l;
        }
      }
      parseAdd() {
        let l = this.parseMul();
        while (this.tok && this.tok.t === 'op' && (this.tok.v === '+' || this.tok.v === '-' || this.tok.v === '||')) { const op = this.tok.v; this.i++; l = { k: 'bin', op, l, r: this.parseMul() }; }
        return l;
      }
      parseMul() {
        let l = this.parseUnary();
        while (this.tok && this.tok.t === 'op' && (this.tok.v === '*' || this.tok.v === '/' || this.tok.v === '%')) { const op = this.tok.v; this.i++; l = { k: 'bin', op, l, r: this.parseUnary() }; }
        return l;
      }
      parseUnary() { if (this.eatOp('-')) return { k: 'un', op: '-', e: this.parseUnary() }; if (this.eatOp('+')) return this.parseUnary(); return this.parsePrimary(); }
      param(t) {
        let v;
        if (t.kind === 'pos') {
          if (!Array.isArray(this.reps)) throw new Error('Named parameter "?" has no value in the given array.');
          if (this.pi >= this.reps.length) throw new Error('Named parameter "?" has no value in the given array.');
          v = this.reps[this.pi++];
        } else if (t.kind === 'named') {
          if (this.binds && !Array.isArray(this.binds) && hasOwn(this.binds, t.v) && !(this.reps && hasOwn(this.reps, t.v))) v = this.binds[t.v];
          else {
            if (!this.reps || Array.isArray(this.reps) || !hasOwn(this.reps, t.v)) throw new Error('Named parameter ":' + t.v + '" has no value in the given object.');
            v = this.reps[t.v];
          }
        } else {
          const src = this.binds;
          if (src === undefined || src === null) throw new Error('Named bind parameter "$' + t.v + '" has no value in the given object.');
          if (Array.isArray(src)) { const ix = Number(t.v); if (!(ix >= 1 && ix <= src.length)) throw new Error('Named bind parameter "$' + t.v + '" has no value in the given object.'); v = src[ix - 1]; }
          else { if (!hasOwn(src, t.v)) throw new Error('Named bind parameter "$' + t.v + '" has no value in the given object.'); v = src[t.v]; }
          return { k: 'lit', v };
        }
        this.splices.push({ s: t.s, e: t.e, text: Array.isArray(v) ? v.map((x) => escapeValue(x, this.d)).join(', ') : escapeValue(v, this.d) });
        return { k: 'lit', v };
      }
      parsePrimary() {
        const t = this.tok; if (!t) throw this.err();
        if (t.t === 'num') { this.i++; return { k: 'lit', v: t.v }; }
        if (t.t === 'str') { this.i++; return { k: 'lit', v: t.v }; }
        if (t.t === 'param') { this.i++; return this.param(t); }
        if (t.t === 'op' && t.v === '(') {
          this.i++;
          if (this.isKw('SELECT')) { const sub = this.parseSelect(); this.expectOp(')'); return { k: 'sub', q: sub }; }
          const e = this.parseExpr(); this.expectOp(')'); return e;
        }
        if (t.t === 'word') {
          if (t.u === 'NULL') { this.i++; return { k: 'lit', v: null }; }
          if (t.u === 'TRUE') { this.i++; return { k: 'lit', v: true }; }
          if (t.u === 'FALSE') { this.i++; return { k: 'lit', v: false }; }
          if (t.u === 'EXISTS') { this.i++; this.expectOp('('); const sub = this.parseSelect(); this.expectOp(')'); return { k: 'exists', q: sub }; }
          if (t.u === 'CASE') {
            this.i++; const whens = []; let els = null;
            while (this.eatKw('WHEN')) { const c = this.parseExpr(); this.expectKw('THEN'); whens.push([c, this.parseExpr()]); }
            if (this.eatKw('ELSE')) els = this.parseExpr();
            this.expectKw('END'); return { k: 'case', whens, els };
          }
          if (t.u === 'CAST' && this.toks[this.i + 1] && this.toks[this.i + 1].v === '(') {
            this.i += 2; const e = this.parseExpr(); this.expectKw('AS'); const ty = this.ident().toUpperCase(); if (this.isOp('(')) { while (!this.isOp(')')) this.i++; this.i++; } this.expectOp(')'); return { k: 'cast', e, ty };
          }
        }
        if (t.t === 'word' || t.t === 'id') {
          if (this.toks[this.i + 1] && this.toks[this.i + 1].t === 'op' && this.toks[this.i + 1].v === '(' && t.t === 'word') {
            this.i += 2; const name = t.u; const call = { k: 'call', name, args: [], distinct: false, star: false };
            if (this.isOp('*')) { this.i++; call.star = true; this.expectOp(')'); return call; }
            if (this.eatKw('DISTINCT')) call.distinct = true;
            if (!this.isOp(')')) do { call.args.push(this.parseExpr()); } while (this.eatOp(','));
            this.expectOp(')'); return call;
          }
          this.i++; const parts = [t.v];
          while (this.isOp('.') && this.toks[this.i + 1] && (this.toks[this.i + 1].t === 'id' || this.toks[this.i + 1].t === 'word')) { this.i++; parts.push(this.tok.v); this.i++; }
          if (t.t === 'word' && parts.length === 1 && /^(CURRENT_TIMESTAMP|CURRENT_DATE|CURRENT_TIME)$/.test(t.u)) return { k: 'call', name: 'NOW', args: [] };
          return { k: 'col', t: parts.length > 1 ? parts[parts.length - 2] : null, n: parts[parts.length - 1], p: parts.slice(0, -1) };
        }
        throw this.err();
      }
    }

    const SCALAR = {
      UPPER: (a) => (a[0] === null ? null : String(a[0]).toUpperCase()), LOWER: (a) => (a[0] === null ? null : String(a[0]).toLowerCase()),
      LENGTH: (a) => (a[0] === null ? null : String(a[0]).length), CHAR_LENGTH: (a) => (a[0] === null ? null : String(a[0]).length),
      COALESCE: (a) => { for (const v of a) if (v !== null && v !== undefined) return v; return null; },
      IFNULL: (a) => (a[0] !== null && a[0] !== undefined ? a[0] : a[1]), NULLIF: (a) => (cmpValues(a[0], a[1]) === 0 ? null : a[0]),
      ABS: (a) => (a[0] === null ? null : Math.abs(a[0])), ROUND: (a) => (a[0] === null ? null : Number(Number(a[0]).toFixed(a[1] || 0))),
      FLOOR: (a) => (a[0] === null ? null : Math.floor(a[0])), CEIL: (a) => (a[0] === null ? null : Math.ceil(a[0])), CEILING: (a) => (a[0] === null ? null : Math.ceil(a[0])),
      TRIM: (a) => (a[0] === null ? null : String(a[0]).trim()), LTRIM: (a) => (a[0] === null ? null : String(a[0]).replace(/^\s+/, '')), RTRIM: (a) => (a[0] === null ? null : String(a[0]).replace(/\s+$/, '')),
      SUBSTR: (a) => (a[0] === null ? null : String(a[0]).substr(a[1] > 0 ? a[1] - 1 : 0, a[2] === undefined ? undefined : a[2])), SUBSTRING: (a) => SCALAR.SUBSTR(a),
      REPLACE: (a) => (a[0] === null ? null : String(a[0]).split(String(a[1])).join(String(a[2]))),
      CONCAT: (a) => (a.some((v) => v === null) ? null : a.map(String).join('')),
      NOW: () => new Date(), RANDOM: () => Math.floor(Math.random() * 1e15), RAND: () => Math.random(),
      DATE: (a) => (a[0] === null ? null : fmtDateOnly(new Date(a[0] === 'now' ? Date.now() : a[0]))),
      DISTINCT: (a) => a[0], LEAST: (a) => a.reduce((m, v) => (m === null || cmpValues(v, m) < 0 ? v : m), null), GREATEST: (a) => a.reduce((m, v) => (m === null || cmpValues(v, m) > 0 ? v : m), null)
    };

    class SqlRunner {
      constructor(seq) { this.seq = seq; this.store = seq.store; this.d = seq.dialect; }
      tref(ref) { const t = this.store.table(ref.name); return { alias: ref.alias, table: t }; }
      findCol(table, name) { if (table.cols.has(name)) return name; const low = name.toLowerCase(); for (const k of table.cols.keys()) if (k.toLowerCase() === low) return k; return null; }
      colVal(env, n) {
        for (let e = env; e; e = e.outer) {
          for (const it of e.items) {
            if (n.t) { const q = n.t.toLowerCase(); if (it.alias.toLowerCase() !== q && it.table.name.toLowerCase() !== q) continue; }
            const c = this.findCol(it.table, n.n); if (c === null) continue;
            return it.row ? (it.row[c] === undefined ? null : it.row[c]) : null;
          }
        }
        throw dbError(this.d, 'noColumn', { table: env.items[0] ? env.items[0].table.name : '', col: n.n, qual: n.t, clause: 'where clause' }, this.seq._sql);
      }
      ev(n, env, grp) {
        switch (n.k) {
          case 'lit': return n.v;
          case 'col': return this.colVal(env, n);
          case 'un': { const v = this.ev(n.e, env, grp); return v === null ? null : -v; }
          case 'bin': {
            const l = this.ev(n.l, env, grp), r = this.ev(n.r, env, grp);
            if (n.op === '||') return l === null || r === null ? null : String(l) + String(r);
            if (l === null || l === undefined || r === null || r === undefined) return null;
            switch (n.op) {
              case '=': return cmpValues(l, r) === 0; case '<>': return cmpValues(l, r) !== 0;
              case '<': return cmpValues(l, r) < 0; case '<=': return cmpValues(l, r) <= 0;
              case '>': return cmpValues(l, r) > 0; case '>=': return cmpValues(l, r) >= 0;
              case '+': return Number(toNum(l)) + Number(toNum(r)); case '-': return Number(toNum(l)) - Number(toNum(r));
              case '*': return Number(toNum(l)) * Number(toNum(r)); case '/': return Number(toNum(r)) === 0 ? null : Number(toNum(l)) / Number(toNum(r));
              case '%': return Number(toNum(r)) === 0 ? null : Number(toNum(l)) % Number(toNum(r));
            }
            return null;
          }
          case 'and': { const l = this.ev(n.l, env, grp); if (l === false) return false; const r = this.ev(n.r, env, grp); if (r === false) return false; return l === null || r === null ? null : true; }
          case 'or': { const l = this.ev(n.l, env, grp); if (l === true) return true; const r = this.ev(n.r, env, grp); if (r === true) return true; return l === null || r === null ? null : false; }
          case 'not': { const v = this.ev(n.e, env, grp); return v === null ? null : !v; }
          case 'isnull': { const v = this.ev(n.e, env, grp); const isn = v === null || v === undefined; return n.neg ? !isn : isn; }
          case 'istruth': { const v = this.ev(n.e, env, grp); const r = v !== null && v !== undefined && (!!v) === n.v; return n.neg ? !r : r; }
          case 'isdist': { const r = cmpValues(this.ev(n.l, env, grp), this.ev(n.r, env, grp)) === 0; return n.neg ? !r : r; }
          case 'in': {
            const v = this.ev(n.e, env, grp); if (v === null) return null;
            let vals = [];
            if (n.sub) vals = this.runSelect(n.sub, env).rows.map((r) => r[Object.keys(r)[0]]);
            else n.list.forEach((x) => { const y = this.ev(x, env, grp); if (Array.isArray(y)) vals = vals.concat(y); else vals.push(y); });
            const hit = vals.some((x) => x !== null && cmpValues(v, x) === 0);
            if (hit) return !n.neg; if (vals.some((x) => x === null)) return null; return !!n.neg;
          }
          case 'like': {
            const v = this.ev(n.e, env, grp), p = this.ev(n.p, env, grp); if (v === null || p === null) return null;
            let r;
            if (n.kw === 'REGEXP') r = new RegExp(String(p)).test(String(v));
            else if (n.kw === 'GLOB') r = new RegExp('^' + String(p).replace(/[.+^${}()|\\]/g, '\\$&').replace(/\*/g, '.*').replace(/\?/g, '.') + '$').test(String(v));
            else r = likeRegex(String(p), n.kw === 'ILIKE' || this.d !== 'postgres').test(String(v));
            return n.neg ? !r : r;
          }
          case 'between': { const v = this.ev(n.e, env, grp), lo = this.ev(n.lo, env, grp), hi = this.ev(n.hi, env, grp); if (v === null || lo === null || hi === null) return null; const r = cmpValues(v, lo) >= 0 && cmpValues(v, hi) <= 0; return n.neg ? !r : r; }
          case 'case': { for (const w of n.whens) if (this.ev(w[0], env, grp) === true) return this.ev(w[1], env, grp); return n.els ? this.ev(n.els, env, grp) : null; }
          case 'cast': { const v = this.ev(n.e, env, grp); if (v === null) return null; return /INT/.test(n.ty) ? Math.trunc(Number(v)) : /REAL|FLOAT|DOUBLE|NUMERIC|DECIMAL/.test(n.ty) ? Number(v) : String(v); }
          case 'sub': { const rs = this.runSelect(n.q, env).rows; return rs.length ? rs[0][Object.keys(rs[0])[0]] : null; }
          case 'exists': return this.runSelect(n.q, env).rows.length > 0;
          case 'call': return this.call(n, env, grp);
        }
        throw unsupported('expression ' + n.k);
      }
      call(n, env, grp) {
        const name = n.name;
        if (AGG[name] && !(name === 'MIN' || name === 'MAX') || (AGG[name] && n.args.length <= 1)) {
          if (!grp) throw new Error('misuse of aggregate function ' + name + '()');
          let vals;
          if (n.star) return grp.length;
          let arg = n.args[0]; let distinct = n.distinct;
          if (arg && arg.k === 'call' && arg.name === 'DISTINCT') { distinct = true; arg = arg.args[0]; }
          vals = grp.map((e) => this.ev(arg, e)).filter((v) => v !== null && v !== undefined);
          if (distinct) { const seen = []; vals = vals.filter((v) => { if (seen.some((s) => cmpValues(s, v) === 0)) return false; seen.push(v); return true; }); }
          switch (name) {
            case 'COUNT': return vals.length;
            case 'SUM': return vals.length ? vals.reduce((a, b) => a + Number(toNum(b)), 0) : null;
            case 'TOTAL': return vals.reduce((a, b) => a + Number(toNum(b)), 0);
            case 'AVG': return vals.length ? vals.reduce((a, b) => a + Number(toNum(b)), 0) / vals.length : null;
            case 'MIN': return vals.length ? vals.reduce((a, b) => (cmpValues(b, a) < 0 ? b : a)) : null;
            case 'MAX': return vals.length ? vals.reduce((a, b) => (cmpValues(b, a) > 0 ? b : a)) : null;
            case 'GROUP_CONCAT': return vals.length ? vals.join(',') : null;
          }
        }
        const f = SCALAR[name] || (name === 'MIN' ? SCALAR.LEAST : name === 'MAX' ? SCALAR.GREATEST : null);
        if (!f) throw unsupported('function ' + name + '()');
        return f(n.args.map((a) => this.ev(a, env, grp)));
      }
      hasAgg(n) {
        if (!n || typeof n !== 'object') return false;
        if (n.k === 'call' && AGG[n.name] && !((n.name === 'MIN' || n.name === 'MAX') && n.args.length > 1)) return true;
        if (n.k === 'sub' || n.k === 'exists') return false;
        return Object.keys(n).some((k) => { const v = n[k]; return Array.isArray(v) ? v.some((x) => (Array.isArray(x) ? x.some((y) => this.hasAgg(y)) : this.hasAgg(x))) : isObj(v) && v.k ? this.hasAgg(v) : false; });
      }
      runSelect(q, outer) {
        let envs;
        if (!q.from) envs = [{ items: [], outer }];
        else {
          const f = this.tref(q.from);
          envs = f.table.rows.map((r) => ({ items: [{ alias: f.alias, table: f.table, row: r }], outer }));
          for (const j of q.joins) {
            const jt = this.tref(j.ref); const out = [];
            for (const e of envs) {
              let matched = false;
              for (const r of jt.table.rows) {
                const ne = { items: e.items.concat([{ alias: jt.alias, table: jt.table, row: r }]), outer };
                if (!j.on || this.ev(j.on, ne) === true) { out.push(ne); matched = true; }
              }
              if (!matched && j.type === 'LEFT') out.push({ items: e.items.concat([{ alias: jt.alias, table: jt.table, row: null }]), outer });
            }
            envs = out;
          }
        }
        if (q.where) envs = envs.filter((e) => this.ev(q.where, e) === true);
        const aggMode = !!q.group || q.items.some((it) => it.e && this.hasAgg(it.e)) || (q.having && this.hasAgg(q.having));
        let groups;
        if (aggMode) {
          if (q.group) {
            const map = new Map();
            envs.forEach((e) => { const key = JSON.stringify(q.group.map((g) => { const v = this.ev(g, e); return v instanceof Date ? v.getTime() : v; })); if (!map.has(key)) map.set(key, []); map.get(key).push(e); });
            groups = Array.from(map.values());
          } else groups = [envs];
        } else groups = envs.map((e) => [e]);
        const out = [];
        for (const g of groups) {
          const env = g[0] || { items: (q.from ? [{ alias: q.from.alias, table: this.store.table(q.from.name), row: null }] : []), outer };
          const grp = aggMode ? g : null;
          if (q.having && this.ev(q.having, env, grp) !== true) continue;
          const row = {};
          q.items.forEach((it) => {
            if (it.star) { env.items.forEach((x) => { if (it.t && x.alias.toLowerCase() !== it.t.toLowerCase() && x.table.name.toLowerCase() !== it.t.toLowerCase()) return; x.table.cols.forEach((c, name) => { row[name] = x.row ? (x.row[name] === undefined ? null : clone(x.row[name])) : null; }); }); return; }
            const name = it.alias || (it.e.k === 'col' ? it.e.n : it.src);
            row[name] = clone(this.ev(it.e, env, grp));
          });
          out.push({ row, env, grp });
        }
        if (q.order.length) {
          out.sort((a, b) => {
            for (const o of q.order) {
              const val = (x) => (o.e.k === 'col' && !o.e.t && hasOwn(x.row, o.e.n) ? x.row[o.e.n] : o.e.k === 'lit' && typeof o.e.v === 'number' ? x.row[Object.keys(x.row)[o.e.v - 1]] : this.ev(o.e, x.env, x.grp));
              let c = cmpValues(val(a), val(b));
              if (this.d === 'postgres') { const na = val(a) === null, nb = val(b) === null; if (na !== nb) c = na ? 1 : -1; }
              if (c !== 0) return o.dir === 'DESC' ? -c : c;
            }
            return 0;
          });
        }
        let rows = out.map((x) => x.row);
        if (q.distinct) { const seen = new Set(); rows = rows.filter((r) => { const k = JSON.stringify(r); if (seen.has(k)) return false; seen.add(k); return true; }); }
        const lim = q.limit ? this.ev(q.limit, { items: [], outer }) : null, off = q.offset ? this.ev(q.offset, { items: [], outer }) : 0;
        if (off || (lim !== null && lim >= 0)) rows = rows.slice(off || 0, lim !== null && lim >= 0 ? (off || 0) + lim : undefined);
        return { rows };
      }
      run(st) {
        const rowEnv = (t, r) => ({ items: [{ alias: t.name, table: t, row: r }], outer: null });
        switch (st.k) {
          case 'noop': return { kind: 'noop' };
          case 'select': return { kind: 'select', rows: this.runSelect(st, null).rows };
          case 'insert': {
            const t = this.store.table(st.name); const cols = st.cols || Array.from(t.cols.keys()); let last = null, n = 0;
            const rowsVals = st.select ? this.runSelect(st.select, null).rows.map((r) => Object.keys(r).map((k) => r[k])) : st.rows.map((r) => r.map((e) => this.ev(e, { items: [], outer: null })));
            for (const vals of rowsVals) {
              if (vals.length !== cols.length) throw new Error('SQLITE_ERROR: ' + vals.length + ' values for ' + cols.length + ' columns');
              const obj = {}; cols.forEach((c, i) => { const real = this.findCol(t, c); if (real === null) throw dbError(this.d, 'noColumn', { table: t.name, col: c, insert: true }, this.seq._sql); obj[real] = vals[i]; });
              try { const row = this.store.insert(t, obj); const ai = Array.from(t.cols.values()).find((c) => c.autoIncrement); last = ai ? row[ai.name] : t.rows.length; n++; }
              catch (e) {
                if (e instanceof UniqueConstraintError && st.mode === 'IGNORE') continue;
                if (e instanceof UniqueConstraintError && st.mode === 'REPLACE') { const u = t.uniques().find((x) => x.fields.every((f) => obj[f] !== undefined && obj[f] !== null)); const old = t.rows.find((r) => u && u.fields.every((f) => this.store.sameKey(r[f], obj[f]))); if (old) this.store.remove(t, [old]); const row = this.store.insert(t, obj); const ai = Array.from(t.cols.values()).find((c) => c.autoIncrement); last = ai ? row[ai.name] : t.rows.length; n++; continue; }
                throw e;
              }
            }
            return { kind: 'insert', lastID: last, changes: n };
          }
          case 'update': {
            const t = this.store.table(st.name);
            const rows = t.rows.filter((r) => !st.where || this.ev(st.where, rowEnv(t, r)) === true);
            let n = 0;
            for (const r of rows) {
              const changes = {}; st.sets.forEach((s) => { const real = this.findCol(t, s.col); if (real === null) throw dbError(this.d, 'noColumn', { table: t.name, col: s.col, insert: true }, this.seq._sql); changes[real] = this.ev(s.e, rowEnv(t, r)); });
              this.store.update(t, [r], changes); n++;
            }
            return { kind: 'update', changes: n };
          }
          case 'delete': {
            const t = this.store.table(st.name);
            const rows = t.rows.filter((r) => !st.where || this.ev(st.where, rowEnv(t, r)) === true);
            this.store.remove(t, rows);
            return { kind: 'delete', changes: rows.length };
          }
          case 'create': {
            if (this.store.find(st.name)) { if (st.ifNotExists) return { kind: 'ddl' }; throw new DatabaseError(mkParent(this.d === 'sqlite' ? 'SQLITE_ERROR: table ' + st.name + ' already exists' : 'relation "' + st.name + '" already exists', { sql: this.seq._sql })); }
            const defs = {}; st.cols.forEach((c) => { defs[c.name] = c; });
            const t = this.store.create(st.name, defs);
            st.extra.forEach((x) => {
              if (x.pk) x.pk.forEach((c) => { const col = t.cols.get(c); if (col) { col.primaryKey = true; col.allowNull = false; } });
              if (x.unique) t.extraUniques.push({ name: st.name + '_' + x.unique.join('_') + '_unique', fields: x.unique });
              if (x.fk) { const col = t.cols.get(x.fk); if (col) { col.references = { model: x.table, key: x.key }; col.onDelete = x.onDelete; col.onUpdate = x.onUpdate; } }
            });
            return { kind: 'ddl' };
          }
          case 'index': { const t = this.store.table(st.table); t.indexes.push({ name: st.name, fields: st.cols, unique: st.unique }); if (st.unique) t.extraUniques.push({ name: st.name, fields: st.cols }); return { kind: 'ddl' }; }
          case 'drop': { const t = this.store.find(st.name); if (!t) { if (st.ifExists) return { kind: 'ddl' }; this.store.table(st.name); } this.store.tables.delete(t.name); return { kind: 'ddl' }; }
        }
        throw unsupported(st.k);
      }
    }
    /* converts sequelize fn/col/literal/where nodes (or plain values) to SQL AST nodes so one evaluator serves both worlds */
    function methodToAst(m, d) {
      if (m instanceof Fn) return { k: 'call', name: String(m.fn).toUpperCase(), args: m.args.map((a) => methodToAst(a, d)), star: m.args.length === 1 && m.args[0] === '*' };
      if (m instanceof Col) { const parts = m.col.split('.'); return { k: 'col', t: parts.length > 1 ? parts[parts.length - 2] : null, n: parts[parts.length - 1], p: parts.slice(0, -1) }; }
      if (m instanceof Literal) return parseExprText(m.val, d);
      if (m instanceof Cast) return { k: 'cast', e: methodToAst(m.val, d), ty: m.type.toUpperCase() };
      if (m instanceof Where) { const c = typeof m.comparator === 'symbol' ? OP_SQL[OpKey.get(m.comparator)] : m.comparator; return { k: 'bin', op: c === '!=' ? '<>' : c, l: methodToAst(m.attribute, d), r: methodToAst(m.logic, d) }; }
      return { k: 'lit', v: m };
    }
    const exprCache = new Map();
    function parseExprText(text, d) {
      const key = d + '|' + text; if (exprCache.has(key)) return exprCache.get(key);
      const p = new SqlParser(String(text), { dialect: d }); const e = p.parseExpr(); if (p.tok) throw p.err();
      exprCache.set(key, e); return e;
    }

    /* ================================================================== where: parse, evaluate, render */
    const OP_SQL = { eq: '=', ne: '!=', gt: '>', gte: '>=', lt: '<', lte: '<=', in: 'IN', notIn: 'NOT IN', like: 'LIKE', notLike: 'NOT LIKE', iLike: 'ILIKE', notILike: 'NOT ILIKE', is: 'IS', isnot: 'IS NOT', between: 'BETWEEN', notBetween: 'NOT BETWEEN', regexp: 'REGEXP', notRegexp: 'NOT REGEXP', iRegexp: 'REGEXP', notIRegexp: 'NOT REGEXP', startsWith: 'LIKE', endsWith: 'LIKE', substring: 'LIKE', overlap: '&&', contains: '@>', contained: '<@' };

    function colOperand(key, model) {
      if (key.charAt(0) === '$' && key.charAt(key.length - 1) === '$') { const parts = key.slice(1, -1).split('.'); return { k: 'col', name: parts.pop(), path: parts }; }
      if (key.indexOf('.') > 0 && model) { const parts = key.split('.'); if (model.associations && hasOwn(model.associations, parts[0])) return { k: 'col', name: parts.pop(), path: parts }; }
      return { k: 'col', name: key, path: [] };
    }
    function parseWhere(where, model) {
      if (where === undefined || where === null) return null;
      if (where instanceof SequelizeMethod) return { t: 'sql', m: where };
      if (isStr(where)) return { t: 'sql', m: new Literal(where) };
      if (Array.isArray(where)) return { t: 'and', c: where.map((w) => parseWhere(w, model)) };
      if (!isPlain(where)) throw new Error('Unsupported where option: ' + String(where));
      const items = [];
      for (const key of Reflect.ownKeys(where)) {
        const val = where[key];
        if (typeof key === 'symbol') {
          const op = OpKey.get(key);
          if (op === 'and' || op === 'or') items.push(groupNode(op, val, (v) => parseWhere(v, model), (k, v) => parseWhere({ [k]: v }, model)));
          else if (op === 'not') items.push({ t: 'not', c: parseWhere(val, model) });
          else throw new Error('Invalid operator ' + String(key) + ' at the top level of where');
          continue;
        }
        items.push(colCond(colOperand(key, model), val, key));
      }
      return items.length === 1 ? items[0] : { t: 'and', c: items };
    }
    function groupNode(op, val, parseItem, parseKV) {
      let children;
      if (Array.isArray(val)) children = val.map(parseItem);
      else if (isPlain(val)) children = Reflect.ownKeys(val).map((k) => parseKV(k, val[k]));
      else children = [parseItem(val)];
      if (op === 'or' && children.length > 1 && children.every((c) => c.t === 'cmp' && c.op === 'eq' && !(c.r instanceof SequelizeMethod) && c.r !== null && !isObj(c.r) && sameOperand(c.l, children[0].l))) return { t: 'cmp', l: children[0].l, op: 'in', r: children.map((c) => c.r) };
      return { t: op, c: children, explicit: true };
    }
    const sameOperand = (a, b) => a.k === 'col' && b.k === 'col' && a.name === b.name && a.path.join('.') === b.path.join('.');
    function colCond(left, val, key) {
      if (val === undefined) throw new Error('WHERE parameter "' + (isStr(key) ? key : String(key)) + '" has invalid "undefined" value');
      if (val === null) return { t: 'cmp', l: left, op: 'is', r: null };
      if (Array.isArray(val)) return { t: 'cmp', l: left, op: 'in', r: val };
      if (val instanceof SequelizeMethod) return { t: 'cmp', l: left, op: 'eq', r: val };
      if (isPlain(val)) {
        const keys = Reflect.ownKeys(val);
        if (!keys.some((k) => typeof k === 'symbol')) return { t: 'cmp', l: left, op: 'eq', r: val };
        const items = keys.map((k) => {
          const op = OpKey.get(k); const v = val[k];
          if (!op) throw new Error('Invalid operator ' + String(k) + ' in where for ' + key);
          if (op === 'and' || op === 'or') return groupNode(op, v, (x) => colCond(left, x, key), (kk, vv) => colCond(left, { [kk]: vv }, key));
          if (op === 'not') { if (v === null) return { t: 'cmp', l: left, op: 'isnot', r: null }; if (typeof v === 'boolean') return { t: 'cmp', l: left, op: 'isnot', r: v }; if (Array.isArray(v)) return { t: 'cmp', l: left, op: 'notIn', r: v }; if (isPlain(v)) return { t: 'not', c: colCond(left, v, key) }; return { t: 'cmp', l: left, op: 'isnot', r: v }; }
          if (v === undefined) throw new Error('WHERE parameter "' + key + '" has invalid "undefined" value');
          if (op === 'eq' && v === null) return { t: 'cmp', l: left, op: 'is', r: null };
          if (op === 'ne' && v === null) return { t: 'cmp', l: left, op: 'isnot', r: null };
          if (op === 'eq' && Array.isArray(v)) return { t: 'cmp', l: left, op: 'in', r: v };
          if (op === 'ne' && Array.isArray(v)) return { t: 'cmp', l: left, op: 'notIn', r: v };
          return { t: 'cmp', l: left, op, r: v };
        });
        return items.length === 1 ? items[0] : { t: 'and', c: items };
      }
      return { t: 'cmp', l: left, op: 'eq', r: val };
    }
    function hasPathLeaf(node) {
      if (!node) return false;
      if (node.t === 'cmp') return node.l.k === 'col' && node.l.path.length > 0;
      if (node.c) return Array.isArray(node.c) ? node.c.some(hasPathLeaf) : hasPathLeaf(node.c);
      return false;
    }

    function mkFieldResolver(model, alias) {
      return (name) => {
        const a = model.rawAttributes[name]; if (a) return a.field;
        const t = model.sequelize.store.find(model.getTableName());
        if (t) { const c = new SqlRunner(model.sequelize).findCol(t, name); if (c !== null) return c; }
        throw dbError(model.sequelize.dialect, 'noColumn', { table: model.getTableName(), col: name, qual: alias || model.name, clause: 'where clause' }, model.sequelize._sql);
      };
    }
    function likeEsc(s) { return String(s).replace(/[\\%_]/g, '\\$&'); }
    function cmpOp(op, l, r, d) {
      const ci = d !== 'postgres';
      switch (op) {
        case 'eq': return l === null || l === undefined || r === null ? null : cmpValues(l, r) === 0;
        case 'ne': return l === null || l === undefined || r === null ? null : cmpValues(l, r) !== 0;
        case 'gt': return l === null || l === undefined || r === null ? null : cmpValues(l, r) > 0;
        case 'gte': return l === null || l === undefined || r === null ? null : cmpValues(l, r) >= 0;
        case 'lt': return l === null || l === undefined || r === null ? null : cmpValues(l, r) < 0;
        case 'lte': return l === null || l === undefined || r === null ? null : cmpValues(l, r) <= 0;
        case 'is': return r === null ? l === null || l === undefined : (l !== null && l !== undefined && !!l === r);
        case 'isnot': return r === null ? !(l === null || l === undefined) : !(l !== null && l !== undefined && !!l === r);
        case 'in': case 'notIn': {
          if (l === null || l === undefined) return null;
          const hit = r.some((x) => x !== null && cmpValues(l, x) === 0);
          if (hit) return op === 'in'; if (r.some((x) => x === null) && op === 'notIn') return null; return op === 'notIn';
        }
        case 'between': case 'notBetween': { if (l === null || l === undefined) return null; const inside = cmpValues(l, r[0]) >= 0 && cmpValues(l, r[1]) <= 0; return op === 'between' ? inside : !inside; }
        case 'like': case 'notLike': case 'iLike': case 'notILike': case 'startsWith': case 'endsWith': case 'substring': {
          if (l === null || l === undefined) return null;
          const pat = op === 'startsWith' ? likeEsc(r) + '%' : op === 'endsWith' ? '%' + likeEsc(r) : op === 'substring' ? '%' + likeEsc(r) + '%' : String(r);
          const hit = likeRegex(pat, op === 'iLike' || op === 'notILike' || ci).test(String(l));
          return op === 'notLike' || op === 'notILike' ? !hit : hit;
        }
        case 'regexp': case 'notRegexp': case 'iRegexp': case 'notIRegexp': {
          if (l === null || l === undefined) return null;
          const hit = new RegExp(String(r), op === 'iRegexp' || op === 'notIRegexp' ? 'i' : '').test(String(l));
          return op === 'notRegexp' || op === 'notIRegexp' ? !hit : hit;
        }
        case 'overlap': return Array.isArray(l) && Array.isArray(r) && l.some((x) => r.some((y) => deepEqual(x, y)));
        case 'contains': return Array.isArray(l) && (Array.isArray(r) ? r : [r]).every((y) => l.some((x) => deepEqual(x, y)));
        case 'contained': return Array.isArray(l) && Array.isArray(r) && l.every((x) => r.some((y) => deepEqual(x, y)));
      }
      throw new Error('Unsupported operator in where: ' + op);
    }
    /* rc: { model, d, field(name), row, env, runner, resolvePath(path) -> [rows] | null, outputRow? } */
    function evalTree(node, rc) {
      switch (node.t) {
        case 'and': { let res = true; for (const c of node.c) { const v = evalTree(c, rc); if (v === false) return false; if (v === null) res = null; } return res; }
        case 'or': { let res = false; for (const c of node.c) { const v = evalTree(c, rc); if (v === true) return true; if (v === null) res = null; } return res; }
        case 'not': { const v = evalTree(node.c, rc); return v === null ? null : !v; }
        case 'const': return node.v;
        case 'sql': { const v = rc.runner.ev(methodToAst(node.m, rc.d), rc.env, rc.grp); return v === null || v === undefined ? null : !!v; }
        case 'cmp': {
          let r = node.r;
          if (r instanceof SequelizeMethod) { const ast = methodToAst(r, rc.d); if (node.op === 'in' || node.op === 'notIn') { if (ast.k === 'sub') r = rc.runner.runSelect(ast.q, rc.env).rows.map((x) => x[Object.keys(x)[0]]); else r = rc.runner.ev(ast, rc.env); } else r = rc.runner.ev(ast, rc.env); }
          if (node.op === 'in' || node.op === 'notIn' || node.op === 'between' || node.op === 'notBetween') r = Array.isArray(r) ? r : [r];
          const l = node.l;
          if (l.k === 'col') {
            if (l.path.length) {
              const cands = rc.resolvePath ? rc.resolvePath(l.path, l.name) : [];
              if (!cands.length) return cmpOp(node.op, null, r, rc.d);
              let res = false; for (const v of cands) { const x = cmpOp(node.op, v, r, rc.d); if (x === true) return true; if (x === null) res = null; } return res;
            }
            if (rc.outputRow && hasOwn(rc.outputRow, l.name)) return cmpOp(node.op, rc.outputRow[l.name], r, rc.d);
            return cmpOp(node.op, rc.row[rc.field(l.name)], r, rc.d);
          }
          const lv = rc.runner.ev(methodToAst(l.m, rc.d), rc.env, rc.grp);
          return cmpOp(node.op, lv, r, rc.d);
        }
      }
      return true;
    }
    function opText(node, d) {
      const op = node.op;
      if (op === 'iLike' || op === 'notILike') return d === 'postgres' ? OP_SQL[op] : OP_SQL[op].replace('ILIKE', 'LIKE');
      if (d === 'postgres' && (op === 'regexp' || op === 'notRegexp')) return op === 'regexp' ? '~' : '!~';
      if (d === 'postgres' && (op === 'iRegexp' || op === 'notIRegexp')) return op === 'iRegexp' ? '~*' : '!~*';
      return OP_SQL[op];
    }
    /* rr: { d, alias, field(name), pathAlias(path) } */
    function renderOperandCol(l, rr) {
      if (l.path.length) return qcol(rr.d, rr.pathAlias ? rr.pathAlias(l.path) : l.path.join('->'), l.name);
      let f = l.name; try { f = rr.field(l.name); } catch (e) { /* unknown column surfaces during evaluation */ }
      return rr.alias ? qcol(rr.d, rr.alias, f) : qi(rr.d, f);
    }
    function renderMethod(m, rr) {
      if (m instanceof Where) { const lhs = renderMethod(m.attribute, rr); const rhs = m.logic === null ? 'NULL' : renderMethod(m.logic, rr); const cmp = m.comparator === '=' && m.logic === null ? 'IS' : m.comparator; return lhs + ' ' + (isStr(cmp) ? cmp : (OP_SQL[OpKey.get(cmp)] || '=')) + ' ' + rhs; }
      if (m instanceof Col) return m.col.indexOf('.') === -1 && rr.alias ? qcol(rr.d, rr.alias, m.col) : m.col.split('.').map((p) => (p === '*' ? '*' : qi(rr.d, p))).join('.');
      if (m instanceof Fn) return renderFn(m, rr.d, rr.alias);
      if (m instanceof Literal) return m.val;
      if (m instanceof Cast) return 'CAST(' + renderMethod(m.val, rr) + ' AS ' + m.type + ')';
      return escapeValue(m, rr.d);
    }
    function renderTree(node, rr, nested) {
      switch (node.t) {
        case 'and': { const s = node.c.map((c) => renderTree(c, rr, true)).join(' AND '); return node.explicit && nested ? '(' + s + ')' : node.c.length > 1 && nested ? '(' + s + ')' : s; }
        case 'or': return '(' + node.c.map((c) => renderTree(c, rr, true)).join(' OR ') + ')';
        case 'not': return 'NOT (' + renderTree(node.c, rr, false) + ')';
        case 'const': return node.v ? '1=1' : '0=1';
        case 'sql': return renderMethod(node.m, rr);
        case 'cmp': {
          const left = node.l.k === 'col' ? renderOperandCol(node.l, rr) : renderMethod(node.l.m, rr);
          const op = opText(node, rr.d); let r = node.r;
          if (r instanceof SequelizeMethod) r = renderMethod(r, rr);
          else if (node.op === 'in' || node.op === 'notIn') r = '(' + (r.length ? r.map((x) => escapeValue(x, rr.d)).join(', ') : 'NULL') + ')';
          else if (node.op === 'between' || node.op === 'notBetween') r = escapeValue(r[0], rr.d) + ' AND ' + escapeValue(r[1], rr.d);
          else if (node.op === 'startsWith') r = escapeValue(likeEsc(r) + '%', rr.d);
          else if (node.op === 'endsWith') r = escapeValue('%' + likeEsc(r), rr.d);
          else if (node.op === 'substring') r = escapeValue('%' + likeEsc(r) + '%', rr.d);
          else if (node.op === 'is' || node.op === 'isnot') r = r === null ? 'NULL' : r ? 'true' : 'false';
          else r = escapeValue(r, rr.d);
          return left + ' ' + op + ' ' + r;
        }
      }
      return '';
    }

    /* ================================================================== order and attributes */
    const DIR_RE = /^(ASC|DESC)(\s+NULLS\s+(FIRST|LAST))?$/i;
    function parseOrder(order) {
      if (order === undefined || order === null) return [];
      if (order instanceof SequelizeMethod) { if (order instanceof Literal) return parseLiteralOrder(order.val); return [{ m: order, dir: 'ASC', path: [] }]; }
      if (isStr(order)) return parseLiteralOrder(order);
      if (!Array.isArray(order)) throw new Error('Order must be type of array or instance of a valid sequelize method.');
      let items = order;
      if (order.length === 2 && !Array.isArray(order[0]) && isStr(order[1]) && DIR_RE.test(order[1])) items = [order];
      return items.map((it) => {
        if (!Array.isArray(it)) { if (it instanceof SequelizeMethod && !(it instanceof Literal)) return { m: it, dir: 'ASC', path: [] }; if (it instanceof Literal) return parseLiteralOrder(it.val)[0] || { dir: 'ASC', path: [] }; return { name: it, dir: 'ASC', path: [] }; }
        let parts = it.slice(); let dir = 'ASC', nulls = null;
        const last = parts[parts.length - 1];
        if (parts.length > 1 && isStr(last)) {
          const m = DIR_RE.exec(last.trim());
          if (m) { dir = m[1].toUpperCase(); nulls = m[3] ? m[3].toUpperCase() : null; parts.pop(); }
          else if (/^(ASC|DESC)\b/i.test(last.trim()) || (parts.length === 2 && /^[A-Za-z]+$/.test(last) && ['asc', 'desc'].indexOf(last.toLowerCase()) !== -1)) throw new Error('Order must be \'ASC\' or \'DESC\', \'' + last + '\' given');
        }
        const colPart = parts.pop(); const path = parts.map((p) => (isFn(p) ? { model: p } : isPlain(p) ? p : { as: p }));
        if (colPart instanceof SequelizeMethod) return { m: colPart, dir, nulls, path };
        return { name: colPart, dir, nulls, path };
      });
    }
    function parseLiteralOrder(text) {
      return String(text).split(',').map((p) => p.trim()).filter(Boolean).map((p) => { const m = /^(.*?)(?:\s+(ASC|DESC))?(?:\s+NULLS\s+(FIRST|LAST))?$/i.exec(p); const nm = m[1].replace(/[`"\[\]]/g, ''); const parts = nm.split('.'); return { name: parts.pop(), dir: (m[2] || 'ASC').toUpperCase(), nulls: m[3] ? m[3].toUpperCase() : null, path: parts.map((x) => ({ as: x })), literal: true }; });
    }
    function cmpOrdered(items, valOf, a, b, d) {
      for (const it of items) {
        const va = valOf(it, a), vb = valOf(it, b);
        let c;
        const na = va === null || va === undefined, nb = vb === null || vb === undefined;
        if (na !== nb && (it.nulls || d === 'postgres')) { const nullsFirst = it.nulls ? it.nulls === 'FIRST' : it.dir === 'DESC'; c = na ? (nullsFirst ? -1 : 1) : (nullsFirst ? 1 : -1); return c; }
        c = cmpValues(va, vb);
        if (c !== 0) return it.dir === 'DESC' ? -c : c;
      }
      return 0;
    }
    function renderOrder(items, rr, model) {
      return items.map((it) => {
        let s;
        if (it.m) s = renderMethod(it.m, rr);
        else if (it.path.length) { s = qcol(rr.d, it.path.map((p) => p.as || (p.model && p.model.name)).join('->'), it.name); }
        else { let f = it.name; try { f = rr.field(it.name); } catch (e) { /* ignore */ } s = rr.alias ? qcol(rr.d, rr.alias, f) : qi(rr.d, f); }
        return s + ' ' + it.dir + (it.nulls ? ' NULLS ' + it.nulls : '');
      }).join(', ');
    }

    /* attribute selection: [{ name, field, expr }] */
    function selectAttributes(model, attributes) {
      const all = Object.keys(model.rawAttributes).filter((k) => !(model.rawAttributes[k].type instanceof typeClasses.VIRTUAL));
      const mk = (a) => ({ name: a, field: model.rawAttributes[a] ? model.rawAttributes[a].field : a });
      let out;
      if (attributes === undefined || attributes === null) out = all.map(mk);
      else if (Array.isArray(attributes)) out = expandAttrList(model, attributes, mk);
      else if (isPlain(attributes)) {
        let base = all.slice();
        if (attributes.exclude) base = base.filter((a) => attributes.exclude.indexOf(a) === -1);
        out = base.map(mk).concat(attributes.include ? expandAttrList(model, attributes.include, mk) : []);
      } else throw new Error('Invalid attributes option');
      return out;
    }
    function expandAttrList(model, list, mk) {
      const out = [];
      list.forEach((a) => {
        if (Array.isArray(a)) { const alias = a[1]; const src = a[0]; if (isStr(src)) out.push({ name: alias, field: model.rawAttributes[src] ? model.rawAttributes[src].field : src, alias: true }); else out.push({ name: alias, expr: src }); }
        else if (a instanceof SequelizeMethod) out.push({ name: a instanceof Col ? a.col : renderMethod(a, { d: 'sqlite' }), expr: a });
        else {
          const ra = model.rawAttributes[a];
          if (ra && ra.type instanceof typeClasses.VIRTUAL) { (ra.type.fields || []).forEach((f) => { if (!out.some((x) => x.name === f)) out.push(mk(f)); }); }
          else out.push(mk(a));
        }
      });
      return out;
    }

    /* ================================================================== include (eager loading) preparation */
    const isModelClass = (m) => isFn(m) && m.prototype instanceof Model;
    function getAssociations(source, target) { return Object.keys(source.associations).map((k) => source.associations[k]).filter((a) => a.target.name === target.name); }
    function findAssociation(source, opts) {
      if (opts.association) {
        if (isStr(opts.association)) { const a = source.associations[opts.association]; if (!a) throw new EagerLoadingError('Association with alias "' + opts.association + '" does not exist on ' + source.name); return a; }
        return opts.association;
      }
      const target = opts.model; const alias = opts.as;
      if (!target) throw new EagerLoadingError('Include unexpected. Element has to be either a Model, an Association or an object.');
      const associations = getAssociations(source, target);
      const verify = (a, al) => (isStr(al) ? a.as === al : al && al.plural ? a.as === al.plural : !a.isAliased);
      const forAlias = () => associations.find((a) => verify(a, alias)) || null;
      if (associations.length === 0) throw new EagerLoadingError(target.name + ' is not associated to ' + source.name + '!');
      if (associations.length === 1) {
        const a = forAlias(); if (a) return a;
        if (alias) throw new EagerLoadingError(target.name + ' is associated to ' + source.name + " using an alias. You've included an alias (" + (isStr(alias) ? alias : alias.plural) + '), but it does not match the alias(es) defined in your association (' + associations.map((x) => x.as).join(', ') + ').');
        throw new EagerLoadingError(target.name + ' is associated to ' + source.name + " using an alias. You must use the 'as' keyword to specify the alias within your include statement.");
      }
      const a = forAlias();
      if (!a) throw new EagerLoadingError(target.name + ' is associated to ' + source.name + " multiple times. To identify the correct association, you must use the 'as' keyword to specify the alias of the association you want to include.");
      return a;
    }
    function prepareIncludes(source, include, depth) {
      if (!include) return [];
      const list = Array.isArray(include) ? include : [include];
      const out = [];
      list.forEach((inc) => {
        if (isPlain(inc) && inc.all) {
          Object.keys(source.associations).forEach((k) => { const a = source.associations[k]; if (inc.nested && (depth || 0) < 3 && a.target !== source) out.push(makeIncludeNode(source, { association: a, include: [{ all: true, nested: true }] }, (depth || 0) + 1)); else out.push(makeIncludeNode(source, { association: a }, depth)); });
          return;
        }
        out.push(makeIncludeNode(source, inc, depth));
      });
      return out;
    }
    function makeIncludeNode(source, inc, depth) {
      let opts;
      if (isModelClass(inc)) opts = { model: inc };
      else if (isStr(inc)) opts = { association: inc };
      else if (inc && inc.associationType) opts = { association: inc };
      else if (isPlain(inc)) opts = Object.assign({}, inc);
      else throw new EagerLoadingError('Include unexpected. Element has to be either a Model, an Association or an object.');
      const assoc = findAssociation(source, opts);
      const through = isPlain(opts.through) ? opts.through : {};
      const node = { association: assoc, model: assoc.target, as: assoc.as, where: opts.where, attributes: opts.attributes, through, separate: !!opts.separate, paranoid: opts.paranoid, order: opts.order, limit: opts.limit, include: prepareIncludes(assoc.target, opts.include, (depth || 0) + 1), source };
      node.required = opts.required !== undefined ? !!opts.required : !!(opts.where || through.where);
      node.wtree = opts.where ? parseWhere(opts.where, assoc.target) : null;
      node.twtree = through.where ? parseWhere(through.where, assoc.through && assoc.through.model) : null;
      node.attrs = selectAttributes(assoc.target, opts.attributes);
      return node;
    }
    function nodeAlias(node, parentAlias) { return parentAlias ? parentAlias + '->' + node.as : node.as; }

    function loadInclude(seq, node, parentRow) {
      const assoc = node.association; const d = seq.dialect; const runner = new SqlRunner(seq);
      let cands = assoc.fetchRows(seq, parentRow);
      const tm = node.model;
      if (tm.options.paranoid && node.paranoid !== false) { const f = tm.rawAttributes[tm._timestampAttributes.deletedAt].field; cands = cands.filter((c) => c.row[f] === null || c.row[f] === undefined); }
      const table = seq.store.table(tm.getTableName());
      if (node.wtree) { const field = mkFieldResolver(tm, node.as); cands = cands.filter((c) => evalTree(node.wtree, { model: tm, d, field, row: c.row, runner, env: { items: [{ alias: node.as, table, row: c.row }], outer: null } }) === true); }
      if (node.twtree && assoc.through) { const tmod = assoc.through.model; const field = mkFieldResolver(tmod, tmod.name); const tt = seq.store.table(tmod.getTableName()); cands = cands.filter((c) => evalTree(node.twtree, { model: tmod, d, field, row: c.through, runner, env: { items: [{ alias: tmod.name, table: tt, row: c.through }], outer: null } }) === true); }
      let entries = [];
      for (const c of cands) {
        const entry = { row: c.row, through: c.through, inc: new Map() };
        let ok = true;
        for (const child of node.include) { const kids = loadInclude(seq, child, c.row); entry.inc.set(child, kids); if (child.required && !kids.length) { ok = false; break; } }
        if (ok) entries.push(entry);
      }
      if (node.order) {
        const items = parseOrder(node.order); const field = mkFieldResolver(tm);
        const valOf = (it, e) => (it.m ? runner.ev(methodToAst(it.m, d), { items: [{ alias: node.as, table, row: e.row }], outer: null }) : e.row[field(it.name)]);
        entries.sort((a, b) => cmpOrdered(items, valOf, a, b, d));
      }
      if (node.limit !== undefined) entries = entries.slice(0, node.limit);
      return entries;
    }
    function resolveEntryPath(entry, path, name, includes, modelOf) {
      let curEntries = [entry]; let curIncludes = includes; let tm = null;
      for (const seg of path) {
        const node = curIncludes.find((n) => n.as === seg); if (!node) return [];
        curEntries = curEntries.reduce((acc, e) => acc.concat(e.inc.get(node) || []), []);
        curIncludes = node.include; tm = node.model;
      }
      const f = tm.rawAttributes[name] ? tm.rawAttributes[name].field : name;
      return curEntries.map((e) => (e.row[f] === undefined ? null : e.row[f]));
    }

    /* ================================================================== select pipeline */
    function paranoidFilter(model, opts, rows) {
      if (!model.options.paranoid || opts.paranoid === false) return rows;
      const f = model.rawAttributes[model._timestampAttributes.deletedAt].field;
      return rows.filter((r) => r[f] === null || r[f] === undefined);
    }
    function makeRc(model, t, row, runner, d, extra) {
      return Object.assign({ model, d, field: mkFieldResolver(model), row, runner, env: { items: [{ alias: model.name, table: t, row }], outer: null } }, extra || {});
    }
    function selectEntries(model, opts) {
      const seq = model.sequelize, d = seq.dialect, t = seq.store.table(model.getTableName()), runner = new SqlRunner(seq);
      const includes = opts.includeNodes || [];
      const wtree = parseWhere(opts.where, model);
      let rows = paranoidFilter(model, opts, t.rows);
      const pathMode = hasPathLeaf(wtree);
      if (wtree && !pathMode) rows = rows.filter((r) => evalTree(wtree, makeRc(model, t, r, runner, d)) === true);
      const entries = [];
      for (const row of rows) {
        const entry = { row, inc: new Map() }; let ok = true;
        for (const node of includes) { const kids = loadInclude(seq, node, row); entry.inc.set(node, kids); if (node.required && !kids.length) { ok = false; break; } }
        if (!ok) continue;
        if (pathMode) {
          if (evalTree(wtree, makeRc(model, t, row, runner, d, { resolvePath: (p, n) => resolveEntryPath(entry, p, n, includes) })) !== true) continue;
          const leaves = wtree.t === 'and' ? wtree.c : [wtree];
          leaves.forEach((leaf) => {
            if (leaf.t !== 'cmp' || leaf.l.k !== 'col' || leaf.l.path.length !== 1) return;
            const node = includes.find((n) => n.as === leaf.l.path[0]); if (!node) return;
            const f = node.model.rawAttributes[leaf.l.name] ? node.model.rawAttributes[leaf.l.name].field : leaf.l.name;
            entry.inc.set(node, entry.inc.get(node).filter((k) => evalTree(leaf, makeRc(model, t, row, runner, d, { resolvePath: () => [k.row[f] === undefined ? null : k.row[f]] })) === true));
          });
        }
        entries.push(entry);
      }
      return entries;
    }
    function sortEntries(entries, model, opts, items) {
      const seq = model.sequelize, d = seq.dialect, t = seq.store.table(model.getTableName()), runner = new SqlRunner(seq), includes = opts.includeNodes || [];
      const field = mkFieldResolver(model);
      const matchNode = (p, n) => (p.as ? p.as === n.as : p.model ? p.model === n.model || p.model.name === n.model.name : false);
      const valOf = (it, e) => {
        if (it.m) return runner.ev(methodToAst(it.m, d), { items: [{ alias: model.name, table: t, row: e.row }], outer: null });
        if (it.path.length) {
          const chain = []; let incs = includes;
          for (const p of it.path) { const node = incs.find((n) => matchNode(p, n)); if (!node) throw new Error('Unable to find a valid association for model, \'' + (p.as || (p.model && p.model.name)) + '\''); chain.push(node); incs = node.include; }
          let cur = e;
          for (const node of chain) { const kids = cur.inc.get(node) || []; if (!kids.length) return null; cur = kids[0]; }
          const lm = chain[chain.length - 1].model;
          return cur.row[lm.rawAttributes[it.name] ? lm.rawAttributes[it.name].field : it.name];
        }
        return e.row[field(it.name)];
      };
      const mainItems = items.filter((i) => !i.path.length || includes.some((n) => matchNode(i.path[0], n)) && !includes.find((n) => matchNode(i.path[0], n)).association.isMultiAssociation);
      if (mainItems.length) entries.sort((a, b) => cmpOrdered(mainItems, valOf, a, b, d));
      // order children of to-many includes
      includes.forEach((node) => {
        const its = items.filter((i) => i.path.length === 1 && matchNode(i.path[0], node)); if (!its.length) return;
        const f = (it, e) => e.row[node.model.rawAttributes[it.name] ? node.model.rawAttributes[it.name].field : it.name];
        entries.forEach((e) => { const kids = e.inc.get(node); if (kids && kids.length > 1) kids.sort((a, b) => cmpOrdered(its, f, a, b, d)); });
      });
      return entries;
    }
    function applyLimit(list, opts) { const off = opts.offset || 0; if (opts.limit !== undefined && opts.limit !== null) return list.slice(off, off + opts.limit); return off ? list.slice(off) : list; }

    function isAggregated(model, opts, attrs) {
      if (opts.group) return true;
      const d = model.sequelize.dialect; const runner = new SqlRunner(model.sequelize);
      return attrs.some((a) => a.expr && runner.hasAgg(methodToAst(a.expr, d)));
    }
    function groupAst(g, d) { if (isStr(g)) { const parts = g.split('.'); return { k: 'col', t: parts.length > 1 ? parts[parts.length - 2] : null, n: parts[parts.length - 1] }; } return methodToAst(g, d); }
    /* returns [{...outputValues}] for GROUP BY / aggregate queries */
    function aggregateRows(model, opts, attrs, entries) {
      const seq = model.sequelize, d = seq.dialect, t = seq.store.table(model.getTableName()), runner = new SqlRunner(seq), includes = opts.includeNodes || [];
      const envs = [];
      entries.forEach((entry) => {
        let combos = [[]];
        includes.forEach((node) => {
          const kids = entry.inc.get(node) || []; const tbl = seq.store.table(node.model.getTableName());
          const list = kids.length ? kids.map((k) => ({ alias: node.as, table: tbl, row: k.row })) : [{ alias: node.as, table: tbl, row: null }];
          combos = combos.reduce((acc, c) => acc.concat(list.map((x) => c.concat([x]))), []);
        });
        combos.forEach((c) => envs.push({ items: [{ alias: model.name, table: t, row: entry.row }].concat(c), outer: null }));
      });
      let groups;
      if (opts.group) {
        const gl = (Array.isArray(opts.group) ? opts.group : [opts.group]).map((g) => groupAst(g, d)); const map = new Map();
        envs.forEach((e) => { const key = JSON.stringify(gl.map((g) => { const v = runner.ev(g, e); return v instanceof Date ? v.getTime() : v; })); if (!map.has(key)) map.set(key, []); map.get(key).push(e); });
        groups = Array.from(map.values());
      } else groups = [envs];
      const field = mkFieldResolver(model);
      const htree = opts.having ? parseWhere(opts.having, model) : null;
      const out = [];
      groups.forEach((g) => {
        const env = g[0] || { items: [{ alias: model.name, table: t, row: null }], outer: null };
        const row = {};
        attrs.forEach((a) => { row[a.name] = a.expr ? clone(runner.ev(methodToAst(a.expr, d), env, g)) : (env.items[0].row ? clone(env.items[0].row[a.field]) : null); });
        if (htree && evalTree(htree, { model, d, field, row: env.items[0].row || {}, runner, env, grp: g, outputRow: row }) !== true) return;
        out.push({ row, env, grp: g });
      });
      const items = parseOrder(opts.order);
      if (items.length) out.sort((a, b) => cmpOrdered(items, (it, x) => (it.m ? runner.ev(methodToAst(it.m, d), x.env, x.grp) : hasOwn(x.row, it.name) ? x.row[it.name] : x.env.items[0].row ? x.env.items[0].row[field(it.name)] : null), a, b, d));
      return out.map((x) => x.row);
    }

    /* ---- SQL text for SELECT statements ---- */
    function joinClauses(model, includes, d, parentAlias, out, cols) {
      includes.forEach((node) => {
        const alias = nodeAlias(node, parentAlias); const assoc = node.association;
        const rr = { d, alias, field: mkFieldResolver(node.model), pathAlias: null };
        let extra = node.wtree ? ' AND ' + renderTree(node.wtree, rr, false) : '';
        out.push(assoc.sqlJoin(d, parentAlias, alias, node.required, extra, node));
        const prefix = alias.split('->').join('.');
        (node.attrs || []).forEach((a) => { if (a.expr) return; cols.push(qcol(d, alias, a.field) + ' AS ' + qi(d, prefix + '.' + a.name)); });
        joinClauses(node.model, node.include, d, alias, out, cols);
      });
    }
    function renderSelect(model, opts, attrs, wtree, orderItems) {
      const d = model.sequelize.dialect; const alias = model.name; const includes = opts.includeNodes || [];
      const field = mkFieldResolver(model); const rr = { d, alias, field };
      const hasInc = includes.length > 0;
      const cols = attrs.map((a) => {
        if (a.expr) return renderMethod(a.expr, rr) + ' AS ' + qi(d, a.name);
        const base = hasInc ? qcol(d, alias, a.field) : qi(d, a.field);
        return a.field !== a.name ? base + ' AS ' + qi(d, a.name) : base;
      });
      const joins = []; joinClauses(model, includes, d, null, joins, cols);
      let sql = 'SELECT ' + cols.join(', ') + ' FROM ' + qi(d, model.getTableName()) + ' AS ' + qi(d, alias) + (joins.length ? ' ' + joins.join(' ') : '');
      const conds = [];
      if (model.options.paranoid && opts.paranoid !== false) conds.push(qcol(d, alias, model.rawAttributes[model._timestampAttributes.deletedAt].field) + ' IS NULL');
      if (wtree) { const s = renderTree(wtree, Object.assign({ pathAlias: (p) => p.join('->') }, rr), false); if (s) conds.push(wtree.t === 'or' || wtree.t === 'and' || !conds.length ? s : s); }
      if (conds.length) sql += ' WHERE ' + conds.join(' AND ');
      if (opts.group) sql += ' GROUP BY ' + (Array.isArray(opts.group) ? opts.group : [opts.group]).map((g) => (isStr(g) ? g.split('.').map((p) => qi(d, p)).join('.') : renderMethod(g, rr))).join(', ');
      if (opts.having) sql += ' HAVING ' + renderTree(parseWhere(opts.having, model), rr, false);
      if (orderItems && orderItems.length) sql += ' ORDER BY ' + renderOrder(orderItems, rr, model);
      sql += renderLimit(d, opts.limit, opts.offset);
      return sql + ';';
    }
    function renderLimit(d, limit, offset) {
      const has = limit !== undefined && limit !== null;
      if (!has && !offset) return '';
      if (d === 'postgres') return (has ? ' LIMIT ' + limit : '') + (offset ? ' OFFSET ' + offset : '');
      if (!has) return ' LIMIT ' + (d === 'sqlite' ? -1 : '18446744073709551615') + ' OFFSET ' + offset;
      return ' LIMIT ' + (offset ? offset + ', ' : '') + limit;
    }

    /* ================================================================== hooks */
    const HOOKS = ['beforeValidate', 'afterValidate', 'validationFailed', 'beforeCreate', 'afterCreate', 'beforeSave', 'afterSave', 'beforeUpdate', 'afterUpdate', 'beforeDestroy', 'afterDestroy', 'beforeRestore', 'afterRestore', 'beforeUpsert', 'afterUpsert', 'beforeBulkCreate', 'afterBulkCreate', 'beforeBulkUpdate', 'afterBulkUpdate', 'beforeBulkDestroy', 'afterBulkDestroy', 'beforeBulkRestore', 'afterBulkRestore', 'beforeFind', 'afterFind', 'beforeFindAfterExpandIncludeAll', 'beforeFindAfterOptions', 'beforeCount', 'beforeSync', 'afterSync', 'beforeBulkSync', 'afterBulkSync', 'beforeDefine', 'afterDefine', 'beforeInit', 'afterInit', 'beforeConnect', 'afterConnect', 'beforeDisconnect', 'afterDisconnect', 'beforeQuery', 'afterQuery'];
    const HOOK_PROXIES = { beforeCreate: ['beforeSave'], beforeUpdate: ['beforeSave'], afterCreate: ['afterSave'], afterUpdate: ['afterSave'] };
    function normHooks(h) {
      const out = {};
      if (!h) return out;
      Object.keys(h).forEach((type) => {
        if (HOOKS.indexOf(type) === -1) throw new Error(type + ' is not a valid hook type');
        const v = h[type]; const list = Array.isArray(v) ? v : [v];
        out[type] = list.map((x) => (isFn(x) ? { fn: x } : { name: x.name, fn: x.fn || x }));
      });
      return out;
    }
    function hookFns(holder, type) { return ((holder._hooks || {})[type] || []).map((h) => h.fn); }
    function hookMixin(target, getHolder) {
      HOOKS.forEach((type) => { target[type] = function (name, fn) { return this.addHook(type, name, fn); }; });
    }
    function addHookTo(holder, type, name, fn) {
      if (HOOKS.indexOf(type) === -1) throw new Error(type + ' is not a valid hook type');
      if (isFn(name)) { fn = name; name = undefined; }
      holder._hooks = holder._hooks || {}; (holder._hooks[type] = holder._hooks[type] || []).push({ name, fn });
    }
    function removeHookFrom(holder, type, name) {
      if (!holder._hooks || !holder._hooks[type]) return; holder._hooks[type] = holder._hooks[type].filter((h) => h.name !== name);
    }

    /* ================================================================== Model */
    const now = (seq) => { const dt = new Date(); if (seq.dialect === 'mysql' || seq.dialect === 'mariadb') dt.setMilliseconds(0); return dt; };
    const underscoredIf = (name, u) => (u ? underscore(name) : name);
    const inter = (a, b) => a.filter((x) => b.indexOf(x) !== -1);
    const without = (a, b) => a.filter((x) => b.indexOf(x) === -1);

    class Model {
      constructor(values, options) {
        values = values || {};
        options = Object.assign({ isNewRecord: true, _schema: this.constructor._schema || null, _schemaDelimiter: this.constructor._schemaDelimiter || '' }, options || {});
        if (options.attributes) options.attributes = options.attributes.map((a) => (Array.isArray(a) ? a[1] : a));
        if (!options.includeValidated && options.include) {
          const nodes = prepareIncludes(this.constructor, options.include);
          options.include = nodes; options.includeNames = nodes.map((n) => n.as); options.includeMap = {}; nodes.forEach((n) => { options.includeMap[n.as] = n; }); options.includeValidated = true;
        }
        this.dataValues = {}; this._previousDataValues = {}; this.uniqno = 1; this._changed = new Set(); this._options = options; this.isNewRecord = options.isNewRecord;
        this._initValues(values, options);
      }
      get sequelize() { return this.constructor.sequelize; }
      get isModel() { return true; }
      _initValues(values, options) {
        const M = this.constructor; const defaults = {};
        values = Object.assign({}, values);
        if (options.isNewRecord) {
          if (M._hasDefaultValues) Object.keys(M._defaultValues).forEach((k) => { defaults[k] = M._defaultValues[k]; });
          M.primaryKeyAttributes.forEach((pk) => { if (!hasOwn(defaults, pk)) defaults[pk] = null; });
          ['createdAt', 'updatedAt'].forEach((ts) => { const a = M._timestampAttributes[ts]; if (a && defaults[a]) { this.dataValues[a] = resolveDefault(defaults[a]); delete defaults[a]; } });
          if (M._timestampAttributes.deletedAt && defaults[M._timestampAttributes.deletedAt]) { this.dataValues[M._timestampAttributes.deletedAt] = resolveDefault(defaults[M._timestampAttributes.deletedAt]); delete defaults[M._timestampAttributes.deletedAt]; }
          Object.keys(defaults).forEach((k) => { if (values[k] === undefined) { this.set(k, k in M._defaultValues ? resolveDefault(defaults[k]) : defaults[k], { raw: true }); delete values[k]; } });
        }
        this.set(values, options);
      }
      /* ---- get / set ---- */
      get(key, options) {
        if (options === undefined && isObj(key)) { options = key; key = undefined; }
        options = options || {};
        const M = this.constructor;
        if (key) {
          if (hasOwn(M._customGetters, key) && !options.raw) return M._customGetters[key].call(this, key, options);
          if (options.plain && this._options.include && this._options.includeNames.indexOf(key) !== -1) {
            const v = this.dataValues[key];
            if (Array.isArray(v)) return v.map((i) => (i instanceof Model ? i.get(options) : i));
            if (v instanceof Model) return v.get(options);
            return v;
          }
          return this.dataValues[key];
        }
        if (M._hasCustomGetters || (options.plain && this._options.include) || options.clone) {
          const values = {};
          if (M._hasCustomGetters) Object.keys(M._customGetters).forEach((k) => { if (options.attributes && options.attributes.indexOf(k) === -1) return; values[k] = this.get(k, options); });
          Object.keys(this.dataValues).forEach((k) => { if (!hasOwn(values, k)) values[k] = this.get(k, options); });
          return values;
        }
        return this.dataValues;
      }
      getDataValue(key) { return this.dataValues[key]; }
      setDataValue(key, value) {
        const orig = this.dataValues[key];
        if (!deepEqual(value, orig)) { this._previousDataValues[key] = orig; this.changed(key, true); }
        this.dataValues[key] = value;
      }
      set(key, value, options) {
        const M = this.constructor;
        if (isObj(key) && key !== null) {
          const values = key; options = value || {};
          if (options.reset) { this.dataValues = {}; Object.keys(values).forEach((k) => { this.changed(k, false); }); }
          const keys = options.attributes || Object.keys(values);
          keys.forEach((k) => { if (values[k] !== undefined || options.raw) this.set(k, values[k], options); });
          if (options.raw && !options.attributes) { /* previous values follow raw loads */ }
          if (options.raw) { Object.keys(this.dataValues).forEach((k) => { this._previousDataValues[k] = clone(this.dataValues[k]); }); this._changed = new Set(); }
          return this;
        }
        options = options || {};
        if (!options.raw) {
          const orig = this.dataValues[key];
          if (M._customSetters[key]) {
            M._customSetters[key].call(this, value, key);
            const nv = this.dataValues[key];
            if ((isObj(nv)) || nv !== orig) { this._previousDataValues[key] = orig; this.changed(key, true); }
            return this;
          }
          if (this._options.include && this._options.includeNames.indexOf(key) !== -1) { this._setInclude(key, value, options); return this; }
          if (!this._isAttribute(key)) return this;
          if (M._hasPrimaryKeys && orig !== undefined && orig !== null && M._isPrimaryKey(key) && !options.force) return this;
          if (!this.isNewRecord && M._readOnlyAttributes.has(key) && !options.force) return this;
          const san = M._sanitize[key];
          if (san && value !== null && value !== undefined) value = san.call(M.rawAttributes[key].type, value);
          if (!deepEqual(value, orig) || (value instanceof Date && !(orig instanceof Date))) { this._previousDataValues[key] = orig; this.changed(key, true); }
        } else if (this._options.include && this._options.includeNames.indexOf(key) !== -1) { this._setInclude(key, value, options); return this; }
        else if (value !== null && value !== undefined && M.rawAttributes[key] && !(value instanceof SequelizeMethod)) {
          const t = M.rawAttributes[key].type; if (t && t.parse) value = t.parse(value);
        }
        this.dataValues[key] = value;
        return this;
      }
      _isAttribute(key) { return hasOwn(this.constructor.rawAttributes, key); }
      _setInclude(key, value, options) {
        const node = this._options.includeMap[key]; if (!node) return;
        const mk = (v) => (v instanceof Model || v === null || v === undefined ? v : node.model.build(v, { isNewRecord: this.isNewRecord && !options.raw, raw: options.raw, include: node.include, includeValidated: false }));
        const res = Array.isArray(value) ? value.map(mk) : mk(value);
        this[key] = this.dataValues[key] = res;
      }
      changed(key, value) {
        if (key === undefined) { const c = Array.from(this._changed); return c.length ? c : false; }
        if (key === false) { this._changed.clear(); return this; }
        if (value === undefined) return this._changed.has(key);
        if (value) this._changed.add(key); else this._changed.delete(key);
        return this;
      }
      previous(key) {
        if (key) return this._previousDataValues[key];
        const o = {}; Object.keys(this._previousDataValues).forEach((k) => { if (this.changed(k) && this._previousDataValues[k] !== undefined) o[k] = this._previousDataValues[k]; }); return o;
      }
      toJSON() { return clone(this.get({ plain: true })); }
      toString() { return '[object SequelizeInstance:' + this.constructor.name + ']'; }
      isSoftDeleted() {
        const M = this.constructor; if (!M._timestampAttributes.deletedAt) throw new Error('Model is not paranoid');
        const v = this.get(M._timestampAttributes.deletedAt); return v !== null && v !== undefined && new Date(v) <= new Date();
      }
      equals(other) {
        if (!other || !other.constructor || other.constructor.name !== this.constructor.name) return false;
        return this.constructor.primaryKeyAttributes.every((k) => deepEqual(this.get(k, { raw: true }), other.get(k, { raw: true })));
      }
      equalsOneOf(others) { return others.some((o) => this.equals(o)); }
      where(checkVersion) {
        const M = this.constructor; const w = {};
        if (!M.primaryKeyAttributes.length) throw new Error(M.name + ' does not have a primary key');
        M.primaryKeyAttributes.forEach((k) => { w[k] = this.get(k, { raw: true }); });
        return w;
      }
      /* ---- validation ---- */
      async validate(options) {
        await tick();
        options = Object.assign({ hooks: true }, options);
        const M = this.constructor; const attrs = Object.keys(M.rawAttributes);
        const skip = options.skip || (options.fields ? without(attrs, options.fields) : []);
        const errors = [];
        if (options.hooks) await M.runHooks('beforeValidate', this, options);
        const push = (isBuiltin, key, raw, value, validatorName, validatorArgs) => {
          const message = (raw && raw.message) || raw || 'Validation error';
          const it = new ValidationErrorItem(message, 'Validation error', key, value, this, validatorName, isBuiltin ? validatorName : undefined, isBuiltin ? validatorArgs : undefined);
          if (!isBuiltin) { it.validatorName = null; it.validatorArgs = null; }
          errors.push(it);
        };
        for (const field of attrs) {
          if (skip.indexOf(field) !== -1) continue;
          const def = M.rawAttributes[field]; const value = this.dataValues[field];
          if (value instanceof SequelizeMethod) continue;
          if (def.type instanceof typeClasses.VIRTUAL && !M._validators[field]) continue;
          const isNull = value === null || value === undefined;
          if (!def._autoGenerated && !def.autoIncrement) {
            if (def.allowNull === false && isNull) {
              const assoc = Object.keys(M.associations).map((k) => M.associations[k]).find((a) => a.associationType === 'BelongsTo' && a.foreignKey === def.fieldName);
              if (!assoc || !this.get(assoc.as)) {
                const v = M._validators[field]; const msg = v && v.notNull && v.notNull.msg ? v.notNull.msg : M.name + '.' + field + ' cannot be null';
                errors.push(new ValidationErrorItem(msg, 'notNull Violation', field, value, this, 'is_null'));
              }
            } else if (!isNull && (def.type instanceof typeClasses.STRING || def.type instanceof typeClasses.TEXT) && (Array.isArray(value) || (isObj(value) && !ArrayBuffer.isView(value) && !(value instanceof Date)))) {
              errors.push(new ValidationErrorItem(field + ' cannot be an array or an object', 'string violation', field, value, this, 'not_a_string'));
            } else if (!isNull && def.type.validate && !(def.type instanceof typeClasses.STRING) && !(def.type instanceof typeClasses.TEXT)) {
              try { def.type.validate(value); } catch (e) { push(false, field, e, value, field); }
            }
          }
          const vs = M._validators[field];
          if (!vs) continue;
          for (const vname of Object.keys(vs)) {
            let test = vs[vname];
            if (isFn(test)) {
              if (isNull) continue;
              try {
                if (test.length >= 2 && !isNull) await new Promise((res, rej) => { test.call(this, value, (err) => (err ? rej(err) : res())); });
                else await test.call(this, value, field);
              } catch (e) { push(false, field, e instanceof Error ? e : { message: String(e) }, value, vname); }
              continue;
            }
            if (isNull) continue;
            if (!hasOwn(V, vname)) continue;
            if (test === false && ['notNull'].indexOf(vname) === -1 && typeof test === 'boolean') continue;
            let args = isPlain(test) && hasOwn(test, 'args') ? test.args : test;
            const msg = isPlain(test) ? test.msg : undefined;
            if (!Array.isArray(args)) args = [args]; else args = args.slice();
            let ok;
            try { ok = V[vname].apply(null, [vname === 'isArray' ? value : validatorString(value)].concat(vname === 'isArray' ? [value] : args)); } catch (e) { ok = false; }
            if (!ok) { const e = { message: msg || 'Validation ' + vname + ' on ' + field + ' failed' }; push(true, field, e, value, vname, args); }
          }
        }
        for (const vname of Object.keys(M._modelValidators)) {
          try { await M._modelValidators[vname].call(this); } catch (e) { const it = new ValidationErrorItem(e.message || String(e), 'Validation error', vname, null, this, vname, null, null); errors.push(it); }
        }
        if (errors.length) {
          const err = new ValidationError(null, errors);
          await M.runHooks('validationFailed', this, options, err);
          throw err;
        }
        if (options.hooks) await M.runHooks('afterValidate', this, options);
        return this;
      }
      /* ---- persistence ---- */
      async save(options) {
        await tick();
        options = Object.assign({ hooks: true, validate: true }, options);
        const M = this.constructor; const seq = M.sequelize;
        if (options.fields) options.fields = options.fields.slice();
        const allAttrs = Object.keys(M.rawAttributes);
        if (!options.fields) {
          options.fields = this.isNewRecord ? allAttrs.slice() : inter(this.changed() || [], allAttrs);
          options.defaultFields = options.fields.slice();
        }
        if (!this.isNewRecord && !options.fields.length) return this;
        const ts = M._timestampAttributes;
        if (ts.updatedAt && options.fields.length > 0 && options.fields.indexOf(ts.updatedAt) === -1) options.fields.push(ts.updatedAt);
        if (options.silent === true && !(this.isNewRecord && this.get(ts.updatedAt, { raw: true }))) options.fields = without(options.fields, [ts.updatedAt]);
        if (this.isNewRecord && ts.createdAt && options.fields.indexOf(ts.createdAt) === -1) options.fields.push(ts.createdAt);
        const wasNew = this.isNewRecord;
        // belongsTo parents included on create are saved first
        if (wasNew && this._options.include) {
          for (const node of this._options.include) {
            if (node.association.associationType !== 'BelongsTo') continue;
            const child = this.dataValues[node.as];
            if (child instanceof Model && child.isNewRecord) { await child.save(Object.assign({}, options, { fields: undefined, defaultFields: undefined })); this.set(node.association.foreignKey, child.get(node.association.targetKey), { raw: true }); if (options.fields.indexOf(node.association.foreignKey) === -1) options.fields.push(node.association.foreignKey); }
          }
        }
        if (options.validate) await this.validate(Object.assign({}, options, { skip: options.skip || without(allAttrs, options.fields) }));
        const hookName = wasNew ? 'Create' : 'Update';
        if (options.hooks) {
          const before = Object.assign({}, this.dataValues);
          await M.runHooks('before' + hookName, this, options);
          if (options.defaultFields && !wasNew) {
            const hookChanged = Object.keys(this.dataValues).filter((k) => this.changed(k) && !deepEqual(this.dataValues[k], before[k]));
            options.fields = uniq(options.fields.concat(hookChanged));
          }
        }
        if (ts.updatedAt && !options.silent && options.fields.indexOf(ts.updatedAt) !== -1) this.dataValues[ts.updatedAt] = now(seq);
        if (wasNew && ts.createdAt && !this.dataValues[ts.createdAt]) this.dataValues[ts.createdAt] = now(seq);
        if (!options.fields.length) return this;
        seq._assertTx(options);
        const t = seq.store.table(M.getTableName());
        const fieldsToWrite = allAttrs.filter((a) => options.fields.indexOf(a) !== -1 && !(M.rawAttributes[a].type instanceof typeClasses.VIRTUAL));
        const d = seq.dialect;
        if (wasNew) {
          const values = {};
          fieldsToWrite.forEach((a) => { const v = this.dataValues[a]; if (v !== undefined) values[M.rawAttributes[a].field] = v; });
          const cols = Object.keys(values);
          let n = 0;
          const ph = cols.map((c) => { const col = M.rawAttributes[M.fieldRawAttributesMap[c].fieldName]; if (values[c] === null && col.autoIncrement) return d === 'sqlite' ? 'NULL' : 'DEFAULT'; n++; return d === 'mysql' || d === 'mariadb' ? '?' : '$' + n; });
          seq._exec('INSERT INTO ' + qi(d, M.getTableName()) + ' (' + cols.map((c) => qi(d, c)).join(',') + ') VALUES (' + ph.join(',') + ')' + (d === 'postgres' ? ' RETURNING *' : '') + ';', options);
          const row = seq.store.insert(t, values);
          M.primaryKeyAttributes.forEach((pk) => { const f = M.rawAttributes[pk].field; if (M.rawAttributes[pk].autoIncrement || this.dataValues[pk] === null || this.dataValues[pk] === undefined) this.dataValues[pk] = row[f]; });
          // columns that the database filled in itself (defaults)
          this.isNewRecord = false;
        } else {
          const values = {}; const setCols = [];
          fieldsToWrite.forEach((a) => { if (M._isPrimaryKey(a) && false) return; values[M.rawAttributes[a].field] = this.dataValues[a]; });
          const where = this.where(); const rows = this._rowsFor(t, where);
          let n = 0;
          Object.keys(values).forEach((c) => { n++; setCols.push(qi(d, c) + '=' + (d === 'mysql' || d === 'mariadb' ? '?' : '$' + n)); });
          const wsql = renderTree(parseWhere(where, M), { d, alias: null, field: mkFieldResolver(M) }, false);
          seq._exec('UPDATE ' + qi(d, M.getTableName()) + ' SET ' + setCols.join(',') + ' WHERE ' + wsql + (d === 'postgres' ? ' RETURNING *' : ''), options);
          if (rows.length) seq.store.update(t, rows, values);
        }
        fieldsToWrite.forEach((a) => { this._previousDataValues[a] = clone(this.dataValues[a]); this.changed(a, false); });
        this.isNewRecord = false;
        if (this._options.include) await this._saveIncluded(options, wasNew);
        if (options.hooks) await M.runHooks('after' + hookName, this, options);
        return this;
      }
      _rowsFor(t, where) { const M = this.constructor; const w = parseWhere(where, M); const runner = new SqlRunner(M.sequelize); return t.rows.filter((r) => evalTree(w, makeRc(M, t, r, runner, M.sequelize.dialect)) === true); }
      async _saveIncluded(options, wasNew) {
        for (const node of this._options.include) {
          const a = node.association; if (a.associationType === 'BelongsTo') continue;
          let kids = this.dataValues[node.as]; if (!kids) continue; if (!Array.isArray(kids)) kids = [kids];
          for (const kid of kids) {
            if (!(kid instanceof Model) || !kid.isNewRecord) continue;
            if (a.associationType === 'BelongsToMany') { await kid.save(Object.assign({}, options, { fields: undefined, defaultFields: undefined })); await a.add(this, kid, { transaction: options.transaction, logging: options.logging }); }
            else { kid.set(a.foreignKey, this.get(a.sourceKey || a.source.primaryKeyAttribute), { raw: true }); await kid.save(Object.assign({}, options, { fields: undefined, defaultFields: undefined })); }
          }
        }
      }
      async update(values, options) {
        await tick();
        values = Object.assign({}, values); options = Object.assign({}, options);
        const setOptions = Object.assign({}, options); setOptions.attributes = options.fields;
        const before = this.changed() || [];
        this.set(values, setOptions);
        const sideEffects = without(this.changed() || [], before);
        const fields = uniq(Object.keys(values).concat(sideEffects));
        if (!options.fields) { options.fields = inter(fields, this.changed() || []); options.fields = inter(Object.keys(this.constructor.rawAttributes), options.fields); }
        return this.save(options);
      }
      async destroy(options) {
        await tick();
        options = Object.assign({ hooks: true, force: false }, options);
        const M = this.constructor; const seq = M.sequelize; seq._assertTx(options);
        if (options.hooks) await M.runHooks('beforeDestroy', this, options);
        const d = seq.dialect;
        if (M._timestampAttributes.deletedAt && options.force === false) {
          const attr = M._timestampAttributes.deletedAt; this.setDataValue(attr, now(seq));
          await this.save(Object.assign({}, options, { hooks: false, validate: false, fields: [attr] }));
        } else {
          const t = seq.store.table(M.getTableName()); const where = this.where();
          seq._exec('DELETE FROM ' + qi(d, M.getTableName()) + ' WHERE ' + renderTree(parseWhere(where, M), { d, alias: null, field: mkFieldResolver(M) }, false), options);
          seq.store.remove(t, this._rowsFor(t, where));
        }
        if (options.hooks) await M.runHooks('afterDestroy', this, options);
        return this;
      }
      async restore(options) {
        await tick();
        const M = this.constructor; if (!M._timestampAttributes.deletedAt) throw new Error('Model is not paranoid');
        options = Object.assign({ hooks: true, force: false }, options);
        if (options.hooks) await M.runHooks('beforeRestore', this, options);
        this.setDataValue(M._timestampAttributes.deletedAt, null);
        await this.save(Object.assign({}, options, { hooks: false, omitNull: false, fields: [M._timestampAttributes.deletedAt] }));
        if (options.hooks) await M.runHooks('afterRestore', this, options);
        return this;
      }
      async reload(options) {
        await tick();
        options = Object.assign({}, options, { where: this.where(), include: this._options.include || undefined });
        const reloaded = await this.constructor.findOne(options);
        if (!reloaded) throw new InstanceError('Instance could not be reloaded because it does not exist anymore (find call returned null)');
        this._options = reloaded._options;
        this.set(reloaded.dataValues, { raw: true, reset: !options.attributes });
        return this;
      }
      async increment(fields, options) { return this._incdec(fields, options, 1); }
      async decrement(fields, options) { return this._incdec(fields, options, -1); }
      async _incdec(fields, options, sign) {
        await tick();
        options = Object.assign({}, options);
        const M = this.constructor; const by = options.by === undefined ? 1 : options.by;
        const map = {};
        if (isStr(fields)) map[fields] = by; else if (Array.isArray(fields)) fields.forEach((f) => { map[f] = by; }); else Object.keys(fields).forEach((f) => { map[f] = fields[f]; });
        await M._incdecRows(map, Object.assign({}, options, { where: this.where(), _sign: sign }));
        Object.keys(map).forEach((f) => { const cur = this.dataValues[f]; const nv = (cur === null || cur === undefined ? 0 : Number(cur)) + sign * map[f]; this.dataValues[f] = nv; this._previousDataValues[f] = nv; this.changed(f, false); });
        const u = M._timestampAttributes.updatedAt; if (u && !options.silent) { this.dataValues[u] = now(M.sequelize); this._previousDataValues[u] = this.dataValues[u]; }
        return this;
      }
    }

    /* ================================================================== Model statics */
    function mergeFindOptions(base, over) {
      const out = Object.assign({}, base, over);
      Object.keys(over).forEach((k) => { if (over[k] === undefined) { if (base[k] !== undefined) out[k] = base[k]; else delete out[k]; } });
      ['where', 'having'].forEach((k) => {
        if (base[k] !== undefined && over[k] !== undefined) {
          if (isPlain(base[k]) && isPlain(over[k])) out[k] = Object.assign({}, base[k], over[k]);
          else out[k] = { [Op.and]: [base[k], over[k]] };
        }
      });
      if (base.include && over.include) out.include = [].concat(base.include, over.include);
      if (isPlain(base.attributes) && isPlain(over.attributes) && !Array.isArray(base.attributes)) out.attributes = { include: [].concat(base.attributes.include || [], over.attributes.include || []), exclude: [].concat(base.attributes.exclude || [], over.attributes.exclude || []) };
      return out;
    }
    const tsDefault = (name) => ({ type: new typeClasses.DATE(), allowNull: name === 'deletedAt', _autoGenerated: true });
    function normAttr(M, name, def) {
      if (isTypeLike(def)) def = { type: def };
      else if (isPlain(def)) def = Object.assign({}, def);
      else throw new Error('Unrecognized datatype for attribute "' + M.name + '.' + name + '"');
      const type = normalizeType(def.type);
      if (!type) throw new Error('Unrecognized datatype for attribute "' + M.name + '.' + name + '"');
      def.type = type;
      if (def.primaryKey && def.allowNull === undefined) def.allowNull = false;
      if (def.references && !isPlain(def.references)) def.references = { model: def.references };
      return def;
    }
    function cloneOpts(options) { const o = Object.assign({}, options); if (o.where !== undefined) o.where = clone(o.where); return o; }
    function pkOf(M, v) { return v instanceof Model ? v.get(M.primaryKeyAttribute) : v; }
    function colName(M, attr) { return M.rawAttributes[attr] ? M.rawAttributes[attr].field : attr; }
    function nullInclude(node) { const o = {}; node.attrs.forEach((a) => { o[a.name] = null; }); return o; }

    function entryToInstance(M, entry, attrs, nodes) {
      const seq = M.sequelize, d = seq.dialect, table = seq.store.table(M.getTableName()), runner = new SqlRunner(seq);
      const env = { items: [{ alias: M.name, table, row: entry.row }], outer: null };
      const values = {};
      attrs.forEach((a) => { values[a.name] = a.expr ? clone(runner.ev(methodToAst(a.expr, d), env)) : clone(entry.row[a.field] === undefined ? null : entry.row[a.field]); });
      const o = { isNewRecord: false, raw: true, attributes: attrs.map((a) => a.name) };
      if (nodes.length) { o.include = nodes; o.includeNames = nodes.map((n) => n.as); o.includeMap = {}; nodes.forEach((n) => { o.includeMap[n.as] = n; }); o.includeValidated = true; }
      const inst = new M(values, o);
      nodes.forEach((node) => {
        const kids = (entry.inc.get(node) || []).map((k) => {
          const ci = entryToInstance(node.model, k, node.attrs, node.include);
          const a = node.association;
          if (a.through && k.through && !(node.through.attributes && node.through.attributes.length === 0)) {
            const tm = a.through.model; const tattrs = selectAttributes(tm, node.through.attributes);
            const tv = {}; tattrs.forEach((x) => { tv[x.name] = clone(k.through[x.field]); });
            const ti = new tm(tv, { isNewRecord: false, raw: true, attributes: tattrs.map((x) => x.name) });
            ci[tm.name] = ci.dataValues[tm.name] = ti;
          }
          return ci;
        });
        const multi = node.association.isMultiAssociation;
        inst[node.as] = inst.dataValues[node.as] = multi ? kids : (kids[0] || null);
      });
      return inst;
    }
    function flattenEntry(entry, attrs, nodes, prefix, M) {
      const seq = M.sequelize, d = seq.dialect, runner = new SqlRunner(seq), table = seq.store.table(M.getTableName());
      const env = { items: [{ alias: M.name, table, row: entry.row }], outer: null };
      const base = {};
      attrs.forEach((a) => { base[prefix + a.name] = a.expr ? clone(runner.ev(methodToAst(a.expr, d), env)) : clone(entry.row[a.field] === undefined ? null : entry.row[a.field]); });
      let combos = [base];
      nodes.forEach((node) => {
        const kids = entry.inc.get(node) || [];
        const list = kids.length ? kids.reduce((acc, k) => acc.concat(flattenEntry(k, node.attrs, node.include, prefix + node.as + '.', node.model)), []) : [(function () { const o = {}; node.attrs.forEach((a) => { o[prefix + node.as + '.' + a.name] = null; }); return o; })()];
        combos = combos.reduce((acc, c) => acc.concat(list.map((x) => Object.assign({}, c, x))), []);
      });
      return combos;
    }
    function nestObject(flat) {
      const out = {};
      Object.keys(flat).forEach((k) => { const parts = k.split('.'); let cur = out; parts.forEach((p, i) => { if (i === parts.length - 1) cur[p] = flat[k]; else cur = cur[p] = cur[p] || {}; }); });
      return out;
    }
    function checkAttrs(M, attrs) {
      const t = M.sequelize.store.table(M.getTableName()); const runner = new SqlRunner(M.sequelize);
      attrs.forEach((a) => { if (!a.expr && !M.rawAttributes[a.name] && !a.alias && runner.findCol(t, a.field) === null) throw dbError(M.sequelize.dialect, 'noColumn', { table: M.getTableName(), col: a.field, qual: M.name, clause: 'field list' }, M.sequelize._sql); });
    }

    /* the shared find routine: returns an array of instances / plain objects */
    function runFind(M, opts) {
      const seq = M.sequelize;
      checkAttrs(M, opts.includeNodes ? selectAttributes(M, opts.attributes) : []);
      const attrs = selectAttributes(M, opts.attributes);
      const order = parseOrder(opts.order);
      const wtree = parseWhere(opts.where, M);
      seq._exec(renderSelect(M, opts, attrs, wtree, order), opts);
      let entries = selectEntries(M, opts);
      const nodes = opts.includeNodes || [];
      if (isAggregated(M, opts, attrs)) {
        let rows = aggregateRows(M, opts, attrs, entries);
        rows = applyLimit(rows, opts);
        if (opts.raw) return rows;
        return rows.map((r) => new M(r, { isNewRecord: false, raw: true, attributes: attrs.map((a) => a.name) }));
      }
      if (order.length) entries = sortEntries(entries, M, opts, order);
      entries = applyLimit(entries, opts);
      if (opts.raw) {
        let flat = entries.reduce((acc, e) => acc.concat(flattenEntry(e, attrs, nodes, '', M)), []);
        if (opts.nest) flat = flat.map(nestObject);
        return flat;
      }
      return entries.map((e) => entryToInstance(M, e, attrs, nodes));
    }

    Object.assign(Model, {
      init(attributes, options) {
        options = options || {};
        if (!options.sequelize) throw new Error('No Sequelize instance passed');
        const seq = options.sequelize; this.sequelize = seq;
        const define = seq.options.define || {};
        const modelName = options.modelName || this.name;
        const opts = Object.assign({ timestamps: true, validate: {}, freezeTableName: false, underscored: false, paranoid: false, rejectOnEmpty: false, schema: null, schemaDelimiter: '', defaultScope: {}, scopes: {}, indexes: [] }, define, options);
        opts.modelName = modelName;
        opts.name = Object.assign({ plural: pluralize(modelName), singular: singularize(modelName) }, options.name);
        opts.scopes = Object.assign({}, opts.scopes); opts.indexes = (opts.indexes || []).slice();
        if (this.name !== modelName) Object.defineProperty(this, 'name', { value: modelName, configurable: true });
        this.options = opts; this.underscored = !!opts.underscored; this.associations = {};
        this._hooks = {};
        const dh = normHooks(define.hooks), oh = normHooks(options.hooks);
        Object.keys(dh).concat(Object.keys(oh)).forEach((k) => { this._hooks[k] = (dh[k] || []).concat(oh[k] || []); });
        this.tableName = opts.tableName ? opts.tableName : (opts.freezeTableName ? modelName : opts.name.plural);
        this._schema = null; this._schemaDelimiter = '';
        this._scope = clone(opts.defaultScope || {}); this._scopeNames = ['defaultScope'];
        if (seq.isDefined(modelName)) delete seq.models[modelName];
        const raw = {};
        Object.keys(attributes || {}).forEach((n) => { raw[n] = normAttr(this, n, attributes[n]); });
        if (!Object.keys(raw).some((k) => raw[k].primaryKey)) {
          if (raw.id && raw.id.primaryKey === undefined) throw new Error("An attribute called 'id' was defined in model '" + this.tableName + "' but primaryKey is not set to true");
          this.rawAttributes = Object.assign({ id: { type: new typeClasses.INTEGER(), allowNull: false, primaryKey: true, autoIncrement: true, _autoGenerated: true } }, raw);
        } else this.rawAttributes = raw;
        this._timestampAttributes = {};
        if (opts.timestamps) {
          ['createdAt', 'updatedAt', 'deletedAt'].forEach((k) => {
            if (['undefined', 'string', 'boolean'].indexOf(typeof opts[k]) === -1) throw new Error('Value for "' + k + '" option must be a string or a boolean, got ' + typeof opts[k]);
            if (opts[k] === '') throw new Error('Value for "' + k + '" option cannot be an empty string');
          });
          if (opts.createdAt !== false) this._timestampAttributes.createdAt = opts.createdAt || 'createdAt';
          if (opts.updatedAt !== false) this._timestampAttributes.updatedAt = opts.updatedAt || 'updatedAt';
          if (opts.paranoid && opts.deletedAt !== false) this._timestampAttributes.deletedAt = opts.deletedAt || 'deletedAt';
          Object.keys(this._timestampAttributes).forEach((k) => { const n = this._timestampAttributes[k]; if (!this.rawAttributes[n]) this.rawAttributes[n] = tsDefault(k); });
        }
        this._validators = {}; this._modelValidators = opts.validate || {};
        if (opts.getterMethods) this._extraGetters = opts.getterMethods; if (opts.setterMethods) this._extraSetters = opts.setterMethods;
        this.refreshAttributes();
        this.options.indexes.forEach((ix) => { ix.fields = (ix.fields || []).map((f) => (isStr(f) ? f : f.attribute || f.name)); });
        seq.models[modelName] = this;
        return this;
      },
      refreshAttributes() {
        const raw = this.rawAttributes;
        this.primaryKeys = {}; this._readOnlyAttributes = new Set(Object.keys(this._timestampAttributes).map((k) => this._timestampAttributes[k]));
        this._sanitize = {}; this._defaultValues = {}; this._customGetters = {}; this._customSetters = {}; this.fieldRawAttributesMap = {}; this._validators = {};
        Object.keys(raw).forEach((name) => {
          const def = raw[name];
          def.fieldName = name;
          if (def.field === undefined) def.field = underscoredIf(name, this.underscored);
          this.fieldRawAttributesMap[def.field] = def;
          if (def.primaryKey) this.primaryKeys[name] = def;
          if (hasOwn(def, 'defaultValue') && def.defaultValue !== undefined) this._defaultValues[name] = def.defaultValue;
          if (isFn(def.get)) this._customGetters[name] = def.get;
          if (isFn(def.set)) this._customSetters[name] = def.set;
          if (def.validate) this._validators[name] = def.validate;
          if (def.type && def.type.sanitize !== DataType.prototype.sanitize) this._sanitize[name] = def.type.sanitize;
          const own = Object.getOwnPropertyDescriptor(this.prototype, name);
          if (!(name in Model.prototype) && (!own || (own.get && own.get.__sqAccessor))) {
            const getter = function () { return this.get(name); }; getter.__sqAccessor = true;
            Object.defineProperty(this.prototype, name, { get: getter, set(v) { this.set(name, v); }, configurable: true });
          }
        });
        if (this._extraGetters) Object.keys(this._extraGetters).forEach((k) => { this._customGetters[k] = this._extraGetters[k]; });
        if (this._extraSetters) Object.keys(this._extraSetters).forEach((k) => { this._customSetters[k] = this._extraSetters[k]; });
        this._hasDefaultValues = Object.keys(this._defaultValues).length > 0;
        this._hasCustomGetters = Object.keys(this._customGetters).length > 0;
        this.primaryKeyAttributes = Object.keys(this.primaryKeys); this.primaryKeyAttribute = this.primaryKeyAttributes[0];
        this.primaryKeyField = this.primaryKeyAttribute ? raw[this.primaryKeyAttribute].field : undefined;
        this._hasPrimaryKeys = this.primaryKeyAttributes.length > 0;
        this.tableAttributes = {}; Object.keys(raw).forEach((k) => { if (!(raw[k].type instanceof typeClasses.VIRTUAL)) this.tableAttributes[k] = raw[k]; });
        this._isPrimaryKey = (k) => hasOwn(this.primaryKeys, k);
        ['sequelize', 'options', 'rawAttributes', 'primaryKeys', 'associations', '_hooks', '_scope', '_scopeNames', '_timestampAttributes', '_readOnlyAttributes', '_sanitize', '_defaultValues', '_customGetters', '_customSetters', 'fieldRawAttributesMap', '_validators', '_modelValidators', '_hasDefaultValues', '_hasCustomGetters', 'primaryKeyAttributes', 'primaryKeyAttribute', 'primaryKeyField', '_hasPrimaryKeys', 'tableAttributes', '_isPrimaryKey', 'tableName', 'underscored', '_schema', '_schemaDelimiter', '_extraGetters', '_extraSetters'].forEach((k) => {
          if (hasOwn(this, k)) Object.defineProperty(this, k, { value: this[k], enumerable: false, writable: true, configurable: true });
        });
      },
      getAttributes() { return this.rawAttributes; },
      getTableName() { return this.tableName; },
      removeAttribute(a) { delete this.rawAttributes[a]; this.refreshAttributes(); },
      hasAlias(alias) { return hasOwn(this.associations, alias); },
      isInitialized() { return !!this.sequelize; },
      /* ---- schema ---- */
      async sync(options) {
        await tick(); options = Object.assign({}, this.options, options);
        await this.runHooks('beforeSync', options);
        if (options.force) await this.drop(options);
        this.sequelize._syncModel(this, options);
        await this.runHooks('afterSync', options);
        return this;
      },
      async drop(options) { await tick(); await this.runHooks('beforeDrop', options); this.sequelize._dropTable(this.getTableName(), options || {}); return undefined; },
      async truncate(options) { return this.destroy(Object.assign({}, options, { truncate: true })); },
      async describe(schema, options) { return this.sequelize.getQueryInterface().describeTable(this.getTableName(), options); },
      /* ---- scopes ---- */
      scope(...args) {
        const self = class extends this {};
        Object.defineProperty(self, 'name', { value: this.name, configurable: true });
        Object.defineProperty(self, '_scope', { value: {}, writable: true, configurable: true, enumerable: false });
        Object.defineProperty(self, '_scopeNames', { value: [], writable: true, configurable: true, enumerable: false });
        const list = [].concat(...args.map((a) => (Array.isArray(a) ? a : [a])));
        list.forEach((option) => {
          if (option === undefined || option === null) return;
          let scope, name;
          if (isPlain(option)) {
            if (option.method) {
              const m = Array.isArray(option.method) ? option.method : [option.method]; name = m[0];
              const s = this.options.scopes[name];
              if (!s) throw new SequelizeScopeError('Invalid scope ' + name + ' called.');
              scope = isFn(s) ? s.apply(this, m.slice(1)) : s;
            } else scope = option;
          } else if (option === 'defaultScope') { scope = this.options.defaultScope; name = option; }
          else {
            name = option; const s = this.options.scopes[option];
            if (!s) throw new SequelizeScopeError('Invalid scope ' + option + ' called.');
            scope = isFn(s) ? s.apply(this) : s;
          }
          if (scope) { self._scope = mergeFindOptions(self._scope, clone(scope)); self._scopeNames.push(name || 'method'); }
        });
        if (!self._scopeNames.length) self._scopeNames.push('defaultScope');
        return self;
      },
      unscoped() { return this.scope(); },
      addScope(name, scope, options) {
        options = Object.assign({ override: false }, options);
        if ((name === 'defaultScope' && Object.keys(this.options.defaultScope).length > 0 || hasOwn(this.options.scopes, name)) && !options.override) throw new Error('The scope ' + name + ' already exists. Pass { override: true } as options to silence this error');
        if (name === 'defaultScope') { this.options.defaultScope = this._scope = scope; } else this.options.scopes[name] = scope;
      },
      _injectScope(opts) { const s = clone(this._scope || {}); return Object.keys(s).length ? mergeFindOptions(s, opts) : opts; },
      /* ---- build / create ---- */
      build(values, options) { return Array.isArray(values) ? this.bulkBuild(values, options) : new this(values, options); },
      bulkBuild(list, options) { return list.map((v) => this.build(v, options)); },
      async create(values, options) {
        await tick(); options = Object.assign({}, options);
        const inst = this.build(values, { isNewRecord: true, attributes: options.fields, include: options.include, raw: options.raw, silent: options.silent });
        return inst.save(options);
      },
      async findOrBuild(options) {
        await tick();
        if (!options || !options.where) throw new Error('Missing where attribute in the options parameter passed to findOrBuild. Please note that the API has changed, and is now options only (an object with where, defaults keys, transaction etc.)');
        let values; const found = await this.findOne(options);
        if (found === null) { values = Object.assign({}, options.defaults); if (isPlain(options.where)) values = Object.assign({}, options.where, values); const inst = this.build(values, options); return [inst, true]; }
        return [found, false];
      },
      async findOrCreate(options) {
        await tick();
        if (!options || !options.where || arguments.length > 1) throw new Error('Missing where attribute in the options parameter passed to findOrCreate. Please note that the API has changed, and is now options only (an object with where, defaults keys, transaction etc.)');
        options = Object.assign({}, options);
        const found = await this.findOne(options); if (found) return [found, false];
        let values = Object.assign({}, options.defaults);
        if (isPlain(options.where)) Object.keys(options.where).forEach((k) => { if (values[k] === undefined && !isObj(options.where[k])) values[k] = options.where[k]; });
        options.exception = true;
        try { const created = await this.create(values, options); return [created, true]; }
        catch (e) { if (e instanceof UniqueConstraintError) { const again = await this.findOne(options); if (again) return [again, false]; } throw e; }
      },
      async findCreateFind(options) { const found = await this.findOne(options); if (found) return [found, false]; return this.findOrCreate(options); },
      async upsert(values, options) {
        await tick(); options = Object.assign({ hooks: true, validate: true }, options);
        const M = this, seq = M.sequelize, d = seq.dialect; seq._assertTx(options);
        const inst = M.build(values);
        if (options.hooks) await M.runHooks('beforeUpsert', values, options);
        const ts = M._timestampAttributes;
        if (options.validate) await inst.validate(Object.assign({}, options, { skip: without(Object.keys(M.rawAttributes), Object.keys(values).concat(ts.createdAt ? [ts.createdAt] : [], ts.updatedAt ? [ts.updatedAt] : [])) }));
        const t = seq.store.table(M.getTableName());
        const vals = {}; Object.keys(values).forEach((k) => { if (M.rawAttributes[k] && !(M.rawAttributes[k].type instanceof typeClasses.VIRTUAL)) vals[k] = inst.dataValues[k] !== undefined ? inst.dataValues[k] : values[k]; });
        const keySets = [M.primaryKeyAttributes].concat(M.sequelize.store.table(M.getTableName()).uniques().map((u) => u.fields.map((f) => (M.fieldRawAttributesMap[f] || {}).fieldName || f)));
        const conflict = keySets.find((ks) => ks.length && ks.every((k) => vals[k] !== undefined && vals[k] !== null));
        let existing = null;
        if (conflict) { const rows = t.rows.filter((r) => conflict.every((k) => seq.store.sameKey(r[colName(M, k)], vals[k]))); existing = rows[0] || null; }
        const nowV = now(seq); const created = !existing;
        const all = {}; Object.keys(vals).forEach((k) => { all[k] = vals[k]; });
        if (ts.updatedAt && !options.silent) all[ts.updatedAt] = nowV;
        if (created && ts.createdAt && all[ts.createdAt] === undefined) all[ts.createdAt] = nowV;
        const cols = Object.keys(all).map((k) => colName(M, k));
        const full = created ? Object.assign({}, inst.dataValues, all) : all;
        const insCols = created ? Object.keys(full).filter((k) => full[k] !== undefined && M.rawAttributes[k] && !(M.rawAttributes[k].type instanceof typeClasses.VIRTUAL)).map((k) => colName(M, k)) : cols;
        const upd = cols.filter((c) => !(ts.createdAt && c === colName(M, ts.createdAt)));
        seq._exec('INSERT INTO ' + qi(d, M.getTableName()) + ' (' + insCols.map((c) => qi(d, c)).join(',') + ') VALUES (' + insCols.map((c, i) => (d === 'mysql' || d === 'mariadb' ? '?' : '$' + (i + 1))).join(',') + ')' + (d === 'mysql' || d === 'mariadb' ? ' ON DUPLICATE KEY UPDATE ' + upd.map((c) => qi(d, c) + '=VALUES(' + qi(d, c) + ')').join(',') : ' ON CONFLICT (' + (conflict || M.primaryKeyAttributes).map((k) => qi(d, colName(M, k))).join(',') + ') DO UPDATE SET ' + upd.map((c) => qi(d, c) + '=EXCLUDED.' + qi(d, c)).join(',')) + (d === 'postgres' ? ' RETURNING *' : '') + ';', options);
        let result;
        if (existing) {
          const changes = {}; Object.keys(all).forEach((k) => { if (!(ts.createdAt && k === ts.createdAt)) changes[colName(M, k)] = all[k]; });
          seq.store.update(t, [existing], changes);
          result = M.build(rowValues(M, existing), { isNewRecord: false, raw: true });
        } else {
          const row = seq.store.insert(t, M._toColumns(full));
          result = M.build(rowValues(M, row), { isNewRecord: false, raw: true });
        }
        if (options.hooks) await M.runHooks('afterUpsert', [result, created], options);
        return [result, created];
      },
      _toColumns(dataValues) { const o = {}; Object.keys(dataValues).forEach((k) => { if (this.rawAttributes[k] && !(this.rawAttributes[k].type instanceof typeClasses.VIRTUAL) && dataValues[k] !== undefined) o[this.rawAttributes[k].field] = dataValues[k]; }); return o; },
      async bulkCreate(records, options) {
        await tick();
        if (!records.length) return [];
        options = Object.assign({ validate: false, hooks: true, individualHooks: false, ignoreDuplicates: false }, options);
        const M = this, seq = M.sequelize, d = seq.dialect; seq._assertTx(options);
        const instances = records.map((v) => M.build(v, { isNewRecord: true, include: options.include }));
        if (options.hooks) await M.runHooks('beforeBulkCreate', instances, options);
        const attrs = Object.keys(M.rawAttributes).filter((a) => !(M.rawAttributes[a].type instanceof typeClasses.VIRTUAL));
        let fields = options.fields ? options.fields.slice() : attrs.slice();
        const ts = M._timestampAttributes;
        if (ts.updatedAt && fields.indexOf(ts.updatedAt) === -1) fields.push(ts.updatedAt);
        if (ts.createdAt && fields.indexOf(ts.createdAt) === -1) fields.push(ts.createdAt);
        if (options.validate) {
          const errors = [];
          for (const inst of instances) { try { await inst.validate(Object.assign({}, options, { skip: without(Object.keys(M.rawAttributes), fields) })); } catch (e) { const be = new BulkRecordError(e, inst); be.errors = e.errors; be.message = e.message; be.record = inst; errors.push(be); } }
          if (errors.length) throw new AggregateError(errors);
        }
        if (options.individualHooks) for (const inst of instances) { await M.runHooks('beforeCreate', inst, options); }
        const nowV = now(seq);
        instances.forEach((inst) => { if (ts.updatedAt && !options.silent) inst.dataValues[ts.updatedAt] = nowV; if (ts.createdAt && !inst.dataValues[ts.createdAt]) inst.dataValues[ts.createdAt] = nowV; });
        const t = seq.store.table(M.getTableName());
        const rowObjs = instances.map((inst) => { const o = {}; fields.forEach((a) => { if (attrs.indexOf(a) !== -1 && inst.dataValues[a] !== undefined) o[M.rawAttributes[a].field] = inst.dataValues[a]; }); return o; });
        const colSet = []; rowObjs.forEach((o) => Object.keys(o).forEach((c) => { if (colSet.indexOf(c) === -1) colSet.push(c); }));
        const ordered = attrs.map((a) => M.rawAttributes[a].field).filter((c) => colSet.indexOf(c) !== -1);
        const lit = (o, c) => { const col = M.fieldRawAttributesMap[c]; const v = o[c]; if ((v === null || v === undefined) && col && col.autoIncrement) return d === 'sqlite' ? 'NULL' : 'DEFAULT'; return escapeValue(v === undefined ? null : v, d); };
        let tail = '';
        const upd = options.updateOnDuplicate; const insVerb = options.ignoreDuplicates && d === 'sqlite' ? 'INSERT OR IGNORE INTO ' : options.ignoreDuplicates && (d === 'mysql' || d === 'mariadb') ? 'INSERT IGNORE INTO ' : 'INSERT INTO ';
        if (options.ignoreDuplicates && d === 'postgres') tail = ' ON CONFLICT DO NOTHING';
        if (upd) { const ucols = upd.map((a) => colName(M, a)); tail = d === 'mysql' || d === 'mariadb' ? ' ON DUPLICATE KEY UPDATE ' + ucols.map((c) => qi(d, c) + '=VALUES(' + qi(d, c) + ')').join(',') : ' ON CONFLICT (' + M.primaryKeyAttributes.map((k) => qi(d, colName(M, k))).join(',') + ') DO UPDATE SET ' + ucols.map((c) => qi(d, c) + '=EXCLUDED.' + qi(d, c)).join(','); }
        seq._exec(insVerb + qi(d, M.getTableName()) + ' (' + ordered.map((c) => qi(d, c)).join(',') + ') VALUES ' + rowObjs.map((o) => '(' + ordered.map((c) => lit(o, c)).join(',') + ')').join(',') + tail + (d === 'postgres' ? ' RETURNING *' : '') + ';', options);
        const snap = rowObjs.length > 1 ? seq.store.snapshot() : null;
        try {
          instances.forEach((inst, i) => {
            const o = rowObjs[i];
            try { const row = seq.store.insert(t, o); M.primaryKeyAttributes.forEach((pk) => { inst.dataValues[pk] = row[M.rawAttributes[pk].field]; }); }
            catch (e) {
              if (!(e instanceof UniqueConstraintError)) throw e;
              if (options.ignoreDuplicates) { inst._skipped = true; return; }
              if (upd) {
                const u = t.uniques().find((x) => x.fields.every((f) => o[f] !== undefined && o[f] !== null)); const ex = u && t.rows.find((r) => u.fields.every((f) => seq.store.sameKey(r[f], o[f])));
                if (!ex) throw e; const ch = {}; upd.concat(ts.updatedAt ? [ts.updatedAt] : []).forEach((a) => { const c = colName(M, a); if (o[c] !== undefined) ch[c] = o[c]; }); seq.store.update(t, [ex], ch);
                M.primaryKeyAttributes.forEach((pk) => { inst.dataValues[pk] = ex[M.rawAttributes[pk].field]; }); return;
              }
              throw e;
            }
          });
        } catch (e) { if (snap) seq.store.restore(snap); throw e; }
        instances.forEach((inst) => { if (inst._skipped) { delete inst._skipped; inst.dataValues[M.primaryKeyAttribute] = null; return; } inst.isNewRecord = false; Object.keys(inst.dataValues).forEach((k) => { inst._previousDataValues[k] = clone(inst.dataValues[k]); }); inst._changed = new Set(); });
        if (options.individualHooks) for (const inst of instances) { await M.runHooks('afterCreate', inst, options); }
        if (options.hooks) await M.runHooks('afterBulkCreate', instances, options);
        return instances;
      },
      /* ---- reading ---- */
      async findAll(options) {
        await tick();
        if (options !== undefined && !isPlain(options)) throw new QueryError('The argument passed to findAll must be an options object, use findByPk if you wish to pass a single primary key value');
        const M = this; let opts = cloneOpts(options);
        opts = M._injectScope(opts); M.sequelize._assertTx(opts);
        if (opts.hooks !== false) await M.runHooks('beforeFind', opts);
        opts.includeNodes = prepareIncludes(M, opts.include);
        if (opts.hooks !== false) { await M.runHooks('beforeFindAfterExpandIncludeAll', opts); await M.runHooks('beforeFindAfterOptions', opts); }
        let result = runFind(M, opts);
        if (opts.hooks !== false) await M.runHooks('afterFind', result, opts);
        if ((!result || !result.length) && opts.rejectOnEmpty) { if (isObj(opts.rejectOnEmpty) && opts.rejectOnEmpty instanceof Error) throw opts.rejectOnEmpty; if (isFn(opts.rejectOnEmpty)) throw new opts.rejectOnEmpty(); throw new EmptyResultError('No Instance(s) found'); }
        return result;
      },
      async findOne(options) {
        await tick();
        if (options !== undefined && !isPlain(options)) throw new Error('The argument passed to findOne must be an options object, use findByPk if you wish to pass a single primary key value');
        const M = this; options = cloneOpts(options);
        if (options.limit === undefined) {
          const uniqueCols = M.sequelize.store.find(M.getTableName()) ? M.sequelize.store.find(M.getTableName()).uniques().filter((u) => u.fields.length === 1).map((u) => (M.fieldRawAttributesMap[u.fields[0]] || {}).fieldName || u.fields[0]) : [];
          if (!options.where || !isPlain(options.where) || !Object.keys(options.where).some((k) => (k === M.primaryKeyAttribute || uniqueCols.indexOf(k) !== -1) && (!isObj(options.where[k]) || options.where[k] instanceof Date || ArrayBuffer.isView(options.where[k])))) options.limit = 1;
        }
        const rows = await M.findAll(Object.assign({}, options, { plain: true }));
        return rows.length ? rows[0] : null;
      },
      async findByPk(param, options) {
        await tick();
        if (param === null || param === undefined) return null;
        options = cloneOpts(options);
        if (typeof param === 'number' || typeof param === 'string' || typeof param === 'bigint' || ArrayBuffer.isView(param)) options.where = { [this.primaryKeyAttribute]: param };
        else throw new Error('Argument passed to findByPk is invalid: ' + param);
        return this.findOne(options);
      },
      async findAndCountAll(options) {
        await tick();
        if (options !== undefined && !isPlain(options)) throw new Error('The argument passed to findAndCountAll must be an options object, use findByPk if you wish to pass a single primary key value');
        const countOptions = cloneOpts(options); delete countOptions.limit; delete countOptions.offset; delete countOptions.order; delete countOptions.attributes;
        if (countOptions.include) countOptions.include = (Array.isArray(countOptions.include) ? countOptions.include : [countOptions.include]).map((i) => (isPlain(i) && !i.all ? Object.assign({}, i, { attributes: [] }) : i));
        const count = await this.count(countOptions);
        if (count === 0 || (typeof count === 'number' && options && options.limit === 0)) return { count, rows: [] };
        const rows = await this.findAll(options);
        return { count, rows };
      },
      async count(options) {
        await tick();
        const M = this, seq = M.sequelize, d = seq.dialect; let opts = cloneOpts(options);
        opts = M._injectScope(opts); seq._assertTx(opts);
        if (opts.hooks !== false) await M.runHooks('beforeCount', opts);
        opts.includeNodes = prepareIncludes(M, opts.include);
        const col = opts.col || '*'; const distinct = opts.distinct;
        const f = col === '*' ? '*' : colName(M, col);
        const rr = { d, alias: M.name, field: mkFieldResolver(M) };
        const wtree = parseWhere(opts.where, M);
        const entries = selectEntries(M, opts);
        const cexpr = 'count(' + (distinct ? 'DISTINCT(' : '') + (f === '*' ? '*' : opts.includeNodes.length ? qcol(d, M.name, f) : qi(d, f)) + (distinct ? ')' : '') + ')';
        const gcols = opts.group ? (Array.isArray(opts.group) ? opts.group : [opts.group]) : [];
        const sqlHead = 'SELECT ' + (gcols.length ? gcols.map((g) => (isStr(g) ? qi(d, colName(M, g)) : renderMethod(g, rr))).join(', ') + ', ' : '') + cexpr + ' AS ' + qi(d, 'count') + ' FROM ' + qi(d, M.getTableName()) + ' AS ' + qi(d, M.name);
        const joins = []; joinClauses(M, opts.includeNodes, d, null, joins, []);
        const conds = []; if (M.options.paranoid && opts.paranoid !== false) conds.push(qcol(d, M.name, M.rawAttributes[M._timestampAttributes.deletedAt].field) + ' IS NULL');
        if (wtree) conds.push(renderTree(wtree, Object.assign({ pathAlias: (p) => p.join('->') }, rr), false));
        seq._exec(sqlHead + (joins.length ? ' ' + joins.join(' ') : '') + (conds.length ? ' WHERE ' + conds.join(' AND ') : '') + (gcols.length ? ' GROUP BY ' + gcols.map((g) => (isStr(g) ? qi(d, colName(M, g)) : renderMethod(g, rr))).join(', ') : '') + ';', opts);
        if (gcols.length) {
          const attrs = gcols.filter(isStr).map((g) => ({ name: g, field: colName(M, g) })).concat([{ name: 'count', expr: new Fn('COUNT', [col === '*' ? '*' : new Col(f)]) }]);
          return aggregateRows(M, Object.assign({}, opts, { order: undefined }), attrs, entries);
        }
        if (f === '*') return entries.length;
        const vals = entries.map((e) => e.row[f]).filter((v) => v !== null && v !== undefined);
        return distinct ? uniq(vals.map((v) => (v instanceof Date ? v.getTime() : v))).length : vals.length;
      },
      async aggregate(attribute, fnName, options) {
        await tick();
        const M = this, seq = M.sequelize, d = seq.dialect; let opts = cloneOpts(options); opts = M._injectScope(opts); seq._assertTx(opts);
        opts.includeNodes = prepareIncludes(M, opts.include);
        const f = attribute === '*' ? '*' : colName(M, attribute);
        const rr = { d, alias: M.name, field: mkFieldResolver(M) };
        const wtree = parseWhere(opts.where, M);
        const conds = []; if (M.options.paranoid && opts.paranoid !== false) conds.push(qcol(d, M.name, M.rawAttributes[M._timestampAttributes.deletedAt].field) + ' IS NULL'); if (wtree) conds.push(renderTree(wtree, rr, false));
        const lower = String(fnName).toLowerCase();
        seq._exec('SELECT ' + lower + '(' + (opts.distinct ? 'DISTINCT(' : '') + (f === '*' ? '*' : qi(d, f)) + (opts.distinct ? ')' : '') + ') AS ' + qi(d, opts.alias || lower) + ' FROM ' + qi(d, M.getTableName()) + ' AS ' + qi(d, M.name) + (conds.length ? ' WHERE ' + conds.join(' AND ') : '') + ';', opts);
        const entries = selectEntries(M, opts);
        const vals = entries.map((e) => e.row[f]).filter((v) => v !== null && v !== undefined);
        if (lower === 'count') return opts.distinct ? uniq(vals).length : (f === '*' ? entries.length : vals.length);
        if (!vals.length) return null;
        const nums = vals.map((v) => (v instanceof Date ? v : Number(v)));
        let res;
        if (lower === 'sum') res = nums.reduce((a, b) => a + b, 0); else if (lower === 'avg') res = nums.reduce((a, b) => a + b, 0) / nums.length;
        else if (lower === 'min') res = vals.reduce((a, b) => (cmpValues(b, a) < 0 ? b : a)); else if (lower === 'max') res = vals.reduce((a, b) => (cmpValues(b, a) > 0 ? b : a));
        else throw new Error('Unsupported aggregate function ' + fnName);
        return res;
      },
      async sum(f, o) { return this.aggregate(f, 'sum', o); },
      async min(f, o) { return this.aggregate(f, 'min', o); },
      async max(f, o) { return this.aggregate(f, 'max', o); },
      async avg(f, o) { return this.aggregate(f, 'avg', o); },
      /* ---- bulk write ---- */
      async update(values, options) {
        await tick();
        const M = this, seq = M.sequelize, d = seq.dialect;
        if (!options || !options.where) throw new Error('Missing where attribute in the options parameter');
        if (!isPlain(options.where) && !Array.isArray(options.where) && !(options.where instanceof SequelizeMethod)) throw new Error('Expected plain object, array or sequelize method in the options.where parameter');
        options = Object.assign({ validate: true, hooks: true, individualHooks: false, returning: false, force: false }, options); options.where = clone(options.where);
        options = M._injectScope(options); seq._assertTx(options);
        values = Object.assign({}, values);
        const ts = M._timestampAttributes; const attrNames = Object.keys(M.rawAttributes);
        let fields = options.fields ? inter(options.fields, attrNames) : inter(Object.keys(values), attrNames);
        Object.keys(values).forEach((k) => { if (fields.indexOf(k) === -1) delete values[k]; });
        if (ts.updatedAt && !options.silent) { values[ts.updatedAt] = now(seq); if (fields.indexOf(ts.updatedAt) === -1) fields.push(ts.updatedAt); }
        if (options.validate) {
          const build = M.build(values);
          await build.validate(Object.assign({}, options, { skip: without(attrNames, fields) }));
          fields.forEach((k) => { if (values[k] !== undefined && build.dataValues[k] !== undefined) values[k] = build.dataValues[k]; });
        }
        if (options.hooks) { options.attributes = values; await M.runHooks('beforeBulkUpdate', options); values = options.attributes; delete options.attributes; }
        const t = seq.store.table(M.getTableName()); const runner = new SqlRunner(seq);
        const wtree = parseWhere(options.where, M);
        let rows = paranoidFilter(M, options, t.rows).filter((r) => !wtree || evalTree(wtree, makeRc(M, t, r, runner, d)) === true);
        let instances;
        if (options.individualHooks) {
          instances = rows.map((r) => M.build(rowValues(M, r), { isNewRecord: false, raw: true }));
          for (const inst of instances) { inst.set(values, { raw: false }); await M.runHooks('beforeUpdate', inst, options); }
        }
        const colValues = {}; Object.keys(values).forEach((k) => { if (!(M.rawAttributes[k].type instanceof typeClasses.VIRTUAL)) colValues[M.rawAttributes[k].field] = values[k]; });
        let n = 0; const setCols = Object.keys(colValues).map((c) => { n++; return qi(d, c) + '=' + (d === 'mysql' || d === 'mariadb' ? '?' : '$' + n); });
        seq._exec('UPDATE ' + qi(d, M.getTableName()) + ' SET ' + setCols.join(',') + (wtree || (M.options.paranoid && options.paranoid !== false) ? ' WHERE ' + [].concat(M.options.paranoid && options.paranoid !== false ? [qi(d, M.rawAttributes[ts.deletedAt].field) + ' IS NULL'] : [], wtree ? [renderTree(wtree, { d, alias: null, field: mkFieldResolver(M) }, false)] : []).join(' AND ') : '') + (d === 'postgres' && options.returning ? ' RETURNING *' : ''), options);
        const affected = seq.store.update(t, rows, colValues);
        if (options.individualHooks) for (const inst of instances) { await M.runHooks('afterUpdate', inst, options); }
        if (options.hooks) { options.attributes = values; await M.runHooks('afterBulkUpdate', options); delete options.attributes; }
        if (options.returning) return [affected, rows.map((r) => M.build(rowValues(M, r), { isNewRecord: false, raw: true }))];
        return [affected];
      },
      async destroy(options) {
        await tick();
        const M = this, seq = M.sequelize, d = seq.dialect;
        if (!options || !(options.where || options.truncate)) throw new Error('Missing where or truncate attribute in the options parameter of model.destroy.');
        if (!options.truncate && !isPlain(options.where) && !Array.isArray(options.where) && !(options.where instanceof SequelizeMethod)) throw new Error('Expected plain object, array or sequelize method in the options.where parameter of model.destroy.');
        options = Object.assign({ hooks: true, individualHooks: false, force: false, cascade: false, restartIdentity: false }, options); if (options.where) options.where = clone(options.where);
        options = M._injectScope(options); seq._assertTx(options);
        if (options.hooks) await M.runHooks('beforeBulkDestroy', options);
        const t = seq.store.table(M.getTableName()); const runner = new SqlRunner(seq); const ts = M._timestampAttributes;
        const soft = !!ts.deletedAt && !options.force;
        const wtree = options.truncate ? null : parseWhere(options.where, M);
        let rows = (soft ? paranoidFilter(M, options, t.rows) : t.rows).filter((r) => !wtree || evalTree(wtree, makeRc(M, t, r, runner, d)) === true);
        let instances;
        if (options.individualHooks) { instances = rows.map((r) => M.build(rowValues(M, r), { isNewRecord: false, raw: true })); for (const inst of instances) await M.runHooks('beforeDestroy', inst, options); }
        const whereSql = wtree ? ' WHERE ' + renderTree(wtree, { d, alias: null, field: mkFieldResolver(M) }, false) : '';
        let count;
        if (soft) {
          const f = M.rawAttributes[ts.deletedAt].field;
          seq._exec('UPDATE ' + qi(d, M.getTableName()) + ' SET ' + qi(d, f) + '=' + (d === 'mysql' || d === 'mariadb' ? '?' : '$1') + (wtree ? ' WHERE ' + qi(d, f) + ' IS NULL AND ' + renderTree(wtree, { d, alias: null, field: mkFieldResolver(M) }, false) : ' WHERE ' + qi(d, f) + ' IS NULL'), options);
          count = seq.store.update(t, rows, { [f]: now(seq) });
        } else {
          seq._exec(options.truncate && d !== 'sqlite' ? 'TRUNCATE ' + qi(d, M.getTableName()) + (options.cascade ? ' CASCADE' : '') : 'DELETE FROM ' + qi(d, M.getTableName()) + whereSql, options);
          count = seq.store.remove(t, rows.slice());
          if (options.truncate && options.restartIdentity) t.seq = 0;
        }
        if (options.individualHooks) for (const inst of instances) await M.runHooks('afterDestroy', inst, options);
        if (options.hooks) await M.runHooks('afterBulkDestroy', options);
        return count;
      },
      async restore(options) {
        await tick();
        const M = this, seq = M.sequelize, d = seq.dialect;
        if (!M._timestampAttributes.deletedAt) throw new Error('Model is not paranoid');
        options = Object.assign({ hooks: true, individualHooks: false }, options); seq._assertTx(options);
        if (options.hooks) await M.runHooks('beforeBulkRestore', options);
        const t = seq.store.table(M.getTableName()); const runner = new SqlRunner(seq); const f = M.rawAttributes[M._timestampAttributes.deletedAt].field;
        const wtree = parseWhere(options.where, M);
        const rows = t.rows.filter((r) => r[f] !== null && r[f] !== undefined && (!wtree || evalTree(wtree, makeRc(M, t, r, runner, d)) === true));
        seq._exec('UPDATE ' + qi(d, M.getTableName()) + ' SET ' + qi(d, f) + '=NULL' + (wtree ? ' WHERE ' + renderTree(wtree, { d, alias: null, field: mkFieldResolver(M) }, false) : ''), options);
        seq.store.update(t, rows, { [f]: null });
        if (options.hooks) await M.runHooks('afterBulkRestore', options);
        return undefined;
      },
      async increment(fields, options) { return this._incdecRows(this._incMap(fields, options), Object.assign({}, options, { _sign: 1 }), true); },
      async decrement(fields, options) { return this._incdecRows(this._incMap(fields, options), Object.assign({}, options, { _sign: -1 }), true); },
      _incMap(fields, options) { const by = options && options.by !== undefined ? options.by : 1; const map = {}; if (isStr(fields)) map[fields] = by; else if (Array.isArray(fields)) fields.forEach((f) => { map[f] = by; }); else Object.keys(fields).forEach((f) => { map[f] = fields[f]; }); return map; },
      async _incdecRows(map, options, isStatic) {
        await tick();
        const M = this, seq = M.sequelize, d = seq.dialect; seq._assertTx(options);
        const t = seq.store.table(M.getTableName()); const runner = new SqlRunner(seq); const sign = options._sign || 1;
        const wtree = parseWhere(options.where || {}, M); const ts = M._timestampAttributes;
        const rows = paranoidFilter(M, options, t.rows).filter((r) => !wtree || evalTree(wtree, makeRc(M, t, r, runner, d)) === true);
        const nowV = now(seq);
        const sets = Object.keys(map).map((a) => { const c = colName(M, a); return qi(d, c) + '=' + qi(d, c) + (sign < 0 ? ' - ' : ' + ') + map[a]; });
        if (ts.updatedAt && !options.silent) sets.push(qi(d, colName(M, ts.updatedAt)) + '=' + escapeValue(nowV, d));
        seq._exec('UPDATE ' + qi(d, M.getTableName()) + ' SET ' + sets.join(',') + (wtree ? ' WHERE ' + renderTree(wtree, { d, alias: null, field: mkFieldResolver(M) }, false) : ''), options);
        rows.forEach((r) => {
          const ch = {};
          Object.keys(map).forEach((a) => { const c = colName(M, a); ch[c] = (r[c] === null || r[c] === undefined ? 0 : Number(r[c])) + sign * map[a]; });
          if (ts.updatedAt && !options.silent) ch[colName(M, ts.updatedAt)] = nowV;
          seq.store.update(t, [r], ch);
        });
        return isStatic ? [[[], rows.length], rows.length] : undefined;
      },
      /* ---- hooks ---- */
      addHook(type, name, fn) { addHookTo(this, type, name, fn); return this; },
      removeHook(type, name) { removeHookFrom(this, type, name); return this; },
      hasHook(type) { return !!(this._hooks && this._hooks[type] && this._hooks[type].length); },
      hasHooks(type) { return this.hasHook(type); },
      async runHooks(type, ...args) {
        const seq = this.sequelize;
        const fns = hookFns(seq, type).concat(hookFns(this, type));
        (HOOK_PROXIES[type] || []).forEach((p) => { hookFns(seq, p).concat(hookFns(this, p)).forEach((f) => fns.push(f)); });
        for (const fn of fns) await fn.apply(this, args);
      }
    });
    HOOKS.forEach((type) => { Model[type] = function (name, fn) { return this.addHook(type, name, fn); }; });
    Object.defineProperty(Model, 'queryInterface', { get() { return this.sequelize.getQueryInterface(); }, configurable: true });
    function rowValues(M, row) { const o = {}; Object.keys(M.rawAttributes).forEach((a) => { const def = M.rawAttributes[a]; if (def.type instanceof typeClasses.VIRTUAL) return; if (row[def.field] !== undefined) o[a] = clone(row[def.field]); }); return o; }

    /* ================================================================== associations */
    const idsOf = (target, v) => (v === null || v === undefined ? [] : [].concat(v)).map((x) => pkOf(target, x));
    const nameParts = (o) => ({ plural: o.plural, singular: o.singular });
    function fkSpec(opt, dflt) { const o = isPlain(opt) ? Object.assign({}, opt) : opt ? { name: opt } : {}; const name = o.name || o.fieldName || dflt; delete o.name; delete o.fieldName; return { name, attr: o }; }
    function injectFk(model, name, type, attrOpts, constraints, defaults) {
      const existing = model.rawAttributes[name];
      const a = Object.assign({ type, allowNull: true }, attrOpts);
      if (constraints) { a.references = a.references || { model: constraints.model, key: constraints.key }; }
      model.rawAttributes[name] = Object.assign({}, a, existing || {});
      const f = model.rawAttributes[name];
      if (constraints) { if (f.onDelete === undefined) f.onDelete = constraints.onDelete || (f.allowNull ? 'SET NULL' : 'CASCADE'); if (f.onUpdate === undefined) f.onUpdate = constraints.onUpdate || 'CASCADE'; }
      if (defaults) Object.keys(defaults).forEach((k) => { if (f[k] === undefined) f[k] = defaults[k]; });
      model.refreshAttributes();
    }
    function mixAccessors(assoc, map) {
      Object.keys(map).forEach((m) => { const name = map[m]; assoc.accessors[m] = name; if (!assoc.source.prototype[name]) Object.defineProperty(assoc.source.prototype, name, { value: function (...args) { return assoc[m](this, ...args); }, writable: true, configurable: true, enumerable: false }); });
    }
    function checkModel(src, kind, target) { if (!isModelClass(target)) throw new Error(src.name + '.' + kind + " called with something that's not a subclass of Sequelize.Model"); }
    class Association {
      constructor(source, target, options) {
        this.source = source; this.target = target; this.options = options || {}; this.isSelfAssociation = source === target; this.accessors = {};
        if (this.options.as && !isPlain(this.options.as) && hasOwn(source.associations, this.options.as)) throw new AssociationError('You have used the alias ' + this.options.as + ' in two separate associations. Aliased associations must have unique aliases.');
        this.isAliased = !!this.options.as;
      }
      get associationAccessor() { return this.as; }
      toString() { return this.constructor.name; }
      keyField(model, attr) { return colName(model, attr); }
      sk(row) { return row[colName(this.source, this.sourceKey)]; }
      list(seq, model, pred) { return seq.store.table(model.getTableName()).rows.filter(pred); }
      join(required, d, target, alias) { return (required ? 'INNER' : 'LEFT OUTER') + ' JOIN ' + qi(d, target.getTableName()) + ' AS ' + qi(d, alias); }
    }
    function setNames(a, opts, multi) {
      if (isPlain(opts.as)) { a.as = multi ? opts.as.plural : opts.as.singular; a.names = { plural: opts.as.plural, singular: opts.as.singular }; }
      else if (opts.as) { a.as = opts.as; a.names = multi ? { plural: opts.as, singular: singularize(opts.as) } : { plural: opts.as, singular: opts.as }; }
      else { a.names = nameParts(a.target.options.name); a.as = multi ? a.names.plural : a.names.singular; }
    }
    function whereAnd(a, b) { return a && b ? { [Op.and]: [a, b] } : a || b; }

    class HasMany extends Association {
      constructor(source, target, options) {
        super(source, target, options); this.associationType = 'HasMany'; this.isMultiAssociation = true;
        setNames(this, this.options, true);
        this.sourceKey = this.options.sourceKey || source.primaryKeyAttribute;
        const spec = fkSpec(this.options.foreignKey, camelize([source.options.name.singular, source.primaryKeyAttribute].join('_')));
        this.foreignKey = spec.name; this.identifier = this.foreignKey;
        const skAttr = source.rawAttributes[this.sourceKey];
        injectFk(target, this.foreignKey, skAttr.type, spec.attr, this.options.constraints === false ? null : { model: source.getTableName(), key: skAttr.field, onDelete: this.options.onDelete, onUpdate: this.options.onUpdate });
        source.associations[this.as] = this;
        const P = upperFirst(this.names.plural), S = upperFirst(this.names.singular);
        mixAccessors(this, { get: 'get' + P, set: 'set' + P, addMultiple: 'add' + P, add: 'add' + S, create: 'create' + S, remove: 'remove' + S, removeMultiple: 'remove' + P, hasSingle: 'has' + S, hasAll: 'has' + P, count: 'count' + P });
      }
      fetchRows(seq, parent) { const v = this.sk(parent); if (v === null || v === undefined) return []; const f = colName(this.target, this.foreignKey); return this.list(seq, this.target, (r) => seq.store.sameKey(r[f], v)).map((row) => ({ row })); }
      sqlJoin(d, parentAlias, alias, required, extra) { return this.join(required, d, this.target, alias) + ' ON ' + qcol(d, parentAlias || this.source.name, colName(this.source, this.sourceKey)) + ' = ' + qcol(d, alias, colName(this.target, this.foreignKey)) + extra; }
      _where(instance) { return { [this.foreignKey]: instance.get(this.sourceKey) }; }
      async get(instance, options) {
        options = Object.assign({}, options); let M = this.target; if (options.scope !== undefined) { M = options.scope ? M.scope(options.scope) : M.unscoped(); delete options.scope; }
        options.where = whereAnd(this._where(instance), options.where); return M.findAll(options);
      }
      async count(instance, options) { options = Object.assign({}, options); options.where = whereAnd(this._where(instance), options.where); return this.target.count(options); }
      async hasSingle(instance, t, o) { return this.hasAll(instance, [t], o); }
      async hasAll(instance, targets, options) {
        const ids = idsOf(this.target, targets); options = Object.assign({}, options);
        options.where = whereAnd(this._where(instance), whereAnd({ [this.target.primaryKeyAttribute]: ids }, options.where));
        return (await this.target.count(options)) === ids.length;
      }
      async set(instance, targets, options) {
        options = Object.assign({}, options); const T = this.target, pk = T.primaryKeyAttribute, fk = this.foreignKey, sv = instance.get(this.sourceKey);
        const current = await this.get(instance, Object.assign({}, options, { attributes: [pk], raw: true }));
        const have = current.map((r) => r[pk]); const want = idsOf(T, targets);
        const obsolete = have.filter((x) => want.indexOf(x) === -1), add = want.filter((x) => have.indexOf(x) === -1);
        const uo = Object.assign({}, options, { fields: [fk], validate: false });
        if (obsolete.length) await T.update({ [fk]: null }, Object.assign({}, uo, { where: { [pk]: obsolete, [fk]: sv } }));
        if (add.length) await T.update({ [fk]: sv }, Object.assign({}, uo, { where: { [pk]: add } }));
        return undefined;
      }
      async addMultiple(instance, targets, options) { return this.add(instance, targets, options); }
      async add(instance, targets, options) {
        const T = this.target; const ids = idsOf(T, targets); if (!ids.length) return undefined;
        await T.update({ [this.foreignKey]: instance.get(this.sourceKey) }, Object.assign({}, options, { fields: [this.foreignKey], validate: false, where: { [T.primaryKeyAttribute]: ids } })); return undefined;
      }
      async removeMultiple(instance, targets, options) { return this.remove(instance, targets, options); }
      async remove(instance, targets, options) {
        const T = this.target; const ids = idsOf(T, targets);
        await T.update({ [this.foreignKey]: null }, Object.assign({}, options, { fields: [this.foreignKey], validate: false, where: { [this.foreignKey]: instance.get(this.sourceKey), [T.primaryKeyAttribute]: ids } })); return undefined;
      }
      async create(instance, values, options) {
        options = Object.assign({}, options); values = Object.assign({}, values);
        if (options.fields) options.fields.push(this.foreignKey);
        values[this.foreignKey] = instance.get(this.sourceKey);
        return this.target.create(values, options);
      }
    }
    class HasOne extends Association {
      constructor(source, target, options) {
        super(source, target, options); this.associationType = 'HasOne'; this.isMultiAssociation = false;
        setNames(this, this.options, false);
        this.sourceKey = this.options.sourceKey || source.primaryKeyAttribute;
        const spec = fkSpec(this.options.foreignKey, camelize([singularize(this.options.as && !isPlain(this.options.as) ? this.options.as : source.name), source.primaryKeyAttribute].join('_')));
        this.foreignKey = spec.name; this.identifier = this.foreignKey;
        const skAttr = source.rawAttributes[this.sourceKey];
        injectFk(target, this.foreignKey, skAttr.type, spec.attr, this.options.constraints === false ? null : { model: source.getTableName(), key: skAttr.field, onDelete: this.options.onDelete, onUpdate: this.options.onUpdate });
        source.associations[this.as] = this;
        const S = upperFirst(this.names.singular);
        mixAccessors(this, { get: 'get' + S, set: 'set' + S, create: 'create' + S });
      }
      fetchRows(seq, parent) { const v = this.sk(parent); if (v === null || v === undefined) return []; const f = colName(this.target, this.foreignKey); return this.list(seq, this.target, (r) => seq.store.sameKey(r[f], v)).slice(0, 1).map((row) => ({ row })); }
      sqlJoin(d, parentAlias, alias, required, extra) { return this.join(required, d, this.target, alias) + ' ON ' + qcol(d, parentAlias || this.source.name, colName(this.source, this.sourceKey)) + ' = ' + qcol(d, alias, colName(this.target, this.foreignKey)) + extra; }
      async get(instance, options) {
        options = Object.assign({}, options); let M = this.target; if (options.scope !== undefined) { M = options.scope ? M.scope(options.scope) : M.unscoped(); delete options.scope; }
        options.where = whereAnd({ [this.foreignKey]: instance.get(this.sourceKey) }, options.where); return M.findOne(options);
      }
      async set(instance, value, options) {
        options = Object.assign({}, options); const T = this.target;
        const old = await this.get(instance, Object.assign({}, options, { scope: false }));
        if (old && !(value && old.equals && value instanceof Model && old.equals(value)) && !(value !== null && value !== undefined && pkOf(T, value) === old.get(T.primaryKeyAttribute))) { old.set(this.foreignKey, null); await old.save(Object.assign({}, options, { fields: [this.foreignKey], allowNull: [this.foreignKey], association: true })); }
        if (value !== null && value !== undefined) {
          if (!(value instanceof T)) { const tmp = {}; tmp[T.primaryKeyAttribute] = value; value = T.build(tmp, { isNewRecord: false }); }
          value.set(this.foreignKey, instance.get(this.sourceKey));
          return value.save(Object.assign({}, options, { fields: [this.foreignKey], allowNull: [this.foreignKey], association: true }));
        }
        return null;
      }
      async create(instance, values, options) { values = Object.assign({}, values); options = Object.assign({}, options); if (options.fields) options.fields.push(this.foreignKey); values[this.foreignKey] = instance.get(this.sourceKey); return this.target.create(values, options); }
    }
    class BelongsTo extends Association {
      constructor(source, target, options) {
        super(source, target, options); this.associationType = 'BelongsTo'; this.isMultiAssociation = false;
        setNames(this, this.options, false);
        this.targetKey = this.options.targetKey || target.primaryKeyAttribute; this.targetKeyField = colName(target, this.targetKey);
        const spec = fkSpec(this.options.foreignKey, camelize([this.as, target.primaryKeyAttribute].join('_')));
        this.foreignKey = spec.name; this.identifier = this.foreignKey;
        const tkAttr = target.rawAttributes[this.targetKey];
        injectFk(source, this.foreignKey, tkAttr.type, spec.attr, this.options.constraints === false ? null : { model: target.getTableName(), key: tkAttr.field, onDelete: this.options.onDelete || (((source.rawAttributes[this.foreignKey] || spec.attr).allowNull === false) ? 'NO ACTION' : 'SET NULL'), onUpdate: this.options.onUpdate });
        source.associations[this.as] = this;
        const S = upperFirst(this.names.singular);
        mixAccessors(this, { get: 'get' + S, set: 'set' + S, create: 'create' + S });
      }
      fetchRows(seq, parent) { const v = parent[colName(this.source, this.foreignKey)]; if (v === null || v === undefined) return []; const f = this.targetKeyField; return this.list(seq, this.target, (r) => seq.store.sameKey(r[f], v)).slice(0, 1).map((row) => ({ row })); }
      sqlJoin(d, parentAlias, alias, required, extra) { return this.join(required, d, this.target, alias) + ' ON ' + qcol(d, parentAlias || this.source.name, colName(this.source, this.foreignKey)) + ' = ' + qcol(d, alias, this.targetKeyField) + extra; }
      async get(instance, options) {
        options = Object.assign({}, options); let M = this.target; if (options.scope !== undefined) { M = options.scope ? M.scope(options.scope) : M.unscoped(); delete options.scope; }
        const v = instance.get(this.foreignKey); if (v === null || v === undefined) return null;
        options.where = whereAnd({ [this.targetKey]: v }, options.where); return M.findOne(options);
      }
      async set(instance, value, options) {
        let v = value; if (v instanceof this.target) v = v.get(this.targetKey);
        instance.set(this.foreignKey, v === undefined ? null : v);
        if (options && options.save === false) return undefined;
        options = Object.assign({ fields: [this.foreignKey], allowNull: [this.foreignKey], association: true }, options);
        return instance.save(options);
      }
      async create(instance, values, options) {
        options = Object.assign({}, options); const created = await this.target.create(values, options);
        await this.set(instance, created, Object.assign({}, options, { fields: undefined })); return created;
      }
    }
    class BelongsToMany extends Association {
      constructor(source, target, options) {
        super(source, target, options); this.associationType = 'BelongsToMany'; this.isMultiAssociation = true;
        const seq = source.sequelize;
        if (!this.options.through || (isPlain(this.options.through) && !this.options.through.model)) throw new AssociationError(source.name + '.belongsToMany(' + target.name + ') requires through option, pass either a string or a model');
        const thr = isPlain(this.options.through) ? Object.assign({}, this.options.through) : { model: this.options.through };
        if (isStr(thr.model)) {
          if (seq.isDefined(thr.model)) thr.model = seq.model(thr.model);
          else thr.model = seq.define(thr.model, {}, Object.assign({}, this.options.timestamps !== undefined ? { timestamps: this.options.timestamps } : {}, { tableName: thr.model, indexes: [], paranoid: thr.paranoid ? thr.paranoid : false, validate: {} }));
        }
        this.through = thr;
        setNames(this, this.options, true);
        this.sourceKey = this.options.sourceKey || source.primaryKeyAttribute; this.targetKey = this.options.targetKey || target.primaryKeyAttribute;
        const fs = fkSpec(this.options.foreignKey, camelize([source.options.name.singular, source.primaryKeyAttribute].join('_')));
        const os = fkSpec(this.options.otherKey, camelize([this.isSelfAssociation ? singularize(this.as) : target.options.name.singular, target.primaryKeyAttribute].join('_')));
        this.foreignKey = fs.name; this.otherKey = os.name;
        const T = thr.model;
        let pkDeleted = false;
        Object.keys(T.rawAttributes).forEach((n) => { const a = T.rawAttributes[n]; if (a.primaryKey === true && a._autoGenerated === true) { delete T.rawAttributes[n]; pkDeleted = true; } });
        const sAttr = source.rawAttributes[this.sourceKey], tAttr = target.rawAttributes[this.targetKey];
        const sa = Object.assign({ type: sAttr.type, allowNull: true }, fs.attr), ta = Object.assign({ type: tAttr.type, allowNull: true }, os.attr);
        if (pkDeleted) { sa.primaryKey = ta.primaryKey = true; sa.allowNull = ta.allowNull = false; }
        else if (thr.unique !== false) { const uk = [T.tableName, this.foreignKey, this.otherKey, 'unique'].join('_'); sa.unique = ta.unique = uk; }
        if (this.options.constraints !== false) {
          sa.references = { model: source.getTableName(), key: sAttr.field }; sa.onDelete = this.options.onDelete || 'CASCADE'; sa.onUpdate = this.options.onUpdate || 'CASCADE';
          ta.references = { model: target.getTableName(), key: tAttr.field }; ta.onDelete = this.options.onDelete || 'CASCADE'; ta.onUpdate = this.options.onUpdate || 'CASCADE';
        }
        T.rawAttributes[this.foreignKey] = Object.assign({}, sa, T.rawAttributes[this.foreignKey] || {});
        T.rawAttributes[this.otherKey] = Object.assign({}, ta, T.rawAttributes[this.otherKey] || {});
        T.refreshAttributes();
        source.associations[this.as] = this;
        const P = upperFirst(this.names.plural), S = upperFirst(this.names.singular);
        mixAccessors(this, { get: 'get' + P, set: 'set' + P, addMultiple: 'add' + P, add: 'add' + S, create: 'create' + S, remove: 'remove' + S, removeMultiple: 'remove' + P, hasSingle: 'has' + S, hasAll: 'has' + P, count: 'count' + P });
      }
      fetchRows(seq, parent) {
        const T = this.through.model; const v = this.sk(parent); if (v === null || v === undefined) return [];
        const fk = colName(T, this.foreignKey), ok = colName(T, this.otherKey), tk = colName(this.target, this.targetKey);
        let trows = seq.store.table(T.getTableName()).rows.filter((r) => seq.store.sameKey(r[fk], v));
        if (T.options.paranoid) trows = paranoidFilter(T, {}, trows);
        const trg = seq.store.table(this.target.getTableName()); const out = [];
        trows.forEach((tr) => { const row = trg.rows.find((r) => seq.store.sameKey(r[tk], tr[ok])); if (row) out.push({ row, through: tr }); });
        return out;
      }
      sqlJoin(d, parentAlias, alias, required, extra, node) {
        const T = this.through.model; const ta = alias + '->' + T.name; const pa = parentAlias || this.source.name;
        return (required ? 'INNER' : 'LEFT OUTER') + ' JOIN (' + qi(d, T.getTableName()) + ' AS ' + qi(d, ta) + ' INNER JOIN ' + qi(d, this.target.getTableName()) + ' AS ' + qi(d, alias) + ' ON ' + qcol(d, alias, colName(this.target, this.targetKey)) + ' = ' + qcol(d, ta, colName(T, this.otherKey)) + ') ON ' + qcol(d, pa, colName(this.source, this.sourceKey)) + ' = ' + qcol(d, ta, colName(T, this.foreignKey)) + extra;
      }
      async _throughRows(instance, options, extraWhere) {
        const T = this.through.model;
        return T.findAll({ where: Object.assign({}, extraWhere, { [this.foreignKey]: instance.get(this.sourceKey) }), raw: true, transaction: options && options.transaction, logging: options && options.logging });
      }
      async get(instance, options) {
        options = Object.assign({}, options); const T = this.through.model;
        const tw = options.through && options.through.where ? options.through.where : {};
        const trows = await this._throughRows(instance, options, tw);
        const ids = trows.map((r) => r[this.otherKey]);
        let M = this.target; if (options.scope !== undefined) { M = options.scope ? M.scope(options.scope) : M.unscoped(); delete options.scope; }
        if (!ids.length) return [];
        const joinAttrs = options.joinTableAttributes !== undefined ? options.joinTableAttributes : options.through && options.through.attributes;
        delete options.through; delete options.joinTableAttributes;
        options.where = whereAnd({ [this.targetKey]: ids }, options.where);
        const found = await M.findAll(options);
        if (!options.raw && !(joinAttrs && joinAttrs.length === 0)) {
          found.forEach((inst) => { const tr = trows.find((r) => seqEq(M.sequelize, r[this.otherKey], inst.get(this.targetKey))); if (tr) { const ti = T.build(joinAttrs ? joinAttrs.reduce((o, k) => { o[k] = tr[k]; return o; }, {}) : tr, { isNewRecord: false, raw: true }); inst[T.name] = inst.dataValues[T.name] = ti; } });
        }
        return found;
      }
      async count(instance, options) { const rows = await this.get(instance, Object.assign({}, options, { raw: true, attributes: [this.target.primaryKeyAttribute] })); return rows.length; }
      async hasSingle(instance, t, o) { return this.hasAll(instance, [t], o); }
      async hasAll(instance, targets, options) {
        const ids = idsOf(this.target, targets); options = Object.assign({}, options);
        options.where = whereAnd({ [this.target.primaryKeyAttribute]: ids }, options.where);
        const rows = await this.get(instance, Object.assign({}, options, { raw: true, attributes: [this.target.primaryKeyAttribute] })); return rows.length === ids.length;
      }
      async set(instance, targets, options) {
        options = Object.assign({}, options); const T = this.through.model; const sv = instance.get(this.sourceKey);
        const want = idsOf(this.target, targets); const current = await this._throughRows(instance, options);
        const have = current.map((r) => r[this.otherKey]);
        const obsolete = have.filter((x) => want.indexOf(x) === -1); const add = want.filter((x) => have.indexOf(x) === -1); const keep = want.filter((x) => have.indexOf(x) !== -1);
        const thr = options.through || {};
        if (obsolete.length) await T.destroy({ where: { [this.foreignKey]: sv, [this.otherKey]: obsolete }, transaction: options.transaction, logging: options.logging });
        if (keep.length && Object.keys(thr).length) await T.update(thr, { where: { [this.foreignKey]: sv, [this.otherKey]: keep }, transaction: options.transaction, logging: options.logging });
        if (add.length) return T.bulkCreate(add.map((id) => Object.assign({}, thr, { [this.foreignKey]: sv, [this.otherKey]: id })), { validate: true, transaction: options.transaction, logging: options.logging });
        return undefined;
      }
      async addMultiple(instance, targets, options) { return this.add(instance, targets, options); }
      async add(instance, targets, options) {
        options = Object.assign({}, options); const T = this.through.model; const sv = instance.get(this.sourceKey);
        const ids = idsOf(this.target, targets); if (!ids.length) return undefined;
        const current = await this._throughRows(instance, options); const have = current.map((r) => r[this.otherKey]);
        const thr = options.through || {}; const add = ids.filter((x) => have.indexOf(x) === -1), keep = ids.filter((x) => have.indexOf(x) !== -1);
        if (keep.length && Object.keys(thr).length) await T.update(thr, { where: { [this.foreignKey]: sv, [this.otherKey]: keep }, transaction: options.transaction, logging: options.logging });
        if (add.length) return T.bulkCreate(add.map((id) => Object.assign({}, thr, { [this.foreignKey]: sv, [this.otherKey]: id })), { validate: true, transaction: options.transaction, logging: options.logging });
        return undefined;
      }
      async removeMultiple(instance, targets, options) { return this.remove(instance, targets, options); }
      async remove(instance, targets, options) {
        options = Object.assign({}, options);
        return this.through.model.destroy({ where: { [this.foreignKey]: instance.get(this.sourceKey), [this.otherKey]: idsOf(this.target, targets) }, transaction: options.transaction, logging: options.logging });
      }
      async create(instance, values, options) {
        options = Object.assign({}, options); const created = await this.target.create(values, options);
        await this.add(instance, created, { through: options.through, transaction: options.transaction, logging: options.logging }); return created;
      }
    }
    const seqEq = (seq, a, b) => seq.store.sameKey(a, b);
    Object.assign(Model, {
      hasOne(target, options) { checkModel(this, 'hasOne', target); return new HasOne(this, target, Object.assign({}, options)); },
      hasMany(target, options) { checkModel(this, 'hasMany', target); return new HasMany(this, target, Object.assign({}, options)); },
      belongsTo(target, options) { checkModel(this, 'belongsTo', target); return new BelongsTo(this, target, Object.assign({}, options)); },
      belongsToMany(target, options) { checkModel(this, 'belongsToMany', target); return new BelongsToMany(this, target, Object.assign({}, options)); }
    });
    ['HasMany', 'HasOne', 'BelongsTo', 'BelongsToMany'].forEach((n) => { void n; });

    /* ================================================================== DDL text and QueryInterface */
    function defaultSql(v, d) { return v !== undefined && v !== null && (typeof v === 'string' || typeof v === 'number' || typeof v === 'boolean') ? ' DEFAULT ' + escapeValue(v, d) : ''; }
    function refSql(d, c) {
      if (!c.references) return '';
      return ' REFERENCES ' + qi(d, refTableName(c.references.model)) + ' (' + qi(d, c.references.key || 'id') + ')' + (c.onDelete ? ' ON DELETE ' + c.onDelete.toUpperCase() : '') + (c.onUpdate ? ' ON UPDATE ' + c.onUpdate.toUpperCase() : '');
    }
    function createTableSql(d, t) {
      const pks = t.pk(); const parts = []; const tail = [];
      const uniq2 = t.uniques().filter((u) => u.name !== t.name + '_pkey');
      t.cols.forEach((c) => {
        let s = qi(d, c.name) + ' '; const type = c.type.toSql(d);
        if (d === 'sqlite') {
          if (c.autoIncrement && c.primaryKey && pks.length === 1) { parts.push(s + 'INTEGER PRIMARY KEY AUTOINCREMENT'); return; }
          s += type + (c.allowNull ? '' : ' NOT NULL') + (c.primaryKey && pks.length === 1 ? ' PRIMARY KEY' : '');
        } else if (d === 'postgres') {
          s += (c.autoIncrement ? (c.type.key === 'BIGINT' ? 'BIGSERIAL' : 'SERIAL') : type) + ' ' + (c.allowNull ? '' : 'NOT NULL');
          s = s.replace(/ $/, '');
        } else s += type + (c.allowNull ? '' : ' NOT NULL') + (c.autoIncrement ? ' auto_increment' : '');
        if (c.unique && uniq2.some((u) => u.fields.length === 1 && u.fields[0] === c.name)) s += ' UNIQUE';
        s += defaultSql(c.defaultValue, d);
        if (d !== 'mysql' && d !== 'mariadb') s += refSql(d, c); else if (c.references) tail.push('FOREIGN KEY (' + qi(d, c.name) + ')' + refSql(d, c));
        parts.push(s);
      });
      if (pks.length && !(d === 'sqlite' && pks.length === 1 && t.cols.get(pks[0]).autoIncrement) && (pks.length > 1 || d !== 'sqlite')) parts.push('PRIMARY KEY (' + pks.map((p) => qi(d, p)).join(', ') + ')');
      uniq2.filter((u) => u.fields.length > 1).forEach((u) => parts.push('UNIQUE (' + u.fields.map((f) => qi(d, f)).join(', ') + ')'));
      return 'CREATE TABLE IF NOT EXISTS ' + qi(d, t.name) + ' (' + parts.concat(tail).join(', ') + ')' + (d === 'mysql' || d === 'mariadb' ? ' ENGINE=InnoDB' : '') + ';';
    }
    function pseudoModel(seq, table) { return { name: table, sequelize: seq, rawAttributes: {}, associations: {}, options: {}, getTableName: () => table }; }
    const tnOf = (t) => (isObj(t) ? t.tableName : t);

    class QueryInterface {
      constructor(seq) { this.sequelize = seq; this.queryGenerator = { quoteIdentifier: (id) => qi(seq.dialect, id), escape: (v) => escapeValue(v, seq.dialect) }; }
      get _d() { return this.sequelize.dialect; }
      _table(name, options) { const s = this.sequelize; s._assertTx(options || {}); return s.store.table(tnOf(name)); }
      async createDatabase() { return undefined; }
      async dropDatabase() { return undefined; }
      async createSchema() { return undefined; }
      async dropSchema() { return undefined; }
      async showAllSchemas() { return []; }
      async createTable(name, attributes, options) {
        await tick(); const s = this.sequelize; name = tnOf(name); s._assertTx(options || {});
        const defs = {}; Object.keys(attributes).forEach((k) => { const a = attributes[k]; defs[k] = isTypeLike(a) ? { type: a } : a; });
        const ex = s.store.find(name);
        const tmp = new Table(name); Object.keys(defs).forEach((k) => tmp.cols.set(k, makeCol(k, defs[k])));
        s._exec(createTableSql(this._d, tmp), options);
        if (this._d === 'sqlite') s._exec('PRAGMA INDEX_LIST(' + qi(this._d, name) + ')', options);
        if (!ex) { s.store.tables.set(name, tmp); (options && options.uniqueKeys ? Object.keys(options.uniqueKeys).map((k) => options.uniqueKeys[k]) : []).forEach((u) => tmp.extraUniques.push({ name: name + '_' + u.fields.join('_') + '_uk', fields: u.fields })); }
        return undefined;
      }
      async dropTable(name, options) { await tick(); this.sequelize._dropTable(tnOf(name), options || {}); return undefined; }
      async dropAllTables(options) { await tick(); Array.from(this.sequelize.store.tables.keys()).forEach((n) => this.sequelize._dropTable(n, options || {})); return undefined; }
      async renameTable(a, b, options) {
        await tick(); const t = this._table(a, options); this.sequelize._exec('ALTER TABLE ' + qi(this._d, t.name) + ' RENAME TO ' + qi(this._d, b) + ';', options);
        this.sequelize.store.tables.delete(t.name); t.name = b; this.sequelize.store.tables.set(b, t); return undefined;
      }
      async showAllTables(options) { await tick(); this.sequelize._exec(this._d === 'sqlite' ? "SELECT name FROM `sqlite_master` WHERE type='table' and name!='sqlite_sequence';" : this._d === 'postgres' ? "SELECT table_name FROM information_schema.tables WHERE table_schema = 'public' AND table_type LIKE '%TABLE' AND table_name != 'spatial_ref_sys';" : 'SHOW TABLES;', options); return Array.from(this.sequelize.store.tables.keys()); }
      async tableExists(name, options) { await tick(); return !!this.sequelize.store.find(tnOf(name)); }
      async describeTable(name, options) {
        await tick(); const s = this.sequelize; const n = tnOf(name); const t = s.store.find(n);
        s._exec(this._d === 'sqlite' ? 'PRAGMA TABLE_INFO(' + qi(this._d, n) + ');' : this._d === 'postgres' ? 'SELECT pk.constraint_type as "Constraint", c.column_name as "Field", c.column_default as "Default", c.is_nullable as "Null" FROM information_schema.columns c WHERE c.table_name = ' + escapeValue(n, this._d) + ';' : 'SHOW FULL COLUMNS FROM ' + qi(this._d, n) + ';', options);
        if (!t) throw new Error('No description found for "' + n + '" table. Check the table name and schema; remember, they _are_ case sensitive.');
        const out = {};
        t.cols.forEach((c) => { out[c.name] = { type: c.type.toSql(this._d).toUpperCase(), allowNull: c.allowNull, defaultValue: c.defaultValue === undefined || typeof c.defaultValue === 'function' || isTypeRef(c.defaultValue, 'NOW') || isTypeRef(c.defaultValue, 'UUIDV4') ? (this._d === 'sqlite' ? null : undefined) : c.defaultValue, primaryKey: c.primaryKey, autoIncrement: c.autoIncrement, comment: c.comment === undefined ? null : c.comment }; });
        return out;
      }
      async addColumn(table, key, attribute, options) {
        await tick(); const t = this._table(table, options); const def = isTypeLike(attribute) ? { type: attribute } : attribute; const col = makeCol(key, def);
        this.sequelize._exec('ALTER TABLE ' + qi(this._d, t.name) + ' ADD ' + qi(this._d, key) + ' ' + col.type.toSql(this._d) + (col.allowNull ? '' : ' NOT NULL') + defaultSql(col.defaultValue, this._d) + refSql(this._d, col) + ';', options);
        if (t.cols.has(key)) throw new DatabaseError(mkParent(this._d === 'sqlite' ? 'SQLITE_ERROR: duplicate column name: ' + key : 'column "' + key + '" of relation "' + t.name + '" already exists', { sql: this.sequelize._sql }));
        if (!col.allowNull && col.defaultValue === undefined && t.rows.length) throw new DatabaseError(mkParent('SQLITE_ERROR: Cannot add a NOT NULL column with default value NULL', { sql: this.sequelize._sql }));
        t.cols.set(key, col); t.rows.forEach((r) => { const dv = resolveDefault(col.defaultValue); r[key] = dv === undefined ? null : dv; });
        return undefined;
      }
      async removeColumn(table, attr, options) {
        await tick(); const t = this._table(table, options); this.sequelize._exec('ALTER TABLE ' + qi(this._d, t.name) + ' DROP COLUMN ' + qi(this._d, attr) + ';', options);
        if (!t.cols.has(attr)) throw new DatabaseError(mkParent(this._d === 'sqlite' ? 'SQLITE_ERROR: no such column: "' + attr + '"' : 'column "' + attr + '" of relation "' + t.name + '" does not exist', { sql: this.sequelize._sql }));
        t.cols.delete(attr); t.rows.forEach((r) => { delete r[attr]; }); return undefined;
      }
      async changeColumn(table, attr, def, options) {
        await tick(); const t = this._table(table, options); const col = makeCol(attr, isTypeLike(def) ? { type: def } : def);
        this.sequelize._exec('ALTER TABLE ' + qi(this._d, t.name) + (this._d === 'postgres' ? ' ALTER COLUMN ' + qi(this._d, attr) + ' TYPE ' + col.type.toSql(this._d) : ' CHANGE ' + qi(this._d, attr) + ' ' + qi(this._d, attr) + ' ' + col.type.toSql(this._d) + (col.allowNull ? '' : ' NOT NULL')) + ';', options);
        if (!t.cols.has(attr)) throw new DatabaseError(mkParent('SQLITE_ERROR: no such column: ' + attr, { sql: this.sequelize._sql }));
        t.cols.set(attr, col); t.rows.forEach((r) => { r[attr] = this.sequelize.store.coerce(col, r[attr]); }); return undefined;
      }
      async renameColumn(table, from, to, options) {
        await tick(); const t = this._table(table, options); this.sequelize._exec('ALTER TABLE ' + qi(this._d, t.name) + ' RENAME COLUMN ' + qi(this._d, from) + ' TO ' + qi(this._d, to) + ';', options);
        if (!t.cols.has(from)) throw new DatabaseError(mkParent('SQLITE_ERROR: no such column: ' + from, { sql: this.sequelize._sql }));
        const entries = Array.from(t.cols.entries()); t.cols = new Map(entries.map((e) => (e[0] === from ? [to, Object.assign({}, e[1], { name: to })] : e)));
        t.rows.forEach((r) => { r[to] = r[from]; delete r[from]; }); return undefined;
      }
      async addIndex(table, attributes, options, rawTablename) {
        await tick(); if (!Array.isArray(attributes)) { rawTablename = options; options = attributes; attributes = options.fields; }
        options = Object.assign({}, options); const t = this._table(table, options);
        const fields = attributes.map((f) => (isStr(f) ? f : f.attribute || f.name));
        const name = options.name || underscore(t.name + '_' + fields.join('_'));
        this.sequelize._exec('CREATE ' + (options.unique ? 'UNIQUE ' : '') + 'INDEX ' + qi(this._d, name) + ' ON ' + qi(this._d, t.name) + ' (' + fields.map((f) => qi(this._d, f)).join(', ') + ');', options);
        fields.forEach((f) => { if (!t.cols.has(f)) throw new DatabaseError(mkParent(this._d === 'sqlite' ? 'SQLITE_ERROR: no such column: ' + f : 'column "' + f + '" does not exist', { sql: this.sequelize._sql })); });
        if (t.indexes.some((i) => i.name === name)) return undefined;
        if (options.unique) { const dupe = t.rows.find((r, i) => t.rows.some((o, j) => j < i && fields.every((f) => r[f] !== null && this.sequelize.store.sameKey(r[f], o[f])))); if (dupe) throw dbError(this._d, 'unique', { table: t.name, cols: fields, vals: fields.map((f) => dupe[f]), name }, this.sequelize._sql); t.extraUniques.push({ name, fields }); }
        t.indexes.push({ name, fields, unique: !!options.unique }); return undefined;
      }
      async removeIndex(table, nameOrAttrs, options) {
        await tick(); const t = this._table(table, options); const name = Array.isArray(nameOrAttrs) ? underscore(t.name + '_' + nameOrAttrs.join('_')) : nameOrAttrs;
        this.sequelize._exec(this._d === 'mysql' || this._d === 'mariadb' ? 'DROP INDEX ' + qi(this._d, name) + ' ON ' + qi(this._d, t.name) : 'DROP INDEX IF EXISTS ' + qi(this._d, name) + ';', options);
        t.indexes = t.indexes.filter((i) => i.name !== name); t.extraUniques = t.extraUniques.filter((u) => u.name !== name); return undefined;
      }
      async showIndex(table, options) {
        await tick(); const t = this._table(table, options); this.sequelize._exec('PRAGMA INDEX_LIST(' + qi(this._d, t.name) + ')', options);
        return t.indexes.map((i) => ({ primary: false, fields: i.fields.map((f) => ({ attribute: f, length: undefined, order: undefined })), name: i.name, tableName: t.name, unique: !!i.unique, type: '' }));
      }
      async addConstraint(table, options) {
        await tick(); const t = this._table(table, options); const type = String(options.type).toLowerCase(); const fields = options.fields || [];
        const name = options.name || t.name + '_' + fields.join('_') + '_' + (type === 'unique' ? 'uk' : type === 'foreign key' ? 'fk' : type === 'primary key' ? 'pk' : type);
        this.sequelize._exec('ALTER TABLE ' + qi(this._d, t.name) + ' ADD CONSTRAINT ' + qi(this._d, name) + ' ' + type.toUpperCase() + ' (' + fields.map((f) => qi(this._d, f)).join(', ') + ')' + (type === 'foreign key' ? ' REFERENCES ' + qi(this._d, options.references.table) + ' (' + qi(this._d, options.references.field) + ')' : '') + ';', options);
        if (type === 'unique') t.extraUniques.push({ name, fields });
        else if (type === 'primary key') fields.forEach((f) => { const c = t.cols.get(f); if (c) { c.primaryKey = true; c.allowNull = false; } });
        else if (type === 'foreign key') { const c = t.cols.get(fields[0]); if (c) { c.references = { model: options.references.table, key: options.references.field }; c.onDelete = options.onDelete; c.onUpdate = options.onUpdate; c.fkName = name; } }
        return undefined;
      }
      async removeConstraint(table, name, options) {
        await tick(); const t = this._table(table, options); this.sequelize._exec('ALTER TABLE ' + qi(this._d, t.name) + ' DROP CONSTRAINT ' + qi(this._d, name) + ';', options);
        t.extraUniques = t.extraUniques.filter((u) => u.name !== name); t.cols.forEach((c) => { if (c.fkName === name) { c.references = null; } }); return undefined;
      }
      async bulkInsert(table, records, options) {
        await tick(); options = Object.assign({}, options); const t = this._table(table, options); const d = this._d; if (!records.length) return undefined;
        const cols = []; records.forEach((r) => Object.keys(r).forEach((k) => { if (cols.indexOf(k) === -1) cols.push(k); }));
        this.sequelize._exec('INSERT INTO ' + qi(d, t.name) + ' (' + cols.map((c) => qi(d, c)).join(',') + ') VALUES ' + records.map((r) => '(' + cols.map((c) => escapeValue(r[c] === undefined ? null : r[c], d)).join(',') + ')').join(',') + (d === 'postgres' ? ' RETURNING *' : '') + ';', options);
        const snap = this.sequelize.store.snapshot();
        try { records.forEach((r) => this.sequelize.store.insert(t, r)); } catch (e) { this.sequelize.store.restore(snap); throw e; }
        return undefined;
      }
      async bulkDelete(table, where, options) {
        await tick(); const t = this._table(table, options); const M = pseudoModel(this.sequelize, t.name); const w = parseWhere(where, M); const runner = new SqlRunner(this.sequelize);
        this.sequelize._exec('DELETE FROM ' + qi(this._d, t.name) + (w ? ' WHERE ' + renderTree(w, { d: this._d, alias: null, field: mkFieldResolver(M) }, false) : ''), options);
        const rows = t.rows.filter((r) => !w || evalTree(w, makeRc(M, t, r, runner, this._d)) === true); this.sequelize.store.remove(t, rows); return undefined;
      }
      async bulkUpdate(table, values, where, options) {
        await tick(); const t = this._table(table, options); const M = pseudoModel(this.sequelize, t.name); const w = parseWhere(where, M); const runner = new SqlRunner(this.sequelize);
        this.sequelize._exec('UPDATE ' + qi(this._d, t.name) + ' SET ' + Object.keys(values).map((k) => qi(this._d, k) + '=' + escapeValue(values[k], this._d)).join(',') + (w ? ' WHERE ' + renderTree(w, { d: this._d, alias: null, field: mkFieldResolver(M) }, false) : ''), options);
        const rows = t.rows.filter((r) => !w || evalTree(w, makeRc(M, t, r, runner, this._d)) === true); this.sequelize.store.update(t, rows, values); return undefined;
      }
      async rawSelect(table, options, attribute) { const rows = await this.sequelize.query('SELECT ' + attribute + ' FROM ' + qi(this._d, tnOf(table)), Object.assign({ type: 'SELECT' }, options)); return rows[0] ? rows[0][attribute] : null; }
      async select(model, table, options) { return (model || pseudoModel(this.sequelize, tnOf(table))).findAll ? model.findAll(options) : []; }
      async getForeignKeyReferencesForTable(table, options) { const t = this._table(table, options); return t.fks().map((f) => ({ tableName: t.name, columnName: f.col, referencedTableName: f.table, referencedColumnName: f.key })); }
      async truncate(table, options) { await tick(); const t = this._table(table, options); this.sequelize._exec(this._d === 'sqlite' ? 'DELETE FROM ' + qi(this._d, t.name) : 'TRUNCATE ' + qi(this._d, t.name), options); this.sequelize.store.remove(t, t.rows.slice()); return undefined; }
      async dropAllEnums() { return undefined; }
    }

    /* ================================================================== Transaction */
    const LOCK = { UPDATE: 'UPDATE', SHARE: 'SHARE', KEY_SHARE: 'KEY SHARE', NO_KEY_UPDATE: 'NO KEY UPDATE' };
    class Transaction {
      constructor(seq, options) {
        this.sequelize = seq; this._afterCommitHooks = []; this.savepoints = [];
        this.options = Object.assign({ type: seq.options.transactionType, isolationLevel: seq.options.isolationLevel, readOnly: false }, options);
        this.parent = this.options.transaction || null;
        if (this.parent) { this.id = this.parent.id; this.parent.savepoints.push(this); this.name = this.id + '-sp-' + this.parent.savepoints.length; } else { this.id = this.name = uuid4(); }
        this._snap = seq.store.snapshot(); this.finished = undefined;
      }
      get LOCK() { return LOCK; }
      _check(action) {
        if (this.finished) throw new Error('Transaction cannot be ' + (action === 'commit' ? 'committed' : 'rolled back') + ' because it has been finished with state: ' + this.finished);
      }
      async commit() {
        await tick(); this._check('commit'); const d = this.sequelize.dialect;
        this.sequelize._log(this.parent ? 'RELEASE SAVEPOINT ' + qi(d, this.name) + ';' : 'COMMIT;', { transaction: this.parent ? this.parent : this });
        this.finished = 'commit';
        for (const fn of this._afterCommitHooks) await fn.apply(this, [this]);
        return undefined;
      }
      async rollback() {
        await tick(); this._check('rollback'); const d = this.sequelize.dialect;
        this.sequelize._log(this.parent ? 'ROLLBACK TO SAVEPOINT ' + qi(d, this.name) + ';' : 'ROLLBACK;', { transaction: this.parent ? this.parent : this });
        this.finished = 'rollback'; this.sequelize.store.restore(this._snap);
        return undefined;
      }
      afterCommit(fn) { if (!isFn(fn)) throw new Error('"fn" must be a function'); this._afterCommitHooks.push(fn); }
    }
    Transaction.LOCK = LOCK;
    Transaction.ISOLATION_LEVELS = { READ_UNCOMMITTED: 'READ UNCOMMITTED', READ_COMMITTED: 'READ COMMITTED', REPEATABLE_READ: 'REPEATABLE READ', SERIALIZABLE: 'SERIALIZABLE' };
    Transaction.TYPES = { DEFERRED: 'DEFERRED', IMMEDIATE: 'IMMEDIATE', EXCLUSIVE: 'EXCLUSIVE' };
    const QueryTypes = { SELECT: 'SELECT', INSERT: 'INSERT', UPDATE: 'UPDATE', BULKUPDATE: 'BULKUPDATE', BULKDELETE: 'BULKDELETE', DELETE: 'DELETE', UPSERT: 'UPSERT', VERSION: 'VERSION', SHOWTABLES: 'SHOWTABLES', SHOWINDEXES: 'SHOWINDEXES', DESCRIBE: 'DESCRIBE', RAW: 'RAW', FOREIGNKEYS: 'FOREIGNKEYS', SHOWCONSTRAINTS: 'SHOWCONSTRAINTS' };

    /* ================================================================== Sequelize */
    const DIALECT_ALIAS = { postgresql: 'postgres', pg: 'postgres', mariadb: 'mariadb' };
    function parseUrl(url) {
      const m = /^([a-z0-9+]+):(.*)$/i.exec(url);
      if (!m) throw new Error('Invalid connection string: ' + url);
      const dialect = DIALECT_ALIAS[m[1].toLowerCase()] || m[1].toLowerCase(); const rest = m[2];
      if (dialect === 'sqlite') return { dialect, storage: rest.replace(/^\/\//, '') || ':memory:' };
      const u = /^\/\/(?:([^:@/]*)(?::([^@/]*))?@)?([^:/?]*)(?::(\d+))?(?:\/([^?]*))?/.exec(rest) || [];
      return { dialect, username: u[1] ? decodeURIComponent(u[1]) : undefined, password: u[2] ? decodeURIComponent(u[2]) : undefined, host: u[3] || undefined, port: u[4] ? +u[4] : undefined, database: u[5] || undefined };
    }
    class Sequelize {
      constructor(database, username, password, options) {
        let config = {};
        if (arguments.length === 1 && isPlain(database)) { options = database; config = { database: options.database, username: options.username, password: options.password }; }
        else if ((arguments.length === 1 && isStr(database)) || (arguments.length === 2 && isPlain(username))) {
          const p = parseUrl(database); options = Object.assign({}, username, { dialect: p.dialect, storage: p.storage || (username && username.storage), host: p.host, port: p.port });
          config = { database: p.database, username: p.username, password: p.password };
        } else { options = Object.assign({}, options); config = { database, username, password }; }
        options = options || {};
        const o = Object.assign({ dialect: null, host: 'localhost', protocol: 'tcp', define: {}, query: {}, sync: {}, timezone: '+00:00', standardConformingStrings: true, logging: undefined, omitNull: false, native: false, replication: false, pool: {}, quoteIdentifiers: true, hooks: {}, transactionType: 'DEFERRED', isolationLevel: null, typeValidation: false, benchmark: false, logQueryParameters: false }, options);
        if (!o.dialect) throw new Error('Dialect needs to be explicitly supplied as of v4.0.0');
        o.dialect = DIALECT_ALIAS[o.dialect] || o.dialect;
        if (['sqlite', 'postgres', 'mysql', 'mariadb', 'mssql', 'db2', 'snowflake', 'oracle'].indexOf(o.dialect) === -1) throw new Error('The dialect ' + o.dialect + ' is not supported. Supported dialects: mariadb, mssql, mysql, oracle, postgres, sqlite, db2 and snowflake.');
        this.options = o; this.dialect = o.dialect === 'mariadb' ? 'mysql' : o.dialect;
        this.config = { database: config.database || o.database, username: config.username || o.username, password: config.password || o.password || null, host: o.host, port: o.port, pool: o.pool, protocol: o.protocol, native: o.native, ssl: o.ssl, replication: o.replication, dialectModule: o.dialectModule, dialectOptions: o.dialectOptions };
        this.models = {}; this.store = new Store(this); this._hooks = normHooks(o.hooks); this._sql = ''; this.closed = false; this._qi = null;
        Object.defineProperty(this, 'store', { enumerable: false, writable: true, value: this.store });
        Object.defineProperty(this, '_qi', { enumerable: false, writable: true, value: null });
        if (this.dialect === 'sqlite') this.options.storage = o.storage || ':memory:';
      }
      get modelManager() { return { models: Object.keys(this.models).map((k) => this.models[k]), getModel: (n) => this.models[n], addModel: (m) => { this.models[m.name] = m; }, removeModel: (m) => { delete this.models[m.name]; } }; }
      getDialect() { return this.options.dialect; }
      getDatabaseName() { return this.config.database; }
      getQueryInterface() { if (!this._qi) this._qi = new QueryInterface(this); return this._qi; }
      get queryInterface() { return this.getQueryInterface(); }
      isDefined(name) { return hasOwn(this.models, name); }
      model(name) { if (!this.isDefined(name)) throw new Error(name + ' has not been defined'); return this.models[name]; }
      define(name, attributes, options) {
        options = Object.assign({}, options); options.modelName = name; options.sequelize = this;
        const M = class extends Model {}; Object.defineProperty(M, 'name', { value: name, configurable: true });
        M.init(attributes, options); return M;
      }
      escape(v) { return escapeValue(v, this.dialect); }
      /* ---- internals used by Model / QueryInterface ---- */
      _assertTx(options) {
        if (this.closed) throw new Error('ConnectionManager.getConnection was called after the connection manager was closed!');
        const t = options && options.transaction;
        if (t && t.finished && !(options && options.completesTransaction)) { const e = new Error(t.finished + ' has been called on this transaction(' + t.id + "), you can no longer use it. (The rejected query is attached as the 'sql' property of this error)"); e.sql = this._sql; throw e; }
      }
      _log(sql, options) {
        let logging = options && options.logging !== undefined ? options.logging : this.options.logging;
        if (logging === false || logging === null) return;
        if (logging === true || logging === undefined) logging = (m) => console.log(m);
        const id = options && options.transaction ? options.transaction.id : 'default';
        logging('Executing (' + id + '): ' + sql);
      }
      _exec(sql, options) { this._assertTx(options); this._sql = sql; this._log(sql, options); }
      _syncModel(M, options) {
        const d = this.dialect; const name = M.getTableName();
        const defs = {}; Object.keys(M.tableAttributes).forEach((a) => { const def = M.tableAttributes[a]; defs[def.field] = Object.assign({}, def); });
        let t = this.store.find(name); const tmp = new Table(name); Object.keys(defs).forEach((k) => tmp.cols.set(k, makeCol(k, defs[k])));
        const idxs = (M.options.indexes || []).map((ix) => ({ name: ix.name || underscore(name + '_' + ix.fields.join('_')), fields: ix.fields.map((f) => colName(M, f)), unique: !!ix.unique }));
        idxs.forEach((ix) => { if (ix.unique) tmp.extraUniques.push({ name: ix.name, fields: ix.fields }); });
        this._exec(createTableSql(d, tmp), options);
        if (d === 'sqlite') this._exec('PRAGMA INDEX_LIST(' + qi(d, name) + ')', options);
        if (!t) { tmp.indexes = idxs; this.store.tables.set(name, tmp); t = tmp; }
        else if (options.alter) {
          this._exec('ALTER TABLE ' + qi(d, name) + ' /* alter */;', options);
          tmp.cols.forEach((c, k) => { if (!t.cols.has(k)) t.rows.forEach((r) => { const dv = resolveDefault(c.defaultValue); r[k] = dv === undefined ? null : dv; }); });
          Array.from(t.cols.keys()).forEach((k) => { if (!tmp.cols.has(k)) t.rows.forEach((r) => { delete r[k]; }); });
          t.cols = tmp.cols; t.extraUniques = tmp.extraUniques; t.indexes = idxs;
        }
        idxs.forEach((ix) => { if (!tmp.indexes.length || tmp === t || true) this._exec('CREATE ' + (ix.unique ? 'UNIQUE ' : '') + 'INDEX ' + qi(d, ix.name) + ' ON ' + qi(d, name) + ' (' + ix.fields.map((f) => qi(d, f)).join(', ') + ');', options); });
      }
      _dropTable(name, options) {
        const d = this.dialect; this._exec('DROP TABLE IF EXISTS ' + qi(d, name) + (d === 'postgres' ? ' CASCADE' : '') + ';', options);
        const t = this.store.find(name); if (t) this.store.tables.delete(t.name);
      }
      _sortedModels() {
        const models = Object.keys(this.models).map((k) => this.models[k]); const byTable = {}; models.forEach((m) => { byTable[m.getTableName()] = m; });
        const deps = new Map(); models.forEach((m) => { const s = new Set(); Object.keys(m.rawAttributes).forEach((a) => { const r = m.rawAttributes[a].references; if (r) { const tn = refTableName(r.model); if (tn !== m.getTableName() && byTable[tn]) s.add(byTable[tn]); } }); deps.set(m, s); });
        const out = []; const done = new Set(); const visiting = new Set();
        const visit = (m) => { if (done.has(m) || visiting.has(m)) return; visiting.add(m); deps.get(m).forEach(visit); visiting.delete(m); done.add(m); out.push(m); };
        models.forEach(visit); return out;
      }
      /* ---- schema ---- */
      async sync(options) {
        await tick(); options = Object.assign({}, this.options.sync, options);
        if (options.match && !options.match.test(this.config.database || '')) throw new Error('Database "' + this.config.database + '" does not match sync match parameter "' + options.match + '"');
        if (options.hooks !== false) await this.runHooks('beforeBulkSync', options);
        if (options.force) await this.drop(options);
        const models = this._sortedModels();
        for (const m of models) await m.sync(Object.assign({}, options, { force: false }));
        if (options.hooks !== false) await this.runHooks('afterBulkSync', options);
        return this;
      }
      async drop(options) {
        await tick(); const models = this._sortedModels().reverse();
        for (const m of models) await m.drop(options); return undefined;
      }
      async truncate(options) { for (const m of this._sortedModels().reverse()) await m.destroy(Object.assign({}, options, { truncate: true })); return undefined; }
      async authenticate(options) { await tick(); this._exec('SELECT 1+1 AS result', options); return undefined; }
      async validate(options) { return this.authenticate(options); }
      async databaseVersion() { return this.dialect === 'sqlite' ? '3.44.0' : this.dialect === 'postgres' ? '15.4' : '8.0.35'; }
      async close() { await tick(); this.closed = true; return undefined; }
      /* ---- transactions ---- */
      async transaction(options, autoCallback) {
        if (isFn(options)) { autoCallback = options; options = undefined; }
        await tick();
        const t = new Transaction(this, options);
        const d = this.dialect;
        this._assertTx(options);
        this._log(t.parent ? 'SAVEPOINT ' + qi(d, t.name) + ';' : (d === 'sqlite' ? 'BEGIN ' + (t.options.type || 'DEFERRED') + ' TRANSACTION;' : 'START TRANSACTION;'), { logging: options && options.logging, transaction: t.parent ? t.parent : undefined });
        if (!autoCallback) return t;
        let result;
        try { result = await autoCallback(t); }
        catch (err) { if (!t.finished) { try { await t.rollback(); } catch (e) { /* ignore */ } } throw err; }
        if (!t.finished) await t.commit();
        return result;
      }
      /* ---- raw SQL ---- */
      async query(sql, options) {
        await tick();
        if (isPlain(sql)) { options = Object.assign({}, options, { bind: sql.bind || (options && options.bind), replacements: sql.values || (options && options.replacements) }); sql = sql.query; }
        options = Object.assign({}, this.options.query, options);
        if (sql instanceof Literal) sql = sql.val;
        if (!isStr(sql)) throw new Error('Sequelize.query requires a string of SQL');
        sql = sql.trim(); this._assertTx(options);
        const parser = new SqlParser(sql, { replacements: options.replacements, bind: options.bind, dialect: this.dialect });
        let st;
        try { st = parser.parseStatement(); } catch (e) { this._exec(sql, options); throw e; }
        this._exec(parser.finalSql(), options);
        const res = new SqlRunner(this).run(st);
        return this._shape(res, options);
      }
      _shape(res, options) {
        const d = this.dialect; const type = options.type || QueryTypes.RAW;
        if (res.kind === 'select') {
          let rows = res.rows;
          if (options.model) {
            const M = options.model;
            rows = rows.map((r) => { const v = {}; Object.keys(r).forEach((c) => { const a = M.fieldRawAttributesMap[c]; v[a ? a.fieldName : c] = r[c]; }); return M.build(v, { isNewRecord: false, raw: true }); });
          } else {
            rows = rows.map((r) => { const o = {}; Object.keys(r).forEach((k) => { let v = r[k]; if (d === 'sqlite' && v instanceof Date) v = fmtDate(v, d); else if ((d === 'sqlite' || d === 'mysql') && typeof v === 'boolean') v = v ? 1 : 0; else if (d === 'sqlite' && isObj(v) && !(v instanceof Date) && !ArrayBuffer.isView(v)) v = JSON.stringify(v); o[k] = v; }); return o; });
            if (options.nest) rows = rows.map(nestObject);
          }
          if (type === QueryTypes.SELECT || options.model) return options.plain ? (rows.length ? rows[0] : null) : rows;
          if (type === QueryTypes.RAW) return options.plain ? (rows.length ? rows[0] : null) : [rows, d === 'postgres' ? { command: 'SELECT', rowCount: rows.length, rows } : rows];
          return rows;
        }
        const n = res.changes || 0;
        const meta = d === 'sqlite' ? { changes: n, lastID: res.lastID } : d === 'postgres' ? { command: res.kind.toUpperCase(), rowCount: n } : { affectedRows: n, insertId: res.lastID || 0 };
        if (res.kind === 'insert') { if (type === QueryTypes.INSERT || type === QueryTypes.RAW) return d === 'postgres' ? [[], n] : [res.lastID, n]; return [res.lastID, n]; }
        if (res.kind === 'update') { if (type === QueryTypes.UPDATE) return [undefined, n]; if (type === QueryTypes.BULKUPDATE) return n; return [[], meta]; }
        if (res.kind === 'delete') { if (type === QueryTypes.DELETE || type === QueryTypes.BULKDELETE) return n; return [[], meta]; }
        return type === QueryTypes.RAW ? [[], {}] : undefined;
      }
      /* ---- hooks ---- */
      addHook(type, name, fn) { addHookTo(this, type, name, fn); return this; }
      removeHook(type, name) { removeHookFrom(this, type, name); return this; }
      hasHook(type) { return !!(this._hooks[type] && this._hooks[type].length); }
      async runHooks(type, ...args) { for (const fn of hookFns(this, type)) await fn.apply(this, args); }
      fn(...a) { return fnHelper(...a); } col(...a) { return colHelper(...a); } literal(v) { return literalHelper(v); } where(a, b, c) { return whereHelper(a, b, c); } cast(v, t) { return castHelper(v, t); }
      random() { return fnHelper(this.dialect === 'mysql' ? 'RAND' : 'RANDOM'); }
      static useCLS() { return Sequelize; }
      static useInflection() { return undefined; }
      static and(...a) { return { [Op.and]: a }; }
      static or(...a) { return { [Op.or]: a }; }
      static json(c, v) { return new Json(c, v); }
      static random() { return fnHelper('RANDOM'); }
    }
    HOOKS.forEach((type) => { Sequelize.prototype[type] = function (name, fn) { return this.addHook(type, name, fn); }; });
    Object.defineProperty(Sequelize.prototype, 'Sequelize', { value: Sequelize, writable: true, configurable: true });
    Object.keys(DataTypes).forEach((k) => { Sequelize[k] = DataTypes[k]; });
    const utilsExport = { camelize, underscore, pluralize, singularize, uppercaseFirst: upperFirst, lowercaseFirst: lowerFirst, now: () => new Date(), toDefaultValue: resolveDefault, cloneDeep: clone, isPrimitive: (v) => !isObj(v) && !isFn(v), isPlainObject: isPlain, Fn, Col, Literal, Where, Cast, SequelizeMethod, Json, canTreatArrayAsAnd: () => true };
    Object.assign(Sequelize, {
      Sequelize, version: '6.37.3', DataTypes, Op, Model, Transaction, QueryTypes, Association, HasMany, HasOne, BelongsTo, BelongsToMany, QueryInterface, Validator: V, Utils: utilsExport, Deferrable: { INITIALLY_DEFERRED: 'INITIALLY DEFERRED', INITIALLY_IMMEDIATE: 'INITIALLY IMMEDIATE', NOT: 'NOT DEFERRABLE' },
      fn: fnHelper, col: colHelper, literal: literalHelper, asIs: literalHelper, where: whereHelper, condition: whereHelper, cast: castHelper,
      Fn, Col, Literal, Where, Cast, Json, SequelizeMethod, TableHints: {}, IndexHints: {}, ABSTRACT: DataType, Promise
    });
    Object.keys(Errors).forEach((k) => { Sequelize[k] = Errors[k]; });
    Sequelize.default = Sequelize;
    Sequelize.sequelize = undefined; delete Sequelize.sequelize;
    module.exports = Sequelize;
  });
})(typeof globalThis !== 'undefined' ? globalThis : typeof self !== 'undefined' ? self : this);
