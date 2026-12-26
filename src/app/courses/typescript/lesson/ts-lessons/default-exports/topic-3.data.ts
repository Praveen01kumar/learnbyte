import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `3. What the importer actually receives`,
  level: `intermediate`,
  paragraphs: [
    `export default followed by an expression evaluates that expression once and stores the result. If the expression is the name of a variable, the value at that moment is stored. A later assignment to the variable does not reach the importers.`,
    `Named exports behave differently, they link to the variable itself. The same goes for something as default in a list. So the two spellings that look interchangeable differ exactly when a variable is reassigned after the export.`,
    `For functions, classes and constants you will never notice. For a let you will, and it is a nasty bug to find because both files look correct.`
  ],
  analogy: `A photo of the scoreboard and a window onto the scoreboard show the same numbers when you look the first time. Ten minutes later only the window is right.`,
  wrongCode: `// file: score.ts
let goals = 0;
export function scoreGoal(): void {
  goals += 1;
}
export default goals;
// file: index.ts
import goals, { scoreGoal } from "./score.js";
scoreGoal();
scoreGoal();
console.log("goals shown:", goals);`,
  compilerError: `No compiler error. At runtime:
goals shown: 0`,
  code: `// file: score.ts
let goals = 0;

export function scoreGoal(): void {
  goals += 1;
}

export { goals as default };
// file: index.ts
import goals, { scoreGoal } from "./score.js";

console.log("goals shown:", goals);
scoreGoal();
scoreGoal();
console.log("goals shown:", goals);`,
  compilerResult: `No errors.`,
  output: `goals shown: 0
goals shown: 2`,
  note: `Better than either: export a function currentGoals. It says to the reader that the value changes.`,
  mistakes: [
    `Using export default on a let that changes later.`,
    `Exporting a large mutable object as default and changing its properties from several files. The object is shared, and nobody can tell who changed it last.`
  ],
  edgeCases: [
    `Importers cannot assign to a default import. You get TS2632, the same error as for named imports.`
  ],
  subsections: [
    {
      heading: `3.1 Getting precise types for a default object`,
      level: `intermediate`,
      paragraphs: [
        `Configuration files often export an object literal as default. Two things go wrong. A property such as mode: "fast" is widened to string, so the object does not fit where a union is expected. And a typo in the file is only reported far away, where the object is used.`,
        `Since TypeScript 4.9 you can put satisfies with the wanted type behind the literal. The file is checked on the spot, and the literal types are kept.`
      ],
      analogy: `You can check a filled-in form at the counter while the person is still there, or discover at the end of the month that a field is wrong and start phoning around.`,
      wrongCode: `// file: player.config.ts
export default { quality: "high", bufferSeconds: 12 };
// file: index.ts
import config from "./player.config.js";

function start(quality: "low" | "high"): string {
  return \`playing in \${quality}\`;
}
console.log(start(config.quality));`,
      compilerError: `index.ts(6,19): error TS2345: Argument of type 'string' is not assignable to parameter of type '"high" | "low"'.`,
      code: `// file: player-config.ts
export interface PlayerConfig {
  quality: "low" | "high";
  bufferSeconds: number;
}
// file: player.config.ts
import type { PlayerConfig } from "./player-config.js";

export default { quality: "high", bufferSeconds: 12 } satisfies PlayerConfig;
// file: index.ts
import config from "./player.config.js";

function start(quality: "low" | "high"): string {
  return \`playing in \${quality}\`;
}

console.log(start(config.quality), config.bufferSeconds);`,
      compilerResult: `No errors.`,
      output: `playing in high 12`,
      note: `On versions before 4.9, declare const config: PlayerConfig = {...} first and export it on the next line.`
    },
    {
      heading: `3.2 Anonymous defaults lose their name`,
      level: `intermediate`,
      paragraphs: [
        `export default (x) => ... has no name for the function. The language gives it the name default. In a stack trace or a profiler you then read default several times and have to look at file paths to tell them apart.`,
        `Naming the thing before exporting it costs one line and also gives your editor a better suggestion when it writes the import for you.`
      ],
      analogy: `In a waiting room with six people called "the patient", calling the next one takes longer than it should.`,
      code: `// file: crop.ts
export default (width: number): number => Math.min(width, 800);
// file: rotate.ts
export default function rotateQuarter(turns: number): number {
  return (turns * 90) % 360;
}
// file: index.ts
import crop from "./crop.js";
import rotate from "./rotate.js";

for (const step of [crop, rotate]) {
  console.log(\`step "\${step.name}" with 5 gives \${step(5)}\`);
}`,
      compilerResult: `No errors.`,
      output: `step "default" with 5 gives 5
step "rotateQuarter" with 5 gives 90`,
      note: `The local name in the importing file does not help here. The function reports the name it was created with.`
    }
  ]
};
