import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `6. A first look at generic functions`,
  level: `advanced`,
  paragraphs: [
    `Some functions do not care about the type of their input, but the result depends on it. Take the last element of a list. A list of strings should give a string, a list of dates should give a date. With unknown you lose that connection, and writing a copy for each type is silly.`,
    `A type parameter solves it. Write a name in angle brackets before the parameter list, use it where the type repeats, and the compiler fills it in at each call. You rarely specify it yourself. The generic lessons later in the course take this much further, so see it here as a preview.`
  ],
  analogy: `A left-luggage office gives back what you handed in. Hand in a violin and you get a violin. The office needs no separate counter for violins.`,
  wrongCode: `function lastOf(items: readonly unknown[]): unknown {
  return items[items.length - 1];
}

const lastStop = lastOf(["Harbour", "Market", "Station"]);
console.log(lastStop.toUpperCase());`,
  compilerError: `index.ts(6,13): error TS18046: 'lastStop' is of type 'unknown'.`,
  code: `function lastOf<Item>(items: readonly Item[]): Item | undefined {
  return items[items.length - 1];
}

const lastStop = lastOf(["Harbour", "Market", "Station"]);
const lastFare = lastOf([210, 340]);

console.log(lastStop?.toUpperCase());
console.log((lastFare ?? 0) + 10);
console.log(lastOf([]));`,
  compilerResult: `No errors.`,
  output: `STATION
350
undefined`,
  note: `A type parameter should appear at least twice in the signature. If it appears once, it connects nothing, and an ordinary type does the same job.`,
  mistakes: [
    `Adding type parameters to functions that work with one type. It makes the signature longer and nothing safer.`,
    `Casting inside a generic function to make the body compile. It often means that the signature promises more than you can keep.`
  ],
  edgeCases: [
    `Type parameters are erased like all types, so a generic function cannot ask at runtime which type it was called with.`
  ],
  subsections: [
    {
      heading: `6.1 Two type parameters and a callback`,
      level: `advanced`,
      paragraphs: [
        `Many useful helpers take data of one type and a callback that turns it into another. Both types are open, and both are inferred: the first from the data, the second from what the callback returns.`,
        `Follow the types through the example. The list decides Item, so the callback knows its parameter. The callback's result decides Key, and Key shows up again in the returned Map.`
      ],
      analogy: `In a sorting office you say "by postcode" or "by weight". The letters stay letters, and what is written on the bins depends on the rule you gave.`,
      wrongCode: `function countBy<Item, Key>(items: readonly Item[], keyOf: (item: Item) => Key): Map<Key, number> {
  const counts = new Map<Key, number>();
  for (const item of items) {
    counts.set(keyOf(item), (counts.get(keyOf(item)) ?? 0) + 1);
  }
  return counts;
}

const byLength = countBy(["fig", "plum", "kiwi"], (fruit) => fruit.length);
byLength.get("fig");`,
      compilerError: `index.ts(10,14): error TS2345: Argument of type 'string' is not assignable to parameter of type 'number'.`,
      code: `function countBy<Item, Key>(items: readonly Item[], keyOf: (item: Item) => Key): Map<Key, number> {
  const counts = new Map<Key, number>();
  for (const item of items) {
    const key = keyOf(item);
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  return counts;
}

const byLength = countBy(["fig", "plum", "kiwi"], (fruit) => fruit.length);
const byColour = countBy(
  [{ id: 1, colour: "red" }, { id: 2, colour: "red" }],
  (tile) => tile.colour,
);

console.log("four letters:", byLength.get(4));
console.log("red tiles:", byColour.get("red"));`,
      compilerResult: `No errors.`,
      output: `four letters: 2
red tiles: 2`,
      note: `The error in the wrong version appears at the call to get, far from the helper. That is the connection between the types doing its work.`
    },
    {
      heading: `6.2 Wrapping any function without losing its type`,
      level: `advanced`,
      paragraphs: [
        `Logging, timing and retrying are jobs you want to add around existing functions. The wrapper should have the same signature as the function it wraps. For that you capture the parameter list as a tuple type and the result as another type parameter.`,
        `The spread of ...args in the inner function passes everything through. Callers of the wrapped function get the same checks as before and will not even notice the wrapper. Rest parameters, which make this possible, have their own lesson.`
      ],
      analogy: `A gift shop wraps a book or a teapot. The parcel is still opened by the same person, at the same party, and there is still a teapot in it.`,
      wrongCode: `function logged<Args extends unknown[], Result>(
  name: string,
  work: (...args: Args) => Result,
): (...args: Args) => Result {
  return (...args) => work(...args);
}

const area = logged("area", (width: number, depth: number) => width * depth);
area(4, "5");`,
      compilerError: `index.ts(9,9): error TS2345: Argument of type 'string' is not assignable to parameter of type 'number'.`,
      code: `function logged<Args extends unknown[], Result>(
  name: string,
  work: (...args: Args) => Result,
): (...args: Args) => Result {
  return (...args) => {
    const result = work(...args);
    console.log(\`\${name}(\${args.join(", ")}) -> \${result}\`);
    return result;
  };
}

const area = logged("area", (width: number, depth: number) => width * depth);
const initials = logged("initials", (first: string, last: string) => first[0] + last[0]);

const plot = area(4, 5);
console.log(plot + 1, initials("Noor", "Haddad").toLowerCase());`,
      compilerResult: `No errors.`,
      output: `area(4, 5) -> 20
initials(Noor, Haddad) -> NH
21 nh`,
      note: `A wrapped arrow function has no useful this. Methods that rely on this need more care, which is the subject of a later lesson on declaring this.`
    }
  ]
};
