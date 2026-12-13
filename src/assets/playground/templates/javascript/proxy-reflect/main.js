// Proxy and Reflect
// Scenario: a settings object for a plant-watering gadget. We want validation, defaults and an audit log
// without touching the code that uses the settings.

// 1. The smallest Proxy: forward everything, but spy on reads
const raw = { intervalHours: 12, litres: 0.5 };
const spy = new Proxy(raw, {
  get(target, key, receiver) {
    console.log(`  [get] ${String(key)}`);
    return Reflect.get(target, key, receiver);
  },
});
console.log('litres =', spy.litres);

// 2. Validation in the set trap. Return true on success; in strict code a falsy return throws.
function validated(target, rules) {
  return new Proxy(target, {
    set(obj, key, value, receiver) {
      const rule = rules[key];
      if (rule && !rule.check(value)) throw new RangeError(`${String(key)} ${rule.message} (got ${JSON.stringify(value)})`);
      return Reflect.set(obj, key, value, receiver);
    },
  });
}
const settings = validated({ intervalHours: 12, litres: 0.5 }, {
  intervalHours: { check: (v) => Number.isInteger(v) && v >= 1 && v <= 72, message: 'must be a whole number from 1 to 72' },
  litres: { check: (v) => typeof v === 'number' && v > 0 && v <= 2, message: 'must be above 0 and at most 2' },
});
settings.intervalHours = 24;
console.log(settings.intervalHours);
for (const bad of [[ 'litres', 5 ], [ 'intervalHours', 'daily' ]]) {
  try { settings[bad[0]] = bad[1]; } catch (e) { console.log(e.name + ': ' + e.message); }
}

// 3. Defaults and friendlier errors for missing keys (a typo catcher)
const strict = (target) => new Proxy(target, {
  get(obj, key, receiver) {
    if (typeof key === 'symbol' || key in obj) return Reflect.get(obj, key, receiver);
    throw new ReferenceError(`No setting called "${key}". Known: ${Object.keys(obj).join(', ')}`);
  },
});
const cfg = strict({ mode: 'eco', pump: 'A' });
console.log(cfg.mode);
try { cfg.mdoe; } catch (e) { console.log(e.message); }

// 4. Change log with has / deleteProperty traps too
const auditLog = [];
const audited = new Proxy({ mode: 'eco' }, {
  set(obj, key, value) { auditLog.push(`set ${key}=${value}`); obj[key] = value; return true; },
  deleteProperty(obj, key) { auditLog.push(`delete ${key}`); return delete obj[key]; },
  has(obj, key) { return !key.startsWith('_') && key in obj; },    // hide "private" keys from `in`
  ownKeys(obj) { return Reflect.ownKeys(obj).filter((k) => typeof k !== 'string' || !k.startsWith('_')); },
});
audited.mode = 'boost';
audited._calibration = 0.93;
audited.pump = 'B';
delete audited.pump;
console.log(auditLog);
console.log('_calibration' in audited, 'mode' in audited, Object.keys(audited));

// 5. Array with negative indexes
const negativeIndex = (arr) => new Proxy(arr, {
  get(a, key, receiver) {
    const i = typeof key === 'string' && /^-\d+$/.test(key) ? a.length + Number(key) : key;
    return Reflect.get(a, i, receiver);
  },
});
const days = negativeIndex(['Mon', 'Tue', 'Wed', 'Thu']);
console.log(days[-1], days[-2], days[0], days.length);

// 6. Function proxy: wrap calls (timing, counting, argument checks)
let calls = 0;
const counted = new Proxy((litres) => `pumped ${litres}L`, {
  apply(fn, thisArg, args) { calls++; return Reflect.apply(fn, thisArg, args) + ` (call ${calls})`; },
});
console.log(counted(1), '|', counted(2));

// 7. Revocable proxy: hand out access and take it back
const { proxy: guestView, revoke } = Proxy.revocable({ wifi: 'garden-net' }, {});
console.log(guestView.wifi);
revoke();
try { guestView.wifi; } catch (e) { console.log(e.name + ':', e.message); }

// 8. Reflect gives each trap an "ordinary behaviour" function
console.log(Reflect.has({ a: 1 }, 'a'), Reflect.ownKeys({ a: 1, [Symbol('s')]: 2 }), Reflect.getPrototypeOf([]) === Array.prototype);
console.log(Reflect.defineProperty(Object.freeze({}), 'x', { value: 1 }));   // false, instead of throwing

// 9. Pitfall: a proxy is not the same object as its target
console.log(spy === raw, JSON.stringify(spy));
