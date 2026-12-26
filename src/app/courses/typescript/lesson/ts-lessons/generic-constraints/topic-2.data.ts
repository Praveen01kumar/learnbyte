import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `2. How calls are tested against a constraint`,
  level: `beginner`,
  paragraphs: [
    `Two different errors point at a violated constraint, and it pays to know them apart. If T was inferred from an argument, the compiler reports the argument: TS2345, Argument of type X is not assignable to parameter of type Y. If you wrote the type argument yourself, or used it in an annotation, you get TS2344: Type X does not satisfy the constraint Y.`,
    `What happens internally when inference fails the test is worth a sentence. The compiler infers a candidate, sees that it does not satisfy the constraint, and uses the constraint in place of T to check the arguments. That is why the message for a call mentions the constraint as if it were the parameter type. With an object literal the compiler goes one step further, marks the offending spot inside the literal and reports TS2322 there.`,
    `So when such a message lists a missing property, look at the value you pass and not at the function.`
  ],
  analogy: `At the climbing hall two people may stop you. At the entrance they look at your shoes. When you book by phone, they ask for your shoe size and refuse on the basis of the answer. One rule, two moments.`,
  wrongCode: `type Labelled<Item extends { sku: string }> = { item: Item; label: string };

const lamp: Labelled<{ watt: number }> = { item: { watt: 9 }, label: "lamp" };`,
  compilerError: `index.ts(3,22): error TS2344: Type '{ watt: number; }' does not satisfy the constraint '{ sku: string; }'.
  Property 'sku' is missing in type '{ watt: number; }' but required in type '{ sku: string; }'.`,
  code: `type Labelled<Item extends { sku: string }> = { item: Item; label: string };

function labelled<Item extends { sku: string }>(item: Item): Labelled<Item> {
  return { item, label: \`[\${item.sku}]\` };
}

const lamp = labelled({ sku: "LMP-9", watt: 9 });
const rope: Labelled<{ sku: string; metres: number }> = labelled({ sku: "RP-1", metres: 30 });

console.log(lamp.label, lamp.item.watt);
console.log(rope.label, rope.item.metres);`,
  compilerResult: `No errors.`,
  output: `[LMP-9] 9
[RP-1] 30`,
  note: `A generic alias or interface with a constraint passes the duty on. Any function that uses Labelled<Item> must constrain its own Item in the same way.`,
  mistakes: [
    `Repeating a constraint in slightly different words in ten places. Name it once as an interface.`,
    `Taking TS2345 as a complaint about generics. It is an ordinary mismatch between a value and what the function needs.`
  ],
  edgeCases: [
    `Constraints are checked where the type argument is written, even if the type is never used for a value.`
  ],
  subsections: [
    {
      heading: `2.1 Several requirements at once`,
      level: `intermediate`,
      paragraphs: [
        `A type parameter has one constraint, but it can be an intersection. T extends HasPrice & HasStock demands both. Small interfaces combined at the point of use are more flexible than a big one that anticipates every case.`,
        `Order makes no difference. If two parts contain the same property with incompatible types, the property becomes never and no caller can satisfy the constraint. The function looks fine and cannot be called.`
      ],
      analogy: `For the night train you need a ticket and a reservation. They are issued at two different counters and checked by one conductor.`,
      wrongCode: `interface HasPrice {
  cents: number;
}
interface HasStock {
  inStock: number;
}

function stockValue<Item extends HasPrice & HasStock>(items: Item[]): number {
  return items.reduce((sum, item) => sum + item.cents * item.inStock, 0);
}

stockValue([{ cents: 250 }]);`,
      compilerError: `index.ts(12,13): error TS2322: Type '{ cents: number; }' is not assignable to type 'HasPrice & HasStock'.
  Property 'inStock' is missing in type '{ cents: number; }' but required in type 'HasStock'.`,
      code: `interface HasPrice {
  cents: number;
}
interface HasStock {
  inStock: number;
}

function mostValuable<Item extends HasPrice & HasStock>(items: Item[]): Item {
  const value = (item: Item): number => item.cents * item.inStock;
  return items.reduce((best, item) => (value(item) > value(best) ? item : best));
}

const spices = [
  { cents: 250, inStock: 40, spice: "cumin" },
  { cents: 900, inStock: 12, spice: "saffron" },
];
console.log(mostValuable(spices).spice);`,
      compilerResult: `No errors.`,
      output: `saffron`,
      note: `40 times 250 is 10000, 12 times 900 is 10800. Close, but saffron wins.`
    },
    {
      heading: `2.2 object, {} and unknown as bounds`,
      level: `intermediate`,
      paragraphs: [
        `Three very general constraints get mixed up a lot. T extends unknown is the same as no constraint. T extends {} excludes only null and undefined, while numbers and strings pass. T extends object excludes all primitives and admits objects, arrays and functions.`,
        `Pick object if you use the value as a key in a WeakMap or spread it into a new object. Pick {} if you merely want to rule out missing values.`
      ],
      analogy: `"Anyone", "anyone who shows up" and "anyone who arrives by car" are three different invitations, although at a quick reading they all sound generous.`,
      wrongCode: `const notes = new WeakMap<object, string>();

function annotate<Target extends object>(target: Target, note: string): Target {
  notes.set(target, note);
  return target;
}

annotate("poster", "torn corner");`,
      compilerError: `index.ts(8,10): error TS2345: Argument of type 'string' is not assignable to parameter of type 'object'.`,
      code: `const notes = new WeakMap<object, string>();

function annotate<Target extends object>(target: Target, note: string): Target {
  notes.set(target, note);
  return target;
}

function present<Value extends {}>(value: Value | null | undefined, fallback: Value): Value {
  return value ?? fallback;
}

const vase = annotate({ room: 4, glazed: true }, "handle repaired");
console.log(vase.room, notes.get(vase));
console.log(present<number>(null, 0), present<string>("dusty", "clean"));`,
      compilerResult: `No errors.`,
      output: `4 handle repaired
0 dusty`,
      note: `typescript-eslint warns about {} in most places, because people write it when they mean object. As a constraint against null it is a legitimate choice.`
    }
  ]
};
