// Types and annotations, using a bus ticket counter.
// TypeScript only checks types while you edit; the compiled JavaScript has no types at all.

// 1. Primitive annotations. Most of the time you can leave them off and let inference work.
const routeName: string = 'Harbour Road - Old Market';
const seatsTotal: number = 40;
let seatsLeft = seatsTotal; // inferred as number, no annotation needed
const isExpress: boolean = false;

// 2. Arrays and tuples. A tuple fixes both the length and the type at each position.
const fareStages: number[] = [10, 15, 20, 30];
const lastStop: [string, number] = ['Old Market', 30]; // [stop name, fare]

// 3. Function signatures. Annotate parameters; the return type is usually inferred,
//    but writing it on exported functions catches accidental changes.
function ticketPrice(stage: number, passengers: number, express = false): number {
  const base = fareStages[stage] ?? 0;
  const surcharge = express ? 5 : 0;
  return (base + surcharge) * passengers;
}

function sellSeats(count: number): string {
  if (count > seatsLeft) {
    return `Only ${seatsLeft} seats left, cannot sell ${count}`;
  }
  seatsLeft -= count;
  return `Sold ${count}, ${seatsLeft} left`;
}

// 4. Optional properties and object types written inline.
function describePassenger(p: { name: string; age: number; concession?: string }): string {
  const tag = p.concession ? ` (${p.concession})` : '';
  return `${p.name}, ${p.age}${tag}`;
}

// 5. `unknown` is the safe "I do not know yet" type. You must check it before use.
function parseSeatNumber(raw: unknown): number {
  if (typeof raw === 'number') return raw;
  if (typeof raw === 'string' && raw.trim() !== '' && !Number.isNaN(Number(raw))) return Number(raw);
  return -1;
}

console.log(routeName, isExpress ? 'express' : 'ordinary');
console.log('Fare stages:', fareStages);
console.log('Last stop tuple:', lastStop);
console.log('Price stage 2, 3 passengers:', ticketPrice(2, 3));
console.log('Price stage 2, 3 passengers, express:', ticketPrice(2, 3, true));
console.log(sellSeats(12));
console.log(sellSeats(30));
console.log(describePassenger({ name: 'Kavya', age: 67, concession: 'senior' }));
console.log(describePassenger({ name: 'Rohan', age: 19 }));
console.log([parseSeatNumber(14), parseSeatNumber('22'), parseSeatNumber('abc'), parseSeatNumber(null)]);

// Pitfall: an annotation widens what the compiler remembers.
// `const mode = 'night'` has the literal type "night"; `let mode2: string = 'night'` is just string.
const mode = 'night';
let mode2: string = 'night';
mode2 = 'day'; // fine, string
console.log(mode, mode2);

// Try it: change a call to ticketPrice('2', 3) and watch the editor underline the argument.

/*
Expected output:
Harbour Road - Old Market ordinary
Fare stages: [ 10, 15, 20, 30 ]
Last stop tuple: [ 'Old Market', 30 ]
Price stage 2, 3 passengers: 60
Price stage 2, 3 passengers, express: 75
Sold 12, 28 left
Only 28 seats left, cannot sell 30
Kavya, 67 (senior)
Rohan, 19
[ 14, 22, -1, -1 ]
night day
*/

export {};
