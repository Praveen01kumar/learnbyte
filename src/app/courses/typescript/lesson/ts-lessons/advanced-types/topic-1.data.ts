import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `1. Types you compute from other types`,
  level: `intermediate`,
  paragraphs: [
    `Think of a type alias with parameters as a function that runs in the compiler. It takes types in, gives a type back, and is gone when the JavaScript is written. The operators are its vocabulary. You have been using a computed type already if you ever wrote Partial or Pick, since both are a single line of these operators in the standard library.`,
    `What makes this practical is that the result stays connected to its source. Rename a property on the interface and every derived type changes in the same instant, along with an error at each place that still uses the old name.`,
    `Below, a change log for concerts has to record which field changed, plus the old and new value. A loose type with field: string would accept nonsense. The computed version makes one object type per field with a mapped type, then uses an indexed access at the end to turn that collection into a union.`
  ],
  analogy: `A spreadsheet cell holding =B2*C2 stays right when B2 changes. A cell where someone typed the answer by hand is right until Tuesday.`,
  diagram: `keyof Concert          "band" | "seats" | "cancelled"
{ [K in ...]: {...} }  one entry type per field
...[keyof Concert]     union of those entry types`,
  wrongCode: `interface Concert {
  band: string;
  seats: number;
  cancelled: boolean;
}

type Change = {
  [K in keyof Concert]: { field: K; from: Concert[K]; to: Concert[K] };
}[keyof Concert];

const change: Change = { field: "seats", from: 200, to: "250" };`,
  compilerError: `index.ts(11,7): error TS2322: Type '{ field: "seats"; from: number; to: string; }' is not assignable to type 'Change'.
  Type '{ field: "seats"; from: number; to: string; }' is not assignable to type '{ field: "cancelled"; from: boolean; to: boolean; }'.
    Types of property 'field' are incompatible.
      Type '"seats"' is not assignable to type '"cancelled"'.`,
  code: `interface Concert {
  band: string;
  seats: number;
  cancelled: boolean;
}

type Change = {
  [K in keyof Concert]: { field: K; from: Concert[K]; to: Concert[K] };
}[keyof Concert];

const log: Change[] = [
  { field: "seats", from: 200, to: 250 },
  { field: "cancelled", from: false, to: true },
];

for (const change of log) {
  console.log(\`\${change.field}: \${change.from} -> \${change.to}\`);
}`,
  compilerResult: `No errors.`,
  output: `seats: 200 -> 250
cancelled: false -> true`,
  note: `The shape "mapped type followed by [keyof T]" is worth memorising. It means: build something for every key, then give me all of those somethings as a union.`,
  mistakes: [
    `Copying a list of property names into a union by hand. It is correct on the day you write it, and nothing tells you when it stops being correct.`,
    `Expecting a computed type to do anything at runtime. Change produces no JavaScript, so there is no list of fields to loop over unless you also have one as a value.`
  ],
  edgeCases: [
    `Errors against a computed union can point at the wrong member. The message above compares your object with the "cancelled" entry although you wrote "seats". Look up the member you meant and compare the values yourself.`,
    `Hovering over a derived type sometimes shows only the alias name. Hover over a constant declared with one of its members, or use the Equal helper below, when you need certainty.`
  ],
  subsections: [
    {
      heading: `1.1 Read a type chain from the inside out`,
      level: `intermediate`,
      paragraphs: [
        `Dense type expressions look worse than they are, because people read them left to right. Start at the innermost piece, work out what it is for one concrete example, then move one layer outward. That is the order the compiler needs too.`,
        `If a chain has more than three steps, name the steps. Type aliases cost nothing at runtime, and a good name does the same job as a well-named variable. Your colleagues will also get to hover over each stage separately.`
      ],
      analogy: `Nobody understands "the owner of the dog that bit the postman who delivers to my aunt" in one go. You begin with the aunt and work back to the owner.`,
      wrongCode: `const loaders = {
  weather: async () => ({ celsius: 12 }),
  roadworks: async () => ["A4", "N201"],
};

type LoaderName = keyof typeof loaders;
type Loaded<Name extends LoaderName> = Awaited<ReturnType<(typeof loaders)[Name]>>;

const report: Loaded<"weather"> = ["A4"];`,
      compilerError: `index.ts(9,7): error TS2741: Property 'celsius' is missing in type 'string[]' but required in type '{ celsius: number; }'.`,
      code: `const loaders = {
  weather: async () => ({ celsius: 12 }),
  roadworks: async () => ["A4", "N201"],
};

type LoaderName = keyof typeof loaders;
type Loader<Name extends LoaderName> = (typeof loaders)[Name];
type Loaded<Name extends LoaderName> = Awaited<ReturnType<Loader<Name>>>;

const weather: Loaded<"weather"> = await loaders.weather();
const roads: Loaded<"roadworks"> = await loaders.roadworks();
console.log(weather.celsius);
console.log(roads.join(" and "));`,
      compilerResult: `No errors.`,
      output: `12
A4 and N201`,
      note: `Reading the last alias inside out: the loader function, what it returns (a promise), what the promise holds. Three questions, three layers.`
    },
    {
      heading: `1.2 Test a computed type like you test a function`,
      level: `advanced`,
      paragraphs: [
        `Code that computes something deserves a test, and types are no exception. The simplest test is an assignment: declare a constant of the computed type and give it a value that should fit. That catches a type that is too narrow. It will not notice a type that is too wide, because string accepts everything that "a" | "b" accepts.`,
        `For exact comparisons people use an Equal helper. It compares two generic function types whose bodies mention A and B, which forces the checker to ask whether A and B are identical instead of merely assignable. The definition looks odd. Treat it as a tool you paste in once.`
      ],
      analogy: `Trying whether a key opens the door tells you it is not too big. It does not tell you whether the key also opens the neighbour's house.`,
      wrongCode: `type Equal<A, B> =
  (<T>() => T extends A ? 1 : 2) extends (<T>() => T extends B ? 1 : 2) ? true : false;

interface Seedling {
  species: string;
  heightCm: number;
}

const keysAreExact: Equal<keyof Seedling, "species" | "height"> = true;`,
      compilerError: `index.ts(9,7): error TS2322: Type 'true' is not assignable to type 'false'.`,
      code: `type Equal<A, B> =
  (<T>() => T extends A ? 1 : 2) extends (<T>() => T extends B ? 1 : 2) ? true : false;

interface Seedling {
  species: string;
  heightCm: number;
}

const keysAreExact: Equal<keyof Seedling, "species" | "heightCm"> = true;
const wideIsNoticed: Equal<keyof Seedling, string> = false;
console.log(keysAreExact, wideIsNoticed);`,
      compilerResult: `No errors.`,
      output: `true false`,
      note: `A handful of these lines next to a tricky type is enough. When a refactor breaks the type, tsc points at the test instead of at some distant caller.`
    }
  ]
};
