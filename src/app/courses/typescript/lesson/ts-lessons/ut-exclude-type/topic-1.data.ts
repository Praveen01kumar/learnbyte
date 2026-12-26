import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `1. What Exclude<UnionType, ExcludedMembers> removes`,
  level: `beginner`,
  paragraphs: [
    `The first argument is the union you have. The second lists what should go. The result is a union of everything that is left, in its original form.`,
    `TypeScript decides member by member. If a member can be assigned to the second argument, it goes, otherwise it stays. So the second argument does not have to be a list of literals: excluding string removes every string literal in one stroke, and excluding a function type removes all functions.`,
    `Because the result is computed from the source union, it keeps up with changes. Add a zone to the garage below and it becomes bookable immediately. Whether that is a blessing or a risk depends on what the union stands for, and we return to the question in the part about permissions.`
  ],
  analogy: `A restaurant takes the fish off tonight's menu because the delivery did not come. Nobody rewrites the menu. One line gets crossed out, and tomorrow's new dessert will be on offer without any further decision.`,
  wrongCode: `type Zone = "north" | "south" | "roof" | "staff";
type PublicZone = Exclude<Zone, "staff">;

const assigned: PublicZone = "staff";`,
  compilerError: `index.ts(4,7): error TS2322: Type '"staff"' is not assignable to type 'PublicZone'.`,
  code: `type Zone = "north" | "south" | "roof" | "staff";
type PublicZone = Exclude<Zone, "staff">;

const freeSpaces: Record<PublicZone, number> = { north: 12, south: 0, roof: 41 };

function suggest(): PublicZone | "full" {
  const zones: PublicZone[] = ["north", "south", "roof"];
  return zones.find((zone) => freeSpaces[zone] > 20) ?? "full";
}

console.log(suggest());
console.log(Object.keys(freeSpaces).length);`,
  compilerResult: `No errors.`,
  output: `roof
3`,
  note: `Several members go in as a union: Exclude<Zone, "staff" | "roof">. There is no third argument.`,
  mistakes: [
    `Handing over the members as an array or tuple type. The second argument has to be a union.`,
    `Believing that Exclude filters values. It removes possibilities from a type, and an array at runtime keeps its elements until you filter it.`
  ],
  edgeCases: [
    `If every member is excluded, the result is never, and no value can be assigned to it.`
  ],
  subsections: [
    {
      heading: `1.1 Dropping null, undefined and whole families`,
      level: `beginner`,
      paragraphs: [
        `null and undefined are ordinary union members as far as Exclude is concerned, so you can take out one and keep the other. When both should go, NonNullable<T> says it in one word.`,
        `Excluding by family is the other everyday case. A setting may hold a number or one of a few keywords, and after the keywords have been handled only the number is left. Exclude<Setting, string> describes exactly that.`
      ],
      analogy: `Emptying your pockets before the washing machine, you take out "everything that is paper". You do not list each receipt.`,
      wrongCode: `type Interval = number | "never" | "hourly" | null;
type Seconds = Exclude<Interval, string>;

function minutes(seconds: Seconds): number {
  return seconds / 60;
}`,
      compilerError: `index.ts(5,10): error TS18047: 'seconds' is possibly 'null'.`,
      code: `type Interval = number | "never" | "hourly" | null;
type Configured = Exclude<Interval, null>;
type Keyword = Exclude<Configured, number>;

const keywordSeconds: Record<Keyword, number> = { never: 0, hourly: 3600 };

function toSeconds(interval: Interval): number {
  const chosen: Configured = interval ?? "never";
  return typeof chosen === "number" ? chosen : keywordSeconds[chosen];
}

console.log(toSeconds(null), toSeconds("hourly"), toSeconds(90));`,
      compilerResult: `No errors.`,
      output: `0 3600 90`,
      note: `In the wrong example null is still in the union. Excluding string did what it was told and nothing beyond that.`
    },
    {
      heading: `1.2 Exclude is for members, Omit is for properties`,
      level: `beginner`,
      paragraphs: [
        `The two names get mixed up all the time. Exclude thins out a union. Omit thins out an object type. Apply Exclude to an object type with a property name and nothing at all happens: the object type is a "union" with a single member, that member is not assignable to a string literal, and so it stays.`,
        `No error appears at that line. You see it later, when a property you thought was gone is demanded.`
      ],
      analogy: `Crossing a guest off the invitation list is one thing. Asking a guest to come without his trombone is another, and the list is no help with that.`,
      wrongCode: `interface Loan {
  bookId: string;
  member: string;
  dueInDays: number;
}

type NewLoan = Exclude<Loan, "dueInDays">;
const loan: NewLoan = { bookId: "B-12", member: "Ines" };`,
      compilerError: `index.ts(8,7): error TS2741: Property 'dueInDays' is missing in type '{ bookId: string; member: string; }' but required in type 'Loan'.`,
      code: `interface Loan {
  bookId: string;
  member: string;
  dueInDays: number;
}

type NewLoan = Omit<Loan, "dueInDays">;
type EditableField = Exclude<keyof Loan, "bookId">;

const request: NewLoan = { bookId: "B-12", member: "Ines" };
const loan: Loan = { ...request, dueInDays: 21 };
const fields: EditableField[] = ["member", "dueInDays"];

console.log(loan);
console.log(fields.map((field) => loan[field]).join(" / "));`,
      compilerResult: `No errors.`,
      output: `{ bookId: 'B-12', member: 'Ines', dueInDays: 21 }
Ines / 21`,
      note: `A quick way to keep them apart: if the thing in the first position has braces, you probably want Omit. If it has vertical bars, Exclude.`
    }
  ]
};
