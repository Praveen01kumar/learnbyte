import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `2. Building Required with the -? modifier`,
  level: `intermediate`,
  paragraphs: [
    `The definition in the standard library is a single mapped type: { [P in keyof T]-?: T[P] }. It loops over the property names of T and looks up each value type, as Partial does. The difference is the minus sign in front of the question mark.`,
    `In a mapped type, ? adds the optional marker and -? removes it. Writing neither means "leave it as it was", because a mapping over keyof T starts from the modifiers of the original property. That is why a mapped type without any modifier is a copy, and why you need an explicit minus to get rid of the marker.`,
    `When the checker strips the marker, it also takes undefined out of the type of that property. It does so only for properties that were optional. If it did it everywhere, a declared string | undefined would lose a value its author had asked for.`
  ],
  analogy: `A tailor's ticket has three possible notes for each button: sew on, cut off, or nothing. Nothing means the button stays as it is, which is not the same as cutting it off.`,
  diagram: `modifier in the mapped type      effect on each property
[K in keyof T]                   keep what the original had
[K in keyof T]?                  make optional
[K in keyof T]-?                 make required, drop undefined
readonly [K in keyof T]          make readonly
-readonly [K in keyof T]         make writable`,
  wrongCode: `type Copy<T> = { [K in keyof T]: T[K] };
type MyRequired<T> = { [K in keyof T]-?: T[K] };

interface PrintJob {
  file: string;
  copies?: number;
}

const copied: Copy<PrintJob> = { file: "poster.pdf" };
const strict: MyRequired<PrintJob> = { file: "poster.pdf" };`,
  compilerError: `index.ts(10,7): error TS2741: Property 'copies' is missing in type '{ file: string; }' but required in type 'MyRequired<PrintJob>'.`,
  code: `type MyRequired<T> = { [K in keyof T]-?: T[K] };

interface PrintJob {
  file: string;
  copies?: number;
}

const job: MyRequired<PrintJob> = { file: "poster.pdf", copies: 50 };
const sameThing: Required<PrintJob> = job;

function sheets(ready: MyRequired<PrintJob>, pages: number): number {
  return ready.copies * pages;
}

console.log(sheets(sameThing, 2));`,
  compilerResult: `No errors. MyRequired and the built-in Required accept each other's values.`,
  output: `100`,
  note: `In the wrong example only the second constant is reported. Copy kept the question mark, because a mapping without modifiers preserves it.`,
  mistakes: [
    `Writing [K in keyof T]: NonNullable<T[K]> and expecting required properties. That removes null from the value and leaves the question mark in place.`,
    `Forgetting that a mapped type without a modifier copies the existing one, and then hunting for the place where "optional" sneaked back in.`
  ],
  edgeCases: [
    `Applied to an array, the same mapping works on the elements: Required<(number | undefined)[]> is number[]. On a tuple it makes optional positions compulsory.`
  ],
  subsections: [
    {
      heading: `2.1 Combining -? with -readonly`,
      level: `intermediate`,
      paragraphs: [
        `Both modifiers can appear in one mapped type, each with its own plus or minus. A builder is the usual customer: while you assemble the value you want to write to it, afterwards nobody should.`,
        `You can also turn this around and produce a sealed version: required and readonly in the same pass, for settings that are fixed once the program has started.`
      ],
      analogy: `Wet concrete can be shaped and has gaps. Once it has set, there are no gaps and you cannot shape it any more. Two stages, one floor.`,
      wrongCode: `interface LensRecipe {
  readonly focalMm: number;
  readonly coating?: string;
}

type Sealed<T> = { readonly [K in keyof T]-?: T[K] };

const lens: Sealed<LensRecipe> = { focalMm: 50, coating: "MgF2" };
lens.coating = "none";`,
      compilerError: `index.ts(9,6): error TS2540: Cannot assign to 'coating' because it is a read-only property.`,
      code: `interface LensRecipe {
  readonly focalMm: number;
  readonly coating?: string;
}

type Workpiece<T> = { -readonly [K in keyof T]-?: T[K] };

const lens: Workpiece<LensRecipe> = { focalMm: 50, coating: "none" };
lens.focalMm = 35;
lens.coating = "MgF2";

const finished: LensRecipe = lens;
console.log(finished);`,
      compilerResult: `No errors.`,
      output: `{ focalMm: 35, coating: 'MgF2' }`,
      note: `Place matters: readonly goes before the bracket, the question mark goes after it. The signs are attached directly to the word or the mark.`
    },
    {
      heading: `2.2 The same type under exactOptionalPropertyTypes`,
      level: `advanced`,
      paragraphs: [
        `Normally TypeScript treats note?: string and note?: string | undefined as the same thing. With exactOptionalPropertyTypes they differ. The first may be absent but never holds undefined, the second allows both.`,
        `Required respects the difference. Under that option it removes only the undefined that came from the question mark. If you wrote | undefined yourself, it stays in the result, and the property becomes "must be present, may be undefined".`
      ],
      analogy: `On an attendance sheet, a missing row and a row that says "unknown" are different facts. A rule that every pupil needs a row removes the first case, not the second.`,
      tsconfig: `{
  "compilerOptions": {
    "strict": true,
    "exactOptionalPropertyTypes": true
  }
}`,
      wrongCode: `interface WeatherLog {
  station?: string;
  gust?: number | undefined;
}

const entry: Required<WeatherLog> = { station: "Pier", gust: undefined };
const station: string = entry.station;
const gust: number = entry.gust;`,
      compilerError: `index.ts(8,7): error TS2322: Type 'number | undefined' is not assignable to type 'number'.
  Type 'undefined' is not assignable to type 'number'.`,
      code: `interface WeatherLog {
  station?: string;
  gust?: number | undefined;
}

const calm: Required<WeatherLog> = { station: "Pier", gust: undefined };
const stormy: Required<WeatherLog> = { station: "Mole", gust: 92 };

for (const entry of [calm, stormy]) {
  console.log(entry.station.padEnd(5), entry.gust ?? "sensor offline");
}`,
      compilerResult: `No errors.`,
      output: `Pier  sensor offline
Mole  92`,
      note: `This gives you a way to force a decision. A caller has to mention gust, even if only to say that the value is unknown.`
    }
  ]
};
