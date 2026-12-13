// Map, Set, WeakMap and WeakSet
// Scenario: a plant-watering schedule for a balcony garden.

// ---- Set: unique values, fast membership ----
const monday = new Set(['tulsi', 'rose', 'mint']);
const thursday = new Set(['rose', 'cactus', 'mint', 'mint']);   // duplicate ignored
console.log(thursday, thursday.size);

const union = new Set([...monday, ...thursday]);
const both = new Set([...monday].filter((p) => thursday.has(p)));
const onlyMonday = new Set([...monday].filter((p) => !thursday.has(p)));
console.log([...union], [...both], [...onlyMonday]);
console.log(new Set([NaN, NaN, 0, -0, '0']).size);   // NaN equals NaN here; 0 and -0 are the same -> 3

// De-duplicate an array
const visits = ['rose', 'mint', 'rose', 'rose', 'tulsi'];
console.log([...new Set(visits)]);

// ---- Map: any value as key, remembers insertion order ----
const waterEveryDays = new Map([['tulsi', 1], ['rose', 2], ['cactus', 14]]);
waterEveryDays.set('mint', 1).set('fern', 3);
console.log(waterEveryDays);
console.log(waterEveryDays.get('rose'), waterEveryDays.get('lotus'), waterEveryDays.has('fern'), waterEveryDays.size);

// Keys are not turned into strings (unlike plain objects)
const shelf = { id: 'top' };
const potsOnShelf = new Map([[shelf, ['rose', 'mint']], [42, 'answer'], [true, 'yes']]);
console.log(potsOnShelf.get(shelf), potsOnShelf.get({ id: 'top' }));   // a new object is a different key
const asObject = { [shelf]: 1 };
console.log(Object.keys(asObject));                                    // [ '[object Object]' ]

// Iteration and conversion
for (const [plant, days] of waterEveryDays) if (days === 1) console.log('daily:', plant);
console.log([...waterEveryDays.keys()].join(','), Object.fromEntries(waterEveryDays));
const sortedByDays = new Map([...waterEveryDays].sort((a, b) => a[1] - b[1]));
console.log([...sortedByDays.keys()]);

// Counting with a Map
const log = ['mint', 'rose', 'mint', 'tulsi', 'mint', 'rose'];
const counts = new Map();
for (const p of log) counts.set(p, (counts.get(p) ?? 0) + 1);
console.log(counts);

// Deleting during iteration is safe for Map/Set
for (const [plant, days] of waterEveryDays) if (days > 10) waterEveryDays.delete(plant);
console.log(waterEveryDays.has('cactus'));

// ---- WeakMap: private data keyed by object, no memory leak ----
const wateringNotes = new WeakMap();
function noteFor(pot, text) { wateringNotes.set(pot, text); }

let clayPot = { plant: 'rose' };
const plasticPot = { plant: 'mint' };
noteFor(clayPot, 'prefers morning water');
noteFor(plasticPot, 'drains fast');
console.log(wateringNotes.get(clayPot), wateringNotes.has(plasticPot));
try { wateringNotes.set('rose', 'x'); } catch (e) { console.log(e.name + ':', e.message); }
console.log(wateringNotes);       // contents are intentionally hidden: no size, no iteration
clayPot = null;                   // the note for the clay pot can now be garbage-collected

// ---- WeakSet: "have I seen this object?" ----
const alreadyWatered = new WeakSet();
function waterOnce(pot) {
  if (alreadyWatered.has(pot)) return `${pot.plant}: skipped`;
  alreadyWatered.add(pot);
  return `${pot.plant}: watered`;
}
console.log(waterOnce(plasticPot), '|', waterOnce(plasticPot));

// Pitfall: JSON.stringify ignores Map and Set content
console.log(JSON.stringify({ m: waterEveryDays, s: monday }), JSON.stringify([...monday]));
