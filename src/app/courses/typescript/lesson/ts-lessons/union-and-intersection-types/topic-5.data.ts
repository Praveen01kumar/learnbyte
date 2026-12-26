import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `5. The mirror: functions and keyof`,
  level: `advanced`,
  paragraphs: [
    `The two operators swap roles whenever a type stands in an input position. The most important example is a function parameter. If a value is one of two functions and you do not know which, you may only call it with an argument that suits both. So a union of functions takes an intersection of parameters.`,
    `It feels strange until you think of the caller. Whoever holds "a function for A or a function for B" has to be prepared for either.`,
    `The reverse applies to an intersection of functions. A value that is both functions can be called in both ways, which is what an overloaded function is.`
  ],
  analogy: `Two printers stand in the hall, one takes A4 and the other takes letter size. If you have to send a sheet without knowing which printer gets it, the sheet must fit both.`,
  wrongCode: `type PrintNumber = (value: number) => string;
type PrintText = (value: string) => string;

function run(printer: PrintNumber | PrintText): string {
  return printer("12");
}`,
  compilerError: `index.ts(5,18): error TS2345: Argument of type 'string' is not assignable to parameter of type 'never'.`,
  code: `type NeedsTitle = (item: { title: string }) => string;
type NeedsPrice = (item: { price: number }) => string;

function render(printer: NeedsTitle | NeedsPrice): string {
  return printer({ title: "Kettle", price: 32 });
}

console.log(render((item: { title: string }) => item.title.toUpperCase()));
console.log(render((item: { price: number }) => \`\${item.price} EUR\`));`,
  compilerResult: `No errors. The parameter must satisfy both descriptions, so the object carries a title and a price.`,
  output: `KETTLE
32 EUR`,
  note: `When an error says that an argument is not assignable to never, and you are calling a function from a table or an array, you have a union of functions with conflicting parameters.`,
  mistakes: [
    `Trying to call a union of functions with a value that fits just one of them.`,
    `Expecting a callback list typed ((a: A) => void)[] | ((b: B) => void)[] to be usable without a check.`
  ],
  edgeCases: [
    `Calls on a union of array types go through the same logic. In TypeScript 5.0 map and forEach work on string[] | number[], while filter, find and reduce are reported as not callable. The type (string | number)[] has no such problem.`
  ],
  subsections: [
    {
      heading: `5.1 keyof turns one into the other`,
      level: `intermediate`,
      paragraphs: [
        `keyof gives you the names you may safely use on a type. On a union those are only the names that all members share. On an intersection those are the names of all parts.`,
        `Put as a formula: keyof (A | B) is keyof A & keyof B, and keyof (A & B) is keyof A | keyof B. You do not need to memorise that. It follows from what can be read.`
      ],
      analogy: `The keys that work for "flat 1 or flat 2, no idea which" are the keys that open both. The keys on a caretaker's ring for "flat 1 and flat 2" are all of them.`,
      wrongCode: `interface Train {
  line: string;
  platform: number;
}
interface Bus {
  line: string;
  stop: string;
}

const field: keyof (Train | Bus) = "platform";`,
      compilerError: `index.ts(10,7): error TS2322: Type '"platform"' is not assignable to type '"line"'.`,
      code: `interface Train {
  line: string;
  platform: number;
}
interface Bus {
  line: string;
  stop: string;
}

const shared: keyof (Train | Bus) = "line";
const all: (keyof (Train & Bus))[] = ["line", "platform", "stop"];

function read(ride: Train | Bus): string {
  return ride[shared];
}

console.log(read({ line: "N4", stop: "Harbour" }), all.length);`,
      compilerResult: `No errors.`,
      output: `N4 3`,
      note: `To get all names of a union, apply keyof to each member separately with a small conditional type: T extends unknown ? keyof T : never.`
    },
    {
      heading: `5.2 Merging objects with a generic function`,
      level: `advanced`,
      paragraphs: [
        `A function that merges two objects is the standard use of an intersection with type parameters. It takes A and B and returns A & B. Callers keep every property without naming a type.`,
        `There is a gap. At runtime the second object overwrites properties of the first, while the type claims that both definitions hold. If the names are distinct the type is accurate. If they overlap with different types, it is wrong.`
      ],
      analogy: `Two people fill one suitcase. If each packs different things, the list "yours plus mine" is right. If both put a hat in the only hat compartment, the second hat wins and the list still promises two.`,
      wrongCode: `function merge<A extends object, B extends object>(first: A, second: B): A & B {
  return { ...first, ...second };
}

const lamp = merge({ watts: 40 }, { watts: "forty" });
const watts: number = lamp.watts.valueOf().toFixed(0);`,
      compilerError: `index.ts(6,34): error TS2339: Property 'valueOf' does not exist on type 'never'.`,
      code: `type Merge<A, B> = Omit<A, keyof B> & B;

function merge<A extends object, B extends object>(first: A, second: B): Merge<A, B> {
  return { ...first, ...second };
}

const lamp = merge({ watts: 40, room: "hall" }, { watts: "forty" });
console.log(lamp.watts.toUpperCase(), lamp.room);`,
      compilerResult: `No errors.`,
      output: `FORTY hall`,
      note: `Merge removes from A everything that B defines, which is what the spread does. The body needs no assertion, because the compiler can check the spread against that type.`
    }
  ]
};
