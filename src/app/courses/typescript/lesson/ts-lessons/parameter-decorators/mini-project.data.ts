import { TypeScriptMiniProject } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptMiniProject = {
  title: `Command line of a weather station`,
  description: [
    `A weather station understands text commands such as "record hall 21.5". You write a small dispatcher in the style of a web framework: a method decorator registers the command, a parameter decorator describes each argument, and the dispatcher converts the words and calls the method. The project needs experimentalDecorators.`,
    `Everything from the lesson comes together: notes by class, method and index, converters that throw, a check at startup for parameters without a note, and methods that stay ordinary methods. Remove one @Arg and look at the message before the first command runs. The wrong command in the list shows that a bad value never reaches the method.`
  ],
  code: `type Reader = (word: string) => unknown;

interface ArgNote {
  label: string;
  read: Reader;
}

const argNotes = new Map<Function, Map<string, ArgNote[]>>();
const commands = new Map<Function, Set<string>>();

function Arg(label: string, read: Reader) {
  return (target: object, method: string, index: number): void => {
    const methods = argNotes.get(target.constructor) ?? new Map<string, ArgNote[]>();
    const notes = methods.get(method) ?? [];
    notes[index] = { label, read };
    argNotes.set(target.constructor, methods.set(method, notes));
  };
}

function Command(target: object, method: string, descriptor: PropertyDescriptor): void {
  const notes = argNotes.get(target.constructor)?.get(method) ?? [];
  for (let index = 0; index < descriptor.value.length; index += 1) {
    if (notes[index] === undefined) {
      throw new Error(\`\${method}: parameter \${index} has no @Arg\`);
    }
  }
  commands.set(target.constructor, (commands.get(target.constructor) ?? new Set<string>()).add(method));
}

const word: Reader = (text) => text;
const decimal: Reader = (text) => {
  const value = Number.parseFloat(text);
  if (Number.isNaN(value)) {
    throw new Error(\`"\${text}" is not a number\`);
  }
  return value;
};

class WeatherStation {
  readonly #values = new Map<string, number[]>();

  @Command
  record(@Arg("sensor", word) sensor: string, @Arg("degrees", decimal) degrees: number): string {
    const list = this.#values.get(sensor) ?? [];
    this.#values.set(sensor, [...list, degrees]);
    return \`\${sensor} has \${list.length + 1} value(s)\`;
  }

  @Command
  mean(@Arg("sensor", word) sensor: string): string {
    const list = this.#values.get(sensor) ?? [];
    const sum = list.reduce((total, value) => total + value, 0);
    return list.length === 0 ? "no data" : (sum / list.length).toFixed(1);
  }
}

function dispatch(station: object, line: string): string {
  const [name = "", ...words] = line.split(" ");
  const method: unknown = Reflect.get(station, name);
  if (!commands.get(station.constructor)?.has(name) || typeof method !== "function") {
    return \`unknown command "\${name}"\`;
  }
  const notes = argNotes.get(station.constructor)?.get(name) ?? [];
  if (words.length !== notes.length) {
    return \`usage: \${name} \${notes.map((note) => \`<\${note.label}>\`).join(" ")}\`;
  }
  try {
    return String(Reflect.apply(method, station, notes.map((note, index) => note.read(words[index] ?? ""))));
  } catch (error) {
    return error instanceof Error ? error.message : "failed";
  }
}

const station = new WeatherStation();
for (const line of ["record hall 21.5", "record hall 19", "mean hall", "record hall warm", "record hall", "reset"]) {
  console.log(\`> \${line}\\n  \${dispatch(station, line)}\`);
}`,
  compilerResult: `No errors.`,
  output: `> record hall 21.5
  hall has 1 value(s)
> record hall 19
  hall has 2 value(s)
> mean hall
  20.3
> record hall warm
  "warm" is not a number
> record hall
  usage: record <sensor> <degrees>
> reset
  unknown command "reset"`
};
