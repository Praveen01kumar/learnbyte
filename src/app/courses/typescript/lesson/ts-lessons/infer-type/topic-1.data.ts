import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `1. A pattern with a named hole`,
  level: `intermediate`,
  paragraphs: [
    `infer may appear in one place only: the extends clause of a conditional type. T extends { reading: infer Value } ? Value : never says: if T has a property reading, call its type Value and return it, otherwise return never.`,
    `Behind it is the mechanism that also finds type arguments for generic functions. The compiler lays the type beside the pattern, walks through both in parallel and notes a candidate for each hole. Then it inserts the candidates and checks whether the type is really assignable to the completed pattern. Only then does the true branch apply.`,
    `The name exists in the true branch and nowhere else. It is a new type parameter created for this one condition, so choose a name that tells the reader what was found.`
  ],
  analogy: `Hold a stencil over a printed page so that only the invoice number shows through the slot. The stencil does not know the number. It knows where to look.`,
  wrongCode: `type ReadingOf<Device> = Device extends { reading: infer Value } ? Value : never;

interface Barometer {
  place: string;
  reading: { hPa: number; rising: boolean };
}

const latest: ReadingOf<Barometer> = { hPa: "1013", rising: true };`,
  compilerError: `index.ts(8,40): error TS2322: Type 'string' is not assignable to type 'number'.`,
  code: `type ReadingOf<Device> = Device extends { reading: infer Value } ? Value : never;

interface Barometer {
  place: string;
  reading: { hPa: number; rising: boolean };
}
interface Doorbell {
  reading: "pressed" | "idle";
}

const latest: ReadingOf<Barometer> = { hPa: 1013, rising: true };
const bell: ReadingOf<Doorbell> = "idle";
console.log(latest.hPa, latest.rising ? "rising" : "falling", bell);`,
  compilerResult: `No errors.`,
  output: `1013 rising idle`,
  note: `If Device were constrained to types with a reading, Device["reading"] would be the shorter solution. infer earns its place when the part cannot be reached with a key, or when T may not match.`,
  mistakes: [
    `Writing infer outside the extends clause. That is TS1338.`,
    `Using the captured name in the false branch, where it does not exist.`
  ],
  edgeCases: [
    `The completed pattern must match as a whole. A property that is optional in T does not fit a pattern in which it is required, and you land in the false branch.`
  ],
  subsections: [
    {
      heading: `1.1 Choose what a mismatch gives you`,
      level: `intermediate`,
      paragraphs: [
        `The false branch deserves as much thought as the pattern. never makes values impossible and shows a problem at the point of use. T itself passes the input through unchanged. A text as a literal type is a small error message for the reader.`,
        `The third option is popular in libraries. Instead of "not assignable to type never", the user sees a sentence that says what was expected.`
      ],
      analogy: `A vending machine that swallows a foreign coin without a word teaches you nothing. One that shows "euros only" saves a phone call.`,
      wrongCode: `type RowsOf<Response> = Response extends { rows: infer Rows } ? Rows : "RowsOf needs a type with a rows property";

interface Summary {
  count: number;
}

const rows: RowsOf<Summary> = ["first", "second"];`,
      compilerError: `index.ts(7,7): error TS2322: Type 'string[]' is not assignable to type '"RowsOf needs a type with a rows property"'.`,
      code: `type RowsOf<Response> = Response extends { rows: infer Rows } ? Rows : "RowsOf needs a type with a rows property";
type Unpacked<T> = T extends { rows: infer Rows } ? Rows : T;

interface Listing {
  count: number;
  rows: string[];
}

const rows: RowsOf<Listing> = ["oak", "ash"];
const passedThrough: Unpacked<number> = 12;
const unpacked: Unpacked<Listing> = rows;
console.log(rows.length, passedThrough, unpacked.join("+"));`,
      compilerResult: `No errors.`,
      output: `2 12 oak+ash`,
      note: `Pass-through hides a misspelled property name, a never fallback reveals it only where the type is used, and the text message explains it best. Match the choice to who will use the helper.`
    },
    {
      heading: `1.2 Several holes in one pattern`,
      level: `intermediate`,
      paragraphs: [
        `A pattern can have as many holes as you like, each with its own name. In the true branch you assemble the pieces in a new way. That is a good technique for turning one representation into another without naming the source interface.`,
        `Everything in the pattern that does not interest you can be written as unknown, or left out if it is an object property.`
      ],
      analogy: `From a business card you copy the name and the phone number into your own address book, in your own order. The logo stays where it is.`,
      wrongCode: `type AsEntry<T> = T extends { label: infer Label; options: { value: infer Value }[] }
  ? { title: Label; allowed: Value[] }
  : never;

interface SizeField {
  label: string;
  hint: string;
  options: { value: number; text: string }[];
}

const entry: AsEntry<SizeField> = { title: "Shoe size", allowed: ["38", "39"] };`,
      compilerError: `index.ts(11,67): error TS2322: Type 'string' is not assignable to type 'number'.
index.ts(11,73): error TS2322: Type 'string' is not assignable to type 'number'.`,
      code: `type AsEntry<T> = T extends { label: infer Label; options: { value: infer Value }[] }
  ? { title: Label; allowed: Value[] }
  : never;

function toEntry<T extends { label: string; options: { value: string | number }[] }>(field: T): AsEntry<T> {
  return { title: field.label, allowed: field.options.map((option) => option.value) } as AsEntry<T>;
}

const sizes = { label: "Shoe size", hint: "EU", options: [{ value: 38, text: "38" }, { value: 39, text: "39" }] };
const entry = toEntry(sizes);
console.log(entry.title, Math.max(...entry.allowed));`,
      compilerResult: `No errors.`,
      output: `Shoe size 39`,
      note: `Math.max accepts the values without a cast: Value was captured as number, although the function's constraint also allows strings.`
    }
  ]
};
