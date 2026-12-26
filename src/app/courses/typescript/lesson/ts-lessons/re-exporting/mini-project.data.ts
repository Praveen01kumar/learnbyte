import { TypeScriptMiniProject } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptMiniProject = {
  title: `A public entry for a booking module`,
  description: [
    `The booking folder has four files, and outsiders see only its index. The barrel lists values by name, forwards types with the word type, renames one function and gives the holiday rules their own group. The class behind the factory stays internal.`,
    `Two properties are worth checking. Files inside the folder import each other directly and never through the index, so there is no cycle. And the emitted barrel contains no trace of the types, since isolatedModules forces you to mark them.`,
    `As an experiment, add a function called staysOverlap to holidays.ts and forward both holidays.ts and overlap.ts with stars. The compiler tells you which name is ambiguous before any visitor of the hotel does.`
  ],
  code: `// file: booking/types.ts
export interface Stay {
  room: number;
  from: number;
  nights: number;
}

export interface BookingDesk {
  book(stay: Stay): boolean;
  occupancy(day: number): number;
}
// file: booking/overlap.ts
import type { Stay } from "./types.js";

export function staysOverlap(a: Stay, b: Stay): boolean {
  return a.room === b.room && a.from < b.from + b.nights && b.from < a.from + a.nights;
}

export const coversDay = (stay: Stay, day: number): boolean =>
  day >= stay.from && day < stay.from + stay.nights;
// file: booking/holidays.ts
export const closedDays: readonly number[] = [359, 360];

export const isClosed = (day: number): boolean => closedDays.includes(day);
// file: booking/memory-desk.ts
import type { BookingDesk, Stay } from "./types.js";
import { coversDay, staysOverlap } from "./overlap.js";
import { isClosed } from "./holidays.js";

class MemoryDesk implements BookingDesk {
  private readonly stays: Stay[] = [];

  book(stay: Stay): boolean {
    if (isClosed(stay.from)) return false;
    if (this.stays.some((other) => staysOverlap(other, stay))) return false;
    this.stays.push(stay);
    return true;
  }

  occupancy(day: number): number {
    return this.stays.filter((stay) => coversDay(stay, day)).length;
  }
}

export const createMemoryDesk = (): BookingDesk => new MemoryDesk();
// file: booking/index.ts
export { createMemoryDesk as openDesk } from "./memory-desk.js";
export { staysOverlap } from "./overlap.js";
export * as holidays from "./holidays.js";
export type { BookingDesk, Stay } from "./types.js";
// file: index.ts
import { openDesk, staysOverlap, holidays, type Stay } from "./booking/index.js";

const desk = openDesk();
const wishes: Stay[] = [
  { room: 4, from: 100, nights: 3 },
  { room: 4, from: 102, nights: 2 },
  { room: 5, from: 101, nights: 1 },
  { room: 5, from: 359, nights: 2 },
];

for (const wish of wishes) {
  console.log(\`room \${wish.room}, day \${wish.from}: \${desk.book(wish) ? "booked" : "refused"}\`);
}
console.log("occupied on day 101:", desk.occupancy(101));
console.log("first two overlap:", staysOverlap(wishes[0], wishes[1]));
console.log("closed on", holidays.closedDays.join(" and "));`,
  compilerResult: `No errors.`,
  output: `room 4, day 100: booked
room 4, day 102: refused
room 5, day 101: booked
room 5, day 359: refused
occupied on day 101: 2
first two overlap: true
closed on 359 and 360`
};
