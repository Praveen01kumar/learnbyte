import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `2. Constant objects and singletons`,
  level: `beginner`,
  paragraphs: [
    `Many standalone objects should never change: prices, routes, texts, limits. With as const behind the literal you say exactly that. All properties become readonly, at every depth, arrays become readonly tuples, and the values keep their literal types.`,
    `This turns the object into a source of types. From the keys and values you can derive unions, and they always fit the data. If you add an entry, the type grows with it.`,
    `as const has no effect at runtime. If other code without types gets hold of the object, or if a mistake would be expensive, add Object.freeze.`
  ],
  analogy: `The price list behind glass at the harbour office: everyone can read it, everyone quotes from it, and nobody scribbles on it.`,
  wrongCode: `const harbourFees = {
  dinghy: 12,
  yacht: 45,
} as const;

harbourFees.yacht = 40;`,
  compilerError: `index.ts(6,13): error TS2540: Cannot assign to 'yacht' because it is a read-only property.`,
  code: `const harbourFees = {
  dinghy: 12,
  yacht: 45,
  ferry: 210,
} as const;

type BoatKind = keyof typeof harbourFees;

function invoice(kind: BoatKind, nights: number): string {
  return \`\${kind}: \${harbourFees[kind] * nights} euro\`;
}

console.log(invoice("yacht", 3));
console.log(invoice("ferry", 1));`,
  compilerResult: `No errors.`,
  output: `yacht: 135 euro
ferry: 210 euro`,
  note: `BoatKind is "dinghy" | "yacht" | "ferry". Nobody had to write this union, and nobody can forget to update it.`,
  mistakes: [
    `Writing the union by hand next to the object. The two drift apart at the first change.`,
    `Expecting as const to freeze anything. JavaScript code, or a cast, can still write to it.`
  ],
  edgeCases: [
    `Object.freeze works on one level only. Nested objects remain changeable at runtime unless you freeze them separately.`
  ],
  subsections: [
    {
      heading: `2.1 Deriving unions from the values`,
      level: `intermediate`,
      paragraphs: [
        `keyof typeof gives you the keys. For the values you index the type with all its keys: (typeof table)[keyof typeof table]. Thanks to as const the result is a union of the exact values.`,
        `Together with satisfies you additionally have the structure checked. The order is as const satisfies Something.`
      ],
      analogy: `From the guest list you can read off all the names, but also all the table numbers in use. It is the same sheet, read by a different column.`,
      wrongCode: `const shortcuts = {
  save: "Ctrl+S",
  undo: "Ctrl+Z",
} as const;

type Shortcut = (typeof shortcuts)[keyof typeof shortcuts];

const pressed: Shortcut = "Ctrl+Q";`,
      compilerError: `index.ts(8,7): error TS2820: Type '"Ctrl+Q"' is not assignable to type 'Shortcut'. Did you mean '"Ctrl+S"'?`,
      code: `const shortcuts = {
  save: "Ctrl+S",
  undo: "Ctrl+Z",
  find: "Ctrl+F",
} as const satisfies Record<string, \`Ctrl+\${string}\`>;

type Command = keyof typeof shortcuts;
type Shortcut = (typeof shortcuts)[Command];

const commands = Object.keys(shortcuts) as Command[];

function commandFor(pressed: Shortcut): Command | undefined {
  return commands.find((command) => shortcuts[command] === pressed);
}

console.log(commandFor("Ctrl+Z"));
console.log(commands.join(", "));`,
      compilerResult: `No errors.`,
      output: `undo
save, undo, find`,
      note: `Object.keys returns string[], as an object may have more properties at runtime than its type mentions. For a constant that you own the cast is justified.`
    },
    {
      heading: `2.2 A module as a singleton`,
      level: `intermediate`,
      paragraphs: [
        `In many languages you need a pattern to make sure that something exists only once. In JavaScript the module system does it. A module runs once, and everyone who imports it gets the same object. An exported literal is a singleton without any further effort.`,
        `If the state should not be freely accessible, keep it in variables of the module and export only functions, or an object with methods.`
      ],
      analogy: `There is one noticeboard in the stairwell. Nobody has to prevent a second one from being hung up each time a tenant looks at it.`,
      wrongCode: `// file: scoreboard.ts
const points = new Map<string, number>();

export const scoreboard = {
  add(team: string, amount: number): void {
    points.set(team, (points.get(team) ?? 0) + amount);
  },
};
// file: index.ts
import { scoreboard } from "./scoreboard.js";

scoreboard.points.clear();`,
      compilerError: `index.ts(3,12): error TS2339: Property 'points' does not exist on type '{ add(team: string, amount: number): void; }'.`,
      code: `// file: scoreboard.ts
const points = new Map<string, number>();

export const scoreboard = {
  add(team: string, amount: number): void {
    points.set(team, (points.get(team) ?? 0) + amount);
  },
  total(team: string): number {
    return points.get(team) ?? 0;
  },
};
// file: round.ts
import { scoreboard } from "./scoreboard.js";

export function playRound(): void {
  scoreboard.add("Herons", 3);
}
// file: index.ts
import { scoreboard } from "./scoreboard.js";
import { playRound } from "./round.js";

playRound();
playRound();
scoreboard.add("Otters", 1);
console.log(scoreboard.total("Herons"), scoreboard.total("Otters"));`,
      compilerResult: `No errors.`,
      output: `6 1`,
      note: `Shared state is shared by tests as well. If you need a fresh start for each test, export a factory function in addition.`
    }
  ]
};
