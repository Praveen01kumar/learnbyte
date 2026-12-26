import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `5. Designing for extension and choosing the right tool`,
  level: `advanced`,
  paragraphs: [
    `You can use augmentation the other way round and invite others to extend your own module. Export an interface that works as a registry: each key is a name, each value the type that belongs to it. Functions of your module are generic over the keys. Every feature adds its entry in its own file, and the core never has to know the features.`,
    `This gives a type-safe event system or command list without a central file that everybody edits. The price is distance. The list of keys exists nowhere in one place, and a reader has to search for the pieces.`,
    `Therefore use it across package borders, where nobody can edit the core. Inside one application a plain union or interface in one file is easier to follow.`
  ],
  analogy: `At a potluck dinner there is an empty table and a stack of cards. Everyone who brings a dish writes a card. The host never planned a menu, and still every pot has a label.`,
  wrongCode: `// file: bus.ts
export interface EventMap {
  started: { at: string };
}
export function emit<Name extends keyof EventMap>(name: Name, data: EventMap[Name]): string {
  return \`\${name} \${JSON.stringify(data)}\`;
}
// file: index.ts
import { emit } from "./bus.js";
console.log(emit("invoicePaid", { cents: 900 }));`,
  compilerError: `index.ts(2,18): error TS2345: Argument of type '"invoicePaid"' is not assignable to parameter of type '"started"'.`,
  code: `// file: bus.ts
export interface EventMap {
  started: { at: string };
}
export function emit<Name extends keyof EventMap>(name: Name, data: EventMap[Name]): string {
  return \`\${name} \${JSON.stringify(data)}\`;
}
// file: invoices.ts
import { emit } from "./bus.js";

declare module "./bus.js" {
  interface EventMap {
    invoicePaid: { cents: number };
  }
}
export const pay = (cents: number): string => emit("invoicePaid", { cents });
// file: index.ts
import { emit } from "./bus.js";
import { pay } from "./invoices.js";

console.log(emit("started", { at: "09:00" }));
console.log(pay(900));`,
  compilerResult: `No errors.`,
  output: `started {"at":"09:00"}
invoicePaid {"cents":900}`,
  note: `Prefix the keys with the name of the feature. Two features that pick the same key with different types get a compile error, which is good, but only one of them can keep it.`,
  mistakes: [
    `Building a registry for three events that all live in one application.`,
    `Scattering augmentations over ordinary source files. Put them into the file of the feature or into the types folder, where people look.`
  ],
  edgeCases: [
    `A registry interface must be an interface and has to be exported by name. A type alias cannot be extended.`
  ],
  subsections: [
    {
      heading: `5.1 Which kind of declaration do you need`,
      level: `intermediate`,
      paragraphs: [
        `Go through the questions in order. Is there an @types package? Install it. Is the module a JavaScript file of your own? Put a .d.ts with the same name next to it. Is it an untyped package? Write an ambient module. Is it a family of asset imports? Use a wildcard. Does the package have types that lack something? Augment it.`,
        `The first two are by far the best, since the description is attached to the thing described.`
      ],
      analogy: `Ask for the original manual first. Then look for a note on the machine itself. Only when there is neither do you write one and hang it on the wall.`,
      code: `// file: recipes/scale.js
export function scaleRecipe(grams, guests) {
  return grams.map((amount) => amount * guests);
}
// file: recipes/scale.d.ts
export declare function scaleRecipe(grams: readonly number[], guests: number): number[];
// file: index.ts
import { scaleRecipe } from "./recipes/scale.js";

const forFour = scaleRecipe([80, 12.5], 4);
console.log(forFour);`,
      compilerResult: `No errors.`,
      output: `[ 320, 50 ]`,
      note: `No declare module is involved here. For a relative file, the neighbouring .d.ts is the only correct place, and an ambient module with a relative name is refused as TS2436.`
    },
    {
      heading: `5.2 Testing a declaration against the real package`,
      level: `advanced`,
      paragraphs: [
        `The compiler never compares your description with the package. You can. A small smoke test imports the package, calls the functions you declared and looks at the results with typeof. Run it with your other tests, and an update that changes something is noticed on the day of the update.`,
        `Typing the list of expected exports with keyof typeof on a namespace import keeps the test in step with the declaration.`
      ],
      analogy: `The spare key is cut. Before you leave it with the neighbours, you try it in the lock once, while you still have the other one in your pocket.`,
      code: `// file: node_modules/moon-kit/package.json
{ "name": "moon-kit", "version": "1.2.0", "type": "module", "main": "index.js" }
// file: node_modules/moon-kit/index.js
export const phase = (day) => (day % 29 < 15 ? "waxing" : "waning");
export const cycleDays = 29;
// file: types/moon-kit.d.ts
declare module "moon-kit" {
  export function phase(day: number): "waxing" | "waning";
  export const cycleDays: number;
}
// file: index.ts
import * as moon from "moon-kit";

const expected: Record<keyof typeof moon, "function" | "number"> = {
  phase: "function",
  cycleDays: "number",
};

for (const [name, kind] of Object.entries(expected)) {
  const actual = typeof Reflect.get(moon, name);
  console.log(\`\${name}: \${actual === kind ? "ok" : \`expected \${kind}, found \${actual}\`}\`);
}
console.log(moon.phase(20) === "waning" ? "phase values ok" : "phase values changed");`,
      compilerResult: `No errors.`,
      output: `phase: ok
cycleDays: ok
phase values ok`,
      note: `If you add a function to the declaration, the record is incomplete and does not compile until you extend the test as well.`
    }
  ]
};
