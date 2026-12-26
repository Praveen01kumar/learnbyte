import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `3. Evidence from the expected type`,
  level: `intermediate`,
  paragraphs: [
    `Arguments are not the only source. If the result of a call goes to a place with a known type, such as an annotated variable, a parameter or a return statement, the compiler matches that type with the declared return type and gains more candidates. This is why const seen: Set<string> = new Set() works without brackets.`,
    `These candidates rank lower than those from the arguments. They fill gaps and help with literals, but as soon as an argument says something different, the argument counts. If the result then does not fit the expected type, you get an ordinary assignment error.`,
    `You can use this when writing code: an annotation at the target often replaces a type argument in the call, and it reads better.`
  ],
  analogy: `A parcel without a sender's note could contain anything. If it is addressed to the bakery's flour store, you can make a reasonable assumption. If you open it and find shoes, the address no longer matters.`,
  wrongCode: `function repeat<Item>(item: Item, times: number): Item[] {
  return Array.from({ length: times }, () => item);
}

const pattern: string[] = repeat(0, 3);`,
  compilerError: `index.ts(5,7): error TS2322: Type 'number[]' is not assignable to type 'string[]'.
  Type 'number' is not assignable to type 'string'.`,
  code: `function repeat<Item>(item: Item, times: number): Item[] {
  return Array.from({ length: times }, () => item);
}

type Cell = "." | "#" | null;

const row: Cell[] = repeat(null, 4);
row[1] = "#";
const border: Cell[] = repeat("#", 4);

console.log(border.join(""));
console.log(row.map((cell) => cell ?? ".").join(""));`,
  compilerResult: `No errors.`,
  output: `####
.#..`,
  note: `Without the annotation row would have the type null[], and the assignment of "#" would fail. The expected type made room for it.`,
  mistakes: [
    `Splitting a call into a separate variable and wondering why it no longer compiles. The variable lost the expected type.`,
    `Using as to give the result a type. An annotation informs inference and is checked, an assertion does neither.`
  ],
  edgeCases: [
    `Property accesses end the influence. In new Set().size the call has no expected type, no matter where size goes.`
  ],
  subsections: [
    {
      heading: `3.1 Why chaining breaks the connection`,
      level: `intermediate`,
      paragraphs: [
        `The expected type only reaches the outermost call. In emptyList().concat(more), the call at the beginning is not in the expected position: only concat is. T is thus decided without help, and nothing after it can make up for it.`,
        `There are two remedies. Provide the type argument at the first call, or put the first result in an annotated variable.`
      ],
      analogy: `If you tell the driver your destination at the last roundabout, that is too late for the choice of motorway half an hour earlier.`,
      wrongCode: `function emptyList<Item>(): Item[] {
  return [];
}

const queue: string[] = emptyList().concat(["Mira"]);`,
      compilerError: `index.ts(5,7): error TS2322: Type 'unknown[]' is not assignable to type 'string[]'.
  Type 'unknown' is not assignable to type 'string'.`,
      code: `function emptyList<Item>(): Item[] {
  return [];
}

const queue: string[] = emptyList<string>().concat(["Mira"], ["Joost"]);
const reversedQueue = [...queue].reverse();

console.log(queue.length, reversedQueue[0]);`,
      compilerResult: `No errors.`,
      output: `2 Joost`,
      note: `Promise chains have the same problem: a new Promise in the middle of a chain is inferred as Promise<unknown> unless you name the type there.`
    },
    {
      heading: `3.2 Return position in your own functions`,
      level: `advanced`,
      paragraphs: [
        `Inside a function with an annotated return type, every return statement is an expected position. Generic calls after return profit from that. In an async function the compiler looks through the promise, so a value of type T is expected after return.`,
        `If you leave out the annotation, the direction reverses: the calls are inferred without help and determine the return type. For short helpers this is fine. In exported functions, a small mistake then becomes part of the public type instead of an error.`
      ],
      analogy: `With a shopping list you notice in the shop that something is missing. Without one, whatever ends up in the basket is dinner.`,
      wrongCode: `type Loaded<Data> = { state: "ready"; data: Data } | { state: "failed"; reason: string };

function ready<Data>(data: Data) {
  return { state: "ready", data };
}

const forecast: Loaded<number[]> = ready([12, 15]);`,
      compilerError: `index.ts(7,7): error TS2322: Type '{ state: string; data: number[]; }' is not assignable to type 'Loaded<number[]>'.
  Type '{ state: string; data: number[]; }' is not assignable to type '{ state: "ready"; data: number[]; }'.
    Types of property 'state' are incompatible.
      Type 'string' is not assignable to type '"ready"'.`,
      code: `type Loaded<Data> = { state: "ready"; data: Data } | { state: "failed"; reason: string };

function ready<Data>(data: Data): Loaded<Data> {
  return { state: "ready", data };
}

function describe(result: Loaded<number[]>): string {
  return result.state === "ready" ? \`warmest: \${Math.max(...result.data)}\` : result.reason;
}

const forecast: Loaded<number[]> = ready([12, 15]);
console.log(describe(forecast));
console.log(describe({ state: "failed", reason: "station offline" }));`,
      compilerResult: `No errors.`,
      output: `warmest: 15
station offline`,
      note: `In the first version state was widened to string. The return annotation keeps the literal "ready", because the compiler knows it is expected.`
    }
  ]
};
