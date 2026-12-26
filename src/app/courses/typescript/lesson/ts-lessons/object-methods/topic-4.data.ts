import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `4. Asking questions about properties`,
  level: `intermediate`,
  paragraphs: [
    `Whether an object has a property sounds like a yes-or-no question. In JavaScript it splits into two: does the object itself have it, or can it be reached through the prototype chain? Object.hasOwn(record, key) answers the first, the in operator the second.`,
    `For dictionaries you want the first. The key "constructor" can be reached on every ordinary object, and in will say yes even though you never stored it.`,
    `Object.hasOwn is the modern form of record.hasOwnProperty(key). The older one is a method on the object, so it can be missing or overwritten. To the compiler both simply return boolean, and in TypeScript 5.0 neither of them narrows a type. The in operator does.`
  ],
  analogy: `"Do you have a car?" can mean one in your garage, or one you may borrow from your parents. For the insurance form it matters which was asked.`,
  wrongCode: `type Entry = { isbn: string } | { ean: string };

function codeOf(entry: Entry): string {
  if (Object.hasOwn(entry, "isbn")) {
    return entry.isbn;
  }
  return "no isbn";
}`,
  compilerError: `index.ts(5,18): error TS2339: Property 'isbn' does not exist on type 'Entry'.
  Property 'isbn' does not exist on type '{ ean: string; }'.`,
  code: `const wordCount: Record<string, number> = { harbour: 3 };

console.log("constructor" in wordCount, Object.hasOwn(wordCount, "constructor"));

function countWord(counts: Record<string, number>, word: string): void {
  counts[word] = Object.hasOwn(counts, word) ? counts[word] + 1 : 1;
}

countWord(wordCount, "harbour");
countWord(wordCount, "constructor");
console.log(wordCount.harbour, wordCount.constructor);`,
  compilerResult: `No errors.`,
  output: `true false
4 1`,
  note: `Test your own dictionary code with the word constructor. Code that uses in, or counts[word] || 0, produces nonsense for it.`,
  mistakes: [
    `Checking presence with if (record[key]). A stored 0, an empty string and false all look absent.`,
    `Calling hasOwnProperty on data from outside. A JSON document may contain a property of that name, and then the call fails.`
  ],
  edgeCases: [
    `An own property holding undefined counts as present for hasOwn and in. Deleting it and setting it to undefined are different operations.`
  ],
  subsections: [
    {
      heading: `4.1 Narrowing a union with in`,
      level: `intermediate`,
      paragraphs: [
        `When you have a union of object shapes without a common tag, in is the check the compiler understands. Inside the branch only the members with that property remain.`,
        `If the property belongs to none of them, TypeScript 4.9 and later adds it to the type as unknown and lets you go on from there. For unions of your own design a literal kind property is still the better tool, since it states the intention.`
      ],
      analogy: `You can tell a train ticket from a plane ticket by looking for a gate number. It works, but a heading that says "plane ticket" would be quicker.`,
      wrongCode: `type Heating = { gasMeter: number } | { heatPumpKw: number };

function describe(heating: Heating): string {
  return "gasMeter" in heating ? \`gas \${heating.heatPumpKw}\` : "heat pump";
}`,
      compilerError: `index.ts(4,49): error TS2339: Property 'heatPumpKw' does not exist on type '{ gasMeter: number; }'.`,
      code: `type Heating = { gasMeter: number } | { heatPumpKw: number };

function describe(heating: Heating): string {
  return "gasMeter" in heating
    ? \`gas, meter at \${heating.gasMeter}\`
    : \`heat pump with \${heating.heatPumpKw} kW\`;
}

console.log(describe({ gasMeter: 48210 }));
console.log(describe({ heatPumpKw: 9 }));`,
      compilerResult: `No errors.`,
      output: `gas, meter at 48210
heat pump with 9 kW`,
      note: `The conclusion in the second branch relies on the declared types. An object with an unexpected additional gasMeter would be sorted into the wrong branch.`
    },
    {
      heading: `4.2 Comparing with Object.is and by content`,
      level: `advanced`,
      paragraphs: [
        `Object.is(a, b) behaves like === with two exceptions: NaN equals itself, and 0 and -0 are different. You rarely call it, but frameworks use it to decide whether a value has changed.`,
        `Neither compares the contents of objects. Two literals with equal properties are different objects, and the compiler even reports a comparison of a value with a fresh literal as always false, TS2839. For flat records, compare the keys and then the values with Object.is.`
      ],
      analogy: `Twins may wear the same coat, the same hat and the same shoes. The passport office still insists that they are two people.`,
      wrongCode: `const seat = { row: 4, letter: "C" };
console.log(seat === { row: 4, letter: "C" });`,
      compilerError: `index.ts(2,13): error TS2839: This condition will always return 'false' since JavaScript compares objects by reference, not value.`,
      code: `type Flat = Record<string, string | number | boolean>;

function sameContent(left: Flat, right: Flat): boolean {
  const keys = Object.keys(left);
  return (
    keys.length === Object.keys(right).length &&
    keys.every((key) => Object.hasOwn(right, key) && Object.is(left[key], right[key]))
  );
}

console.log(sameContent({ row: 4, letter: "C" }, { letter: "C", row: 4 }));
console.log(sameContent({ row: 4 }, { row: 4, letter: "C" }));
console.log(Object.is(NaN, NaN), Object.is(0, -0));`,
      compilerResult: `No errors.`,
      output: `true
false
true false`,
      note: `Comparing JSON.stringify results is tempting and depends on the order of the keys. The first line of the output would then be false.`
    }
  ]
};
