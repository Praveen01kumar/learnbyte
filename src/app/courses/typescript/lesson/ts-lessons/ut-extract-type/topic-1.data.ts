import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `1. What Extract<Type, Union> selects`,
  level: `beginner`,
  paragraphs: [
    `The first argument is the union you start from. The second describes what you want to keep. TypeScript looks at each member of the first and asks a single question: could this member be assigned to the second type? Members that pass are kept, in their original form. The others are gone.`,
    `Nothing is merged or changed on the way. The result contains members of the first argument only, never something that appears just in the second. That makes Extract a filter, not a combination.`,
    `You could write the smaller union by hand. The difference shows on the day a member is renamed. The extracted version either follows or becomes visibly empty, while a copied literal stays behind and matches nothing.`
  ],
  analogy: `You pour a jar of mixed coins through a sorter with a slot for two-euro pieces. What comes out are your own coins, just fewer of them. The slot adds no money.`,
  wrongCode: `type LiftSignal = "doorOpen" | "doorClosed" | "moving" | "overload";
type DoorSignal = Extract<LiftSignal, "doorOpen" | "doorClosed">;

const last: DoorSignal = "overload";`,
  compilerError: `index.ts(4,7): error TS2322: Type '"overload"' is not assignable to type 'DoorSignal'.`,
  code: `type LiftSignal = "doorOpen" | "doorClosed" | "moving" | "overload";
type DoorSignal = Extract<LiftSignal, "doorOpen" | "doorClosed">;

function doorLamp(signal: DoorSignal): string {
  return signal === "doorOpen" ? "green" : "off";
}

const signals: DoorSignal[] = ["doorOpen", "doorClosed"];
console.log(signals.map(doorLamp));`,
  compilerResult: `No errors.`,
  output: `[ 'green', 'off' ]`,
  note: `Read Extract<A, B> as "the members of A that fit B". Saying it in that order helps you put the arguments in the right places.`,
  mistakes: [
    `Swapping the arguments. With literals the result often looks identical, and with object types you may suddenly get never.`,
    `Using Extract to pick properties of an object type. It works on union members. For properties you want Pick.`
  ],
  edgeCases: [
    `The order of members in a union has no meaning, so do not rely on the order you see in a tooltip.`
  ],
  subsections: [
    {
      heading: `1.1 Sorting out a union of different kinds`,
      level: `beginner`,
      paragraphs: [
        `The second argument does not have to list literals. Any type will do as a sieve: string, a function type, an object shape. That is handy when a value may arrive in several forms and one helper deals with just one of them.`,
        `Here a table column accepts a key or a function that computes the cell. Extract picks out the function form without repeating its signature.`
      ],
      analogy: `A parcel desk takes envelopes, boxes and tubes. The clerk at the scale says "boxes to me", and it does not matter to her what the other two kinds look like.`,
      wrongCode: `type Column = string | ((row: { km: number; hours: number }) => string);
type ComputedColumn = Extract<Column, (...args: never[]) => unknown>;

const speed: ComputedColumn = "km";`,
      compilerError: `index.ts(4,7): error TS2322: Type 'string' is not assignable to type '(row: { km: number; hours: number; }) => string'.`,
      code: `type Row = { km: number; hours: number };
type Column = keyof Row | ((row: Row) => string);
type ComputedColumn = Extract<Column, (...args: never[]) => unknown>;

const speed: ComputedColumn = (row) => \`\${(row.km / row.hours).toFixed(1)} km/h\`;

function cell(row: Row, column: Column): string {
  return typeof column === "function" ? column(row) : String(row[column]);
}

const tour: Row = { km: 42, hours: 3 };
console.log(cell(tour, "km"), "|", cell(tour, speed));`,
      compilerResult: `No errors. The parameter row in speed is typed from the extracted signature.`,
      output: `42 | 14.0 km/h`,
      note: `The pattern (...args: never[]) => unknown matches every function type. It is the strict-mode way of saying "any function at all".`
    },
    {
      heading: `1.2 The test is assignability, not equality`,
      level: `intermediate`,
      paragraphs: [
        `A member does not have to be identical to the second argument. It has to be assignable to it. An object member with five properties passes a test that mentions one. The literal "dark" passes a test against string.`,
        `The other direction does not work. The type string is not assignable to "dark", so extracting "dark" from string gives never and not "dark". People expect an overlap here. If you want overlap, use an intersection.`
      ],
      analogy: `The sign says "dogs only". A poodle gets in. "Some animal, we have not decided yet" does not, even though it could turn out to be a dog.`,
      wrongCode: `type ThemeName = string;
type Dark = Extract<ThemeName, "dark">;

const theme: Dark = "dark";`,
      compilerError: `index.ts(4,7): error TS2322: Type 'string' is not assignable to type 'never'.`,
      code: `type Setting = "dark" | "light" | 12 | 14 | boolean;

type ThemeSetting = Extract<Setting, string>;
type FontSetting = Extract<Setting, number>;
type Overlap = string & "dark";

const theme: ThemeSetting = "light";
const font: FontSetting = 14;
const overlap: Overlap = "dark";
console.log(theme, font, overlap);`,
      compilerResult: `No errors.`,
      output: `light 14 dark`,
      note: `The error text "not assignable to type 'never'" is the signature of an extraction that found nothing. Check the second argument first.`
    }
  ]
};
