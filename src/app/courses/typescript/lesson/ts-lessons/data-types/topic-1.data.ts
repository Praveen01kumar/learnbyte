import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `1. The map of TypeScript data types`,
  level: `beginner`,
  paragraphs: [
    `Every value in a running JavaScript program is either a primitive or an object. TypeScript starts from that same split and then adds something JavaScript does not have: types that combine other types, and a few special types that describe "anything", "nothing" or "not sure yet".`,
    `It helps to think of a type as a set of values. The type boolean is a set with two members. The type string is an endless set. The literal type "open" is a set with one member. Checking an assignment then becomes a simple question: is everything in the first set also in the second? You can put "open" where string is wanted, and not the other way round.`,
    `That picture explains nearly every rule you will meet later. Unions make a set larger, adding a required property makes it smaller, and the special types sit at the very top and the very bottom.`
  ],
  analogy: `A supermarket has sections, and each section has shelves. You do not memorise ten thousand products. You learn that yoghurt is a dairy thing, and the rest is walking.`,
  diagram: `TypeScript types
|-- primitives      string  number  boolean  bigint  symbol  null  undefined
|-- object types    { ... }  arrays  tuples  functions  classes  Date  Map  Set
|-- narrowed sets   "open"  42  true  enums  template literals
|-- combinations    A | B   A & B
|-- special         unknown  any  never  void  object`,
  wrongCode: `type RoomStatus = "open" | "booked";

const typed: string = "maintenance";
const status: RoomStatus = typed;`,
  compilerError: `index.ts(4,7): error TS2322: Type 'string' is not assignable to type 'RoomStatus'.`,
  code: `type RoomStatus = "open" | "booked";

const status: RoomStatus = "booked";
const label: string = status;
const seats: number = 12;
const facilities: string[] = ["projector", "whiteboard"];
const position: [floor: number, door: string] = [3, "3.14"];

console.log(label.toUpperCase(), seats);
console.log(facilities.join(" + "));
console.log(\`floor \${position[0]}, door \${position[1]}\`);`,
  compilerResult: `No errors.`,
  output: `BOOKED 12
projector + whiteboard
floor 3, door 3.14`,
  note: `When an assignment fails, ask which of the two sets is larger. The error nearly always says that you tried to put a large set into a small one.`,
  mistakes: [
    `Choosing string for everything that happens to be text. Codes, states and categories usually come from a short list, and the type can say so.`,
    `Learning the types as separate facts. Ask what set of values each one describes and most rules follow.`
  ],
  edgeCases: [
    `A type can also be too narrow. If the set of values is controlled by another system and grows every month, a fixed list in your code breaks on data that is perfectly valid.`
  ],
  subsections: [
    {
      heading: `1.1 Primitives in one minute`,
      level: `beginner`,
      paragraphs: [
        `Seven primitives exist: string, number, boolean, bigint, symbol, null and undefined. You will use the first three all day. There is one number type for whole numbers and decimals alike, bigint is for integers beyond what number can hold exactly, and symbol is mostly for library authors.`,
        `Write them in lowercase. String with a capital S is the type of a wrapper object, not of ordinary text, and the compiler will tell you so with an odd-looking message. Everything else about them is in the primitive types lesson.`
      ],
      analogy: `Flour, salt and water are not exciting. Nobody frames them. Yet every loaf on the shelf is made of them.`,
      wrongCode: `const shoeSize: String = "42";
const printed: string = shoeSize;`,
      compilerError: `index.ts(2,7): error TS2322: Type 'String' is not assignable to type 'string'.
  'string' is a primitive, but 'String' is a wrapper object. Prefer using 'string' when possible.`,
      code: `const trackTitle: string = "Low Tide";
const beatsPerMinute: number = 92.5;
const explicit: boolean = false;
const streams: bigint = 9_007_199_254_740_993n;

console.log(trackTitle, beatsPerMinute, explicit);
console.log(streams + 1n);
console.log(Number(streams) === 9_007_199_254_740_992);`,
      compilerResult: `No errors.`,
      output: `Low Tide 92.5 false
9007199254740994n
true`,
      note: `Money in number loses cents through rounding sooner or later. Count in the smallest unit, so 1999 instead of 19.99, and format it for display.`
    },
    {
      heading: `1.2 What typeof reports and what the type says`,
      level: `beginner`,
      paragraphs: [
        `There are two views of the same value. At runtime, typeof gives you one of eight words, and it is coarse: arrays, dates and null all report "object". The compiler's view is far more detailed, but it exists only before the program runs.`,
        `So whenever you need to branch at runtime, you have to work with what JavaScript can see: typeof for primitives, Array.isArray for arrays, instanceof for classes, or a property you check for.`
      ],
      analogy: `The luggage scanner at an airport sees shapes: bottle, laptop, shoe. The label on your suitcase says "birthday present for Nora". Both are true, and the scanner cannot read the label.`,
      code: `function runtimeKind(value: string | number | string[] | Date | null): string {
  if (value === null) return "null";
  if (Array.isArray(value)) return \`array of \${value.length}\`;
  if (value instanceof Date) return \`date in \${value.getUTCFullYear()}\`;
  return typeof value;
}

console.log(typeof ["a"], typeof null, typeof new Date(0));
console.log(runtimeKind(["a", "b"]));
console.log(runtimeKind(new Date(0)));
console.log(runtimeKind(null), runtimeKind(7));`,
      compilerResult: `No errors.`,
      output: `object object object
array of 2
date in 1970
null number`,
      note: `Test for null first. Since typeof null is "object", a check like typeof value === "object" lets null through and the next property access throws.`
    }
  ]
};
