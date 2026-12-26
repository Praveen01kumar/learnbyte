import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `4. Using typeof on unknown input`,
  level: `intermediate`,
  paragraphs: [
    `A union has a list to choose from. unknown has none, so here typeof builds a type up instead of cutting one down. Compare with "string" and you hold a string. Compare with "object" and you hold object | null, which still says nothing about properties.`,
    `This is the everyday tool for parsed JSON, message payloads, and errors in a catch clause. The rule is that each thing you want to use has to be tested first, one level at a time.`,
    `It takes more lines than an assertion. In exchange, when the data is wrong, your own message appears at the edge of the program and not a TypeError from somewhere deep inside.`
  ],
  analogy: `A customs officer opening an unlabelled package first finds out that it is a tin, then what the tin contains. Nobody writes "tomatoes" on the form after merely seeing a package.`,
  wrongCode: `function volumeFrom(json: string): number {
  const data: unknown = JSON.parse(json);
  if (typeof data === "object") {
    return data.volume;
  }
  return 0;
}`,
  compilerError: `index.ts(4,12): error TS18047: 'data' is possibly 'null'.
index.ts(4,17): error TS2339: Property 'volume' does not exist on type 'object'.`,
  code: `function volumeFrom(json: string): number {
  const data: unknown = JSON.parse(json);
  if (typeof data === "number") {
    return data;
  }
  if (typeof data === "object" && data !== null && "volume" in data) {
    return typeof data.volume === "number" ? data.volume : 0;
  }
  return 0;
}

console.log(volumeFrom("35"));
console.log(volumeFrom('{"volume":60}'));
console.log(volumeFrom('{"volume":"loud"}'));
console.log(volumeFrom("null"));`,
  compilerResult: `No errors.`,
  output: `35
60
0
0`,
  note: `JSON can only produce strings, numbers, booleans, null, arrays and plain objects. When you check parsed JSON you never have to consider undefined at the top level, functions or dates.`,
  mistakes: [
    `Stopping after typeof data === "object" and asserting the rest with as. The dangerous part is the rest.`,
    `Typing the parsed value as any because unknown is tedious. any turns every check into decoration, since nothing enforces it.`
  ],
  edgeCases: [
    `After data !== null the type is object. Property access needs in, and each property you find that way starts out as unknown.`
  ],
  subsections: [
    {
      heading: `4.1 Numbers that are not numbers`,
      level: `beginner`,
      paragraphs: [
        `typeof NaN is "number", and the same goes for Infinity. TypeScript agrees, because its number type contains both. A successful check hence means "a value you can do arithmetic with", not "a sensible quantity".`,
        `Add Number.isFinite after the typeof check whenever the value comes from a calculation or a conversion. Number.isInteger is the stricter relative for counts and ids.`
      ],
      analogy: `A scale that shows "ERR" is still a scale showing something on its display. Before you write the weight in the book, you check that the display holds digits.`,
      wrongCode: `function dose(weight: string | number): string {
  const kilograms = typeof weight === "number" ? weight : Number(weight);
  return \`\${kilograms * 2} ml\`;
}

console.log(dose("7.5kg"));`,
      compilerError: `No compiler error. At runtime:
NaN ml`,
      code: `function dose(weight: string | number): string {
  const kilograms = typeof weight === "number" ? weight : Number.parseFloat(weight);
  if (!Number.isFinite(kilograms) || kilograms <= 0) {
    return \`cannot read weight "\${weight}"\`;
  }
  return \`\${kilograms * 2} ml\`;
}

console.log(dose("7.5kg"));
console.log(dose(12));
console.log(dose("heavy"));
console.log(dose(NaN));`,
      compilerResult: `No errors.`,
      output: `15 ml
24 ml
cannot read weight "heavy"
cannot read weight "NaN"`,
      note: `Number("7.5kg") gives NaN while parseFloat reads up to the first letter. Choose deliberately, as each is wrong for some input.`
    },
    {
      heading: `4.2 Caught values in a catch clause`,
      level: `intermediate`,
      paragraphs: [
        `JavaScript lets you throw anything: strings, objects, undefined. With strict on, the catch variable is unknown to reflect that. A small function that turns whatever arrives into a message saves you from repeating the checks.`,
        `typeof handles thrown strings, instanceof handles real errors, and a final fallback deals with the exotic rest.`
      ],
      analogy: `A lost property office accepts whatever people hand in. The first step is always the same: write one line on a tag that says what it is, so that everyone later can work with the tag.`,
      wrongCode: `try {
  JSON.parse("{oops");
} catch (problem) {
  console.log(problem.message);
}`,
      compilerError: `index.ts(4,15): error TS18046: 'problem' is of type 'unknown'.`,
      code: `function toMessage(problem: unknown): string {
  if (typeof problem === "string") {
    return problem;
  }
  if (problem instanceof Error) {
    return \`\${problem.name}: \${problem.message}\`;
  }
  return \`thrown value of type \${typeof problem}\`;
}

const failures: (() => void)[] = [
  () => { throw new RangeError("page 0 does not exist"); },
  () => { throw "printer offline"; },
  () => { throw 404; },
];

for (const fail of failures) {
  try {
    fail();
  } catch (problem) {
    console.log(toMessage(problem));
  }
}`,
      compilerResult: `No errors.`,
      output: `RangeError: page 0 does not exist
printer offline
thrown value of type number`,
      note: `Always throw Error objects in your own code. Strings carry no stack trace. The function above is for the code you did not write.`
    }
  ]
};
