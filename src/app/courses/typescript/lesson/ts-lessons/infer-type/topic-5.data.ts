import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `5. The same name twice`,
  level: `advanced`,
  paragraphs: [
    `You may use one name for several holes in a pattern. Every position then contributes a candidate, and the compiler has to combine them. How it does that depends on the position.`,
    `For positions that only produce values, such as properties and return types, it forms the union. For positions that consume values, which is to say function parameters, it forms the intersection. The logic is the same as for assignability: a value that comes from one of two sources may be either. A value that has to suit two consumers must satisfy both.`,
    `The technical terms are covariant and contravariant. You do not need them for daily work, but they are the words to search for if an intersection turns up that you did not expect.`
  ],
  analogy: `Two taps fill one jug: you get water or juice. Two guests share one dish: it must be free of nuts for one and free of milk for the other.`,
  wrongCode: `type Produced<T> = T extends { first: () => infer Value; second: () => infer Value } ? Value : never;
type Consumed<T> = T extends { first: (v: infer Value) => void; second: (v: infer Value) => void } ? Value : never;

interface Printers {
  first: (job: { pages: number }) => void;
  second: (job: { colour: boolean }) => void;
}

const job: Consumed<Printers> = { pages: 3 };`,
  compilerError: `index.ts(9,7): error TS2322: Type '{ pages: number; }' is not assignable to type '{ pages: number; } & { colour: boolean; }'.
  Property 'colour' is missing in type '{ pages: number; }' but required in type '{ colour: boolean; }'.`,
  code: `type Produced<T> = T extends { first: () => infer Value; second: () => infer Value } ? Value : never;
type Consumed<T> = T extends { first: (v: infer Value) => void; second: (v: infer Value) => void } ? Value : never;

const taps = { first: () => "water", second: () => 7 };
const printers = {
  first: (job: { pages: number }) => console.log("pages", job.pages),
  second: (job: { colour: boolean }) => console.log("colour", job.colour),
};

const poured: Produced<typeof taps>[] = [taps.first(), taps.second()];
const job: Consumed<typeof printers> = { pages: 3, colour: true };
printers.first(job);
printers.second(job);
console.log(poured);`,
  compilerResult: `No errors.`,
  output: `pages 3
colour true
[ 'water', 7 ]`,
  note: `Two different names would give you both candidates separately. Use the same name only if you want them combined.`,
  mistakes: [
    `Being surprised by never. If one consumer wants a string and the other a number, their intersection is empty.`,
    `Assuming that both positions must have the same type for the pattern to match.`
  ],
  edgeCases: [
    `If a name appears in both kinds of positions, the compiler prefers the candidates from producing positions, and the check afterwards may then fail.`
  ],
  subsections: [
    {
      heading: `5.1 Turn a union into an intersection`,
      level: `advanced`,
      paragraphs: [
        `The rule for parameters is the basis of a well-known helper. First, distribution turns each member of the union into a function that takes this member. Then a pattern with a single hole is matched against the union of those functions. All of them consume the hole, so the result is the intersection.`,
        `It is useful for merging a list of partial configurations or plugins into the type of the combined object. Use a comment to say what it does, since nobody recognises it at first sight.`
      ],
      analogy: `Each tenant writes down one wish for the new kitchen. The landlord has to build one kitchen that fulfils the whole list.`,
      wrongCode: `type Merge<U> = (U extends unknown ? (part: U) => void : never) extends (part: infer All) => void ? All : never;

type Plugins = { zoom(): string } | { print(): string };

const viewer: Merge<Plugins> = { zoom: () => "zoomed" };`,
      compilerError: `index.ts(5,7): error TS2322: Type '{ zoom: () => string; }' is not assignable to type '{ zoom(): string; } & { print(): string; }'.
  Property 'print' is missing in type '{ zoom: () => string; }' but required in type '{ print(): string; }'.`,
      code: `type Merge<U> = (U extends unknown ? (part: U) => void : never) extends (part: infer All) => void ? All : never;

function combine<Parts extends object[]>(...parts: Parts): Merge<Parts[number]> {
  return Object.assign({}, ...parts) as Merge<Parts[number]>;
}

const viewer = combine(
  { zoom: (factor: number) => \`zoomed \${factor}x\` },
  { print: () => "sent to printer" },
  { title: "Floor plan" },
);
console.log(viewer.title, "/", viewer.zoom(2), "/", viewer.print());`,
      compilerResult: `No errors.`,
      output: `Floor plan / zoomed 2x / sent to printer`,
      note: `With a union of primitives the result is never, because nothing is string and number at the same time.`
    },
    {
      heading: `5.2 Union of the results in a table`,
      level: `advanced`,
      paragraphs: [
        `The covariant half has an everyday use as well. A table of functions with the same structure can be matched with an index signature and one hole. All results become candidates and you receive their union.`,
        `An alternative without infer is ReturnType applied to an indexed access. Both are fine. The pattern is handy if the function sits deeper in each entry.`
      ],
      analogy: `Six vending machines in a corridor, one question: what can come out of any of them?`,
      wrongCode: `type OutcomeOf<Table> = Table extends Record<string, { run: (...args: never[]) => infer Outcome }> ? Outcome : never;

const checks = {
  smoke: { run: () => "clear" as const },
  door: { run: (zone: number) => ({ zone, open: false }) },
};

const outcome: OutcomeOf<typeof checks> = "smoky";`,
      compilerError: `index.ts(8,7): error TS2322: Type '"smoky"' is not assignable to type '"clear" | { zone: number; open: boolean; }'.`,
      code: `type OutcomeOf<Table> = Table extends Record<string, { run: (...args: never[]) => infer Outcome }> ? Outcome : never;

const checks = {
  smoke: { run: () => "clear" as const },
  door: { run: (zone: number) => ({ zone, open: false }) },
};

const outcomes: OutcomeOf<typeof checks>[] = [checks.smoke.run(), checks.door.run(4)];
for (const outcome of outcomes) {
  console.log(typeof outcome === "string" ? outcome : \`zone \${outcome.zone} \${outcome.open ? "open" : "shut"}\`);
}`,
      compilerResult: `No errors.`,
      output: `clear
zone 4 shut`,
      note: `The union loses the connection to the individual entry. If you need it, use a generic key and an indexed access.`
    }
  ]
};
