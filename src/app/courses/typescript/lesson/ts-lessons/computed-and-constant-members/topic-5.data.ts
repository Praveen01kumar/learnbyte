import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `5. Stricter rules for const enums`,
  level: `advanced`,
  paragraphs: [
    `A const enum has no object at run time. Each use is replaced by the value, so the value must be known, and therefore every member has to be constant. A computed member is rejected with TS2474.`,
    `There is one more rule. A division by zero is a constant expression, but its result is not a finite number. In a const enum the compiler refuses it with TS2477, since inlining Infinity or NaN is almost certainly not what you wanted.`,
    `Constant expressions of the permitted kind are fine, including references to const variables since 5.0. You can write the values in the way that explains them best, and the output still contains one number.`
  ],
  analogy: `Printing a phone number on a business card requires that you know it. "Will be assigned next week" cannot be printed, and "infinitely many digits" does not fit.`,
  wrongCode: `const enum Handle {
  Small = 1 << 10,
  Name = "pipe".length,
  Broken = 1 / 0,
}`,
  compilerError: `index.ts(3,10): error TS2474: const enum member initializers must be constant expressions.
index.ts(4,12): error TS2477: 'const' enum member initializer was evaluated to a non-finite value.`,
  code: `const kilobyte = 1024;

const enum PipeBuffer {
  Small = 4 * kilobyte,
  Large = Small * 16,
}

function allocate(size: PipeBuffer): string {
  return \`\${size / kilobyte} KB\`;
}

console.log(allocate(PipeBuffer.Small), allocate(PipeBuffer.Large));`,
  compilerResult: `No errors.`,
  emittedJs: `const kilobyte = 1024;
function allocate(size) {
    return \`\${size / kilobyte} KB\`;
}
console.log(allocate(4096 /* PipeBuffer.Small */), allocate(65536 /* PipeBuffer.Large */));`,
  output: `4 KB 64 KB`,
  note: `The emitted call contains 65536 with the member name in a comment. The calculation is only visible in your source.`,
  mistakes: [
    `Removing the word const only to silence TS2474, without asking whether other code relied on inlining.`,
    `Using a const enum for values you will want to list or look up later.`
  ],
  edgeCases: [
    `Inlining is not possible when files are compiled one at a time. With isolatedModules the compiler emits an object for const enums as well, but the restriction to constant members stays.`
  ],
  subsections: [
    {
      heading: `5.1 With isolatedModules turned on`,
      level: `advanced`,
      paragraphs: [
        `Bundlers and fast transpilers look at one file at a time. For them, isolatedModules makes TypeScript stick to things that work per file. A const enum then behaves like a regular one in the output: the object is created and members are read from it.`,
        `The type rules do not change. A computed member is still an error, so the declaration keeps the promise that inlining would be possible.`
      ],
      analogy: `A translator who only gets single pages cannot replace "see the figure on page 90" by the figure itself. So the reference stays in the text.`,
      tsconfig: `{
  "compilerOptions": {
    "target": "ES2022",
    "module": "NodeNext",
    "strict": true,
    "isolatedModules": true
  }
}`,
      wrongCode: `const enum Lens {
  Macro = 60,
  Tele = Math.trunc(200.4),
}`,
      compilerError: `index.ts(3,10): error TS2474: const enum member initializers must be constant expressions.`,
      code: `const enum Lens {
  Macro = 60,
  Tele = Macro * 3 + 20,
}

console.log(Lens.Macro, Lens.Tele);`,
      compilerResult: `No errors.`,
      emittedJs: `var Lens;
(function (Lens) {
    Lens[Lens["Macro"] = 60] = "Macro";
    Lens[Lens["Tele"] = 200] = "Tele";
})(Lens || (Lens = {}));
console.log(Lens.Macro, Lens.Tele);`,
      output: `60 200`,
      note: `Compare this output with the one before. Same keyword, and yet there is an object now.`
    },
    {
      heading: `5.2 Ambient enums and missing initialisers`,
      level: `advanced`,
      paragraphs: [
        `A declaration file can describe an enum that exists in JavaScript code: declare enum. Nothing is emitted for it. In such a declaration a member without an initialiser means "the value is not stated here", and the compiler treats it as computed. In a normal enum the same line would mean "previous plus one".`,
        `If you write declarations for a library, include the values when they are documented. The users get literal checks and better hints that way.`
      ],
      analogy: `An inventory made by looking through a shop window lists "a box" and "another box". Only the owner can write down what is in them.`,
      wrongCode: `// file: gauge.d.ts
export declare enum Gauge {
  Dry = 0,
  Wet = 1,
}
// file: gauge.js
export const Gauge = { Dry: 0, Wet: 1 };
// file: index.ts
import { Gauge } from "./gauge.js";

const reading: Gauge = 40;
console.log(reading);`,
      compilerError: `index.ts(3,7): error TS2322: Type '40' is not assignable to type 'Gauge'.`,
      code: `// file: gauge.d.ts
export declare enum Gauge {
  Dry,
  Wet,
}
// file: gauge.js
export const Gauge = { Dry: 0, Wet: 1 };
// file: index.ts
import { Gauge } from "./gauge.js";

const reading: Gauge = 40;
console.log(reading, Gauge.Wet);`,
      compilerResult: `No errors. Without values in the declaration, the compiler cannot reject 40.`,
      output: `40 1`,
      note: `The declaration is a claim about somebody else's code. If the object is missing at run time, the import or the first property access fails.`
    }
  ]
};
