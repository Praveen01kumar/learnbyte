import { TypeScriptExercise } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptExercise[] = [
  {
    title: `Import a module as a namespace`,
    task: `Create a module speed with toKmh(metresPerSecond) and toKnots(metresPerSecond), where one metre per second is 3.6 km/h and about 1.944 knots. Use it through a namespace import and print both values for 10 metres per second, with one decimal.`,
    hint: `The export names can be short, because each call shows the module name.`,
    solution: `// file: speed.ts
export const toKmh = (metresPerSecond: number): number => metresPerSecond * 3.6;
export const toKnots = (metresPerSecond: number): number => metresPerSecond * 1.944;
// file: index.ts
import * as speed from "./speed.js";

console.log(speed.toKmh(10).toFixed(1));
console.log(speed.toKnots(10).toFixed(1));`,
    expectedOutput: `36.0
19.4`
  },
  {
    title: `Pick an export by name`,
    task: `A module exports the text functions shout, whisper and reverse. Write transform(style: string, text: string) that applies the function with that name, or returns the text unchanged when there is none. Test it with "reverse" and "sing".`,
    hint: `Write a type guard with Object.hasOwn and keyof typeof.`,
    solution: `// file: styles.ts
export const shout = (text: string): string => text.toUpperCase();
export const whisper = (text: string): string => text.toLowerCase();
export const reverse = (text: string): string => [...text].reverse().join("");
// file: index.ts
import * as styles from "./styles.js";

function isStyle(name: string): name is keyof typeof styles {
  return Object.hasOwn(styles, name);
}

function transform(style: string, text: string): string {
  return isStyle(style) ? styles[style](text) : text;
}

console.log(transform("reverse", "Anchor"));
console.log(transform("sing", "Anchor"));`,
    expectedOutput: `rohcnA
Anchor`
  },
  {
    title: `Two modules, one contract`,
    task: `Define an interface Pricing with a function price(nights: number): number. Write two modules, summer and winter, that fulfil it with different rates. In index.ts store both namespaces in a typed record and print the price of three nights for each season.`,
    hint: `The record type does the checking. You do not need an extra variable per module.`,
    solution: `// file: summer.ts
export const price = (nights: number): number => nights * 140;
// file: winter.ts
export const price = (nights: number): number => nights * 85 + 20;
// file: index.ts
import * as summer from "./summer.js";
import * as winter from "./winter.js";

interface Pricing {
  price(nights: number): number;
}

const seasons: Record<"summer" | "winter", Pricing> = { summer, winter };

for (const [season, pricing] of Object.entries(seasons)) {
  console.log(season, pricing.price(3));
}`,
    expectedOutput: `summer 420
winter 275`
  }
];
