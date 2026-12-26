import { TypeScriptExercise } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptExercise[] = [
  {
    title: `Split a temperature converter`,
    task: `Put toFahrenheit(celsius) in a module of its own together with a private constant for the offset 32. Import the function in index.ts and print the result for 0 and 21.5.`,
    hint: `Only the function gets the word export. Remember the extension in the import path.`,
    solution: `// file: temperature.ts
const offset = 32;

export function toFahrenheit(celsius: number): number {
  return (celsius * 9) / 5 + offset;
}
// file: index.ts
import { toFahrenheit } from "./temperature.js";

console.log(toFahrenheit(0));
console.log(toFahrenheit(21.5));`,
    expectedOutput: `32
70.7`
  },
  {
    title: `Prove that a module loads once`,
    task: `Create a module that prints a line when it loads and exports a function returning an increasing ticket number. Import it from two other modules as well as from index.ts, take one ticket in each, and show that the load message appears once.`,
    hint: `The counter belongs at the top level of the module, outside the function.`,
    solution: `// file: tickets.ts
console.log("ticket roll loaded");
let last = 100;

export function nextTicket(): number {
  last += 1;
  return last;
}
// file: counter-a.ts
import { nextTicket } from "./tickets.js";
export const ticketA = nextTicket();
// file: counter-b.ts
import { nextTicket } from "./tickets.js";
export const ticketB = nextTicket();
// file: index.ts
import { ticketA } from "./counter-a.js";
import { ticketB } from "./counter-b.js";
import { nextTicket } from "./tickets.js";

console.log(ticketA, ticketB, nextTicket());`,
    expectedOutput: `ticket roll loaded
101 102 103`
  },
  {
    title: `Repair a loading cycle`,
    task: `A file menu.ts exports const heading = "Menu for " + restaurantName and imports restaurantName from index.ts, while index.ts imports heading. Restructure it so that the program prints the heading, without moving everything into one file.`,
    hint: `Which value do both files need? Give it a home that imports nothing.`,
    solution: `// file: restaurant.ts
export const restaurantName = "The Copper Ladle";
// file: menu.ts
import { restaurantName } from "./restaurant.js";
export const heading = "Menu for " + restaurantName;
// file: index.ts
import { heading } from "./menu.js";
import { restaurantName } from "./restaurant.js";

console.log(heading);
console.log(restaurantName.length);`,
    expectedOutput: `Menu for The Copper Ladle
16`
  }
];
