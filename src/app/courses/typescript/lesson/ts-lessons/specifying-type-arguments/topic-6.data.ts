import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `6. Designing APIs that need no brackets`,
  level: `advanced`,
  paragraphs: [
    `If callers constantly have to write type arguments, the signature is asking for something it could find out itself. Review it with three questions. Is there a value that could carry the type? Can the parameters be ordered so that evidence comes first? Is the parameter perhaps superfluous?`,
    `If one argument really has to be written, make it the only one. A function with one type parameter that must be written, followed by a second function that infers the rest, is easy to learn. Mixed lists are not.`,
    `Also bear in mind that written arguments become part of your public interface. As long as callers rely on inference, you can add or rearrange type parameters. Once they are written, each change to the list breaks code.`
  ],
  analogy: `A good receptionist does not ask your name if she is holding your passport. If she asks for it, it had better be the only question.`,
  wrongCode: `function onChange<State, Key extends keyof State, Listener extends (value: State[Key]) => void>(
  state: State,
  key: Key,
  listener: Listener,
): void {
  listener(state[key]);
}

const telescope = { azimuth: 180, tracking: true };
onChange<typeof telescope, "azimuth">(telescope, "azimuth", (degrees) => console.log(degrees));`,
  compilerError: `index.ts(10,10): error TS2558: Expected 3 type arguments, but got 2.`,
  code: `function onChange<State, Key extends keyof State>(
  state: State,
  key: Key,
  listener: (value: State[Key]) => void,
): void {
  listener(state[key]);
}

const telescope = { azimuth: 180, tracking: true };
onChange(telescope, "azimuth", (degrees) => console.log(\`pointing to \${degrees.toFixed(0)}\`));
onChange(telescope, "tracking", (on) => console.log(on ? "tracking" : "parked"));`,
  compilerResult: `No errors.`,
  output: `pointing to 180
tracking`,
  note: `The third type parameter was superfluous: it occurred only once. Without it nobody feels the urge to write arguments.`,
  mistakes: [
    `Documenting a function with a call that contains brackets, although it works without them. Readers copy the example.`,
    `Making internal helper parameters public by putting them in the same list as the ones callers should write.`
  ],
  edgeCases: [
    `If a type parameter has to be written and has no default, forgetting it yields unknown and no error. A default of never makes the omission visible sooner.`
  ],
  subsections: [
    {
      heading: `6.1 Builders that ask only once`,
      level: `advanced`,
      paragraphs: [
        `In a builder, the type can be given at the start, and everything after it is inferred. The first call takes the type argument, the methods have their own parameters. This is the two-step idea in a form that nobody finds odd.`,
        `It is suitable for tables, forms, queries and validators, that is, wherever many small calls refer to the same type.`
      ],
      analogy: `At the start of the guided tour you say which language you speak. After that no guide asks you again, however many rooms you walk through.`,
      wrongCode: `interface Exposure {
  target: string;
  seconds: number;
}

function columnsFor<Row>() {
  const columns: { title: string; read: (row: Row) => string }[] = [];
  const builder = {
    add<Key extends keyof Row>(key: Key, title: string, format: (value: Row[Key]) => string) {
      columns.push({ title, read: (row) => format(row[key]) });
      return builder;
    },
    render: (rows: Row[]) => rows.map((row) => columns.map((column) => column.read(row)).join(" | ")),
  };
  return builder;
}

columnsFor<Exposure>().add("seconds", "Time", (seconds) => seconds.trim());`,
      compilerError: `index.ts(18,68): error TS2339: Property 'trim' does not exist on type 'number'.`,
      code: `interface Exposure {
  target: string;
  seconds: number;
}

function columnsFor<Row>() {
  const columns: { title: string; read: (row: Row) => string }[] = [];
  const builder = {
    add<Key extends keyof Row>(key: Key, title: string, format: (value: Row[Key]) => string) {
      columns.push({ title, read: (row) => format(row[key]) });
      return builder;
    },
    render: (rows: Row[]) => rows.map((row) => columns.map((column) => column.read(row)).join(" | ")),
  };
  return builder;
}

const table = columnsFor<Exposure>()
  .add("target", "Target", (name) => name.toUpperCase())
  .add("seconds", "Time", (seconds) => \`\${(seconds / 60).toFixed(1)} min\`);

console.log(table.render([{ target: "Vega", seconds: 90 }, { target: "M13", seconds: 300 }]).join("\\n"));`,
      compilerResult: `No errors.`,
      output: `VEGA | 1.5 min
M13 | 5.0 min`,
      note: `Exposure was written once. The callbacks received string and number for value, depending on the key.`
    },
    {
      heading: `6.2 Reminding callers of a missing argument`,
      level: `advanced`,
      paragraphs: [
        `If a function only makes sense with a written argument, you can make its absence an error. The trick is a default of never, combined with a parameter whose type depends on it. If the argument is missing, the function demands a value that nobody can supply, and the type of this value contains the message.`,
        `Use this with restraint. It is worthwhile in a shared library where a forgotten argument would cause trouble much later.`
      ],
      analogy: `A ticket machine that does nothing without a destination is annoying. One that shows "please choose a destination first" saves the queue behind you.`,
      wrongCode: `type NeedsArgument<Type> = [Type] extends [never] ? [message: "Write the row type: createTable<Row>()"] : [];

function createTable<Row = never>(...check: NeedsArgument<Row>): Row[] {
  return [];
}

const rows = createTable();`,
      compilerError: `index.ts(7,14): error TS2554: Expected 1 arguments, but got 0.`,
      code: `type NeedsArgument<Type> = [Type] extends [never] ? [message: "Write the row type: createTable<Row>()"] : [];

function createTable<Row = never>(...check: NeedsArgument<Row>): Row[] {
  console.log(\`created with \${check.length} extra arguments\`);
  return [];
}

const rows = createTable<{ target: string }>();
rows.push({ target: "Saturn" });
console.log(rows[0].target.length);`,
      compilerResult: `No errors.`,
      output: `created with 0 extra arguments
6`,
      note: `The error is TS2554, Expected 1 arguments, but got 0. The hint text appears in the editor's parameter information.`
    }
  ]
};
