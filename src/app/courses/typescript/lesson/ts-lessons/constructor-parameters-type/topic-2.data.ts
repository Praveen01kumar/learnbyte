import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `2. Picking single arguments out of the tuple`,
  level: `beginner`,
  paragraphs: [
    `Often you need just one of the parameters. A tuple can be indexed like an array, so ConstructorParameters<typeof Sensor>[1] is the type of the second argument. This is handy when a class takes an options object that nobody exported. The type is there, only its name is not.`,
    `You will run into this with third-party packages. The library exports a class, the constructor takes a large configuration object, and the interface for it is hidden in some internal file. Reading it from the constructor saves you from copying it or importing from a path that may move.`,
    `Positions are fragile, though. If someone inserts a parameter at the front, index 1 suddenly means something else. When the class is yours, export the options type and use its name.`
  ],
  analogy: `You need a spare key for the second drawer of a cabinet. You do not have to order the whole cabinet again, you point at drawer two.`,
  wrongCode: `class Sensor {
  constructor(readonly id: string, readonly options: { intervalMs: number; unit: "C" | "F" }) {}
}

type SensorOptions = ConstructorParameters<typeof Sensor>[1];
const kitchen: SensorOptions = { intervalMs: 5000, unit: "K" };`,
  compilerError: `index.ts(6,52): error TS2322: Type '"K"' is not assignable to type '"C" | "F"'.`,
  code: `class Sensor {
  constructor(readonly id: string, readonly options: { intervalMs: number; unit: "C" | "F" }) {}
}

type SensorOptions = ConstructorParameters<typeof Sensor>[1];

const indoor: SensorOptions = { intervalMs: 5000, unit: "C" };
const sensors = ["kitchen", "attic"].map((room) => new Sensor(room, indoor));

for (const { id, options } of sensors) {
  console.log(\`\${id}: every \${options.intervalMs / 1000}s in \${options.unit}\`);
}`,
  compilerResult: `No errors.`,
  output: `kitchen: every 5s in C
attic: every 5s in C`,
  note: `An optional parameter gives you a type that includes undefined. Wrap the access in NonNullable when you want the plain options type.`,
  mistakes: [
    `Indexing past the end of the list. The compiler reports that the tuple has no element at that index.`,
    `Reading a type by position from your own class instead of exporting it under a name.`
  ],
  edgeCases: [
    `Indexing with number instead of a position gives the union of all parameter types, which is rarely what you want.`
  ],
  subsections: [
    {
      heading: `2.1 Supplying some arguments in advance`,
      level: `intermediate`,
      paragraphs: [
        `Suppose the first argument is always the same in your program: a database connection, a tenant name, a logger. You want a function that takes only the remaining ones. Split the tuple with infer: [infer First, ...infer Rest]. The rest becomes the parameter list of your helper.`,
        `The labels survive the split, so the helper still shows the original parameter names in the editor.`
      ],
      analogy: `The office has pre-printed envelopes with the sender's address. You add the recipient and the stamp, and nobody writes the sender again.`,
      wrongCode: `class Letter {
  constructor(readonly sender: string, readonly recipient: string, readonly express = false) {}
}

type Tail<T extends unknown[]> = T extends [unknown, ...infer Rest] ? Rest : never;

const rest: Tail<ConstructorParameters<typeof Letter>> = ["City Library", "Ms Okoye"];`,
      compilerError: `index.ts(7,75): error TS2322: Type 'string' is not assignable to type 'boolean | undefined'.`,
      code: `class Letter {
  constructor(readonly sender: string, readonly recipient: string, readonly express = false) {}
}

type Tail<T extends unknown[]> = T extends [unknown, ...infer Rest] ? Rest : never;
type LetterRest = Tail<ConstructorParameters<typeof Letter>>;

function fromLibrary(...rest: LetterRest): Letter {
  return new Letter("City Library", ...rest);
}

for (const letter of [fromLibrary("Ms Okoye"), fromLibrary("Mr Lind", true)]) {
  console.log(\`\${letter.sender} -> \${letter.recipient}\${letter.express ? " (express)" : ""}\`);
}`,
      compilerResult: `No errors.`,
      output: `City Library -> Ms Okoye
City Library -> Mr Lind (express)`,
      note: `unknown appears in Tail on purpose. It is the constraint for "a tuple of anything", and no value of type unknown reaches your code.`
    },
    {
      heading: `2.2 Naming positions for readers`,
      level: `intermediate`,
      paragraphs: [
        `A bare tuple can be hard to read when you handle it as data. args[2] tells nobody anything. Destructure it right away and give the positions names, or convert it into an object at the border of your function.`,
        `Rest parameters typed with the tuple can be destructured in the signature, which keeps the call positional while the body works with names.`
      ],
      analogy: `Three unlabelled test tubes in a row are fine while you are holding them. Before you put them in the fridge you write on them.`,
      wrongCode: `class Shift {
  constructor(readonly nurse: string, readonly start: number, readonly hours: number) {}
}

function endOf(...[nurse, start, hours]: ConstructorParameters<typeof Shift>): string {
  return \`\${nurse} finishes at \${start.concat(hours)}\`;
}`,
      compilerError: `index.ts(6,40): error TS2339: Property 'concat' does not exist on type 'number'.`,
      code: `class Shift {
  constructor(readonly nurse: string, readonly start: number, readonly hours: number) {}
}

type ShiftArgs = ConstructorParameters<typeof Shift>;

function endOf(...[nurse, start, hours]: ShiftArgs): string {
  return \`\${nurse} finishes at \${(start + hours) % 24}:00\`;
}

const night: ShiftArgs = ["Farah", 22, 8];
console.log(endOf(...night));
console.log(endOf("Emil", 6, 8));`,
      compilerResult: `No errors.`,
      output: `Farah finishes at 6:00
Emil finishes at 14:00`,
      note: `If you convert tuples to objects in many places, the constructor probably wants an options object in the first place.`
    }
  ]
};
