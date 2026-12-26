import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `6. Programming with aliases only`,
  level: `advanced`,
  paragraphs: [
    `Aliases, conditional types and mapped types form a small functional language that runs in the checker. There are no variables and no loops. There are names, parameters, branches with extends, and recursion. Used in moderation, it lets you describe rules such as "the handler's argument depends on the name of the event" and have them checked everywhere.`,
    `Work the way you do with functions. One alias, one job, a name that says what comes out. Build the big type from small ones, and hover over the intermediate results when something is off.`,
    `Keep the audience in mind. A colleague has to fix this in half a year. If a type needs three lines of explanation, it should come with them, along with an example of input and output.`
  ],
  analogy: `A spreadsheet formula with twelve nested conditions works until someone has to change it. Split over four columns with headings, it does the same and people dare to touch it.`,
  wrongCode: `type Events = {
  opened: { shop: string };
  sold: { sku: string; count: number };
};
type EventName = keyof Events;
type Handler<Name extends EventName> = (detail: Events[Name]) => string;

const onOpened: Handler<"opened"> = (detail) => detail.sku;`,
  compilerError: `index.ts(8,56): error TS2339: Property 'sku' does not exist on type '{ shop: string; }'.`,
  code: `type Events = {
  opened: { shop: string };
  sold: { sku: string; count: number };
};
type EventName = keyof Events;
type Handler<Name extends EventName> = (detail: Events[Name]) => string;
type Handlers = { [Name in EventName]: Handler<Name> };

const handlers: Handlers = {
  opened: ({ shop }) => \`\${shop} is open\`,
  sold: ({ sku, count }) => \`\${count} x \${sku}\`,
};

function handle<Name extends EventName>(name: Name, detail: Events[Name]): string {
  const handler: Handler<Name> = handlers[name];
  return handler(detail);
}

console.log(handle("opened", { shop: "Harbour Books" }));
console.log(handle("sold", { sku: "MAP-2", count: 3 }));`,
  compilerResult: `No errors.`,
  output: `Harbour Books is open
3 x MAP-2`,
  note: `Events is the only list to maintain. Add a third event and Handlers demands the matching function.`,
  mistakes: [
    `Solving at the type level what a plain function with a union parameter could do.`,
    `Copying a clever type from the web without a test for the cases you care about.`
  ],
  edgeCases: [
    `Complex aliases cost checking time. Running tsc with extendedDiagnostics shows how many type instantiations your project needs.`
  ],
  subsections: [
    {
      heading: `6.1 Deriving aliases from values`,
      level: `intermediate`,
      paragraphs: [
        `Lists that exist at runtime should not be written a second time as types. Declare the value with as const, take its type with typeof, and pick out the part you need with an indexed access. The alias follows the value from then on.`,
        `For arrays, the index number gives the union of all elements. For objects, keyof typeof gives the keys, and indexing with these keys gives the values.`
      ],
      analogy: `The seating plan on the wall is drawn from the actual tables. If you add a table and forget the plan, a guest will be looking for a place that is not on it. So let the plan draw itself.`,
      wrongCode: `const roomSizes = ["single", "double", "suite"] as const;
type RoomSize = (typeof roomSizes)[number];

const wanted: RoomSize = "penthouse";`,
      compilerError: `index.ts(4,7): error TS2322: Type '"penthouse"' is not assignable to type '"single" | "double" | "suite"'.`,
      code: `const roomSizes = ["single", "double", "suite"] as const;
type RoomSize = (typeof roomSizes)[number];

const beds = { single: 1, double: 2, suite: 4 } as const satisfies Record<RoomSize, number>;
type BedCount = (typeof beds)[RoomSize];

function isRoomSize(text: string): text is RoomSize {
  return roomSizes.some((size) => size === text);
}

function bedsFor(text: string): BedCount | "unknown room" {
  return isRoomSize(text) ? beds[text] : "unknown room";
}

console.log(bedsFor("suite"), bedsFor("tent"));`,
      compilerResult: `No errors.`,
      output: `4 unknown room`,
      note: `The error spells out the three sizes and not RoomSize, since the union was created by the indexed access and only labelled afterwards. In return you solved the problem from the first topic: the array is there at runtime for loops and checks, and the alias is there for the compiler.`
    },
    {
      heading: `6.2 Testing aliases without running anything`,
      level: `advanced`,
      paragraphs: [
        `Types can be wrong like functions, and a wrong one often fails by accepting too much, which nobody notices. Two tiny aliases are enough for tests. Equal compares two types strictly, and Expect accepts only true. If a type changes, the file with the tests no longer compiles.`,
        `The comparison looks strange. It puts both types into a generic function signature and asks whether the two signatures are assignable, because the compiler then requires the types to be identical. A plain check with extends in both directions would let any through.`
      ],
      analogy: `You do not cook a full dinner to find out whether the scales are right. You put a one-kilo weight on them and read the display.`,
      wrongCode: `type Equal<Left, Right> =
  (<T>() => T extends Left ? 1 : 2) extends (<T>() => T extends Right ? 1 : 2) ? true : false;
type Expect<Result extends true> = Result;

type KeysOf<Shape, Value> = {
  [Key in keyof Shape]: Shape[Key] extends Value ? Key : never;
}[keyof Shape];

type Boat = { name: string; metres: number; crew: number };
type Tests = [Expect<Equal<KeysOf<Boat, number>, "metres">>];`,
      compilerError: `index.ts(10,22): error TS2344: Type 'false' does not satisfy the constraint 'true'.`,
      code: `type Equal<Left, Right> =
  (<T>() => T extends Left ? 1 : 2) extends (<T>() => T extends Right ? 1 : 2) ? true : false;
type Expect<Result extends true> = Result;

type KeysOf<Shape, Value> = {
  [Key in keyof Shape]: Shape[Key] extends Value ? Key : never;
}[keyof Shape];

type Boat = { name: string; metres: number; crew: number };
export type Tests = [
  Expect<Equal<KeysOf<Boat, number>, "metres" | "crew">>,
  Expect<Equal<KeysOf<Boat, string>, "name">>,
  Expect<Equal<KeysOf<Boat, boolean>, never>>,
];

function sumOf(boats: Boat[], key: KeysOf<Boat, number>): number {
  return boats.reduce((sum, boat) => sum + boat[key], 0);
}

const fleet: Boat[] = [
  { name: "Pelican", metres: 9, crew: 4 },
  { name: "Tern", metres: 6, crew: 2 },
];
console.log(sumOf(fleet, "metres"), sumOf(fleet, "crew"));`,
      compilerResult: `No errors.`,
      output: `15 6`,
      note: `Put such checks in a file that tsc sees but the bundle does not. They cost nothing at runtime, since nothing of them remains.`
    }
  ]
};
