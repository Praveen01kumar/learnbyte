// Error handling
// Scenario: a hostel laundry booking system that must reject bad requests clearly.

// 1. try / catch / finally, and what an Error object carries
try {
  JSON.parse('{ "room": 12, }');
} catch (err) {
  console.log(err.name);               // SyntaxError
  console.log(err instanceof SyntaxError, typeof err.stack);
} finally {
  console.log('finally always runs');
}

// 2. Throw real Error objects, not strings: strings carry no stack and no type.
function bookSlot(room, hour) {
  if (!Number.isInteger(room)) throw new TypeError(`room must be an integer, got ${typeof room}`);
  if (hour < 6 || hour > 22) throw new RangeError(`hour ${hour} is outside 6-22`);
  return `Room ${room} booked at ${hour}:00`;
}
for (const args of [[12, 8], ['12', 8], [12, 3]]) {
  try {
    console.log(bookSlot(...args));
  } catch (e) {
    console.log(`${e.name}: ${e.message}`);
  }
}

// 3. Custom errors: extend Error, set name, add useful fields
class BookingError extends Error {
  constructor(message, { room, code, cause } = {}) {
    super(message, { cause });
    this.name = 'BookingError';
    this.room = room;
    this.code = code;
  }
}
class SlotTakenError extends BookingError {
  constructor(room, hour) {
    super(`Slot ${hour}:00 is already taken`, { room, code: 'SLOT_TAKEN' });
    this.name = 'SlotTakenError';
  }
}

const taken = new Set(['12@8']);
function reserve(room, hour) {
  if (taken.has(`${room}@${hour}`)) throw new SlotTakenError(room, hour);
  taken.add(`${room}@${hour}`);
  return 'ok';
}
try {
  reserve(12, 8);
} catch (e) {
  console.log(e instanceof SlotTakenError, e instanceof BookingError, e instanceof Error);
  console.log(e.name, e.code, e.room, String(e));
}

// 4. Wrapping with `cause` keeps the original problem visible
function loadRoster(text) {
  try {
    return JSON.parse(text);
  } catch (e) {
    throw new BookingError('Roster file is corrupted', { code: 'BAD_ROSTER', cause: e });
  }
}
try { loadRoster('{oops'); } catch (e) { console.log(e.message, '<-', e.cause.name); }

// 5. Rethrow what you cannot handle
function safeReserve(room, hour) {
  try {
    return reserve(room, hour);
  } catch (e) {
    if (e instanceof SlotTakenError) return `Try another hour (${e.code})`;
    throw e;                              // unknown problem: do not swallow it
  }
}
console.log(safeReserve(12, 8), safeReserve(12, 9));

// 6. finally runs even when you return early
function withLock() {
  console.log('lock acquired');
  try { return 'result from try'; }
  finally { console.log('lock released'); }
}
console.log(withLock());

// 7. Async errors: await + try/catch, and Promise.allSettled when you want every outcome
const wash = (id, ok) => new Promise((resolve, reject) => setTimeout(() => ok ? resolve(`machine ${id} done`) : reject(new Error(`machine ${id} jammed`)), 5));
try {
  await wash(1, false);
} catch (e) {
  console.log('caught:', e.message);
}
const results = await Promise.allSettled([wash(1, true), wash(2, false), wash(3, true)]);
console.log(results.map((r) => r.status === 'fulfilled' ? r.value : `FAILED (${r.reason.message})`));

// 8. A thrown non-Error loses information
try { throw 'boom'; } catch (e) { console.log(typeof e, e instanceof Error, e.stack); }
