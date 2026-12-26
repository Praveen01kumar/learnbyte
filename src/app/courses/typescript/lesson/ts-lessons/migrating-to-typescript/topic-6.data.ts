import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `6. Turning on strictness in stages`,
  level: `advanced`,
  paragraphs: [
    `If you could start with strict: true for all .ts files, good, skip ahead to the ratchet. Many projects cannot, for example when the migration began years ago with loose settings. Then you raise the bar flag by flag.`,
    `A sensible order goes from cheap to expensive. alwaysStrict, strictBindCallApply, noImplicitThis and useUnknownInCatchVariables usually produce few errors. strictFunctionTypes finds few but interesting ones. After these comes noImplicitAny, which means a lot of simple work. strictNullChecks is the big one, because each error is a question about behaviour, and there is a lesson on projects without it. strictPropertyInitialization comes last, since it needs strictNullChecks.`,
    `When all of them are on, replace the list by strict: true. From then on new flags in later versions are included.`
  ],
  analogy: `Nobody trains for a marathon by running 42 kilometres on the first day and hoping it gets easier. You add distance every week, and you never go back.`,
  tsconfig: `{
  "compilerOptions": {
    "strict": true,
    "strictNullChecks": false,
    "strictPropertyInitialization": false
  }
}`,
  code: `interface FlagReport {
  flag: string;
  errors: number;
  needs?: string;
}

function plan(reports: FlagReport[]): string[] {
  const order: string[] = [];
  const open = [...reports].sort((a, b) => a.errors - b.errors);
  while (open.length > 0) {
    const next = open.findIndex(({ needs }) => needs === undefined || order.includes(needs));
    if (next < 0) throw new Error("a required flag is missing from the list");
    order.push(...open.splice(next, 1).map(({ flag }) => flag));
  }
  return order;
}

const measured: FlagReport[] = [
  { flag: "strictNullChecks", errors: 611 },
  { flag: "strictPropertyInitialization", errors: 48, needs: "strictNullChecks" },
  { flag: "noImplicitAny", errors: 324 },
  { flag: "strictBindCallApply", errors: 3 },
  { flag: "alwaysStrict", errors: 0 },
];
plan(measured).forEach((flag, index) => console.log(\`\${index + 1}. \${flag}\`));`,
  compilerResult: `No errors.`,
  output: `1. alwaysStrict
2. strictBindCallApply
3. noImplicitAny
4. strictNullChecks
5. strictPropertyInitialization`,
  note: `Measure before you plan. Run tsc --noEmit once for each flag on the command line and count the lines with "error TS". This takes ten minutes and ends every debate about estimates.`,
  mistakes: [
    `Switching on two flags in one pull request. When behaviour changes you cannot tell which fixes are responsible.`,
    `Celebrating when all files are renamed. A code base full of .ts files with noImplicitAny off is JavaScript with a longer build.`
  ],
  edgeCases: [
    `Some flags change types in your published declarations as well. If others consume your package, do strictNullChecks in a major version.`
  ],
  subsections: [
    {
      heading: `6.1 A ratchet that only turns one way`,
      level: `advanced`,
      paragraphs: [
        `Between "off" and "on" lies a long time in which new errors appear as fast as old ones go away. A ratchet stops this. You store the number of known errors in a file, and CI compares. More errors than stored: the build fails. Fewer: the script asks you to lower the number, and the progress is secured.`,
        `Count per folder rather than in total. Otherwise a cleanup in one team pays for the sloppiness of another. The function below works on the text that tsc prints, so you need no further tool. A second config that extends the normal one, with the stricter flag switched on, supplies this text.`
      ],
      analogy: `A ratchet strap on a trailer. You pull when you have strength, and in between it holds. It never gives back what you have won.`,
      code: `type Budget = Record<string, number>;

function countByFolder(tscOutput: string): Budget {
  const counts: Budget = {};
  for (const line of tscOutput.split("\\n")) {
    const folder = /^src\\/([^/]+)\\/.*: error TS\\d+:/.exec(line)?.[1];
    if (folder !== undefined) counts[folder] = (counts[folder] ?? 0) + 1;
  }
  return counts;
}

function compare(budget: Budget, actual: Budget): string[] {
  const folders = [...new Set([...Object.keys(budget), ...Object.keys(actual)])].sort();
  return folders.flatMap((folder) => {
    const allowed = budget[folder] ?? 0;
    const found = actual[folder] ?? 0;
    if (found > allowed) return [\`FAIL \${folder}: \${found} errors, \${allowed} allowed\`];
    if (found < allowed) return [\`lower the budget of \${folder} to \${found}\`];
    return [];
  });
}

const sample = \`src/orders/list.ts(4,9): error TS7006: Parameter 'row' implicitly has an 'any' type.
src/orders/form.ts(9,3): error TS7006: Parameter 'e' implicitly has an 'any' type.
src/stock/count.ts(2,7): error TS7034: Variable 'all' implicitly has type 'any[]'.\`;
console.log(compare({ orders: 1, stock: 4 }, countByFolder(sample)));`,
      compilerResult: `No errors.`,
      output: `[
  'FAIL orders: 2 errors, 1 allowed',
  'lower the budget of stock to 1'
]`,
      note: `Commit the budget file. Its history is the best progress report, and each decrease has an author who deserves a thank you.`
    },
    {
      heading: `6.2 Rules for a team in transition`,
      level: `advanced`,
      paragraphs: [
        `Technique is half of it. The other half is that for months people work in a code base with two standards. A few agreements prevent most friction, and they fit on a single page.`,
        `New files are .ts. Whoever makes a larger change in a .js file converts it first, in a separate pull request. Nobody adds any without the placeholder name. Reviewers may ask for a type but not for a refactoring. And one person looks at the numbers every week and picks the next folder.`,
        `The end needs a rule as well. When the last .js file is gone, remove allowJs, checkJs and the leftovers in the build scripts. Then a file with a .js ending can no longer slip in unnoticed. As long as the option stays on, it will.`
      ],
      analogy: `During roadworks both lanes stay open thanks to a few signs everyone understands. The most important sign is the one that says where the works end.`,
      code: `interface ChangedFile {
  path: string;
  added: number;
  isNew: boolean;
  text: string;
}

function review(files: ChangedFile[]): string[] {
  const notes: string[] = [];
  for (const { path, added, isNew, text } of files) {
    const isJs = path.endsWith(".js");
    if (isJs && isNew) notes.push(\`\${path}: new files are written in TypeScript\`);
    if (isJs && !isNew && added > 40) notes.push(\`\${path}: convert before larger changes\`);
    if (!isJs && /:\\s*any\\b/.test(text)) notes.push(\`\${path}: use TODO_TYPE instead of any\`);
  }
  return notes;
}

console.log(review([
  { path: "src/stock/shelf.js", added: 12, isNew: true, text: "" },
  { path: "src/orders/list.js", added: 85, isNew: false, text: "" },
  { path: "src/orders/total.ts", added: 9, isNew: false, text: "function sum(rows: any) {}" },
  { path: "src/stock/count.ts", added: 60, isNew: true, text: "const all: number[] = [];" },
]).join("\\n"));`,
      compilerResult: `No errors.`,
      output: `src/stock/shelf.js: new files are written in TypeScript
src/orders/list.js: convert before larger changes
src/orders/total.ts: use TODO_TYPE instead of any`,
      note: `Tell people what they get out of it. A bug that the checker found last week convinces more colleagues than any slide about type safety.`
    }
  ]
};
