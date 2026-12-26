import { TypeScriptMiniProject } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptMiniProject = {
  title: `Command queue for a camera slider`,
  description: [
    `A motorised camera slider receives commands, each with its own argument list: move needs a distance and a speed, pause needs seconds, and shoot may have a number of frames. The interface Commands maps each name to a tuple, and that single table drives the rest.`,
    `From it the mini-project derives a union of queue entries, a typed enqueue function with a rest parameter, and a handler table. A text parser at the border turns lines into entries and reports what it cannot read. The history is a list of readonly pairs.`,
    `Try enqueue("pause") without seconds, or add a command "home" with an empty tuple. The handler table reports the missing function first.`
  ],
  code: `interface Commands {
  move: [millimetres: number, speed: number];
  pause: [seconds: number];
  shoot: [frames?: number];
}

type CommandName = keyof Commands;
type Entry = { [Name in CommandName]: [name: Name, ...args: Commands[Name]] }[CommandName];
type HistoryLine = readonly [step: number, text: string];

const queue: Entry[] = [];

function enqueue(...entry: Entry): number {
  return queue.push(entry);
}

const describe: { [Name in CommandName]: (...args: Commands[Name]) => string } = {
  move: (millimetres, speed) => \`move \${millimetres} mm at \${speed} mm/s\`,
  pause: (seconds) => \`wait \${seconds} s\`,
  shoot: (frames = 1) => \`take \${frames} frame(s)\`,
};

function run(entry: Entry): string {
  switch (entry[0]) {
    case "move":
      return describe.move(entry[1], entry[2]);
    case "pause":
      return describe.pause(entry[1]);
    case "shoot":
      return describe.shoot(entry[1]);
  }
}

function parse(line: string): Entry | undefined {
  const [name, ...words] = line.split(" ");
  const numbers = words.map(Number);
  if (numbers.some(Number.isNaN)) {
    return undefined;
  }
  if (name === "move" && numbers.length === 2) {
    return [name, numbers[0], numbers[1]];
  }
  if (name === "pause" && numbers.length === 1) {
    return [name, numbers[0]];
  }
  if (name === "shoot" && numbers.length <= 1) {
    return numbers.length === 1 ? [name, numbers[0]] : [name];
  }
  return undefined;
}

enqueue("move", 120, 15);
enqueue("shoot");
for (const line of ["pause 2", "shoot 5", "move fast 3", "dance"]) {
  const entry = parse(line);
  if (entry === undefined) {
    console.log(\`cannot read "\${line}"\`);
  } else {
    enqueue(...entry);
  }
}

const history = queue.map((entry, index): HistoryLine => [index + 1, run(entry)]);
for (const [step, text] of history) {
  console.log(\`\${step}. \${text}\`);
}`,
  compilerResult: `No errors.`,
  output: `cannot read "move fast 3"
cannot read "dance"
1. move 120 mm at 15 mm/s
2. take 1 frame(s)
3. wait 2 s
4. take 5 frame(s)`
};
