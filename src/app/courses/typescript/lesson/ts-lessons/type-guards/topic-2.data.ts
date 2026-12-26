import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `2. Guards built on typeof, instanceof and Array.isArray`,
  level: `beginner`,
  paragraphs: [
    `Three checks cover most everyday unions. For primitives such as strings, numbers and booleans you use typeof. For objects made by a class you use instanceof. For arrays you use Array.isArray, because typeof answers "object" for them and that is not much help.`,
    `The compiler does not run these. It recognises the pattern in the source code, for example typeof followed by a comparison with a known string, and applies a matching rule to the union. Members that could not pass the test are removed in the true branch, and members that would certainly pass are removed in the false branch.`
  ],
  analogy: `Sorting a kitchen drawer: metal things you check with a magnet, bottles by the logo on the cap, and egg boxes by their shape. Different tests, because the things differ in different ways.`,
  wrongCode: `function paidOn(when: string | Date): string {
  if (typeof when === "object") {
    return when.toISOString();
  }
  return when.toISOString();
}`,
  compilerError: `index.ts(5,15): error TS2551: Property 'toISOString' does not exist on type 'string'. Did you mean 'toString'?`,
  code: `function paidOn(when: string | Date | number[]): string {
  if (typeof when === "string") {
    return when.slice(0, 10);
  }
  if (Array.isArray(when)) {
    return when.join("-");
  }
  return when.toISOString().slice(0, 10);
}

console.log(paidOn("2024-03-09T10:00"));
console.log(paidOn([2024, 3, 9]));
console.log(paidOn(new Date(Date.UTC(2024, 2, 9))));`,
  compilerResult: `No errors.`,
  output: `2024-03-09
2024-3-9
2024-03-09`,
  note: `Order your checks from cheap and specific to general. After strings and arrays are gone, Date is all that remains and needs no test of its own.`,
  mistakes: [
    `Testing for an array with typeof value === "array". JavaScript never returns that string, and TypeScript reports the comparison as pointless.`,
    `Reaching for instanceof on data that came from JSON.parse. Parsed objects are plain objects, never instances of your classes.`
  ],
  edgeCases: [
    `Array.isArray on a value of type unknown gives you any[], so the elements are unchecked. Test them before you rely on them.`
  ],
  subsections: [
    {
      heading: `2.1 instanceof for values made by a class`,
      level: `beginner`,
      paragraphs: [
        `The right side of instanceof must be something that exists while the program runs, which in practice means a class or constructor function. An interface has been erased by then. When the test passes, you get the full instance type, methods included.`,
        `Errors are the classic use. A catch clause gives you unknown under strict, and instanceof Error is the usual way in.`
      ],
      analogy: `A club card proves membership because the club itself issued it. Someone who knows all the rules by heart but has no card does not get the discount.`,
      wrongCode: `class QuotaError extends Error {
  constructor(readonly limit: number) {
    super("quota reached");
  }
}

function explain(problem: Error): string {
  return \`limit is \${problem.limit}\`;
}`,
      compilerError: `index.ts(8,30): error TS2339: Property 'limit' does not exist on type 'Error'.`,
      code: `class QuotaError extends Error {
  constructor(readonly limit: number) {
    super("quota reached");
  }
}

function explain(problem: unknown): string {
  if (problem instanceof QuotaError) {
    return \`\${problem.message}, limit is \${problem.limit}\`;
  }
  return problem instanceof Error ? problem.message : "unknown problem";
}

console.log(explain(new QuotaError(50)));
console.log(explain(new TypeError("bad unit")));
console.log(explain("disk on fire"));`,
      compilerResult: `No errors.`,
      output: `quota reached, limit is 50
bad unit
unknown problem`,
      note: `Test the subclass before the base class. The other way round, Error catches everything and the special branch never runs.`
    },
    {
      heading: `2.2 Combining checks with && and ||`,
      level: `intermediate`,
      paragraphs: [
        `Conditions narrow from left to right. In a && b, the right operand is only evaluated when the left one was true, so b already sees the narrowed type. With || it is the opposite: the right side runs when the left was false.`,
        `This lets you test and use a value in one expression, which is handy for conditions like "is a string and not blank".`
      ],
      analogy: `Before asking a passenger for the seat number you ask whether they have a ticket. If the answer is no, the second question makes no sense and is never asked.`,
      wrongCode: `function isLongNote(note: string | undefined): boolean {
  return note.length > 20 && note !== undefined;
}`,
      compilerError: `index.ts(2,10): error TS18048: 'note' is possibly 'undefined'.`,
      code: `function isLongNote(note: string | undefined): boolean {
  return note !== undefined && note.length > 20;
}

function firstWord(note: string | string[]): string {
  return (typeof note === "string" && note.split(" ")[0]) || "list of " + note.length;
}

console.log(isLongNote("water the tomatoes twice"), isLongNote(undefined));
console.log(firstWord("prune roses"));
console.log(firstWord(["seeds", "soil"]));`,
      compilerResult: `No errors.`,
      output: `true false
prune
list of 2`,
      note: `Swap the operands of && and the code may still look reasonable, but the narrowing is gone and so is the runtime protection. Order matters twice.`
    }
  ]
};
