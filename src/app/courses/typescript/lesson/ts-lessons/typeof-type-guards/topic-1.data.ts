import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `1. How typeof narrows a union`,
  level: `beginner`,
  paragraphs: [
    `Applied to any value, typeof returns a string that names the kind of value. When you compare that string with === or !==, the compiler treats the comparison as a test on the operand. In the true branch it keeps the union members that would give this answer. In the false branch it keeps the others.`,
    `Only a comparison against a string the compiler can read on the spot counts. The checker looks for the pattern typeof variable, a comparison operator, and a literal. Both == and === work, and so does writing the literal on the left, although nobody will thank you for that.`,
    `Since the result has a fixed list of possible answers, TypeScript types the whole expression as a union of eight literals. A typo such as "strng" is therefore an error and not a branch that silently never runs.`
  ],
  analogy: `Hold a coin and a banknote with your eyes closed. You do not need to know the value to tell them apart, and once you know which it is, you know whether to fold it.`,
  wrongCode: `function minutes(input: string | number): number {
  if (typeof input === "strng") {
    return 0;
  }
  return Number(input);
}`,
  compilerError: `index.ts(2,7): error TS2367: This comparison appears to be unintentional because the types '"string" | "number" | "bigint" | "boolean" | "symbol" | "undefined" | "object" | "function"' and '"strng"' have no overlap.`,
  code: `function minutes(input: string | number): number {
  if (typeof input === "number") {
    return Math.round(input);
  }
  const [hours, rest] = input.split(":");
  return Number(hours) * 60 + Number(rest ?? 0);
}

console.log(minutes(89.6));
console.log(minutes("1:25"));
console.log(minutes("2"));`,
  compilerResult: `No errors.`,
  output: `90
85
120`,
  note: `In the last line of minutes nobody checked for a string. It is what remains once number has left through the return.`,
  mistakes: [
    `Writing typeof(input === "number"). The parentheses are in the wrong place, the result is the string "boolean", and the condition is always true.`,
    `Comparing with a type name of your own, like typeof order === "Order". JavaScript only ever answers with one of its eight words.`
  ],
  edgeCases: [
    `Browsers and Node evaluate typeof x === "string" extremely cheaply. There is no reason to cache the result for speed.`
  ],
  subsections: [
    {
      heading: `1.1 The eight possible answers`,
      level: `beginner`,
      paragraphs: [
        `Learn the list once: "string", "number", "bigint", "boolean", "symbol", "undefined", "object" and "function". Everything a JavaScript program can hold falls under one of them.`,
        `The first six match a TypeScript type directly. The last two are broad. "object" covers plain objects, arrays, dates, maps and null. "function" covers everything callable, classes included.`
      ],
      analogy: `A hospital reception has eight doors. Six of them lead to exactly one doctor. The other two are marked "various" and there you have to ask again.`,
      wrongCode: `function isList(value: string | string[]): boolean {
  return typeof value === "array";
}`,
      compilerError: `index.ts(2,10): error TS2367: This comparison appears to be unintentional because the types '"string" | "number" | "bigint" | "boolean" | "symbol" | "undefined" | "object" | "function"' and '"array"' have no overlap.`,
      code: `const samples = ["tea", 42, 10n, true, Symbol("id"), undefined, null, [1, 2], new Map([["a", 1]]), parseInt];

for (const sample of samples) {
  console.log(typeof sample, "<-", Array.isArray(sample) ? "array" : String(sample).slice(0, 18));
}`,
      compilerResult: `No errors.`,
      output: `string <- tea
number <- 42
bigint <- 10
boolean <- true
symbol <- Symbol(id)
undefined <- undefined
object <- null
object <- array
object <- [object Map]
function <- function parseInt(`,
      note: `The error for "array" prints the whole list of valid answers in its message, so the compiler doubles as a cheat sheet.`
    },
    {
      heading: `1.2 typeof in a switch statement`,
      level: `beginner`,
      paragraphs: [
        `With three or more kinds, a switch on typeof reads better than a ladder of ifs. Put typeof value in the head and the plain strings in the cases. Inside each case the value is narrowed, and in default you find what no case has claimed.`,
        `Cases can share a body. The narrowed type is then the union of the shared kinds.`
      ],
      analogy: `A mail sorting machine has one scanner and many chutes. Scanning once and choosing among chutes beats walking the letter past ten separate gates.`,
      wrongCode: `function asCell(value: string | number | boolean): string {
  switch (typeof value) {
    case "integer":
      return "number";
    default:
      return String(value);
  }
}`,
      compilerError: `index.ts(3,10): error TS2678: Type '"integer"' is not comparable to type '"string" | "number" | "bigint" | "boolean" | "symbol" | "undefined" | "object" | "function"'.`,
      code: `function asCell(value: string | number | bigint | boolean | undefined): string {
  switch (typeof value) {
    case "string":
      return \`"\${value.replaceAll('"', '""')}"\`;
    case "number":
    case "bigint":
      return value.toString();
    case "boolean":
      return value ? "yes" : "no";
    default:
      return "";
  }
}

console.log([asCell('5" pipe'), asCell(3.5), asCell(12n), asCell(false), asCell(undefined)].join(";"));`,
      compilerResult: `No errors.`,
      output: `"5"" pipe";3.5;12;no;`,
      note: `Each case above returns, so nothing falls through. If you use break, make sure every path assigns the result.`
    }
  ]
};
