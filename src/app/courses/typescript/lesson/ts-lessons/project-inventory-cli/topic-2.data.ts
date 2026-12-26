import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `2. Turning arguments into typed values`,
  level: `intermediate`,
  paragraphs: [
    `process.argv is a list of strings. The first two are the path of Node and the path of your script, the rest is what the user typed. You could take it apart by hand, and after quotes, short forms and equals signs you would regret it.`,
    `Node has a parser on board: parseArgs in node:util. You describe the options, and it returns values for the named ones and positionals for the rest. The declarations compute the type of values from your description. An option with type "boolean" becomes boolean | undefined, type "string" becomes string | undefined, and multiple: true makes a list out of it.`,
    `Two kinds are all there is. No numbers, no dates, no fixed words. parseArgs separates the pieces, and giving them a meaning remains your job.`
  ],
  analogy: `A mail room sorts envelopes into pigeonholes by the name on the front. It does not open them, and it cannot tell you whether the invoice inside adds up.`,
  shell: `stock add ink-red --count 6 --note "spring order"
      |   |       |         |
      |   |       option    option with a quoted value
      |   positional
      positional (the command)`,
  wrongCode: `import { parseArgs } from "node:util";

const { values } = parseArgs({
  args: ["--count", "6"],
  options: { count: { type: "string" } },
});
const boxes = values.count / 2;`,
  compilerError: `index.ts(7,15): error TS2362: The left-hand side of an arithmetic operation must be of type 'any', 'number', 'bigint' or an enum type.
index.ts(7,15): error TS18048: 'values.count' is possibly 'undefined'.`,
  code: `import { parseArgs } from "node:util";

const { values, positionals } = parseArgs({
  args: ["add", "ink-red", "-c", "6", "--tag=oil", "--tag=red", "--dry-run"],
  allowPositionals: true,
  options: {
    count: { type: "string", short: "c" },
    tag: { type: "string", multiple: true },
    "dry-run": { type: "boolean" },
  },
});

const [command, code] = positionals;
const tags: string[] = values.tag ?? [];
console.log(command, code);
console.log("count is a", typeof values.count, "with the value", values.count);
console.log(tags.join("+"), values["dry-run"] === true);`,
  compilerResult: `No errors.`,
  output: `add ink-red
count is a string with the value 6
oil+red true`,
  note: `Pass args explicitly, as here. Without it parseArgs reads process.argv, and a test cannot supply its own.`,
  mistakes: [
    `Indexing process.argv by fixed positions. The first option that somebody writes in front of the command shifts everything.`,
    `Forgetting allowPositionals. It is off by default, and the word add then throws an error.`
  ],
  edgeCases: [
    `The shell removes quotes and expands stars before Node starts. A code such as ink-* may arrive as a list of file names.`
  ],
  subsections: [
    {
      heading: `2.1 From text to a count`,
      level: `intermediate`,
      paragraphs: [
        `Number() looks like the obvious conversion and is too generous. An empty string becomes 0. "0x10" becomes 16 and "1e3" a thousand. For a stock count you want digits and nothing else.`,
        `So test the text with a pattern first and convert afterwards. Return a value or a problem, and mention the name of the option in it, because the user sees a line with four of them.`
      ],
      analogy: `A bouncer who is told "adults only" and lets in everybody who says a number has misunderstood the job.`,
      wrongCode: `const counts = ["", " ", "0x10", "1e3", "-4"].map((text) => Number(text));
console.log(counts);
console.log(counts.every((count) => Number.isInteger(count)));`,
      compilerError: `No compiler error. At runtime:
[ 0, 0, 16, 1000, -4 ]
true`,
      code: `type Parsed<T> = { ok: true; value: T } | { ok: false; problem: string };

function readCount(option: string, text: string | undefined): Parsed<number> {
  if (text === undefined) return { ok: false, problem: \`--\${option} is required\` };
  if (!/^\\d{1,6}$/.test(text)) return { ok: false, problem: \`--\${option} needs a whole number, got "\${text}"\` };
  return { ok: true, value: Number(text) };
}

for (const text of ["12", "007", "1e3", "-4", undefined]) {
  const count = readCount("count", text);
  console.log(count.ok ? count.value : count.problem);
}`,
      compilerResult: `No errors.`,
      output: `12
7
--count needs a whole number, got "1e3"
--count needs a whole number, got "-4"
--count is required`,
      note: `The limit of six digits is part of the rule. It keeps a pasted barcode from turning into a stock of nine hundred billion sheets.`
    },
    {
      heading: `2.2 When the parser itself refuses`,
      level: `intermediate`,
      paragraphs: [
        `By default parseArgs is strict and throws on an option it does not know. Its errors are TypeErrors with a code that begins with ERR_PARSE_ARGS_. For a user this is a typing mistake and no crash, so catch it in one place and show the message without a stack trace.`,
        `A classic is the negative number. In --by -3 the parser cannot tell whether -3 is a value or another option, and it complains. The form --by=-3 is unambiguous. Mention it in the help text if your tool takes negative values, or avoid them, as our tool does with two commands add and take.`
      ],
      analogy: `If you mumble at the ticket window, the clerk asks again. He does not close the station.`,
      wrongCode: `import { parseArgs } from "node:util";

const { values } = parseArgs({ args: ["--cuont", "5"], options: { count: { type: "string" } } });
console.log(values.count);`,
      compilerError: `No compiler error. At runtime:
TypeError [ERR_PARSE_ARGS_UNKNOWN_OPTION]: Unknown option '--cuont'`,
      code: `import { parseArgs } from "node:util";

function readShift(args: string[]): string {
  try {
    const { values } = parseArgs({ args, options: { by: { type: "string" } } });
    return \`move by \${values.by ?? "nothing"}\`;
  } catch (error) {
    if (error instanceof TypeError && "code" in error && String(error.code).startsWith("ERR_PARSE_ARGS_")) {
      return \`usage error (\${String(error.code)})\`;
    }
    throw error;
  }
}

console.log(readShift(["--by=-3"]));
console.log(readShift(["--by", "-3"]));
console.log(readShift(["--bye", "3"]));`,
      compilerResult: `No errors.`,
      output: `move by -3
usage error (ERR_PARSE_ARGS_INVALID_OPTION_VALUE)
usage error (ERR_PARSE_ARGS_UNKNOWN_OPTION)`,
      note: `Everything that is not a parse error is thrown again. Otherwise a bug in your own code would be presented as a typing mistake of the user.`
    }
  ]
};
