import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `3. Changing modifiers for some keys only`,
  level: `intermediate`,
  paragraphs: [
    `Partial and Required are all or nothing. In practice you want a few keys changed. "Everything, but the colour may be missing" is the parameter of nearly every function with defaults.`,
    `PartialBy<T, K> does that in two moves: take T without K, then add the K part back as optional. RequiredBy<T, K> is the same with Required. Both consist entirely of built-ins, so you can explain them to a colleague in a minute.`,
    `The constraint K extends keyof T is part of the design. It turns a misspelled key into an error, and it makes the editor suggest the existing keys.`
  ],
  analogy: `A registration form where only the phone number has the note "optional". You do not reprint the form with "optional" on every line for that.`,
  wrongCode: `type PartialBy<T, K extends keyof T> = Omit<T, K> & Partial<Pick<T, K>>;

interface Label {
  text: string;
  colour: string;
  size: number;
}

function print(label: PartialBy<Label, "colour" | "size">): void {
  console.log(label.text);
}

print({ colour: "teal" });`,
  compilerError: `index.ts(13,7): error TS2345: Argument of type '{ colour: string; }' is not assignable to parameter of type 'PartialBy<Label, "colour" | "size">'.
  Property 'text' is missing in type '{ colour: string; }' but required in type 'Omit<Label, "colour" | "size">'.`,
  code: `type PartialBy<T, K extends keyof T> = Omit<T, K> & Partial<Pick<T, K>>;

interface Label {
  text: string;
  colour: string;
  size: number;
}

type LabelInput = PartialBy<Label, "colour" | "size">;

function complete(input: LabelInput): Label {
  return { colour: "black", size: 12, ...input };
}

console.log(complete({ text: "Fragile" }));
console.log(complete({ text: "Heavy", colour: "red" }));`,
  compilerResult: `No errors. complete returns a full Label, so everything behind it can rely on colour and size.`,
  output: `{ colour: 'black', size: 12, text: 'Fragile' }
{ colour: 'red', size: 12, text: 'Heavy' }`,
  note: `Some teams call it Optional or SetOptional. The name does not matter as long as there is only one of them in the project.`,
  mistakes: [
    `Writing T & Partial<Pick<T, K>> without the Omit. The keys stay required, because an intersection keeps the stricter side.`,
    `Marking a field optional in the entity itself because one function has a default for it.`
  ],
  edgeCases: [
    `On a union of object types PartialBy inherits the weakness of Omit and Pick and keeps the shared keys only.`
  ],
  subsections: [
    {
      heading: `3.1 RequiredBy for later stages`,
      level: `intermediate`,
      paragraphs: [
        `Data becomes more complete on its way through a program. A job application has an optional interview date until the interview is arranged. After that step the date is certain, and the type should say so.`,
        `Pair the type with a check that proves it. The function that verifies the date returns the stronger type, and all code after it is free of question marks.`
      ],
      analogy: `A boarding pass without a seat number is fine at check-in. At the aircraft door it is not, and by then the desk has filled it in.`,
      wrongCode: `type RequiredBy<T, K extends keyof T> = Omit<T, K> & Required<Pick<T, K>>;

interface Application {
  name: string;
  interviewAt?: string;
}

const pending: Application = { name: "Dario" };
const scheduled: RequiredBy<Application, "interviewAt"> = pending;`,
      compilerError: `index.ts(9,7): error TS2322: Type 'Application' is not assignable to type 'RequiredBy<Application, "interviewAt">'.
  Type 'Application' is not assignable to type 'Required<Pick<Application, "interviewAt">>'.
    Types of property 'interviewAt' are incompatible.
      Type 'string | undefined' is not assignable to type 'string'.
        Type 'undefined' is not assignable to type 'string'.`,
      code: `type RequiredBy<T, K extends keyof T> = Omit<T, K> & Required<Pick<T, K>>;

interface Application {
  name: string;
  interviewAt?: string;
  notes?: string;
}

type Scheduled = RequiredBy<Application, "interviewAt">;

const isScheduled = (application: Application): application is Scheduled =>
  application.interviewAt !== undefined;

const applications: Application[] = [
  { name: "Dario" },
  { name: "Mei", interviewAt: "2024-06-03 10:00" },
];

for (const { name, interviewAt } of applications.filter(isScheduled)) {
  console.log(name, interviewAt.slice(11));
}`,
      compilerResult: `No errors.`,
      output: `Mei 10:00`,
      note: `filter accepts the type predicate and returns Scheduled[]. That is why interviewAt needs no check in the loop.`
    },
    {
      heading: `3.2 Mutable, the reverse of Readonly`,
      level: `intermediate`,
      paragraphs: [
        `There is no built-in that removes readonly. A mapped type with -readonly does it in one line. A builder uses it well: it fills an object step by step and hands it out as readonly at the end.`,
        `Be careful with whose object it is. Casting somebody else's readonly object to a mutable version makes the compiler quiet and breaks the promise you were given.`
      ],
      analogy: `Wet clay can be shaped, a fired pot cannot. The potter works on it before the kiln. Nobody scratches at a pot in the shop.`,
      wrongCode: `interface Report {
  readonly title: string;
  readonly lines: readonly string[];
}

const report: Report = { title: "April", lines: [] };
report.title = "May";`,
      compilerError: `index.ts(7,8): error TS2540: Cannot assign to 'title' because it is a read-only property.`,
      code: `type Mutable<T> = { -readonly [K in keyof T]: T[K] };

interface Report {
  readonly title: string;
  readonly total: number;
}

function buildReport(title: string, amounts: number[]): Report {
  const draft: Mutable<Report> = { title, total: 0 };
  for (const amount of amounts) {
    draft.total += amount;
  }
  return draft;
}

const report = buildReport("April", [120, 80, 45]);
console.log(report);`,
      compilerResult: `No errors.`,
      output: `{ title: 'April', total: 245 }`,
      note: `Returning the draft as Report closes the window: outside of this function nobody sees a writable version.`
    }
  ]
};
