import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `1. One main thing per file`,
  level: `beginner`,
  paragraphs: [
    `Write export default in front of a function, a class or an expression, and the module has a default export. A file can have at most one. The importer writes import, a name of their choice, and the path. No braces.`,
    `The importer choosing the name is the central difference to a named export. The exporting file may call its function brewTime, the importer may call it minutes, and neither knows about the other. The compiler has nothing to compare, so it cannot tell you that you picked a misleading name.`,
    `In the export table of the module the entry is called default. Since default is a reserved word in JavaScript, you cannot write it as a variable name, and the special import form without braces exists to give it a usable one.`
  ],
  analogy: `In a village with one bakery you say "I am going to the baker". In a city you need a name. The default export is the village version: it works because there is only one.`,
  wrongCode: `// file: tea.ts
export default function brewTime(leaf: "green" | "black"): number {
  return leaf === "green" ? 2 : 4;
}
// file: index.ts
import { brewTime } from "./tea.js";
console.log(brewTime("green"));`,
  compilerError: `index.ts(1,10): error TS2614: Module '"./tea.js"' has no exported member 'brewTime'. Did you mean to use 'import brewTime from "./tea.js"' instead?`,
  code: `// file: tea.ts
export default function brewTime(leaf: "green" | "black"): number {
  return leaf === "green" ? 2 : 4;
}
// file: index.ts
import brewTime from "./tea.js";
import minutesFor from "./tea.js";

console.log(brewTime("green"), minutesFor("black"));
console.log(brewTime === minutesFor);`,
  compilerResult: `No errors.`,
  output: `2 4
true`,
  note: `TS2614 contains the repair: it writes out the import line without braces. The reverse mistake, missing braces on a named export, is answered with a suggestion that adds them.`,
  mistakes: [
    `Adding braces around a default import. Braces mean "find an export with this name".`,
    `Choosing a different local name in every file. Search then finds a quarter of the uses.`
  ],
  edgeCases: [
    `Writing two default exports is an error at each of them, TS2528 for two expressions. For two functions you get a redeclaration error for a variable called default, which looks odd until you know where that name comes from.`
  ],
  subsections: [
    {
      heading: `1.1 What may follow export default`,
      level: `beginner`,
      paragraphs: [
        `Function and class declarations may, with or without a name. So may any expression: an object, an arrow function, a call, a template string. An interface is accepted too. What may not follow is const, let, var, enum or type, since those are statements that introduce their own name.`,
        `For these, declare first and export on a separate line.`
      ],
      analogy: `On a parcel you can stick the label "main gift" on a thing or on a wrapped box. You cannot stick it on the sentence "I am going to buy something and call it a lamp".`,
      wrongCode: `// file: index.ts
export default const maxGuests = 80;`,
      compilerError: `index.ts(1,16): error TS1109: Expression expected.`,
      code: `// file: venue.ts
const maxGuests = 80;
export default maxGuests;
// file: opening.ts
export default { from: 9, until: 17 };
// file: index.ts
import maxGuests from "./venue.js";
import opening from "./opening.js";

console.log(\`up to \${maxGuests} guests\`);
console.log(\`open for \${opening.until - opening.from} hours\`);`,
      compilerResult: `No errors.`,
      output: `up to 80 guests
open for 8 hours`,
      note: `The error message for const is a bare "Expression expected". It points right after the word default, which is where the parser gave up.`
    },
    {
      heading: `1.2 Default and named exports side by side`,
      level: `beginner`,
      paragraphs: [
        `A module may have one default and many named exports. The import line then has the default name first, a comma, and the braces. The order is fixed.`,
        `This mix works well when the default is clearly the main act and the named exports are its supporting types and constants. When you cannot say which export is the main one, that is a sign that none of them should be the default.`
      ],
      analogy: `A film poster shows one name in large letters and several in small ones. If two actors insist on the large letters, print them all in the same size.`,
      wrongCode: `// file: chess-clock.ts
export default class ChessClock { secondsLeft = 300; }
export const blitzSeconds = 300;
// file: index.ts
import { ChessClock, blitzSeconds } from "./chess-clock.js";
console.log(new ChessClock().secondsLeft, blitzSeconds);`,
      compilerError: `index.ts(1,10): error TS2614: Module '"./chess-clock.js"' has no exported member 'ChessClock'. Did you mean to use 'import ChessClock from "./chess-clock.js"' instead?`,
      code: `// file: chess-clock.ts
export const blitzSeconds = 300;
export type Side = "white" | "black";

export default class ChessClock {
  private readonly left = { white: blitzSeconds, black: blitzSeconds };

  spend(side: Side, seconds: number): number {
    this.left[side] -= seconds;
    return this.left[side];
  }
}
// file: index.ts
import ChessClock, { blitzSeconds, type Side } from "./chess-clock.js";

const mover: Side = "black";
const clock = new ChessClock();
console.log(blitzSeconds, clock.spend(mover, 45));`,
      compilerResult: `No errors.`,
      output: `300 255`,
      note: `import type cannot take a default and braces in one line. Write two import type statements, or use the inline word type as shown here.`
    }
  ]
};
