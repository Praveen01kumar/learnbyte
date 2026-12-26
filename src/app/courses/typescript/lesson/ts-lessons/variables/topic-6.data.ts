import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `6. How closures and modules see your variables`,
  level: `advanced`,
  paragraphs: [
    `A function that uses a variable from outside keeps a live connection to it. It does not take a copy. If the variable changes later, the function sees the new value. That is a closure, and for variables it has two consequences: what happens in loops, and what the type checker may assume.`,
    `With let in a for loop, JavaScript creates a new variable for each round, so each callback keeps its own. With var there is one variable for the whole loop, and all callbacks end up looking at its final value. You can watch TypeScript reproduce the let behaviour for old engines: with target ES5 the loop body is moved into a helper function.`
  ],
  analogy: `Ten guests each photograph the scoreboard at the moment they arrive, and each has a different score on the phone. Tell them to look at the board itself after the match, and all ten report the same one.`,
  tsconfig: `{
  "compilerOptions": {
    "target": "ES5",
    "module": "commonjs",
    "strict": true
  }
}`,
  wrongCode: `const reminders: Array<() => string> = [];
for (var hour = 9; hour < 12; hour++) {
  reminders.push(() => \`meeting at \${hour}\`);
}
console.log(reminders.map((remind) => remind()).join(", "));`,
  compilerError: `No compiler error. At runtime:
meeting at 12, meeting at 12, meeting at 12`,
  code: `const reminders: Array<() => string> = [];
for (let hour = 9; hour < 12; hour++) {
  reminders.push(() => \`meeting at \${hour}\`);
}
console.log(reminders.map((remind) => remind()).join(", "));`,
  compilerResult: `No errors.`,
  emittedJs: `"use strict";
var reminders = [];
var _loop_1 = function (hour) {
    reminders.push(function () { return "meeting at ".concat(hour); });
};
for (var hour = 9; hour < 12; hour++) {
    _loop_1(hour);
}
console.log(reminders.map(function (remind) { return remind(); }).join(", "));`,
  output: `meeting at 9, meeting at 10, meeting at 11`,
  note: `With an ES2015 or newer target the loop is emitted as you wrote it. The helper function in the output appears only for ES5.`,
  mistakes: [
    `Blaming timers or promises for "all callbacks show the last value". The declaration in the loop head is what decides.`,
    `Keeping module-level let variables as shared state for several functions. Any of them can change it, and a test cannot start clean.`
  ],
  edgeCases: [
    `A closure keeps its variables alive as long as the function itself is reachable. An event handler that mentions a huge array holds that array in memory.`
  ],
  subsections: [
    {
      heading: `6.1 Why a checked let becomes undefined again`,
      level: `advanced`,
      paragraphs: [
        `You test a variable against undefined, and on the next line it is narrowed, all good. Inside a callback the error returns. The compiler has a point: by the time the callback runs, somebody may have assigned undefined to that let.`,
        `A const cannot change, so arrow functions and function expressions keep the narrowing. Copying the checked value into a const is therefore more than a style matter. Later compilers, from 5.4 on, also keep it for a let when no assignment follows, but 5.0 does not.`
      ],
      analogy: `You checked that the shop was open before you set off. The friend you send there tomorrow has to check again, unless the shop never closes.`,
      wrongCode: `let coupon: string | undefined = ["SPRING", undefined][0];

if (coupon !== undefined) {
  const labels = [5, 10].map((percent) => coupon.toLowerCase() + percent);
}`,
      compilerError: `index.ts(4,43): error TS18048: 'coupon' is possibly 'undefined'.`,
      code: `let coupon: string | undefined = ["SPRING", undefined][0];

if (coupon !== undefined) {
  const code = coupon;
  const labels = [5, 10].map((percent) => code.toLowerCase() + percent);
  console.log(labels.join(" "));
}
coupon = undefined;
console.log("coupon used:", coupon === undefined);`,
      compilerResult: `No errors.`,
      output: `spring5 spring10
coupon used: true`,
      note: `Function declarations are hoisted, so they do not keep the narrowing even for a const. Use an arrow function, or pass the value as a parameter.`
    },
    {
      heading: `6.2 Module scope and global scope`,
      level: `advanced`,
      paragraphs: [
        `A variable at the top of a file is private to that file as soon as the file is a module, which means it contains an import or export, or the module settings make it one. Other files see it only if you export it. Without that, the file is a script, and its top-level names land in a scope shared with every other script in the program.`,
        `That is where the classic TS2451 comes from: two files, each with const name, and the compiler says the variable cannot be redeclared. The names clash across files, although each file looks fine alone. In a new project everything should be a module, and the option moduleDetection set to force makes sure of it.`
      ],
      analogy: `In your own kitchen you can call a pot "the pot". In the shared kitchen of a student house, three people own "the pot", and dinner is going to be complicated.`,
      tsconfig: `{
  "compilerOptions": {
    "module": "commonjs",
    "moduleDetection": "auto",
    "strict": true
  }
}`,
      wrongCode: `// file: archive.ts
const shelfLimit = 40;
// file: index.ts
const shelfLimit = 25;
console.log(shelfLimit);`,
      compilerError: `archive.ts(1,7): error TS2451: Cannot redeclare block-scoped variable 'shelfLimit'.
index.ts(1,7): error TS2451: Cannot redeclare block-scoped variable 'shelfLimit'.`,
      code: `// file: archive.ts
const shelfLimit = 40;
export const describeArchive = (): string => \`archive holds \${shelfLimit}\`;
// file: index.ts
import { describeArchive } from "./archive.js";

const shelfLimit = 25;
console.log(\`front desk holds \${shelfLimit}\`);
console.log(describeArchive());`,
      compilerResult: `No errors.`,
      output: `front desk holds 25
archive holds 40`,
      note: `Names like name, status and event clash even with a single script, because the browser library already declares them globally. Making the file a module solves that too.`
    }
  ]
};
