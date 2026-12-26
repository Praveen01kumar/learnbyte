import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `2. Required, optional or default: how to choose`,
  level: `beginner`,
  paragraphs: [
    `Three questions settle it. Can the function do its job without the value? If not, it is required. Is there one value that is right for most callers? Then use a default. Does "missing" lead to different behaviour, not only to a different value? Then the parameter is optional and you branch on undefined.`,
    `Look at the result from the caller's side. A signature with one required parameter and one default is easy to remember. A signature with four optional ones leaves people guessing which combination makes sense.`,
    `One more point about taste. A default documents itself. Somebody reading limit = 20 knows everything. Somebody reading limit?: number has to look inside to find the 20.`
  ],
  analogy: `A camera cannot take a picture without light: required. The flash is on automatic: default. The self-timer changes how the whole thing works when you set it: optional.`,
  diagram: `works without it? --no--> required            name: string
      |
     yes
      |
one good standard value? --yes--> default     limit = 20
      |
      no
      |
missing changes the behaviour --> optional    after?: Date`,
  wrongCode: `function searchRecipes(term?: string, limit?: number): string {
  return \`\${term.trim()} (max \${limit * 1})\`;
}`,
  compilerError: `index.ts(2,13): error TS18048: 'term' is possibly 'undefined'.
index.ts(2,33): error TS18048: 'limit' is possibly 'undefined'.`,
  code: `function searchRecipes(term: string, limit = 20, author?: string): string {
  const scope = author === undefined ? "all authors" : \`only \${author}\`;
  return \`"\${term.trim()}", \${limit} results, \${scope}\`;
}

console.log(searchRecipes(" dumplings "));
console.log(searchRecipes("pickles", 5));
console.log(searchRecipes("pickles", 5, "Wen"));`,
  compilerResult: `No errors.`,
  output: `"dumplings", 20 results, all authors
"pickles", 5 results, all authors
"pickles", 5 results, only Wen`,
  note: `In a review, ask of each question mark: what happens when it is missing? If the author has to think about it, the callers will too.`,
  mistakes: [
    `Making everything optional during a refactoring so that the old calls compile. The compiler can no longer show you which calls still need work.`,
    `Two optional parameters that only make sense together. Put them into one object, so they are given together or not at all.`
  ],
  edgeCases: [
    `Defaults that are expensive to create, such as a parsed file, are built at each call that omits the argument. Create such a value once outside and refer to it.`
  ],
  subsections: [
    {
      heading: `2.1 A default in the middle`,
      level: `intermediate`,
      paragraphs: [
        `A parameter with a default may stand before a required one. TypeScript allows it, but the position cannot be skipped. A caller who wants the default must pass undefined explicitly, and in the declaration the parameter appears as string | undefined, not as optional.`,
        `It is occasionally useful for callbacks at the end. In most APIs it only leads to calls with a mysterious undefined in them.`
      ],
      analogy: `You may leave the middle seat in a row free, but then somebody has to know that it is meant to be free. An empty chair does not explain itself.`,
      wrongCode: `function schedule(task: string, hour = 9, run: (label: string) => void): void {
  run(\`\${task} at \${hour}\`);
}

schedule("Backup", (label) => console.log(label));`,
      compilerError: `index.ts(5,1): error TS2554: Expected 3 arguments, but got 2.
index.ts(5,21): error TS7006: Parameter 'label' implicitly has an 'any' type.`,
      code: `function schedule(task: string, hour = 9, run: (label: string) => void): void {
  run(\`\${task} at \${hour}:00\`);
}

schedule("Backup", undefined, (label) => console.log(label));
schedule("Report", 17, (label) => console.log(label.toUpperCase()));`,
      compilerResult: `No errors.`,
      output: `Backup at 9:00
REPORT AT 17:00`,
      note: `Moving run to the second place would make both calls natural: schedule(task, run, hour = 9).`
    },
    {
      heading: `2.2 Optional flags and why they pile up`,
      level: `intermediate`,
      paragraphs: [
        `A boolean parameter with a default of false is a tempting extension. exportList(rows, true) gets written, and three months later it is exportList(rows, true, false, true). Nobody can read that, and the compiler cannot notice when two flags are swapped.`,
        `A literal union reads better at the call and leaves room for a third option. When there is more than one switch, move on to an options object.`
      ],
      analogy: `A lift with one unlabelled switch may be fine. With four of them, you take the stairs.`,
      wrongCode: `type ListFormat = "plain" | "csv" | "markdown";

function exportList(rows: string[], format: ListFormat = "plain"): string {
  return format === "csv" ? rows.join(";") : rows.join("\\n");
}

exportList(["soap", "tea"], true);`,
      compilerError: `index.ts(7,29): error TS2345: Argument of type 'true' is not assignable to parameter of type 'ListFormat | undefined'.`,
      code: `type ListFormat = "plain" | "csv" | "markdown";

function exportList(rows: string[], format: ListFormat = "plain"): string {
  switch (format) {
    case "plain":
      return rows.join("\\n");
    case "csv":
      return rows.join(";");
    case "markdown":
      return rows.map((row) => \`- \${row}\`).join("\\n");
  }
}

const groceries = ["soap", "tea"];
console.log(exportList(groceries, "csv"));
console.log(exportList(groceries, "markdown"));`,
      compilerResult: `No errors.`,
      output: `soap;tea
- soap
- tea`,
      note: `Changing a boolean parameter to a union is a safe refactoring, because each old call with true or false becomes a compiler error.`
    }
  ]
};
