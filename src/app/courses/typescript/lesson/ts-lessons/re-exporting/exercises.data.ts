import { TypeScriptExercise } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptExercise[] = [
  {
    title: `Write your first barrel`,
    task: `Create a folder colours with two files, each exporting one function: lighten(level) and darken(level), which add or subtract 10 from a number between 0 and 100. Offer both through an index file and use them from outside.`,
    hint: `Two lines in the barrel are enough. The path must end in index.js.`,
    solution: `// file: colours/lighten.ts
export const lighten = (level: number): number => Math.min(level + 10, 100);
// file: colours/darken.ts
export const darken = (level: number): number => Math.max(level - 10, 0);
// file: colours/index.ts
export { lighten } from "./lighten.js";
export { darken } from "./darken.js";
// file: index.ts
import { lighten, darken } from "./colours/index.js";

console.log(lighten(95), darken(45));`,
    expectedOutput: `100 35`
  },
  {
    title: `Resolve a star conflict`,
    task: `The modules celsius and fahrenheit both export format(degrees) and one constant each, freezing. Build a barrel that offers all four things under clear names, and print the freezing point in both units.`,
    hint: `Rename with as, or give each module its own group.`,
    solution: `// file: celsius.ts
export const freezing = 0;
export const format = (degrees: number): string => \`\${degrees} C\`;
// file: fahrenheit.ts
export const freezing = 32;
export const format = (degrees: number): string => \`\${degrees} F\`;
// file: temperature.ts
export * as celsius from "./celsius.js";
export * as fahrenheit from "./fahrenheit.js";
// file: index.ts
import { celsius, fahrenheit } from "./temperature.js";

console.log(celsius.format(celsius.freezing));
console.log(fahrenheit.format(fahrenheit.freezing));`,
    expectedOutput: `0 C
32 F`
  },
  {
    title: `A barrel that forwards a type, a default and a value`,
    task: `A file ticket.ts has a default-exported class Ticket, an interface TicketData and a constant maxSeat. Write a barrel that offers all three as named exports under isolatedModules, and use all of them.`,
    hint: `default as gives the class a name. Only one of the three needs the word type.`,
    solution: `// file: ticket.ts
export interface TicketData {
  row: string;
  seat: number;
}
export const maxSeat = 24;
export default class Ticket {
  constructor(private readonly data: TicketData) {}
  print(): string {
    return \`\${this.data.row}\${this.data.seat}\`;
  }
}
// file: theatre.ts
export { default as Ticket, maxSeat, type TicketData } from "./ticket.js";
// file: index.ts
import { Ticket, maxSeat, type TicketData } from "./theatre.js";

const last: TicketData = { row: "F", seat: maxSeat };
console.log(new Ticket(last).print());`,
    expectedOutput: `F24`
  }
];
