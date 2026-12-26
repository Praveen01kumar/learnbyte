import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `3. Factory functions instead of classes`,
  level: `intermediate`,
  paragraphs: [
    `As soon as you need several similar objects, you wrap the literal in a function. Such a factory receives the starting values and returns a finished object. There is no new and no this, and the return type is inferred or given by an interface.`,
    `Local variables of the function serve as private state. The methods keep access to them through the closure, while nobody outside can get at them. This is real privacy at runtime, comparable to # fields.`,
    `The price is memory. Every call creates its methods anew, whereas the instances of a class share theirs. For a hundred objects that is irrelevant. For a hundred thousand it is worth measuring.`
  ],
  analogy: `A sandwich bar makes each sandwich as ordered and hands it over the counter. What stays in the kitchen drawer is of no concern to the customer.`,
  wrongCode: `interface Dice {
  roll(): number;
  history(): number[];
}

function createDice(sequence: number[]): Dice {
  let position = 0;
  return {
    roll: () => sequence[position++ % sequence.length],
  };
}`,
  compilerError: `index.ts(8,3): error TS2741: Property 'history' is missing in type '{ roll: () => number; }' but required in type 'Dice'.`,
  code: `interface Dice {
  roll(): number;
  history(): readonly number[];
}

function createDice(sequence: readonly number[]): Dice {
  const rolled: number[] = [];
  return {
    roll() {
      const next = sequence[rolled.length % sequence.length];
      rolled.push(next);
      return next;
    },
    history: () => rolled,
  };
}

const red = createDice([4, 6, 1]);
const blue = createDice([2]);
red.roll();
red.roll();
blue.roll();
console.log(red.history(), blue.history());`,
  compilerResult: `No errors.`,
  output: `[ 4, 6 ] [ 2 ]`,
  note: `Because the function has a return type, the error appears inside the factory if a method is missing, and not in each place that uses the result.`,
  mistakes: [
    `Returning state as a simple property, return { count, add }. That copies the current value, and later changes to the variable do not reach it. Use a getter or a function.`,
    `Checking the result with instanceof. There is no class it could belong to. Use a tag property if you must tell objects apart.`
  ],
  edgeCases: [
    `A factory may return different implementations depending on its arguments, or an object that already exists. new always produces an object of its class.`
  ],
  subsections: [
    {
      heading: `3.1 Naming the type of a factory result`,
      level: `intermediate`,
      paragraphs: [
        `If the factory has no written return type, you can obtain it with ReturnType<typeof createX>. This is convenient for internal helpers, as the type follows the code automatically.`,
        `For everything that other modules use I prefer an interface. It is readable in error messages, and an accidental change in the factory does not alter the public type.`
      ],
      analogy: `"Same as last time" is a perfectly good order at your local café. In a new city you had better have the recipe with you.`,
      wrongCode: `function createJigsaw(pieces: number) {
  let placed = 0;
  return {
    place(count: number) {
      placed = Math.min(placed + count, pieces);
    },
    get missing() {
      return pieces - placed;
    },
  };
}

type Jigsaw = ReturnType<typeof createJigsaw>;
const broken: Jigsaw = { missing: 3 };`,
      compilerError: `index.ts(14,7): error TS2741: Property 'place' is missing in type '{ missing: number; }' but required in type '{ place(count: number): void; readonly missing: number; }'.`,
      code: `function createJigsaw(pieces: number) {
  let placed = 0;
  return {
    place(count: number) {
      placed = Math.min(placed + count, pieces);
    },
    get missing() {
      return pieces - placed;
    },
  };
}

type Jigsaw = ReturnType<typeof createJigsaw>;

function progress(puzzle: Jigsaw): string {
  return puzzle.missing === 0 ? "finished" : \`\${puzzle.missing} to go\`;
}

const castle = createJigsaw(500);
castle.place(480);
console.log(progress(castle));
castle.place(50);
console.log(progress(castle));`,
      compilerResult: `No errors.`,
      output: `20 to go
finished`,
      note: `Do not destructure missing from the object. const { missing } = castle reads the getter once and leaves you with a plain number.`
    },
    {
      heading: `3.2 Building factories from other factories`,
      level: `intermediate`,
      paragraphs: [
        `Without extends you reuse behaviour by calling one factory inside another and spreading its result. That is composition in its simplest form: take what is there, add something, return the whole.`,
        `Be careful with getters. Spreading reads them and stores the current value as an ordinary property. Methods that read their data through a closure survive the spread without damage.`
      ],
      analogy: `A gift basket contains the cheese from one shop and the wine from another. You pack them together and add a card, and nobody had to train as a cheesemaker.`,
      wrongCode: `function withLog() {
  const entries: string[] = [];
  return { log: (text: string) => entries.push(text), lines: () => entries.join("; ") };
}

function createOven() {
  return { ...withLog(), bake: (dish: string) => \`\${dish} is ready\` };
}

createOven().log(180);`,
      compilerError: `index.ts(10,18): error TS2345: Argument of type 'number' is not assignable to parameter of type 'string'.`,
      code: `function withLog() {
  const entries: string[] = [];
  return {
    log(text: string): void {
      entries.push(text);
    },
    lines: (): string => entries.join("; "),
  };
}

function createOven(maxDegrees: number) {
  const logbook = withLog();
  return {
    ...logbook,
    bake(dish: string, degrees: number): string {
      const used = Math.min(degrees, maxDegrees);
      logbook.log(\`\${dish} at \${used}\`);
      return \`\${dish} is ready\`;
    },
  };
}

const oven = createOven(230);
oven.bake("focaccia", 250);
console.log(oven.bake("quiche", 180));
console.log(oven.lines());`,
      compilerResult: `No errors.`,
      output: `quiche is ready
focaccia at 230; quiche at 180`,
      note: `If two parts have a property with the same name, the last one spread wins without a warning. Keep the names of reusable parts specific.`
    }
  ]
};
