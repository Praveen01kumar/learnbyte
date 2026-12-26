import { TypeScriptMiniProject } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptMiniProject = {
  title: `Typed command line for a brewery`,
  description: [
    `A small brewery controls its tanks with text commands such as "fill <tank> <litres:number>". The pattern string describes the command, and the handler should receive exactly the arguments it mentions: tank as string, litres as number.`,
    `This mini-project derives the argument object from the pattern. ArgsOf cuts the string into pieces, a second alias interprets one placeholder, and Merge from the lesson joins the pieces. At runtime a small parser does the same with a regular expression. The function command returns an object that can run a line, so commands with different arguments fit into one list.`,
    `Change litres:number to litres in the pattern. The multiplication in the handler is reported, since litres is now text.`
  ],
  code: `type Merge<U> = (U extends unknown ? (part: U) => void : never) extends (part: infer All) => void ? All : never;

// "litres:number" -> { litres: number }, "tank" -> { tank: string }
type Placeholder<Text extends string> =
  Text extends \`\${infer Name}:number\` ? { [K in Name]: number } : { [K in Text]: string };

type Pieces<Pattern> =
  Pattern extends \`\${string}<\${infer Inside}>\${infer Rest}\` ? Placeholder<Inside> | Pieces<Rest> : never;

type ArgsOf<Pattern> = [Pieces<Pattern>] extends [never] ? {} : Merge<Pieces<Pattern>>;

interface Command {
  usage: string;
  tryRun(line: string): string | undefined;
}

function readArgs(pattern: string, line: string): Record<string, string | number> | undefined {
  const expected = pattern.split(" ");
  const words = line.split(" ");
  if (expected.length !== words.length) {
    return undefined;
  }
  const args: Record<string, string | number> = {};
  for (const [index, part] of expected.entries()) {
    const placeholder = /^<(\\w+)(:number)?>$/.exec(part);
    if (placeholder === null) {
      if (part !== words[index]) return undefined;
      continue;
    }
    const [, name, numeric] = placeholder;
    const value = numeric ? Number(words[index]) : words[index];
    if (Number.isNaN(value)) return undefined;
    args[name] = value;
  }
  return args;
}

function command<Pattern extends string>(usage: Pattern, handler: (args: ArgsOf<Pattern>) => string): Command {
  return {
    usage,
    tryRun(line) {
      const args = readArgs(usage, line);
      return args === undefined ? undefined : handler(args as ArgsOf<Pattern>);
    },
  };
}

const commands: Command[] = [
  command("fill <tank> <litres:number>", ({ tank, litres }) => \`\${tank.toUpperCase()} gets \${litres * 10} dl\`),
  command("cool <tank> to <celsius:number>", ({ tank, celsius }) => \`\${tank} set to \${celsius.toFixed(1)} C\`),
  command("status", () => "all tanks closed"),
];

for (const line of ["fill t1 40", "cool t2 to 4", "status", "fill t1 plenty"]) {
  const answers = commands.map((entry) => entry.tryRun(line)).filter((answer) => answer !== undefined);
  console.log(answers[0] ?? \`no command matches "\${line}", try: \${commands[0].usage}\`);
}`,
  compilerResult: `No errors.`,
  output: `T1 gets 400 dl
t2 set to 4.0 C
all tanks closed
no command matches "fill t1 plenty", try: fill <tank> <litres:number>`
};
