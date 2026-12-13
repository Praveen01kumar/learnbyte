// Modules across files: import and export with types, a barrel-free layout, and a small cinema booking flow.
// Click the other tabs to read models.ts, pricing.ts and utils/format.ts.

import { Movie, Showing, Booking } from './models';
import { seatPrice, totalFor, DEFAULT_TAX_RATE } from './pricing';
import formatMoney, { padRight } from './utils/format';

const movie: Movie = { id: 'm1', title: 'Monsoon Letters', minutes: 128 };

const evening: Showing = {
  movie,
  screen: 2,
  startsAt: '19:30',
  seatClass: 'standard',
};

const booking: Booking = {
  showing: evening,
  seats: ['D4', 'D5', 'D6'],
};

console.log(padRight('Film', 18) + movie.title);
console.log(padRight('Seat price', 18) + formatMoney(seatPrice(evening)));
console.log(padRight('Seats', 18) + booking.seats.join(', '));
console.log(padRight('Tax rate', 18) + `${DEFAULT_TAX_RATE * 100}%`);
console.log(padRight('Total', 18) + formatMoney(totalFor(booking)));

// `import type` makes it explicit that nothing is needed at runtime.
// After compilation, interfaces (Movie, Showing, Booking) vanish from the imports.

// Gotchas:
//  - A file with no import/export is a script and shares global scope with every other script.
//  - Relative imports need ./ and, in Node ESM, the file extension. The playground uses CommonJS, so ./models is fine.
//  - Circular imports compile, but you may see undefined at import time. Move shared types to a third file.

/*
Expected output:
Film              Monsoon Letters
Seat price        Rs 180.00
Seats             D4, D5, D6
Tax rate          18%
Total             Rs 637.20
*/
