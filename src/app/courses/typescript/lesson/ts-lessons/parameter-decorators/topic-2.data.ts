import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `2. Keeping notes in a metadata map`,
  level: `intermediate`,
  paragraphs: [
    `A note needs a place that is found again by class, method and position. The structure follows from the three arguments: a map from class to method name, and from there to a list of entries with an index. Constructor notes get a key of their own.`,
    `In frameworks reflect-metadata does this. It is a separate package and is not used here, so you see every step. The small store below has two functions, one for writing and one for reading, and the rest of the program knows nothing about the maps behind them.`,
    `What you store is your choice. A flag is enough to say "required". For a request handler you store where the value comes from. For injection it is a token.`
  ],
  analogy: `A wedding planner has a folder per wedding, a sheet per table and a line per seat. The guest does not need to know the folder. The waiter finds the line in three steps.`,
  diagram: `class ---------> method name ------> [ { index: 0, note: "..." },
(Map key)        (Map key)             { index: 2, note: "..." } ]`,
  code: `interface ParamNote {
  index: number;
  note: string;
}

const store = new Map<Function, Map<string, ParamNote[]>>();

function writeNote(owner: Function, method: string, entry: ParamNote): void {
  const methods = store.get(owner) ?? new Map<string, ParamNote[]>();
  methods.set(method, [...(methods.get(method) ?? []), entry]);
  store.set(owner, methods);
}

function readNotes(owner: Function, method: string): ParamNote[] {
  return store.get(owner)?.get(method) ?? [];
}

function Unit(note: string) {
  return (target: object, method: string, index: number): void =>
    writeNote(target.constructor, method, { index, note });
}

class Greenkeeper {
  water(@Unit("m2") area: number, plant: string, @Unit("minutes") duration: number): string {
    return \`\${plant}: \${area} for \${duration}\`;
  }
}

console.log(readNotes(Greenkeeper, "water"));
console.log(readNotes(Greenkeeper, "mow"));
console.log(new Greenkeeper().water(40, "clover", 12));`,
  compilerResult: `No errors.`,
  output: `[ { index: 2, note: 'minutes' }, { index: 0, note: 'm2' } ]
[]
clover: 40 for 12`,
  note: `The entry for position 2 comes first in the output. Parameter decorators are applied from the last parameter to the first.`,
  mistakes: [
    `Relying on the order of the list instead of the stored index. Sort by index or look entries up by it.`,
    `Using the method name alone as the key. Two classes with a method called create would overwrite each other's notes.`
  ],
  edgeCases: [
    `If a parameter has two decorators, you get two entries with the same index. Decide whether they add up or whether the second one is an error.`
  ],
  subsections: [
    {
      heading: `2.1 Reading notes back by position`,
      level: `intermediate`,
      paragraphs: [
        `The reader usually builds an array with one slot per parameter. Positions without a note need a decision, because leaving a hole in the array is the worst option: it silently becomes undefined.`,
        `The number of declared parameters is available as method.length. It stops counting at the first parameter with a default value or a rest parameter, so treat it as a lower limit.`
      ],
      analogy: `Someone hands you a seating list with chairs 1 and 3. Before you print the cards you ask about chair 2, instead of printing an empty card and hoping.`,
      code: `const roles = new Map<string, Map<number, string>>();

function Role(name: string) {
  return (_target: object, method: string, index: number): void => {
    const slots = roles.get(method) ?? new Map<number, string>();
    roles.set(method, slots.set(index, name));
  };
}

class ChessClub {
  pair(@Role("white") first: string, @Role("black") second: string, table: number): string {
    return \`\${first} - \${second}, table \${table}\`;
  }

  report(winner: string, @Role("arbiter") by: string, remark = "none"): string {
    return \`\${winner}, signed \${by}, remark \${remark}\`;
  }
}

function signature(club: ChessClub, method: "pair" | "report"): string {
  const slots = roles.get(method);
  const names = Array.from({ length: club[method].length }, (_, index) => slots?.get(index) ?? "unmarked");
  return \`\${method}(\${names.join(", ")})\`;
}

const club = new ChessClub();
console.log(signature(club, "pair"));
console.log(signature(club, "report"));`,
      compilerResult: `No errors.`,
      output: `pair(white, black, unmarked)
report(unmarked, arbiter)`,
      note: `report has three parameters, but length says 2, because remark has a default. If you need the exact number, let the decorators record it.`
    },
    {
      heading: `2.2 A partner that acts on the notes`,
      level: `intermediate`,
      paragraphs: [
        `To make a mark have an effect during a call you pair it with a method decorator. The parameters are decorated first, so when the method decorator runs, the notes are complete. It reads them once and wraps the method in a function that checks the arguments.`,
        `This pair is a good example of dividing the work. The parameter decorator says what is true, the method decorator does something about it. Forget the method decorator and nothing is checked, so name them in a way that they obviously belong together.`
      ],
      analogy: `Red stickers on boxes mean "fragile". They do not catch a falling box. They work because the driver was told to look for red stickers before he lifts anything.`,
      code: `const filled = new WeakMap<object, Map<string, Set<number>>>();

function Filled(target: object, method: string, index: number): void {
  const methods = filled.get(target) ?? new Map<string, Set<number>>();
  filled.set(target, methods.set(method, (methods.get(method) ?? new Set<number>()).add(index)));
}

function CheckFilled(target: object, method: string, descriptor: PropertyDescriptor): void {
  const original = descriptor.value;
  const indexes = filled.get(target)?.get(method) ?? new Set<number>();
  descriptor.value = function (...args: unknown[]) {
    for (const index of indexes) {
      if (args[index] === undefined || args[index] === "") {
        throw new Error(\`\${method}: argument \${index + 1} must not be empty\`);
      }
    }
    return original.apply(this, args);
  };
}

class PostOffice {
  @CheckFilled
  send(@Filled recipient: string, message: string): string {
    return \`to \${recipient}: \${message || "(no text)"}\`;
  }
}

const office = new PostOffice();
console.log(office.send("Ilse", ""));
try {
  office.send("", "Hello");
} catch (error) {
  console.log(error instanceof Error ? error.message : error);
}`,
      compilerResult: `No errors.`,
      output: `to Ilse: (no text)
send: argument 1 must not be empty`,
      note: `People count from one, so the message adds one to the index. Small things like that decide whether an error message helps.`
    }
  ]
};
