import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `2. The object behind the name`,
  level: `intermediate`,
  paragraphs: [
    `In an ES module the namespace is a real object, created by the engine and not by a line of code. The specification calls it a module namespace exotic object, exotic meaning that it does not follow all the rules of ordinary objects.`,
    `Its keys are the exported names in alphabetical order, whatever order you wrote them in. It has no prototype, so it lacks methods such as hasOwnProperty. It cannot get new properties. And its properties are links to the variables of the module, which you can read but not set.`,
    `TypeScript models the last point by treating every member as read-only. The missing prototype is something it does not model, and one of the few places where a call compiles and then fails.`
  ],
  analogy: `A shop window. You see everything that is on offer, sorted by the owner. When the owner changes a price tag you see the new price. Your hand stops at the glass.`,
  wrongCode: `// file: drone.ts
export const maxAltitude = 120;
// file: index.ts
import * as drone from "./drone.js";

console.log("maxAltitude" in drone);
console.log(drone.hasOwnProperty("maxAltitude"));`,
  compilerError: `No compiler error. At runtime:
true
TypeError: drone.hasOwnProperty is not a function`,
  code: `// file: drone.ts
export function takeOff(): string {
  return "rising";
}
export const maxAltitude = 120;
export const battery = 88;
// file: index.ts
import * as drone from "./drone.js";

console.log(Object.keys(drone));
console.log(Object.hasOwn(drone, "battery"));
console.log(Object.getPrototypeOf(drone));
console.log(Object.isExtensible(drone));`,
  compilerResult: `No errors.`,
  output: `[ 'battery', 'maxAltitude', 'takeOff' ]
true
null
false`,
  note: `Use the static Object methods or the in operator on a namespace. Methods called on the object itself may not be there.`,
  mistakes: [
    `Expecting the keys in source order, for example to build a menu. They are sorted. If order matters, export an array.`,
    `Adding a property to the namespace to share something between files. Even with a cast it throws, because the object is closed.`
  ],
  edgeCases: [
    `JSON.stringify works on a namespace and leaves out functions as always. That is occasionally useful for a module that only holds constants.`
  ],
  subsections: [
    {
      heading: `2.1 Members are live but read-only`,
      level: `intermediate`,
      paragraphs: [
        `Reading drone.speed twice may give two different values, if the module changed its variable in between. Copying the namespace with spread syntax takes a snapshot, and the copy no longer follows.`,
        `Assigning is refused at compile time with TS2540. If the assignment is hidden from the checker, for example in Object.assign, the engine throws a TypeError.`
      ],
      analogy: `The thermometer on the wall of the pool shows the current temperature. Writing 25 on the glass does not warm the water, and a photo from this morning is only a photo.`,
      wrongCode: `// file: pool.ts
export let celsius = 22;
// file: index.ts
import * as pool from "./pool.js";
pool.celsius = 25;`,
      compilerError: `index.ts(2,6): error TS2540: Cannot assign to 'celsius' because it is a read-only property.`,
      code: `// file: pool.ts
export let celsius = 22;

export function heat(degrees: number): void {
  celsius += degrees;
}
// file: index.ts
import * as pool from "./pool.js";

const morning = { ...pool };
pool.heat(3);
console.log("copy:", morning.celsius);
console.log("live:", pool.celsius);

try {
  Object.assign(pool, { celsius: 30 });
} catch (error) {
  console.log(error instanceof TypeError);
}`,
      compilerResult: `No errors.`,
      output: `copy: 22
live: 25
true`,
      note: `This is also why replacing pool.heat in a test fails. Pass the function in as a parameter, or use the module mocking of your test runner.`
    },
    {
      heading: `2.2 Looping over everything a module exports`,
      level: `intermediate`,
      paragraphs: [
        `Because the namespace is an object, Object.entries works on it. If all exports have the same type, the loop variable gets that type and you can treat the module as a small registry: add an exported function, and it takes part.`,
        `Keep such modules pure. One exported constant of a different type between ten functions changes the type of every entry to a union.`
      ],
      analogy: `A choir director says "everyone on this list, sing". New members only need to be on the list. It gets awkward when the piano tuner is on it too.`,
      wrongCode: `// file: password-rules.ts
export const longEnough = (text: string): boolean => text.length >= 10;
export const hasDigit = (text: string): boolean => /\\d/.test(text);
export const version = 3;
// file: index.ts
import * as rules from "./password-rules.js";
for (const rule of Object.values(rules)) {
  console.log(rule("sunflower7"));
}`,
      compilerError: `index.ts(3,15): error TS2349: This expression is not callable.
  Not all constituents of type '((text: string) => boolean) | ((text: string) => boolean) | 3' are callable.
    Type '3' has no call signatures.`,
      code: `// file: password-rules.ts
export const longEnough = (text: string): boolean => text.length >= 10;
export const hasDigit = (text: string): boolean => /\\d/.test(text);
export const noSpaces = (text: string): boolean => !text.includes(" ");
// file: index.ts
import * as rules from "./password-rules.js";

function failedRules(password: string): string[] {
  return Object.entries(rules)
    .filter(([, passes]) => !passes(password))
    .map(([name]) => name);
}

console.log(failedRules("sunflower7"));
console.log(failedRules("my cat"));`,
      compilerResult: `No errors.`,
      output: `[]
[ 'hasDigit', 'longEnough', 'noSpaces' ]`,
      note: `It looks elegant and hides the list from the reader. For more than a handful of rules, or when order matters, write an explicit array.`
    }
  ]
};
