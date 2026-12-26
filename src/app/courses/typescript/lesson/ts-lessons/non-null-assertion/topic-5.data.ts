import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `5. Replacing the mark with code that knows`,
  level: `intermediate`,
  paragraphs: [
    `For every mark there is a question behind it: what should happen if the value is missing after all? The replacement follows from the answer.`,
    `If there is a sensible default, use ??. If the step can be skipped, use ?. or an early return. If it must not happen, throw, and say in the message what was missing. If it cannot happen, write the types so that the compiler sees that as well.`,
    `The third answer deserves more attention than it gets. Throwing on purpose is not worse than crashing by accident. It is the same event with better information.`
  ],
  analogy: `A cook without parsley leaves it out. Without salt he borrows some. Without a stove he cancels dinner. What he does not do is carry on and hope.`,
  code: `interface Booking {
  guest: string;
  dinnerAt?: string;
  allergies?: string[];
  room?: number;
}

function kitchenNote(booking: Booking): string {
  if (booking.room === undefined) {
    throw new Error(\`Booking for \${booking.guest} has no room\`);
  }
  const time = booking.dinnerAt ?? "19:00";
  const allergies = booking.allergies?.join(", ") ?? "none";
  return \`Room \${booking.room}, \${time}, allergies: \${allergies}\`;
}

console.log(kitchenNote({ guest: "Ito", room: 12, allergies: ["nuts"] }));
try {
  kitchenNote({ guest: "Brandt" });
} catch (error) {
  console.log(error instanceof Error ? error.message : "failed");
}`,
  compilerResult: `No errors. Three optional fields, three different answers, and no assertion.`,
  output: `Room 12, 19:00, allergies: nuts
Booking for Brandt has no room`,
  note: `Once room has been tested, the compiler treats it as a number until the end of the function.`,
  mistakes: [
    `Replacing every mark by ?. without thinking. Then nothing crashes, and nothing happens either, and you look for the reason why the button does not work.`,
    `Using ?? "" as a universal remedy. An empty string is a value, and it may be a wrong one.`
  ],
  edgeCases: [
    `|| also replaces 0, "" and false. Use ?? if only null and undefined should be replaced.`
  ],
  subsections: [
    {
      heading: `5.1 A helper that insists`,
      level: `intermediate`,
      paragraphs: [
        `If "must not be missing" occurs often, write a small generic function once. It takes a value that may be null or undefined and a description, throws if there is nothing, and returns the value with the cleaned type.`,
        `Calls stay nearly as short as with the mark. In exchange you get a check and a message at the place where the problem is.`
      ],
      analogy: `The cloakroom attendant looks at the ticket number before she goes to the rack. "Number 45 is not here" is an answer you can work with.`,
      wrongCode: `function need<T>(value: T, what: string): NonNullable<T> {
  if (value === null || value === undefined) {
    throw new Error(\`Missing: \${what}\`);
  }
  return value;
}

const capital: number = need(new Map([["Chile", "Santiago"]]).get("Chile"), "capital");`,
      compilerError: `index.ts(8,7): error TS2322: Type 'string' is not assignable to type 'number'.`,
      code: `function need<T>(value: T, what: string): NonNullable<T> {
  if (value === null || value === undefined) {
    throw new Error(\`Missing: \${what}\`);
  }
  return value;
}

const capitals = new Map([["Chile", "Santiago"], ["Ghana", "Accra"]]);

console.log(need(capitals.get("Ghana"), "capital of Ghana").length);
try {
  need(capitals.get("Atlantis"), "capital of Atlantis");
} catch (error) {
  console.log(error instanceof Error ? error.message : "failed");
}`,
      compilerResult: `No errors.`,
      output: `5
Missing: capital of Atlantis`,
      note: `Inside need the return compiles without an assertion, because 4.8 and later understand that the checked T is a NonNullable<T>.`
    },
    {
      heading: `5.2 An assertion function for the lines below`,
      level: `advanced`,
      paragraphs: [
        `Sometimes you do not want to get a value back but to have an existing variable narrowed. A function with the return type asserts value is NonNullable<T> does that. After the call the compiler treats the variable as present in all following lines.`,
        `The function must have an explicit type annotation, and a const arrow function needs one on the variable. Otherwise the compiler reports TS2775 and does not narrow anything.`
      ],
      analogy: `The ranger checks the rope once at the foot of the wall. During the whole climb nobody discusses the rope again.`,
      wrongCode: `const ensure = <T>(value: T): asserts value is NonNullable<T> => {
  if (value == null) throw new Error("value is missing");
};

function depth(lake: { metres?: number }): number {
  ensure(lake.metres);
  return lake.metres / 2;
}`,
      compilerError: `index.ts(6,3): error TS2775: Assertions require every name in the call target to be declared with an explicit type annotation.
index.ts(7,10): error TS18048: 'lake.metres' is possibly 'undefined'.`,
      code: `function ensure<T>(value: T, message: string): asserts value is NonNullable<T> {
  if (value === null || value === undefined) {
    throw new Error(message);
  }
}

function halfDepth(lake: { name: string; metres?: number }): number {
  ensure(lake.metres, \`\${lake.name} was never measured\`);
  return lake.metres / 2;
}

console.log(halfDepth({ name: "Mirror Lake", metres: 38 }));
try {
  halfDepth({ name: "Black Tarn" });
} catch (error) {
  console.log(error instanceof Error ? error.message : "failed");
}`,
      compilerResult: `No errors.`,
      output: `19
Black Tarn was never measured`,
      note: `node:assert works the same way: its typings declare assert as an assertion function, so assert(value !== undefined) narrows too.`
    },
    {
      heading: `5.3 Filtering out the gaps`,
      level: `advanced`,
      paragraphs: [
        `A list with holes often leads to a filter and afterwards a mark on each element, since filter keeps the original element type in TypeScript 5.0. If you give the callback a type predicate, the result has the clean type at once.`,
        `From version 5.5 on, the compiler derives such predicates itself in simple cases. Course only, not usable in this site's code. flatMap, shown earlier with the profiles, is another way.`
      ],
      analogy: `Sort out the empty bottles before you load the crate, and label the crate "full bottles". Then nobody has to shake every single one again.`,
      wrongCode: `const readings: (number | undefined)[] = [18, undefined, 21];
const valid: number[] = readings.filter((value) => value !== undefined);`,
      compilerError: `index.ts(2,7): error TS2322: Type '(number | undefined)[]' is not assignable to type 'number[]'.
  Type 'number | undefined' is not assignable to type 'number'.
    Type 'undefined' is not assignable to type 'number'.`,
      code: `const readings: (number | undefined)[] = [18, undefined, 21];

function isPresent<T>(value: T | null | undefined): value is T {
  return value !== null && value !== undefined;
}

const valid = readings.filter(isPresent);
const mean = valid.reduce((sum, value) => sum + value, 0) / valid.length;
console.log(valid.length, mean);`,
      compilerResult: `No errors.`,
      output: `2 19.5`,
      note: `Do not shorten the filter to filter(Boolean). It throws out 0 as well, and TypeScript 5.0 does not narrow with it.`
    }
  ]
};
