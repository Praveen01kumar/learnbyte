// Algorithm: LRU (least recently used) cache
// Scenario: a weather widget that must not call a slow API for the same city again and again,
// but also must not keep every city in memory forever.
//
// Trick: a Map remembers insertion order. If we delete and re-insert a key whenever it is used,
// the FIRST key in the Map is always the least recently used one.

class LRUCache {
  #limit;
  #map = new Map();
  hits = 0;
  misses = 0;

  constructor(limit) {
    if (!Number.isInteger(limit) || limit < 1) throw new RangeError('limit must be a positive integer');
    this.#limit = limit;
  }

  get(key) {
    if (!this.#map.has(key)) { this.misses++; return undefined; }
    const value = this.#map.get(key);
    this.#map.delete(key);          // move to the "most recent" end
    this.#map.set(key, value);
    this.hits++;
    return value;
  }

  set(key, value) {
    if (this.#map.has(key)) this.#map.delete(key);
    else if (this.#map.size >= this.#limit) {
      const oldest = this.#map.keys().next().value;   // first key = least recently used
      this.#map.delete(oldest);
      console.log(`  evicted ${oldest}`);
    }
    this.#map.set(key, value);
    return this;
  }

  keys() { return [...this.#map.keys()]; }   // oldest first
  get size() { return this.#map.size; }
  get hitRate() { const total = this.hits + this.misses; return total ? this.hits / total : 0; }
}

// --- Walk through it by hand ---
const cache = new LRUCache(3);
cache.set('Pune', 31).set('Delhi', 38).set('Kochi', 29);
console.log(cache.keys());               // [ 'Pune', 'Delhi', 'Kochi' ]
console.log(cache.get('Pune'));          // 31  -> Pune is now the newest
console.log(cache.keys());               // [ 'Delhi', 'Kochi', 'Pune' ]
cache.set('Jaipur', 36);                 // full: evicts Delhi
console.log(cache.keys(), cache.get('Delhi'));

// --- A realistic workload ---
let apiCalls = 0;
function fetchTemperature(city) {        // pretend this is a slow network call
  apiCalls++;
  return city.length * 7 % 40;
}
function cachedTemperature(cache, city) {
  const known = cache.get(city);
  if (known !== undefined) return known;
  const fresh = fetchTemperature(city);
  cache.set(city, fresh);
  return fresh;
}

const requests = ['Pune', 'Pune', 'Delhi', 'Pune', 'Kochi', 'Goa', 'Pune', 'Delhi', 'Goa', 'Goa', 'Kochi', 'Pune'];
for (const size of [1, 2, 4]) {
  apiCalls = 0;
  const c = new LRUCache(size);
  const quiet = console.log;
  console.log = () => {};                // silence the eviction messages for this run
  requests.forEach((city) => cachedTemperature(c, city));
  console.log = quiet;
  console.log(`capacity ${size}: api calls ${apiCalls}, hit rate ${(c.hitRate * 100).toFixed(0)}%`);
}

// --- Edge cases ---
const tiny = new LRUCache(1);
tiny.set('a', 1);
tiny.set('a', 2);                        // overwriting must not evict anything
console.log(tiny.keys(), tiny.get('a'), tiny.size);
tiny.set('b', 3);
console.log(tiny.keys(), tiny.get('a'));
try { new LRUCache(0); } catch (e) { console.log(e.name + ':', e.message); }
// A stored value of undefined would look like a miss in cachedTemperature - store null or a wrapper instead.
