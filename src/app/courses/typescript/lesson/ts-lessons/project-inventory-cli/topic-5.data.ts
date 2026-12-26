import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `5. Output for people and for programs`,
  level: `intermediate`,
  paragraphs: [
    `The result of a command has two kinds of readers. A person wants a table with aligned columns. A script wants something it can parse. Decide this at the outermost layer and let the commands return data.`,
    `Describe a table by its columns. A column has a title, a function that reads the cell from a row, and an alignment. The row type is a type parameter, so a column that reads a property the row does not have will not compile. The widths follow from the longest text in each column.`,
    `Numbers belong to the right, so that the digits stand below each other. Text belongs to the left.`
  ],
  analogy: `A railway departure board shows the same trains as the timetable database. The board is for the eyes of people with suitcases, the database for the machines that switch the signals.`,
  wrongCode: `interface Column<Row> {
  readonly title: string;
  readonly cell: (row: Row) => string;
}
interface PaperRow {
  name: string;
  sheets: number;
}

const columns: Column<PaperRow>[] = [
  { title: "Paper", cell: (row) => row.name },
  { title: "Sheets", cell: (row) => row.sheets },
];`,
  compilerError: `index.ts(12,37): error TS2322: Type 'number' is not assignable to type 'string'.`,
  code: `interface Column<Row> {
  readonly title: string;
  readonly cell: (row: Row) => string;
  readonly right?: boolean;
}

function renderTable<Row>(rows: readonly Row[], columns: readonly Column<Row>[]): string {
  const cells = [columns.map((column) => column.title), ...rows.map((row) => columns.map((column) => column.cell(row)))];
  const widths = columns.map((_, index) => Math.max(...cells.map((line) => line[index].length)));
  return cells
    .map((line) => line.map((text, i) => (columns[i].right ? text.padStart(widths[i]) : text.padEnd(widths[i]))).join("  ").trimEnd())
    .join("\\n");
}

const papers = [
  { name: "Cotton 300 g", sheets: 40 },
  { name: "Newsprint", sheets: 1250 },
];
console.log(
  renderTable(papers, [
    { title: "Paper", cell: (row) => row.name },
    { title: "Sheets", cell: (row) => row.sheets.toString(), right: true },
  ]),
);`,
  compilerResult: `No errors.`,
  output: `Paper         Sheets
Cotton 300 g      40
Newsprint       1250`,
  note: `length counts UTF-16 units and not columns on the screen. Emoji and Chinese characters shift the table, and correcting that takes a list of character widths.`,
  mistakes: [
    `Colour codes in output that goes into a file. Check process.stdout.isTTY, and respect the variable NO_COLOR.`,
    `Letting scripts parse the table for people. As soon as you widen a column, their script breaks.`
  ],
  edgeCases: [
    `Rendering needs all rows first, to know the widths. For very long lists print fixed widths line by line.`
  ],
  subsections: [
    {
      heading: `5.1 Two channels: results and remarks`,
      level: `intermediate`,
      paragraphs: [
        `A process has two outputs. console.log writes to standard output, console.error to standard error. In the terminal they look the same. In stock list > list.txt only the first one goes into the file, and the remark "using the default file" stays on the screen instead of polluting the data.`,
        `With --json the first channel carries JSON and nothing else. One stray greeting makes the output useless for the program behind the pipe.`,
        `Hide both channels behind a small interface. The rest of the tool writes to an Output, and what is behind it is decided at the start.`
      ],
      analogy: `In the theatre the actors speak to the audience and the prompter whispers to the actors. If both came through the loudspeaker, no one could follow the play.`,
      wrongCode: `interface Output {
  result: (text: string) => void;
  remark: (text: string) => void;
}

const quiet: Output = { result: (text) => console.log(text) };`,
      compilerError: `index.ts(6,7): error TS2741: Property 'remark' is missing in type '{ result: (text: string) => void; }' but required in type 'Output'.`,
      code: `interface Output {
  result: (text: string) => void;
  remark: (text: string) => void;
}

function showBlocks(blocks: readonly { name: string; worn: boolean }[], json: boolean, out: Output): void {
  out.remark(\`\${blocks.length} wood blocks checked\`);
  const worn = blocks.filter((block) => block.worn);
  out.result(json ? JSON.stringify(worn) : worn.map((block) => \`- \${block.name}\`).join("\\n"));
}

const captured = { result: [] as string[], remark: [] as string[] };
const recorder: Output = {
  result: (text) => captured.result.push(text),
  remark: (text) => captured.remark.push(text),
};

const blocks = [{ name: "Fox", worn: true }, { name: "Alder leaf", worn: false }];
showBlocks(blocks, false, recorder);
showBlocks(blocks, true, recorder);
console.log(captured);`,
      compilerResult: `No errors.`,
      output: `{
  result: [ '- Fox', '[{"name":"Fox","worn":true}]' ],
  remark: [ '2 wood blocks checked', '2 wood blocks checked' ]
}`,
      note: `push returns a number, and still the functions fit the type. A function type with the result void accepts any return value.`
    },
    {
      heading: `5.2 Exit codes as a small union`,
      level: `intermediate`,
      paragraphs: [
        `Scripts do not read your sentences, they read the exit code. Agree on a few: 0 for done, 1 for "understood but not possible", 2 for a mistake in the call. A union of these numbers keeps a stray 42 out of the program.`,
        `Derive the code from the outcome in a Record. It has to contain an entry for every kind, so a new outcome cannot be forgotten, and the table is documentation at the same time.`,
        `Assign the code to process.exitCode once, in the last line of the entry file, and let Node finish its writing.`
      ],
      analogy: `A traffic light needs three colours, and every driver knows them. A display with a paragraph of explanation at every crossing would not be an improvement.`,
      wrongCode: `type ExitCode = 0 | 1 | 2;
type Kind = "booked" | "too-few" | "unknown-code" | "bad-usage";

const exitCodes: Record<Kind, ExitCode> = {
  booked: 0,
  "too-few": 1,
  "bad-usage": 2,
};`,
      compilerError: `index.ts(4,7): error TS2741: Property '"unknown-code"' is missing in type '{ booked: 0; "too-few": 1; "bad-usage": 2; }' but required in type 'Record<Kind, ExitCode>'.`,
      code: `import { spawnSync } from "node:child_process";

type ExitCode = 0 | 1 | 2;
type Kind = "booked" | "too-few" | "unknown-code" | "bad-usage";

const exitCodes: Record<Kind, ExitCode> = {
  booked: 0,
  "too-few": 1,
  "unknown-code": 1,
  "bad-usage": 2,
};

// a child process plays the role of the tool, this program that of the calling script
for (const kind of ["booked", "too-few", "bad-usage"] as const) {
  const child = spawnSync(process.execPath, ["-e", \`process.exitCode = \${exitCodes[kind]}\`]);
  console.log(kind.padEnd(10), child.status === 0 ? "carry on" : \`stop, code \${child.status}\`);
}`,
      compilerResult: `No errors.`,
      output: `booked     carry on
too-few    stop, code 1
bad-usage  stop, code 2`,
      note: `In a shell, stock take ink-red --count 2 && echo ok prints ok only for code 0. That is the contract the operator relies on.`
    }
  ]
};
