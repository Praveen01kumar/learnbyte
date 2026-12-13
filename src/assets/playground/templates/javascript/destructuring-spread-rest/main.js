// Destructuring, spread and rest
// Scenario: parcel tracking records coming from a courier API.

const parcel = {
  id: 'PK-2291',
  sender: { name: 'Lakshmi', city: 'Chennai' },
  receiver: { name: 'Omar', city: 'Hyderabad', phone: null },
  weightKg: 2.4,
  events: ['picked up', 'at hub', 'out for delivery'],
};

// Object destructuring with renaming and defaults
const { id, weightKg, insured = false, sender: { city: fromCity } } = parcel;
console.log(id, weightKg, insured, fromCity);

// Nested + default only applies for undefined, NOT null
const { receiver: { phone = 'not given', city: toCity } } = parcel;
console.log(phone, toCity);   // null Hyderabad  (null is kept)

// Array destructuring: position matters
const [first, , last] = parcel.events;
console.log(first, '|', last);
const [latest = 'none', ...earlier] = [...parcel.events].reverse();
console.log(latest, earlier);

// Swap without a temp variable
let left = 'Hub A', right = 'Hub B';
[left, right] = [right, left];
console.log(left, right);

// Parameter destructuring gives you named arguments
function describe({ id, receiver: { name, city }, weightKg = 1 }, { prefix = 'Parcel' } = {}) {
  return `${prefix} ${id} for ${name} in ${city} (${weightKg}kg)`;
}
console.log(describe(parcel));
console.log(describe(parcel, { prefix: 'Express' }));

// Spread: copy and merge without mutation
const updated = { ...parcel, weightKg: 2.5, events: [...parcel.events, 'delivered'] };
console.log(parcel.events.length, updated.events.length, updated.weightKg);
const defaults = { fragile: false, priority: 'normal' };
console.log({ ...defaults, priority: 'high' });          // later keys win
console.log({ priority: 'high', ...defaults });          // order matters

// Spread of strings / Sets / function arguments
console.log([...'AB-12'], [...new Set([3, 1, 3, 2])], Math.max(...[4, 9, 2]));

// Rest: collect the leftovers
const { id: _skip, events, ...summary } = parcel;
console.log(Object.keys(summary));
function sumWeights(label, ...weights) {
  return `${label}: ${weights.reduce((a, b) => a + b, 0).toFixed(1)}kg over ${weights.length} parcels`;
}
console.log(sumWeights('Morning van', 2.4, 0.6, 5));

// Gotchas
const [a, b] = [1];
console.log(a, b);                 // 1 undefined
try { const { x } = null; } catch (e) { console.log(e.constructor.name + ':', e.message); }
const clone = { ...parcel };
clone.sender.city = 'Mumbai';      // spread is SHALLOW
console.log(parcel.sender.city);
