import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `5. Stop five: function contracts at the edges`,
  level: `advanced`,
  paragraphs: [
    `Two kinds of function sit at the border of a typed program. One receives data nobody has checked. The other has callers who use it in several distinct ways and expect a precise answer each time. TypeScript has a tool for each: unknown and overloads.`,
    `unknown accepts every value and permits almost nothing until you test it. In a parameter position it puts the burden of proof on the function body, where it belongs. The caller is free, the implementer is careful. Overloads tackle the opposite problem, a caller who knows more about the result than a union return type admits.`,
    `The lessons Unknown Function and Writing Good Overloads continue from here. The second one spends a good part of its time on when not to write them.`
  ],
  analogy: `A post office counter takes any object you put on it, but the clerk weighs and measures before quoting a price. Accepting everything and assuming nothing go together.`,
  wrongCode: `function describeLength(value: unknown): number {
  return value.length;
}`,
  compilerError: `index.ts(2,10): error TS18046: 'value' is of type 'unknown'.`,
  code: `function describeLength(value: unknown): string {
  if (typeof value === "string") {
    return \`text of \${value.length} characters\`;
  }
  if (Array.isArray(value)) {
    return \`list of \${value.length} entries\`;
  }
  return "nothing to measure";
}

console.log(describeLength("harbour"));
console.log(describeLength([4, 8, 15]));
console.log(describeLength(null));`,
  compilerResult: `No errors.`,
  output: `text of 7 characters
list of 3 entries
nothing to measure`,
  note: `The compiler error for unknown is short and gives no hint. The cure is always the same: test first, use afterwards.`,
  mistakes: [
    `Changing unknown to any because the body does not compile. The error was asking for a check, not for a different type.`,
    `Exposing only one overload and expecting the wider implementation signature to be callable. It is not part of the public type.`
  ],
  edgeCases: [
    `Array.isArray narrows an unknown value to any[], so the elements are unchecked. Test them as well if you go on to use them.`
  ],
  subsections: [
    {
      heading: `5.1 One signature per kind of call`,
      level: `advanced`,
      paragraphs: [
        `A union return type is honest but blunt: callers who know they passed one value still have to handle the array case. With overloads each form of call gets its own result type. You write the signatures first and one implementation underneath, and callers see only the signatures.`
      ],
      analogy: `Hand a tailor one jacket and you get one jacket back. Hand over a rack and you get a rack. Nobody at the counter would answer "you will receive a jacket or a rack".`,
      wrongCode: `function trimCode(code: string | string[]): string | string[] {
  return Array.isArray(code) ? code.map((item) => item.trim()) : code.trim();
}

const upper = trimCode(" ab-1 ").toUpperCase();`,
      compilerError: `index.ts(5,34): error TS2339: Property 'toUpperCase' does not exist on type 'string | string[]'.
  Property 'toUpperCase' does not exist on type 'string[]'.`,
      code: `function trimCode(code: string): string;
function trimCode(code: string[]): string[];
function trimCode(code: string | string[]): string | string[] {
  return Array.isArray(code) ? code.map((item) => item.trim()) : code.trim();
}

console.log(trimCode(" ab-1 ").toUpperCase());
console.log(trimCode([" ab-2", "ab-3 "]).length);`,
      compilerResult: `No errors.`,
      output: `AB-1
2`,
      note: `A caller holding a string | string[] value matches neither overload. If that happens in your code base, add the union form as a third signature.`
    },
    {
      heading: `5.2 A return value nobody reads`,
      level: `intermediate`,
      paragraphs: [
        `A callback type ending in => void does not demand a function that returns nothing. It says the return value will be ignored. So you may pass a function that returns a number, which is why handing over (step) => seen.push(step) compiles even though push returns the new length.`,
        `If you write : void on your own function declaration, on the other hand, returning a value is an error. Return Type Void explains why the two differ and where it bites.`
      ],
      analogy: `"Ring the bell when you are done" does not forbid you from also humming a tune. Nobody is listening to it.`,
      wrongCode: `function logStep(step: string): void {
  return step.length;
}`,
      compilerError: `index.ts(2,3): error TS2322: Type 'number' is not assignable to type 'void'.`,
      code: `type Listener = (step: string) => void;

function runSteps(steps: string[], onStep: Listener): void {
  for (const step of steps) {
    onStep(step);
  }
}

const seen: string[] = [];
runSteps(["mix", "knead", "rest"], (step) => seen.push(step));
console.log(seen.join(" > "));`,
      compilerResult: `No errors.`,
      output: `mix > knead > rest`,
      note: `Do not test the result of a void callback. Its type tells you nothing about what actually comes back.`
    }
  ]
};
