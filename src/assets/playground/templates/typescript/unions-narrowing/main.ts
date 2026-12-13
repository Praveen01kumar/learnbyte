// Unions, narrowing and discriminated unions with parcel tracking events.

// A union says "one of these". You must narrow it before using type-specific members.
type TrackingCode = string | number;

function normalizeCode(code: TrackingCode): string {
  if (typeof code === 'number') {
    return `PK-${String(code).padStart(6, '0')}`; // code is number here
  }
  return code.toUpperCase(); // and string here
}

console.log(normalizeCode(4821), normalizeCode('pk-9912'));

// Other narrowing tools: `in`, `instanceof`, truthiness and equality checks.
interface Courier { name: string; vehicle: string }
interface PickupPoint { shopName: string; closesAt: string }

function whoHasIt(holder: Courier | PickupPoint): string {
  if ('vehicle' in holder) return `${holder.name} on a ${holder.vehicle}`;
  return `${holder.shopName}, open till ${holder.closesAt}`;
}
console.log(whoHasIt({ name: 'Imran', vehicle: 'scooter' }));
console.log(whoHasIt({ shopName: 'Lakshmi Stores', closesAt: '20:00' }));

function describeError(e: unknown): string {
  if (e instanceof RangeError) return `range problem: ${e.message}`;
  if (e instanceof Error) return `error: ${e.message}`;
  return `non-error thrown: ${String(e)}`;
}
console.log(describeError(new RangeError('weight above 30kg')));
console.log(describeError('plain string'));

// Discriminated unions: every member carries a literal `kind` tag the compiler can switch on.
type ParcelEvent =
  | { kind: 'picked-up'; at: string; hub: string }
  | { kind: 'in-transit'; at: string; kmRemaining: number }
  | { kind: 'delivered'; at: string; signedBy: string }
  | { kind: 'failed'; at: string; reason: string };

// `never` in the default branch makes the compiler check we handled every case.
function assertNever(value: never): never {
  throw new Error(`Unhandled event: ${JSON.stringify(value)}`);
}

function summarize(event: ParcelEvent): string {
  switch (event.kind) {
    case 'picked-up':
      return `${event.at}: collected at ${event.hub}`;
    case 'in-transit':
      return `${event.at}: ${event.kmRemaining} km to go`;
    case 'delivered':
      return `${event.at}: handed to ${event.signedBy}`;
    case 'failed':
      return `${event.at}: attempt failed (${event.reason})`;
    default:
      return assertNever(event); // add a new kind above and this line starts failing to compile
  }
}

const timeline: ParcelEvent[] = [
  { kind: 'picked-up', at: '09:10', hub: 'Pune East' },
  { kind: 'in-transit', at: '11:45', kmRemaining: 38 },
  { kind: 'failed', at: '14:20', reason: 'door locked' },
  { kind: 'delivered', at: '17:05', signedBy: 'N. Deshmukh' },
];
timeline.forEach((e) => console.log(summarize(e)));

// Narrowing with filter needs a type predicate, otherwise the array keeps the wide type.
const delivered = timeline.filter((e): e is Extract<ParcelEvent, { kind: 'delivered' }> => e.kind === 'delivered');
console.log(delivered.map((e) => e.signedBy));

// Gotcha: narrowing is lost inside callbacks that run later if the variable can be reassigned (`let`).
// Prefer `const` and early returns.

/*
Expected output:
PK-004821 PK-9912
Imran on a scooter
Lakshmi Stores, open till 20:00
range problem: weight above 30kg
non-error thrown: plain string
09:10: collected at Pune East
11:45: 38 km to go
14:20: attempt failed (door locked)
17:05: handed to N. Deshmukh
[ 'N. Deshmukh' ]
*/

export {};
