import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `3. Element types of arrays and tuples`,
  level: `intermediate`,
  paragraphs: [
    `An array type has an index signature for numbers, so indexing it with the type number gives the element type: Playlist["tracks"][number]. Read [number] as "at any position". It is the counterpart of tracks[i] in code.`,
    `Many people first reach for tracks[0]. In a type that works on arrays as well, with the same result, but it suggests that the first element is special. Write number unless you deal with a tuple.`,
    `This lookup trusts the array. It gives Track and not Track | undefined, although any particular position might be empty. That matches the default behaviour of tracks[i] in code.`
  ],
  analogy: `Asked what is in the egg carton you say "eggs". You do not say "an egg in slot one, an egg in slot two".`,
  wrongCode: `interface Playlist {
  name: string;
  tracks: { title: string; seconds: number }[];
}

type Track = Playlist["tracks"][number];

const closing: Track = { title: "Last Bus", length: 214 };`,
  compilerError: `index.ts(8,45): error TS2322: Type '{ title: string; length: number; }' is not assignable to type '{ title: string; seconds: number; }'.
  Object literal may only specify known properties, and 'length' does not exist in type '{ title: string; seconds: number; }'.`,
  code: `interface Playlist {
  name: string;
  tracks: { title: string; seconds: number }[];
}

type Track = Playlist["tracks"][number];

function clock({ title, seconds }: Track): string {
  const rest = String(seconds % 60).padStart(2, "0");
  return \`\${title} \${Math.floor(seconds / 60)}:\${rest}\`;
}

const evening: Playlist = {
  name: "Drive home",
  tracks: [{ title: "Last Bus", seconds: 214 }, { title: "Amber Light", seconds: 185 }],
};
console.log(evening.tracks.map(clock));`,
  compilerResult: `No errors.`,
  output: `[ 'Last Bus 3:34', 'Amber Light 3:05' ]`,
  note: `The same trick works on a nested array: Grid[number][number] is the type of one cell.`,
  mistakes: [
    `Using [number] on a type that may be undefined, such as an optional array. Apply NonNullable first.`,
    `Writing (typeof list)[0] to get "the element type" of a const array. That is the literal type of the first element only.`
  ],
  edgeCases: [
    `Precedence matters when typeof is involved. typeof plans[number] does parse as (typeof plans)[number], but the parentheses save the next reader from having to know that.`
  ],
  subsections: [
    {
      heading: `3.1 Positions and length of a tuple`,
      level: `intermediate`,
      paragraphs: [
        `Tuples know each position, so a numeric literal inside the brackets is precise: Reading[1] is the type of the second slot. [number] gives the union of all slots. A position that does not exist is an error, TS2493, which plain arrays never give you.`,
        `Tuples also have an exact "length". For a fixed tuple it is a numeric literal, and an optional element turns it into a union.`
      ],
      analogy: `A chessboard has a square called b2 and none called z9. A pile of chess pieces has no named places at all.`,
      wrongCode: `type TideReading = [time: string, metres: number, station?: string];

type Source = TideReading[3];`,
      compilerError: `index.ts(3,27): error TS2493: Tuple type 'TideReading' of length '3' has no element at index '3'.`,
      code: `type TideReading = [time: string, metres: number, station?: string];

type Height = TideReading[1];
type Station = NonNullable<TideReading[2]>;
type Sizes = TideReading["length"];

const readings: TideReading[] = [["06:10", 0.4], ["12:25", 2.9, "Pier"]];
const heights: Height[] = readings.map((reading) => reading[1]);
const fallback: Station = "unknown station";
const possibleSizes: Sizes[] = [2, 3];

console.log(Math.max(...heights), readings.map((reading) => reading[2] ?? fallback));
console.log(possibleSizes);`,
      compilerResult: `No errors.`,
      output: `2.9 [ 'unknown station', 'Pier' ]
[ 2, 3 ]`,
      note: `Destructuring is nicer in code, lookups are nicer in types. Use the labels in the tuple to tell readers what position 1 means.`
    },
    {
      heading: `3.2 A union of ids from a table of objects`,
      level: `intermediate`,
      paragraphs: [
        `Combine three lookups you know: typeof for the constant, [number] for any row, ["id"] for one column. With as const on the table, the result is the union of all ids in it.`,
        `Without as const the ids are widened to string, the lookup still works, and the type is useless. That is a quiet failure, so check it once by assigning a value that should not be allowed.`
      ],
      analogy: `Run your finger down one column of a train timetable and you have a list of all departure times. The rows remain as they are.`,
      wrongCode: `const parkingPlans = [
  { id: "hourly", euros: 3 },
  { id: "daily", euros: 18 },
] as const;

type PlanId = (typeof parkingPlans)[number]["id"];

const chosen: PlanId = "weekly";`,
      compilerError: `index.ts(8,7): error TS2322: Type '"weekly"' is not assignable to type '"hourly" | "daily"'.`,
      code: `const parkingPlans = [
  { id: "hourly", euros: 3 },
  { id: "daily", euros: 18 },
] as const;

type Plan = (typeof parkingPlans)[number];
type PlanId = Plan["id"];

function priceOf(id: PlanId): Plan["euros"] {
  for (const plan of parkingPlans) {
    if (plan.id === id) {
      return plan.euros;
    }
  }
  throw new Error(\`no plan \${id}\`);
}

console.log(priceOf("daily"), priceOf("hourly"));`,
      compilerResult: `No errors.`,
      output: `18 3`,
      note: `A lookup on a union of rows, like Plan["id"], collects the property from each member. All members need to have it.`
    }
  ]
};
