import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `2. Return types that depend on the argument`,
  level: `intermediate`,
  paragraphs: [
    `Here is the classic motivation. A function takes a mode, and the mode decides what comes back. With a union as return type the caller pays for your flexibility with a check that can never fail. With a conditional return type the compiler picks the right half per call.`,
    `The type parameter has to capture the literal, so write Mode extends "latest" | "history" and use Mode for the parameter. The compiler infers "latest" from the argument and evaluates the condition with it.`,
    `Callers love this, implementers less so. Within the function Mode is still open, the condition cannot be answered, and your return statement will not be accepted without an assertion. The first subtopic looks at that in detail.`
  ],
  analogy: `Ask the archive for "today's paper" and you get one paper. Ask for "last week" and you get a stack. The librarian does not hand you a box and say it contains either.`,
  wrongCode: `function readings(mode: "latest" | "history"): number | number[] {
  const values = [18.5, 19.1, 18.9];
  return mode === "latest" ? values[values.length - 1] : values;
}

console.log(readings("latest").toFixed(1));`,
  compilerError: `index.ts(6,32): error TS2339: Property 'toFixed' does not exist on type 'number | number[]'.
  Property 'toFixed' does not exist on type 'number[]'.`,
  code: `type Readings<Mode> = Mode extends "latest" ? number : number[];

function readings<Mode extends "latest" | "history">(mode: Mode): Readings<Mode> {
  const values = [18.5, 19.1, 18.9];
  const result = mode === "latest" ? values[values.length - 1] : values;
  return result as Readings<Mode>;
}

console.log(readings("latest").toFixed(1));
console.log(readings("history").length);`,
  compilerResult: `No errors.`,
  output: `18.9
3`,
  note: `Call it with a variable of type "latest" | "history" and you get number | number[] back. That is honest: the caller does not know either.`,
  mistakes: [
    `Making the parameter type the plain union instead of a type parameter. Without Mode there is nothing for the condition to depend on.`,
    `Adding the assertion and then never testing both branches. The compiler has stopped checking that part, so a swapped branch goes unnoticed.`
  ],
  edgeCases: [
    `With a conditional return type, the caller's knowledge is limited to what the argument's type says. A string read from a config file does not satisfy the constraint until you have narrowed it.`
  ],
  subsections: [
    {
      heading: `2.1 Why the implementation needs an assertion`,
      level: `advanced`,
      paragraphs: [
        `Checking mode === "single" narrows the variable mode. It does not narrow the type parameter Mode, because Mode might be the whole union even when the current value is "single". So the compiler leaves the return type unresolved and rejects whatever you return with TS2322.`,
        `Two remedies are common. Assert once, on a single line. Or use overloads, where each signature states one case and the implementation signature uses the loose union. Overloads read better in the editor when there are two or three cases.`
      ],
      analogy: `The waiter knows this guest ordered fish. The seating plan only says "fish or meat", and the kitchen works from the plan.`,
      wrongCode: `type Pick1<Mode> = Mode extends "single" ? string : string[];

function draw<Mode extends "single" | "all">(mode: Mode): Pick1<Mode> {
  const names = ["Wen", "Raul"];
  if (mode === "single") {
    return names[0];
  }
  return names;
}`,
      compilerError: `index.ts(6,5): error TS2322: Type 'string' is not assignable to type 'Pick1<Mode>'.
index.ts(8,3): error TS2322: Type 'string[]' is not assignable to type 'Pick1<Mode>'.`,
      code: `function draw(mode: "single"): string;
function draw(mode: "all"): string[];
function draw(mode: "single" | "all"): string | string[] {
  const names = ["Wen", "Raul"];
  return mode === "single" ? names[0] : names;
}

console.log(draw("single").toUpperCase());
console.log(draw("all").length);`,
      compilerResult: `No errors.`,
      output: `WEN
2`,
      note: `Overloads have a limit of their own: a caller holding the union "single" | "all" matches neither signature. The conditional version accepts that call.`
    },
    {
      heading: `2.2 A lookup interface is often simpler`,
      level: `intermediate`,
      paragraphs: [
        `If the condition only compares a key with literals, you do not need a condition. Put the results in an interface and index it with the key. Adding a case means adding a line, the editor shows the whole table at once, and as a bonus the compiler can follow the implementation without an assertion.`,
        `Keep conditional types for questions about shapes: is it an array, is it a function, does it have this property. An interface cannot answer those.`
      ],
      analogy: `A price list on the wall beats a clerk who asks "is it an apple? is it a pear?" for every piece of fruit.`,
      wrongCode: `interface ReportFormats {
  csv: string;
  rows: string[][];
}

function exportStock<Format extends keyof ReportFormats>(format: Format): ReportFormats[Format] {
  const makers = { csv: () => "bolt,40", rows: () => [["bolt", "40"]] };
  return makers[format]();
}

exportStock("pdf");`,
      compilerError: `index.ts(8,3): error TS2322: Type 'string | string[][]' is not assignable to type 'ReportFormats[Format]'.
  Type 'string' is not assignable to type 'ReportFormats[Format]'.
    Type 'string' is not assignable to type 'string & string[][]'.
      Type 'string' is not assignable to type 'string[][]'.
index.ts(11,13): error TS2345: Argument of type '"pdf"' is not assignable to parameter of type 'keyof ReportFormats'.`,
      code: `interface ReportFormats {
  csv: string;
  rows: string[][];
}

const makers: { [F in keyof ReportFormats]: () => ReportFormats[F] } = {
  csv: () => "bolt,40\\nnut,75",
  rows: () => [["bolt", "40"], ["nut", "75"]],
};

function exportStock<Format extends keyof ReportFormats>(format: Format): ReportFormats[Format] {
  return makers[format]();
}

console.log(exportStock("csv").split("\\n").length);
console.log(exportStock("rows")[1].join(" x "));`,
      compilerResult: `No errors.`,
      output: `2
nut x 75`,
      note: `The mapped type on makers is what makes it work. It ties each function to its key, so the call through a generic key has the matching result type.`
    }
  ]
};
