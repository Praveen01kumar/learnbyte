import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `5. Functions in intersections`,
  level: `advanced`,
  paragraphs: [
    `A value can be a function and carry properties as well. In JavaScript this is common: a function with a version, a cache or a reset method. The type ((name: string) => string) & { calls: number } says just that.`,
    `To create such a value without assertions, use Object.assign. It takes the function, adds the properties to it, and its return type is the intersection of the two arguments.`,
    `If you intersect two function types you get something that can be called in both ways. The checker treats the parts as overloads and tries them in the order in which they are written.`
  ],
  analogy: `A stage lamp shines, and it has a label with its number. Switching it on and reading its label are different things, done with the same object.`,
  wrongCode: `type Counter = ((actor: string) => string) & { calls: number };

const announce: Counter = (actor: string) => \`Welcome \${actor}\`;`,
  compilerError: `index.ts(3,7): error TS2322: Type '(actor: string) => string' is not assignable to type 'Counter'.
  Type '(actor: string) => string' is not assignable to type '{ calls: number; }'.`,
  code: `type Counter = ((actor: string) => string) & { calls: number };

function counted(message: (actor: string) => string): Counter {
  const counter: Counter = Object.assign(
    (actor: string) => {
      counter.calls += 1;
      return message(actor);
    },
    { calls: 0 }
  );
  return counter;
}

const announce = counted((actor) => \`Welcome \${actor}\`);
console.log(announce("Ingrid"), "/", announce("Paolo"));
console.log("calls:", announce.calls);`,
  compilerResult: `No errors.`,
  output: `Welcome Ingrid / Welcome Paolo
calls: 2`,
  note: `An interface with a call signature describes the same thing. Use whichever your team finds easier to read.`,
  mistakes: [
    `Adding a property called name or length with Object.assign. These exist on every function, are read-only, and assigning to them throws a TypeError.`,
    `Placing the more general function type first. It answers every call, and the specific one is never used.`
  ],
  edgeCases: [
    `TypeScript also accepts announce.calls = 0 directly after a function declaration or a const arrow function, without any intersection. This works only in the same scope as the declaration.`
  ],
  subsections: [
    {
      heading: `5.1 Overloads through intersection`,
      level: `advanced`,
      paragraphs: [
        `When a function type is put together from parts, the order decides which signature is chosen. For a call, the compiler goes from left to right and takes the first signature that accepts the arguments.`,
        `Implementing such a type is harder than using it. The implementation must satisfy each part, and with different return types the compiler cannot verify it. A function declaration with overload signatures is a good way to write the body.`
      ],
      analogy: `At the theatre bar you say "a coffee" or "table six". The barista has a reaction for each. If the first rule was "answer every request with a coffee", nobody would ever get a table.`,
      wrongCode: `type ByNumber = (seat: number) => string;
type ByCode = (code: string) => number;
type Finder = ByNumber & ByCode;

function use(find: Finder): void {
  const row: number = find(14);
}`,
      compilerError: `index.ts(6,9): error TS2322: Type 'string' is not assignable to type 'number'.`,
      code: `type ByNumber = (seat: number) => string;
type ByCode = (code: string) => number;
type Finder = ByNumber & ByCode;

function find(seat: number): string;
function find(code: string): number;
function find(input: number | string): string | number {
  if (typeof input === "number") {
    return \`row \${Math.ceil(input / 10)}\`;
  }
  return Number(input.slice(1));
}

const finder: Finder = find;
console.log(finder(14), finder("C27") + 1);`,
      compilerResult: `No errors.`,
      output: `row 2 28`,
      note: `An overloaded function can be assigned to the intersection of its signatures. The two notations describe the same thing.`
    },
    {
      heading: `5.2 Extending props and options of others`,
      level: `intermediate`,
      paragraphs: [
        `Libraries export types for options or component properties, and you often write a wrapper that accepts everything the original does plus something of your own. An intersection is made for that. The rest pattern separates your part from the rest and passes the remainder on.`,
        `If your addition has the same name as an option of the library with another meaning, remove the library's option with Omit first.`
      ],
      analogy: `A travel agent sells train tickets with a seat reservation on top. The railway's form goes to the railway unchanged, and the reservation stays with the agent.`,
      wrongCode: `interface PrintOptions {
  copies: number;
  colour?: boolean;
}

function printProgramme(options: PrintOptions & { title: string }): string {
  return \`\${options.title} x\${options.copies}\`;
}

console.log(printProgramme({ copies: 200, colour: true }));`,
      compilerError: `index.ts(10,28): error TS2345: Argument of type '{ copies: number; colour: true; }' is not assignable to parameter of type 'PrintOptions & { title: string; }'.
  Property 'title' is missing in type '{ copies: number; colour: true; }' but required in type '{ title: string; }'.`,
      code: `interface PrintOptions {
  copies: number;
  colour?: boolean;
}

function print(text: string, { copies, colour = false }: PrintOptions): string {
  return \`\${copies} \${colour ? "colour" : "grey"} copies of "\${text}"\`;
}

type ProgrammeOptions = PrintOptions & { title: string; year: number };

function printProgramme({ title, year, ...options }: ProgrammeOptions): string {
  return print(\`\${title} \${year}\`, options);
}

console.log(printProgramme({ title: "Winter plays", year: 2026, copies: 200, colour: true }));`,
      compilerResult: `No errors.`,
      output: `200 colour copies of "Winter plays 2026"`,
      note: `When the library adds an option in its next version, your wrapper supports it without a change.`
    }
  ]
};
