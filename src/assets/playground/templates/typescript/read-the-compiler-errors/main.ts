// This file contains three classic type errors ON PURPOSE.
// The playground still compiles and runs it (TypeScript only removes types), but the editor
// underlines each mistake. Hover over the red lines and compare with the notes below.

interface Order {
  id: number;
  customer: string;
  total: number;
}

// ERROR 1 - TS2322: Type 'string' is not assignable to type 'number'.
// The interface says total is a number, but we assigned text. At runtime this "works",
// and then someone adds 5 to a string and gets '12005'. Fix: total: 1200.
const first: Order = { id: 1, customer: 'Neha', total: '1200' };

// ERROR 2 - TS2345: Argument of type 'string' is not assignable to parameter of type 'number'.
// The function wants a number of days; a string slipped in. Fix: pass 3, not '3'.
function deliveryDate(startDay: number, days: number): number {
  return startDay + days;
}
const arrival = deliveryDate(10, '3');

// ERROR 3 - TS2339: Property 'email' does not exist on type 'Order'.
// Typos and missing fields are caught before the code runs. Fix: add email to Order, or remove the line.
const contact = first.email;

console.log('Order total:', first.total, typeof first.total);
console.log('Arrival day:', arrival);
console.log('Contact:', contact);

// Reading tip: fix the FIRST error before the others, because one wrong type often causes
// a cascade. Read the message from the bottom line up; the last line is usually the most specific.

/*
Output when run (note how the wrong types leak into the results):
Order total: 1200 string
Arrival day: 103
Contact: undefined
*/

export {};
