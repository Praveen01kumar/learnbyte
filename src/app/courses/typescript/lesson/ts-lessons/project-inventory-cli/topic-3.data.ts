import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `3. Commands in a table`,
  level: `intermediate`,
  paragraphs: [
    `With two commands an if is enough. With six you want a table: name to command, where a command consists of a one-line summary and a function run. Adding a command means adding an entry, and the help text, the check for unknown names and the tests all read the same table.`,
    `Write the table with satisfies. An annotation such as Record<string, Command> would check the entries as well, but it would forget the names, and any string would count as a valid key. With satisfies the entries are checked and keyof typeof commands is still the exact union.`,
    `The name from the command line is just a string. A guard connects the two worlds. Use Object.hasOwn in it, because the operator in would also find constructor and toString, which every object inherits.`
  ],
  analogy: `The panel in a lift has a button for each floor that exists. You add a button when a floor is built, and nobody can press "floor 9" in a house with four.`,
  wrongCode: `interface Command {
  readonly summary: string;
  readonly run: (words: readonly string[]) => string;
}

const commands = {
  sharpen: { summary: "Note a sharpened cutter", run: (words) => \`sharpened \${words.length}\` },
  oil: { summary: "Note an oiled press", run: (words) => words.length },
} satisfies Record<string, Command>;`,
  compilerError: `index.ts(8,58): error TS2322: Type 'number' is not assignable to type 'string'.`,
  code: `interface Command {
  readonly summary: string;
  readonly run: (words: readonly string[]) => string;
}

const commands = {
  sharpen: { summary: "Note a sharpened cutter", run: (words) => \`sharpened: \${words.join(", ")}\` },
  oil: { summary: "Note an oiled press", run: ([press = "all presses"]) => \`oiled \${press}\` },
} satisfies Record<string, Command>;

type CommandName = keyof typeof commands;

function isCommand(name: string): name is CommandName {
  return Object.hasOwn(commands, name);
}

function dispatch([name = "", ...words]: readonly string[]): string {
  return isCommand(name) ? commands[name].run(words) : \`unknown command "\${name}"\`;
}

console.log(dispatch(["oil", "Heidelberg"]));
console.log(dispatch(["oil"]));
console.log(dispatch(["constructor"]));`,
  compilerResult: `No errors.`,
  output: `oiled Heidelberg
oiled all presses
unknown command "constructor"`,
  note: `The parameter words needs no annotation in the table. satisfies provides the context for it.`,
  mistakes: [
    `Building the function name from user input and calling it on an object. commands[name] without a guard also reaches inherited members.`,
    `Letting commands print and exit by themselves. Let them return something, and leave the terminal to the outermost layer.`
  ],
  edgeCases: [
    `Loading every command at start-up is fine for small tools. If one needs a heavy module, import it dynamically inside its run function.`
  ],
  subsections: [
    {
      heading: `3.1 Options that belong to one command`,
      level: `advanced`,
      paragraphs: [
        `add needs --count, list needs --low. If all options sat in a common description, stock list --count 3 would be accepted and ignored. Better each command declares its own options, and its run function receives values of exactly the matching type.`,
        `The difficulty is the table. Its entries would have different type arguments, and a common type for "a command with some options" does not exist in TypeScript. The way out is a function: define takes the options and the typed run function, does the parsing inside, and returns a plain (args) => string. The options type is used where it matters and has vanished from the result. All entries then look the same from outside.`
      ],
      analogy: `Every department has its own order form. The caretaker who carries the envelopes needs to know the department only, and not what is printed on the forms.`,
      wrongCode: `type Options = Record<string, { readonly type: "string" | "boolean" }>;
type ValuesOf<O extends Options> = {
  readonly [Name in keyof O]?: O[Name]["type"] extends "boolean" ? boolean : string;
};
declare function define<O extends Options>(options: O, run: (values: ValuesOf<O>) => string): void;

define({ low: { type: "boolean" } }, (values) => \`count: \${values.count}\`);`,
      compilerError: `index.ts(7,67): error TS2339: Property 'count' does not exist on type 'ValuesOf<{ low: { type: "boolean"; }; }>'.`,
      code: `import { parseArgs } from "node:util";

type Options = Record<string, { readonly type: "string" | "boolean" }>;
type ValuesOf<O extends Options> = {
  readonly [Name in keyof O]?: O[Name]["type"] extends "boolean" ? boolean : string;
};
type Runner = (args: string[]) => string;

function define<O extends Options>(options: O, run: (values: ValuesOf<O>, words: string[]) => string): Runner {
  return (args) => {
    const { values, positionals } = parseArgs({ args, options, allowPositionals: true });
    return run(values as ValuesOf<O>, positionals);
  };
}

const runners = new Map<string, Runner>([
  ["lend", define({ to: { type: "string" } }, ({ to }, [tool]) => \`\${tool} goes to \${to?.trim() ?? "nobody"}\`)],
  ["tools", define({ missing: { type: "boolean" } }, ({ missing }) => (missing ? "missing tools" : "all tools"))],
]);

console.log(runners.get("lend")?.(["brayer", "--to", " Mette "]));
console.log(runners.get("tools")?.(["--missing"]));`,
      compilerResult: `No errors.`,
      output: `brayer goes to Mette
missing tools`,
      note: `The literals "string" and "boolean" survive the inference because the constraint of O mentions them. The assertion joins the type of Node with ours, and it is the only one in the file.`
    },
    {
      heading: `3.2 Help text that cannot be outdated`,
      level: `beginner`,
      paragraphs: [
        `A usage text written by hand is wrong after the third change. The table contains all that is needed, so generate the text from it: the names, padded to the longest one, and the summaries.`,
        `Print it when the user asks with --help and also when no command is given. In the first case it is the requested result and goes to standard output. In the second it accompanies an error.`
      ],
      analogy: `The menu board of a canteen that is filled in by the kitchen itself never offers a soup that is finished.`,
      wrongCode: `const summaries = { proof: "Print a proof sheet", clean: "Note a cleaned press" };

for (const [name, summary] of Object.entries(summaries)) {
  console.log(name.padEnd("proof"), summary);
}`,
      compilerError: `index.ts(4,27): error TS2345: Argument of type 'string' is not assignable to parameter of type 'number'.`,
      code: `const summaries = {
  proof: "Print a proof sheet",
  clean: "Note a cleaned press",
  "wash-up": "List what to do before you leave",
};

function helpText(program: string, table: Readonly<Record<string, string>>): string {
  const width = Math.max(...Object.keys(table).map((name) => name.length));
  const lines = Object.entries(table).map(([name, summary]) => \`  \${name.padEnd(width)}  \${summary}\`);
  return [\`usage: \${program} <command> [options]\`, "", ...lines].join("\\n");
}

console.log(helpText("workshop", summaries));`,
      compilerResult: `No errors.`,
      output: `usage: workshop <command> [options]

  proof    Print a proof sheet
  clean    Note a cleaned press
  wash-up  List what to do before you leave`,
      note: `Keep each summary under sixty characters and start it with a verb. The list then fits a narrow terminal.`
    }
  ]
};
