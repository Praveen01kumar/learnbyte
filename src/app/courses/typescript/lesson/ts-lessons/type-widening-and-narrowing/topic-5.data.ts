import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `5. Where narrowing gets lost`,
  level: `advanced`,
  paragraphs: [
    `You have checked the variable, the next line uses it in a callback, and the compiler claims it may be undefined. The frustrating part is that it is right.`,
    `A callback runs at some later time. Between the check and that moment anyone can have assigned a new value to a let. The control flow graph of the outer function does not say when the inner one is called, so the checker starts the inner function with the declared type.`,
    `With const the question does not arise, as nothing can change. The narrowing therefore survives inside function expressions and arrow functions. The same is true for a parameter that is never assigned to anywhere in the function.`
  ],
  analogy: `You look into the fridge, see milk, and promise pancakes for tomorrow. By tomorrow somebody may have drunk the milk. If the fridge is locked and you hold the only key, the promise is safe.`,
  wrongCode: `let gardenTap: string | undefined = process.argv[7] ?? "tap 3";

function schedule(tasks: (() => void)[]): void {
  if (gardenTap !== undefined) {
    tasks.push(() => console.log(gardenTap.toUpperCase()));
  }
}

schedule([]);
gardenTap = undefined;`,
  compilerError: `index.ts(5,34): error TS18048: 'gardenTap' is possibly 'undefined'.`,
  code: `let gardenTap: string | undefined = "tap 3";
const tasks: (() => void)[] = [];

function schedule(): void {
  const tap = gardenTap;
  if (tap !== undefined) {
    tasks.push(() => console.log("watering with " + tap.toUpperCase()));
  }
}

schedule();
gardenTap = undefined;
tasks.forEach((task) => task());`,
  compilerResult: `No errors. The const tap keeps both the value and the knowledge about it.`,
  output: `watering with TAP 3`,
  note: `Copy to a const, check the const, use the const. This three-step habit solves nearly every case of lost narrowing.`,
  mistakes: [
    `Reaching for an exclamation mark to silence the message. If the variable does change before the callback runs, you have hidden a real crash.`,
    `Moving the check into the callback without thinking about what should happen when it fails there.`
  ],
  edgeCases: [
    `TypeScript 5.4 relaxed the rule: a let or parameter keeps its narrowing in closures created after its last assignment. Course only, not usable in this site's code. The const copy works in every version.`
  ],
  subsections: [
    {
      heading: `5.1 Assignments inside callbacks go unnoticed`,
      level: `advanced`,
      paragraphs: [
        `The reverse situation is stranger. You set a variable inside forEach and read it afterwards. The outer flow graph contains no trace of that assignment, because it happens within another function. As far as the compiler can see, the variable still has its initial value.`,
        `If that value was undefined, a check for "not undefined" leaves nothing over, and the type becomes never. The message about a property missing on never is hard to understand without this background.`
      ],
      analogy: `You send a child to the shop and stare at the empty table. For you the table is empty, whatever is being bought at this moment.`,
      wrongCode: `const finishers = ["Noor", "Pavel", "Ruta"];
let longest: string | undefined = undefined;

finishers.forEach((name) => {
  if (name.length > 4) longest = name;
});

if (longest !== undefined) {
  console.log(longest.toUpperCase());
}`,
      compilerError: `index.ts(9,23): error TS2339: Property 'toUpperCase' does not exist on type 'never'.`,
      code: `const finishers = ["Noor", "Pavel", "Ruta"];
let longest: string | undefined = undefined;

for (const name of finishers) {
  if (name.length > 4) longest = name;
}

if (longest !== undefined) {
  console.log(longest.toUpperCase());
}
console.log(finishers.find((name) => name.length > 4));`,
      compilerResult: `No errors.`,
      output: `PAVEL
Pavel`,
      note: `A for...of loop is part of the same function, so its assignments count. Often a method that returns a value, such as find or reduce, makes the variable unnecessary.`
    },
    {
      heading: `5.2 Function calls are trusted too much`,
      level: `advanced`,
      paragraphs: [
        `Properties can be narrowed as well: after if (pot.lid) the property pot.lid has lost its undefined. But what if you call a method in between that removes the lid? A strict checker would have to forget everything about pot at every call. That would make properties nearly unusable, so TypeScript keeps the knowledge and accepts being wrong now and then.`,
        `This is a deliberate gap. The compiler stays silent, and the program fails.`
      ],
      analogy: `You counted the chairs, left the room for a moment, and still say "eight chairs". It is nearly always correct, and it would be tiring to count again after every sip of coffee.`,
      wrongCode: `interface Tent {
  owner?: string;
}

const tent: Tent = { owner: "Mirela" };

function checkOut(target: Tent): void {
  target.owner = undefined;
}

if (tent.owner !== undefined) {
  checkOut(tent);
  console.log(tent.owner.toUpperCase());
}`,
      compilerError: `No compiler error. At runtime:
TypeError: Cannot read properties of undefined (reading 'toUpperCase')`,
      code: `interface Tent {
  owner?: string;
}

const tent: Tent = { owner: "Mirela" };

function checkOut(target: Tent): void {
  target.owner = undefined;
}

const { owner } = tent;
if (owner !== undefined) {
  checkOut(tent);
  console.log(\`\${owner.toUpperCase()} has left, tent free: \${tent.owner === undefined}\`);
}`,
      compilerResult: `No errors.`,
      output: `MIRELA has left, tent free: true`,
      note: `Reading the property once into a const is the cure here, too. readonly properties and functions without side effects make the gap smaller.`
    },
    {
      heading: `5.3 Access with a changing key`,
      level: `advanced`,
      paragraphs: [
        `Narrowing is attached to a reference the compiler can recognise when it sees it again: a variable, or a chain of property names. An element read with a variable as the key, stock[item], is not such a reference in TypeScript 5.0. The check and the use look identical to you, yet the second read starts from zero.`,
        `Version 5.5 added support for keys that are constant. Until then, and for everything more complicated, store the element first.`
      ],
      analogy: `"The drawer I opened a minute ago" is clear to you. The colleague on the phone only hears "a drawer" and has to ask again.`,
      wrongCode: `const stock: Record<string, number | undefined> = { rope: 12 };

function half(item: string): number {
  if (stock[item] !== undefined) {
    return stock[item] / 2;
  }
  return 0;
}`,
      compilerError: `index.ts(5,12): error TS2532: Object is possibly 'undefined'.`,
      code: `const stock: Record<string, number | undefined> = { rope: 12 };

function half(item: string): number {
  const amount = stock[item];
  if (amount !== undefined) {
    return amount / 2;
  }
  return 0;
}

console.log(half("rope"), half("lantern"));`,
      compilerResult: `No errors.`,
      output: `6 0`,
      note: `The local constant also saves a second lookup. With a Map it is the only option, because a second call to get may return something else.`
    }
  ]
};
