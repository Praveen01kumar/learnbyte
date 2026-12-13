// The util module: parcel tracking with callbacks, promises, inspect and argument parsing.

const util = require('util');

// ---- 1. promisify: turn an old callback API into a promise --------------------------
// Node's convention: the callback comes LAST and receives (error, result).
function lookupParcel(id, callback) {
  setTimeout(() => {
    if (!id.startsWith('PK')) return callback(new Error(`Bad parcel id: ${id}`));
    callback(null, { id, city: 'Jaipur', status: 'out for delivery' });
  }, 10);
}

const lookupParcelAsync = util.promisify(lookupParcel);

// ---- 2. inspect: how console.log decides what to print ------------------------------
const shipment = {
  id: 'PK1001',
  route: { from: 'Delhi', via: { hub: 'Jaipur', dock: { bay: 4 } }, to: 'Udaipur' },
  scans: ['picked', 'sorted', 'loaded'],
};
console.log(shipment); // depth 2 by default: anything deeper is shown as [Object]
console.log(util.inspect(shipment, { depth: null, compact: true, breakLength: Infinity }));
console.log(util.inspect(shipment.scans, { compact: false }));

// Your own classes can control how they print
class Parcel {
  constructor(id, kg) {
    this.id = id;
    this.kg = kg;
  }
  [util.inspect.custom]() {
    return `Parcel<${this.id}, ${this.kg}kg>`;
  }
}
console.log(new Parcel('PK77', 2.5), [new Parcel('PK78', 1)]);

// ---- 3. format: printf-style placeholders -------------------------------------------
console.log(util.format('%s weighs %d kg and is %s', 'PK1001', 4.2, 'late'));
console.log(util.format('%j and %O', { ok: true }, [1, { deep: true }]));
console.log(util.format('100%% sure, extra args are appended:', 'a', 42));

// ---- 4. isDeepStrictEqual and types -------------------------------------------------
console.log(util.isDeepStrictEqual({ a: [1, 2] }, { a: [1, 2] }), util.isDeepStrictEqual([1], ['1']));
console.log(util.types.isPromise(lookupParcelAsync('PK1')), util.types.isDate(new Date()));

// ---- 5. parseArgs: read command-line flags ------------------------------------------
// In a real terminal you would omit `args` and it reads process.argv.slice(2).
const { values, positionals } = util.parseArgs({
  args: ['--city', 'Pune', '--express', 'PK2002', 'PK2003'],
  options: {
    city: { type: 'string' },
    express: { type: 'boolean' },
  },
  allowPositionals: true,
});
console.log({ ...values }, positionals);

// ---- 6. callbackify: the other direction --------------------------------------------
const lookupWithCallback = util.callbackify(async (id) => `status of ${id}: delivered`);

async function main() {
  console.log('promise result:', await lookupParcelAsync('PK1001'));
  try {
    await lookupParcelAsync('XX9');
  } catch (err) {
    console.log('promise rejected:', err.message);
  }
  lookupWithCallback('PK1001', (err, text) => console.log('callbackified:', err, text));
}
main();

// Output:
// {
//   id: 'PK1001',
//   route: {
//     from: 'Delhi',
//     via: { hub: 'Jaipur', dock: [Object] },
//     to: 'Udaipur'
//   },
//   scans: [ 'picked', 'sorted', 'loaded' ]
// }
// { id: 'PK1001', route: { from: 'Delhi', via: { hub: 'Jaipur', dock: { bay: 4 } }, to: 'Udaipur' }, scans: [ 'picked', 'sorted', 'loaded' ] }
// [
//   'picked',
//   'sorted',
//   'loaded'
// ]
// Parcel<PK77, 2.5kg> [ Parcel<PK78, 1kg> ]
// PK1001 weighs 4.2 kg and is late
// {"ok":true} and [ 1, { deep: true } ]
// 100% sure, extra args are appended: a 42
// true false
// true true
// { city: 'Pune', express: true } [ 'PK2002', 'PK2003' ]
// promise result: { id: 'PK1001', city: 'Jaipur', status: 'out for delivery' }
// promise rejected: Bad parcel id: XX9
// callbackified: null status of PK1001: delivered
