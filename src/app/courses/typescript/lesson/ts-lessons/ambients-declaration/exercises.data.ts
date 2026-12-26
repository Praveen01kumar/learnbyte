import { TypeScriptExercise } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptExercise[] = [
  {
    title: `Declare an injected constant`,
    task: `A build tool creates a global constant RELEASE_CHANNEL with the value "beta" or "stable". Declare it with the narrowest type and write a function banner() that returns "Beta version" or an empty string. Simulate the tool with a small JavaScript file.`,
    hint: `A union of two literals is narrower than string.`,
    solution: `// file: channel.js
globalThis.RELEASE_CHANNEL = "beta";
// file: index.ts
import "./channel.js";

declare const RELEASE_CHANNEL: "beta" | "stable";

function banner(): string {
  return RELEASE_CHANNEL === "beta" ? "Beta version" : "";
}

console.log(banner());`,
    expectedOutput: `Beta version`
  },
  {
    title: `Describe a small JavaScript module`,
    task: `A file distance.js exports a function distance(from, to, unit), where unit is "km" or "mi" and may be left out, and a constant stations with a list of names. Write the matching .d.ts and use both exports.`,
    hint: `The .d.ts has the same base name. A list nobody should change is readonly string[].`,
    solution: `// file: distance.js
export const stations = ["Quay", "Market", "Hill"];
export function distance(from, to, unit = "km") {
  const km = Math.abs(stations.indexOf(from) - stations.indexOf(to)) * 1.6;
  return unit === "km" ? km : km / 1.6;
}
// file: distance.d.ts
export declare const stations: readonly string[];
export declare function distance(from: string, to: string, unit?: "km" | "mi"): number;
// file: index.ts
import { distance, stations } from "./distance.js";

console.log(stations.length);
console.log(distance("Quay", "Hill"), distance("Quay", "Hill", "mi"));`,
    expectedOutput: `3
3.2 2`
  },
  {
    title: `A guarded global counter`,
    task: `From a module, declare a global variable visitCounter of type number that may be undefined. Write countVisit() so that it initialises the variable on the first call and increases it on later calls. Access it through globalThis and print three calls.`,
    hint: `Only var makes the name a property of globalThis. The operator ?? supplies the starting value.`,
    solution: `declare global {
  var visitCounter: number | undefined;
}

function countVisit(): number {
  globalThis.visitCounter = (globalThis.visitCounter ?? 0) + 1;
  return globalThis.visitCounter;
}

console.log(countVisit(), countVisit(), countVisit());`,
    expectedOutput: `1 2 3`
  }
];
