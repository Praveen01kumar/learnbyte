import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `2. Named imports and renaming`,
  level: `beginner`,
  paragraphs: [
    `An import with braces lists the names you want from a module. It resembles destructuring and is something else: there are no default values, no nesting, and the names are read-only links to the exporting file. Renaming uses the word as, where destructuring would use a colon.`,
    `Import only what you use. This is not mainly about size, since the module runs as a whole either way. It is about reading. The top of the file becomes an honest list of what the code depends on, and a file with fourteen imports tells you something about itself.`,
    `Several import statements from the same path are allowed and load the module once. Most formatters merge them.`
  ],
  analogy: `You give the librarian a slip with three titles. You get those three books, and the librarian does not carry the whole shelf to your table so that you can search it.`,
  wrongCode: `// file: weather.ts
export function dewPoint(celsius: number, humidity: number): number {
  return celsius - (100 - humidity) / 5;
}
// file: index.ts
import { dewPoint: dew } from "./weather.js";
console.log(dew(20, 60));`,
  compilerError: `index.ts(1,18): error TS1005: ',' expected.
index.ts(1,20): error TS2305: Module '"./weather.js"' has no exported member 'dew'.`,
  code: `// file: weather.ts
export function dewPoint(celsius: number, humidity: number): number {
  return celsius - (100 - humidity) / 5;
}

export const station = "Pier 4";
// file: index.ts
import { dewPoint as dew, station } from "./weather.js";

console.log(station, dew(20, 60));
console.log(station, dew(15, 80));`,
  compilerResult: `No errors.`,
  output: `Pier 4 12
Pier 4 11`,
  note: `After renaming, only the new name exists in your file. The old one is not available next to it.`,
  mistakes: [
    `Using a colon to rename, out of habit from object destructuring.`,
    `Putting an import inside a function to delay loading. The static form is only valid at the top level. Use import() for loading on demand.`
  ],
  edgeCases: [
    `Unused imports are no compile error by default. The noUnusedLocals option reports them, and most teams leave this to their linter.`
  ],
  subsections: [
    {
      heading: `2.1 Two modules, one name`,
      level: `beginner`,
      paragraphs: [
        `Two files may both export a function called format. Importing both under the same name gives a duplicate identifier error. Rename one, or both, and choose names that say where they come from.`,
        `A rename at the import affects only the importing file, so you never need permission from the other module's author.`
      ],
      analogy: `Two colleagues are called Anna. In the office they become Anna from sales and Anna from support, and nobody has to change a passport.`,
      wrongCode: `// file: money.ts
export const format = (cents: number): string => (cents / 100).toFixed(2);
// file: duration.ts
export const format = (minutes: number): string => \`\${minutes} min\`;
// file: index.ts
import { format } from "./money.js";
import { format } from "./duration.js";
console.log(format(90));`,
      compilerError: `index.ts(1,10): error TS2300: Duplicate identifier 'format'.
index.ts(2,10): error TS2300: Duplicate identifier 'format'.`,
      code: `// file: money.ts
export const format = (cents: number): string => (cents / 100).toFixed(2);
// file: duration.ts
export const format = (minutes: number): string => \`\${minutes} min\`;
// file: index.ts
import { format as formatMoney } from "./money.js";
import { format as formatDuration } from "./duration.js";

console.log(\`Massage, \${formatDuration(45)}: \${formatMoney(5900)}\`);`,
      compilerResult: `No errors.`,
      output: `Massage, 45 min: 59.00`,
      note: `If you have to rename the same import in every file, the exported name is too vague. Fix it at the source once.`
    },
    {
      heading: `2.2 Exporting under another name`,
      level: `intermediate`,
      paragraphs: [
        `The word as works in an export list too. Inside the file you keep the name that reads well there, outside you present the one you want in the public contract. It is also a gentle way to rename a published function: export it under the new and the old name for a while.`,
        `Watch what the importer sees. Only the outer name exists for them.`
      ],
      analogy: `A band member is Robert at home and Bobby on the poster. Fans who shout Robert at the stage door get no answer.`,
      wrongCode: `// file: seats.ts
function reserveSeatForGuest(row: number): string {
  return \`row \${row} reserved\`;
}
export { reserveSeatForGuest as reserve };
// file: index.ts
import { reserveSeatForGuest } from "./seats.js";
console.log(reserveSeatForGuest(4));`,
      compilerError: `index.ts(1,10): error TS2460: Module '"./seats.js"' declares 'reserveSeatForGuest' locally, but it is exported as 'reserve'.`,
      code: `// file: seats.ts
function reserveSeatForGuest(row: number): string {
  return \`row \${row} reserved\`;
}

export {
  reserveSeatForGuest as reserve,
  /** @deprecated use reserve */
  reserveSeatForGuest as bookSeat,
};
// file: index.ts
import { reserve, bookSeat } from "./seats.js";

console.log(reserve(4));
console.log("same function:", reserve === bookSeat);`,
      compilerResult: `No errors.`,
      output: `row 4 reserved
same function: true`,
      note: `Editors can strike through a deprecated export. Keep the old name for one release, then delete it.`
    }
  ]
};
