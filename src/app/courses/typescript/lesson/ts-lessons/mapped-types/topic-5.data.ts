import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `5. Functions that return mapped types`,
  level: `advanced`,
  paragraphs: [
    `Sooner or later you want a function that performs the transformation the type describes. The signature is easy. The body is where people get stuck, because objects are filled in a loop and the compiler checks each assignment with what it knows at that moment.`,
    `An empty object is not a { [K in keyof T]: R }, so starting with const result = {} and returning it fails. No amount of checking proves that a loop over Object.keys has visited every key. You need one assertion, and the skill lies in keeping it small and placing it at the end.`,
    `With that in place the callers benefit: they pass an object and get back an object with the same keys and new value types.`
  ],
  analogy: `A translator promises that every page comes back in French. You trust the promise as a whole. Nobody phones you after each page.`,
  wrongCode: `function mapValues<T extends object, R>(source: T, change: (value: T[keyof T]) => R): { [K in keyof T]: R } {
  const result = {};
  return result;
}`,
  compilerError: `index.ts(3,3): error TS2322: Type '{}' is not assignable to type '{ [K in keyof T]: R; }'.`,
  code: `function mapValues<T extends object, R>(source: T, change: (value: T[keyof T]) => R): { [K in keyof T]: R } {
  const keys = Object.keys(source) as (keyof T)[];
  const entries = keys.map((key) => [key, change(source[key])]);
  return Object.fromEntries(entries) as { [K in keyof T]: R };
}

const pricesInCents = { scarf: 1450, gloves: 990 };
const labels = mapValues(pricesInCents, (cents) => \`EUR \${(cents / 100).toFixed(2)}\`);

console.log(labels.scarf);
console.log(Object.keys(labels));`,
  compilerResult: `No errors.`,
  output: `EUR 14.50
[ 'scarf', 'gloves' ]`,
  note: `mapValues is a helper you write once and test once. After that, no other file needs the assertion.`,
  mistakes: [
    `Scattering assertions over every line of the loop. One at the return says the same and is easier to review.`,
    `Declaring the result as Partial and returning it as it is. The caller then has to check for undefined that cannot occur.`
  ],
  edgeCases: [
    `Object.keys lists only the object's own enumerable string keys. Symbols, inherited properties and getters on a prototype are in the type but not in your result.`
  ],
  subsections: [
    {
      heading: `5.1 Let TypeScript infer the source type`,
      level: `advanced`,
      paragraphs: [
        `Inference also works through a mapped type in reverse. If a parameter has the type { [K in keyof T]: Reader<T[K]> }, TypeScript looks at the object you pass, takes each property apart, and reconstructs T. You describe the readers, and the shape of the result appears by itself.`,
        `This is how schema libraries give you a typed object from a definition. The example does it for a line from a CSV file.`
      ],
      analogy: `Look at a key rack where each hook has a shape cut out for its key, and you can tell which keys belong there without seeing any of them.`,
      wrongCode: `type Readers<T> = { [K in keyof T]: (cell: string) => T[K] };

function readRow<T>(cells: string[], readers: Readers<T>): T {
  const keys = Object.keys(readers) as (keyof T)[];
  return Object.fromEntries(keys.map((key, index) => [key, readers[key](cells[index])])) as T;
}

const delivery = readRow(["Leek", "24"], { product: (cell) => cell, crates: (cell) => Number(cell) });
console.log(delivery.crates.toUpperCase());`,
      compilerError: `index.ts(9,29): error TS2339: Property 'toUpperCase' does not exist on type 'number'.`,
      code: `type Readers<T> = { [K in keyof T]: (cell: string) => T[K] };

function readRow<T>(line: string, readers: Readers<T>): T {
  const cells = line.split(";");
  const keys = Object.keys(readers) as (keyof T)[];
  return Object.fromEntries(keys.map((key, index) => [key, readers[key](cells[index])])) as T;
}

const delivery = readRow("Leek;24;yes", {
  product: (cell) => cell,
  crates: (cell) => Number(cell),
  organic: (cell) => cell === "yes",
});

console.log(delivery);
console.log(delivery.crates / 2, delivery.organic);`,
      compilerResult: `No errors. T is inferred as an object with product: string, crates: number and organic: boolean.`,
      output: `{ product: 'Leek', crates: 24, organic: true }
12 true`,
      note: `The order of the properties decides which cell each reader gets. The type cannot express that, so mention it in the documentation of the function.`
    },
    {
      heading: `5.2 Typed keys, and when they lie`,
      level: `intermediate`,
      paragraphs: [
        `Object.keys returns string[] and not (keyof T)[]. That annoys everybody at first, but there is a reason: a variable of type Stall may hold an object with more properties than Stall lists. The compiler refuses to promise you something it cannot know.`,
        `If you created the object yourself, right there, the assertion is safe. Wrap it in a small function with a name that others recognise. If the object came from somewhere else, loop over a list of keys that you control.`
      ],
      analogy: `You may read out the guest list you wrote. For the crowd that came in off the street you need to look at who is there.`,
      wrongCode: `const stall = { apples: 14, pears: 6 };

let pieces = 0;
for (const fruit of Object.keys(stall)) {
  pieces += stall[fruit];
}`,
      compilerError: `index.ts(5,13): error TS7053: Element implicitly has an 'any' type because expression of type 'string' can't be used to index type '{ apples: number; pears: number; }'.
  No index signature with a parameter of type 'string' was found on type '{ apples: number; pears: number; }'.`,
      code: `function ownKeys<T extends object>(literal: T): (keyof T)[] {
  return Object.keys(literal) as (keyof T)[];
}

const stall = { apples: 14, pears: 6 };

let pieces = 0;
for (const fruit of ownKeys(stall)) {
  pieces += stall[fruit];
}
console.log(pieces);

const wider: { apples: number } = stall;
console.log(ownKeys(wider));`,
      compilerResult: `No errors.`,
      output: `20
[ 'apples', 'pears' ]`,
      note: `Look at the last line of the output. The type says the only key is apples, and the array contains pears as well.`
    }
  ]
};
