import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `6. Circular imports`,
  level: `advanced`,
  paragraphs: [
    `A cycle exists when module A needs B and B, directly or through others, needs A. TypeScript does not report it. Type checking works fine, because types do not run in any order. The trouble is at runtime, where somebody has to go first.`,
    `The engine starts with the entry file, follows its imports, and when it meets a module that is already being loaded it does not wait. It carries on. The later module runs while the earlier one has not executed a single line, so its const variables are still uninitialised. Touching one throws a ReferenceError. In CommonJS output there is no error at all: you read undefined from a half-filled exports object and it travels on as NaN or a missing label.`,
    `Not every cycle breaks. If the names are used only inside functions called later, both modules have finished by then. So a cycle can sit harmless for a year until somebody moves one call to the top level.`
  ],
  analogy: `Two clerks each wait for the other's signature before signing. If both signatures are needed today nothing gets done. If one of them can sign tomorrow there is no problem.`,
  diagram: `index.ts --imports--> invoice.ts
    ^                     |
    +------imports--------+     invoice.ts runs first, index.ts has not started`,
  wrongCode: `// file: invoice.ts
import { taxRate } from "./index.js";
export const grossPrice = 100 + 100 * taxRate;
// file: index.ts
import { grossPrice } from "./invoice.js";
export const taxRate = 0.2;
console.log(grossPrice);`,
  compilerError: `No compiler error. At runtime:
ReferenceError: Cannot access 'taxRate' before initialization`,
  code: `// file: tax.ts
export const taxRate = 0.2;
// file: invoice.ts
import { taxRate } from "./tax.js";
export const grossPrice = 100 + 100 * taxRate;
// file: index.ts
import { grossPrice } from "./invoice.js";
import { taxRate } from "./tax.js";

console.log(grossPrice, taxRate);`,
  compilerResult: `No errors.`,
  output: `120 0.2`,
  note: `"Cannot access X before initialization", with X imported from another file, nearly always means a cycle. Look at the imports of both files before you look at X.`,
  mistakes: [
    `Importing something from the entry file. Everything reachable from index.ts then closes a loop.`,
    `Changing the order of imports until the crash goes away. It works until a formatter sorts them.`
  ],
  edgeCases: [
    `Cycles that consist only of import type lines are harmless. Those imports are erased, so at runtime there is no loop.`
  ],
  subsections: [
    {
      heading: `6.1 Cycles that work, for now`,
      level: `intermediate`,
      paragraphs: [
        `Functions make a cycle survivable. Neither file below reads anything from the other while it loads. By the time isEven is called, both modules are complete.`,
        `I would still not design code this way, since the safety depends on everybody remembering a rule that is written nowhere.`
      ],
      analogy: `Two neighbours hold each other's spare key. That works perfectly, right up to the evening both are locked out at the same moment.`,
      code: `// file: even.ts
import { isOdd } from "./odd.js";
export function isEven(count: number): boolean {
  return count === 0 ? true : isOdd(count - 1);
}
// file: odd.ts
import { isEven } from "./even.js";
export function isOdd(count: number): boolean {
  return count === 0 ? false : isEven(count - 1);
}
// file: index.ts
import { isEven } from "./even.js";

const chairs = 14;
console.log(\`\${chairs} chairs can be set in pairs: \${isEven(chairs)}\`);`,
      compilerResult: `No errors.`,
      output: `14 chairs can be set in pairs: true`,
      note: `Classes are more fragile than functions here. class Child extends Parent needs Parent at load time, so a cycle between a base class and its subclass usually crashes.`
    },
    {
      heading: `6.2 Breaking a cycle by moving or passing`,
      level: `advanced`,
      paragraphs: [
        `Two repairs cover most cases. If both files need the same constant or type, move it down into a third file that imports neither. If a low-level file calls something from a high-level one, turn the call around: let the caller pass a function in.`,
        `The second repair pays off twice, because the low-level file becomes testable without its former partner. Below, the thermostat does not know who listens to it.`
      ],
      analogy: `A smoke detector does not need the phone number of every tenant. It rings, and whoever installed it decides who hears that.`,
      code: `// file: thermostat.ts
export type Listener = (celsius: number) => void;

export function watch(readings: number[], onTooHot: Listener): void {
  for (const celsius of readings) {
    if (celsius > 26) onTooHot(celsius);
  }
}
// file: alarm.ts
import { watch } from "./thermostat.js";

export function startAlarm(readings: number[]): string[] {
  const messages: string[] = [];
  watch(readings, (celsius) => messages.push(\`vent opened at \${celsius}\`));
  return messages;
}
// file: index.ts
import { startAlarm } from "./alarm.js";

console.log(startAlarm([22, 27, 25, 31]));`,
      compilerResult: `No errors.`,
      output: `[ 'vent opened at 27', 'vent opened at 31' ]`,
      note: `thermostat.ts has no imports at all. That is the sign of a repaired cycle: one of the two files stopped knowing about the other.`
    }
  ]
};
