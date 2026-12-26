import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `3. Deriving types from a module`,
  level: `intermediate`,
  paragraphs: [
    `A namespace import has a type, and you can name it with typeof. typeof ops is an object type with one property per exported value. From there the usual type operators apply. keyof typeof ops is the union of the exported names.`,
    `This turns a module into a source of truth. The list of commands, icons or converters exists once, as exports, and the type that describes a valid name follows automatically. Add an export and the union grows. Remove one and every place that still uses the name is reported.`,
    `Only values are included in typeof. Exported interfaces do not show up among the keys, because the operator looks at what exists at runtime.`
  ],
  analogy: `The buttons of a coffee machine define what you can order. Nobody keeps a separate list of valid orders. If a button is removed, the order is gone.`,
  wrongCode: `// file: converters.ts
export const kmToMiles = (km: number): number => km * 0.6214;
export const litresToGallons = (litres: number): number => litres * 0.2642;
// file: index.ts
import * as converters from "./converters.js";

type ConverterName = keyof typeof converters;
const favourite: ConverterName = "kmToMile";
console.log(converters[favourite](10));`,
  compilerError: `index.ts(4,7): error TS2820: Type '"kmToMile"' is not assignable to type '"kmToMiles" | "litresToGallons"'. Did you mean '"kmToMiles"'?`,
  code: `// file: converters.ts
export const kmToMiles = (km: number): number => km * 0.6214;
export const litresToGallons = (litres: number): number => litres * 0.2642;
// file: index.ts
import * as converters from "./converters.js";

type ConverterName = keyof typeof converters;

function convert(name: ConverterName, amount: number): string {
  return converters[name](amount).toFixed(1);
}

console.log(convert("kmToMiles", 42));
console.log(convert("litresToGallons", 50));`,
  compilerResult: `No errors.`,
  output: `26.1
13.2`,
  note: `Hover over ConverterName in the editor. It shows the names themselves, and that is what a colleague will see in an error message.`,
  mistakes: [
    `Writing the union of names by hand next to the module. The two lists drift apart.`,
    `Using keyof converters without typeof. converters is a value, and keyof needs a type.`
  ],
  edgeCases: [
    `If the module has a default export, "default" is one of the keys. Exclude it when you derive names for users.`
  ],
  subsections: [
    {
      heading: `3.1 Looking up an export by a string`,
      level: `intermediate`,
      paragraphs: [
        `Data from outside is a plain string, and the compiler does not let you index a module with it. The error is TS7053: no index signature. A cast to the key type silences it and brings back undefined at runtime.`,
        `Write a small guard instead. It asks the object whether the name exists, and in the true branch the string has the key type.`
      ],
      analogy: `A guest says "I am in room 58". Before you hand over the breakfast you check whether the hotel has a room 58.`,
      wrongCode: `// file: tide-kit.d.ts
declare module "tide-kit" {
  export function high(day: number): string;
  export function low(day: number): string;
}
// file: index.ts
import * as tides from "tide-kit";

export function lookUp(kind: string, day: number): string {
  return tides[kind](day);
}`,
      compilerError: `index.ts(4,10): error TS7053: Element implicitly has an 'any' type because expression of type 'string' can't be used to index type 'typeof import("tide-kit", { assert: { "resolution-mode": "import" } })'.
  No index signature with a parameter of type 'string' was found on type 'typeof import("tide-kit", { assert: { "resolution-mode": "import" } })'.`,
      code: `// file: tides.ts
export const high = (day: number): string => \`high at \${(6 + day) % 24}:00\`;
export const low = (day: number): string => \`low at \${(12 + day) % 24}:00\`;
// file: index.ts
import * as tides from "./tides.js";

function isTide(name: string): name is keyof typeof tides {
  return Object.hasOwn(tides, name);
}

for (const kind of ["low", "middle"]) {
  console.log(isTide(kind) ? tides[kind](3) : \`no tide called \${kind}\`);
}`,
      compilerResult: `No errors.`,
      output: `low at 15:00
no tide called middle`,
      note: `Object.hasOwn is part of ES2022. With an older lib setting, write name in tides, which is safe here since a namespace has no prototype to inherit from.`
    },
    {
      heading: `3.2 Checking a module against an interface`,
      level: `advanced`,
      paragraphs: [
        `Sometimes several modules must offer the same functions: one storage module for tests, one for production. There is no syntax to say that a file implements an interface. A namespace import gives you the next best thing. Assign it to a variable of the interface type, and the compiler compares the exports with the contract.`,
        `A missing export is TS2741, and it names the function you forgot.`
      ],
      analogy: `Two caterers may cook however they like, but both must deliver starter, main and dessert. You compare each menu with your list before you sign, not at the party.`,
      wrongCode: `// file: mail-kit.d.ts
declare module "mail-kit" {
  export function connect(): boolean;
  export function send(to: string): string;
}
// file: index.ts
import * as mailKit from "mail-kit";

interface Notifier {
  send(to: string): string;
  close(): void;
}
const notifier: Notifier = mailKit;`,
      compilerError: `index.ts(7,7): error TS2741: Property 'close' is missing in type 'typeof import("mail-kit", { assert: { "resolution-mode": "import" } })' but required in type 'Notifier'.`,
      code: `// file: console-notifier.ts
export function send(to: string): string {
  return \`printed for \${to}\`;
}
// file: queue-notifier.ts
const queue: string[] = [];

export function send(to: string): string {
  queue.push(to);
  return \`queued as number \${queue.length}\`;
}
// file: index.ts
import * as consoleNotifier from "./console-notifier.js";
import * as queueNotifier from "./queue-notifier.js";

interface Notifier {
  send(to: string): string;
}

const notifiers: Record<"dev" | "live", Notifier> = {
  dev: consoleNotifier,
  live: queueNotifier,
};

console.log(notifiers.dev.send("Imke"));
console.log(notifiers.live.send("Imke"), "/", notifiers.live.send("Paul"));`,
      compilerResult: `No errors.`,
      output: `printed for Imke
queued as number 1 / queued as number 2`,
      note: `Modules hold one state per program. If you need two queues at once, you want a class or a factory function and not a module.`
    }
  ]
};
