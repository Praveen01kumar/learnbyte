import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `4. Overloads and generic functions`,
  level: `intermediate`,
  paragraphs: [
    `Two kinds of functions do not have a single return type, and ReturnType has to give a single answer. For an overloaded function it looks at the last overload. For a generic function it replaces the type parameter with its constraint, or with unknown. Both results are legal types, and neither comes with a warning.`,
    `The overload rule exists because conditional types cannot try several signatures. Inference picks one, and the last was chosen since it tends to be the most general. That holds only if the author ordered them that way.`,
    `If you wrote the function, you can react: order the overloads, or export a named type for each case. If you did not, take a moment to check what you actually got.`
  ],
  analogy: `A shop has three opening-hour signs in the window, one for each season. Someone who photographs only the bottom one will stand in front of a closed door in winter.`,
  wrongCode: `function findSeat(row: number): string[];
function findSeat(row: number, seat: number): string;
function findSeat(row: number, seat?: number): string | string[] {
  return seat === undefined ? [\`\${row}A\`, \`\${row}B\`] : \`\${row}-\${seat}\`;
}

const wholeRow: ReturnType<typeof findSeat> = findSeat(4);`,
  compilerError: `index.ts(7,7): error TS2322: Type 'string[]' is not assignable to type 'string'.`,
  code: `function findSeat(row: number): string[];
function findSeat(row: number, seat: number): string;
function findSeat(row: number, seat?: number): string | string[] {
  return seat === undefined ? [\`\${row}A\`, \`\${row}B\`] : \`\${row}-\${seat}\`;
}

type SingleSeat = ReturnType<typeof findSeat>;

const wholeRow = findSeat(4);
const single: SingleSeat = findSeat(4, 2);
console.log(wholeRow.length, single);`,
  compilerResult: `No errors. SingleSeat is string, from the second overload.`,
  output: `2 4-2`,
  note: `For the first overload there is no trick worth using. Declare type SeatRow = string[] and move on.`,
  mistakes: [
    `Assuming ReturnType gives a union of all overload results. It never does.`,
    `Deriving a type from a generic function and storing user data in the resulting unknown.`
  ],
  edgeCases: [
    `The return type of a union of functions is the union of their return types, because ReturnType distributes over its argument.`
  ],
  subsections: [
    {
      heading: `4.1 Fixing the type argument first`,
      level: `intermediate`,
      paragraphs: [
        `For a generic function you can supply the type argument inside the typeof query, a feature called instantiation expression, available since 4.7. ReturnType<typeof wrap<string>> asks: what does wrap return when T is string? Now the answer is precise.`,
        `This is useful in tests and in code that needs the result type of one particular use. Inside other generic code it seldom helps, because there you do not have a concrete type to insert.`
      ],
      analogy: `"How long does the journey take?" has no answer. "How long does it take by train?" does.`,
      wrongCode: `function paginate<T>(items: T[], size: number) {
  return { page: items.slice(0, size), more: items.length > size };
}

type AnyPage = ReturnType<typeof paginate>;
const first: AnyPage = paginate(["ash", "birch", "cedar"], 2);
console.log(first.page[0].toUpperCase());`,
      compilerError: `index.ts(7,13): error TS2571: Object is of type 'unknown'.`,
      code: `function paginate<T>(items: T[], size: number) {
  return { page: items.slice(0, size), more: items.length > size };
}

type TreePage = ReturnType<typeof paginate<string>>;

const first: TreePage = paginate(["ash", "birch", "cedar"], 2);
console.log(first.page[0].toUpperCase(), first.more);`,
      compilerResult: `No errors.`,
      output: `ASH true`,
      note: `If you control the function, export a generic alias such as Page<T> next to it. Every user gets the precise type without knowing this trick.`
    },
    {
      heading: `4.2 A union of results from several creators`,
      level: `intermediate`,
      paragraphs: [
        `Because of distribution you can feed a union of function types to ReturnType and receive a union of results. Together with an object of creator functions this gives a discriminated union for free: each creator returns an object with its own tag, and the union of all of them is one expression.`,
        `The tags must stay literal. as const on the tag, or on the returned object, takes care of that.`
      ],
      analogy: `Empty the pockets of five coats onto one table and you see everything the family carries around. You did not have to ask what is in each coat.`,
      wrongCode: `const moves = {
  place: (square: string) => ({ kind: "place", square }),
  pass: () => ({ kind: "pass" }),
};

type Move = ReturnType<(typeof moves)[keyof typeof moves]>;

const describe = (move: Move): string => (move.kind === "place" ? move.square : "-");`,
      compilerError: `index.ts(8,72): error TS2339: Property 'square' does not exist on type 'Move'.
  Property 'square' does not exist on type '{ kind: string; }'.`,
      code: `const moves = {
  place: (square: string) => ({ kind: "place", square }) as const,
  pass: () => ({ kind: "pass" }) as const,
  resign: (player: string) => ({ kind: "resign", player }) as const,
};

type Move = ReturnType<(typeof moves)[keyof typeof moves]>;

function describe(move: Move): string {
  switch (move.kind) {
    case "place":
      return \`stone on \${move.square}\`;
    case "pass":
      return "passes";
    case "resign":
      return \`\${move.player} gives up\`;
  }
}

console.log([moves.place("D4"), moves.pass(), moves.resign("White")].map(describe));`,
      compilerResult: `No errors.`,
      output: `[ 'stone on D4', 'passes', 'White gives up' ]`,
      note: `Add a creator and describe fails to compile until it handles the new kind, because the function promises a string and one path would return nothing.`
    }
  ]
};
