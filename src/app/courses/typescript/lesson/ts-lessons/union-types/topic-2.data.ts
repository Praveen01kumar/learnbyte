import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `2. Literal unions`,
  level: `beginner`,
  paragraphs: [
    `A literal such as "north" can be used as a type that contains only this one value. By itself that is not very useful. In a union it becomes one of the best features of the language: "north" | "south" | "east" | "west" describes the permitted words exactly.`,
    `Compared with string you gain three things. Typos are errors. The editor suggests the options as soon as you type a quote. And a search for a value finds all places that use it. Numbers and booleans work in the same way.`,
    `Nothing remains of it at runtime. The value is an ordinary string, so it can be stored, sent and logged without conversion. That is the main difference from an enum, which creates an object.`
  ],
  analogy: `A parking ticket machine has four buttons for the four durations on offer. A machine with a keyboard and the instruction "please enter one of the four durations" would need a person beside it.`,
  wrongCode: `type Shift = "early" | "late" | "night";

function startHour(shift: Shift): number {
  return shift === "early" ? 6 : shift === "late" ? 14 : 22;
}

console.log(startHour("evening"));`,
  compilerError: `index.ts(7,23): error TS2345: Argument of type '"evening"' is not assignable to parameter of type 'Shift'.`,
  code: `type Shift = "early" | "late" | "night";

function startHour(shift: Shift): number {
  switch (shift) {
    case "early":
      return 6;
    case "late":
      return 14;
    case "night":
      return 22;
  }
}

const roster: Shift[] = ["late", "night", "early"];
console.log(roster.map((shift) => \`\${shift} \${startHour(shift)}:00\`).join(", "));`,
  compilerResult: `No errors.`,
  output: `late 14:00, night 22:00, early 6:00`,
  note: `There is no default and no return at the end of startHour. The compiler sees that all three cases return, so the function always yields a number.`,
  mistakes: [
    `Annotating a parameter as string and listing the allowed values in a comment.`,
    `Building a value by joining strings and expecting it to fit. "ear" + "ly" has the type string.`
  ],
  edgeCases: [
    `Mixing literals with the wide type, as in "early" | string, removes the literals. The result is string.`
  ],
  subsections: [
    {
      heading: `2.1 Why a string variable does not fit`,
      level: `intermediate`,
      paragraphs: [
        `You declare let mode = "dark", pass it to a function that takes "dark" | "light", and get an error. The variable was inferred as string, because let allows other values later. With const the type stays "dark".`,
        `Properties of objects behave like let. { mode: "dark" } gets the type { mode: string }, even in a const. Three remedies exist: annotate the object, write as const, or, from version 4.9, use satisfies.`
      ],
      analogy: `You tell the florist "red". If you write "a colour" on the order form, you may have meant red, and the florist still cannot start.`,
      wrongCode: `type Theme = "dark" | "light";

function apply(theme: Theme): string {
  return \`theme is \${theme}\`;
}

const saved = { theme: "dark", fontSize: 14 };
console.log(apply(saved.theme));`,
      compilerError: `index.ts(8,19): error TS2345: Argument of type 'string' is not assignable to parameter of type 'Theme'.`,
      code: `type Theme = "dark" | "light";
interface Settings {
  theme: Theme;
  fontSize: number;
}

function apply(theme: Theme): string {
  return \`theme is \${theme}\`;
}

const annotated: Settings = { theme: "dark", fontSize: 14 };
const frozen = { theme: "light" } as const;
const checked = { theme: "dark", fontSize: 11 } satisfies Settings;

console.log(apply(annotated.theme), "/", apply(frozen.theme), "/", apply(checked.theme));`,
      compilerResult: `No errors.`,
      output: `theme is dark / theme is light / theme is dark`,
      note: `Avoid as Theme here. It would silence the message for a wrong word such as "drak" held in a string variable as well.`
    },
    {
      heading: `2.2 Numbers, booleans and patterns`,
      level: `intermediate`,
      paragraphs: [
        `Literal unions are not limited to words. A die has the type 1 | 2 | 3 | 4 | 5 | 6, and an HTTP helper might return 200 | 404. boolean itself is a union, true | false, which explains why hover texts sometimes show the two separately.`,
        `Template literal types, available since 4.1, combine unions into new ones. If you have a union of sizes and a union of colours, a template produces each combination. The compiler really does create all of them, so keep the parts small.`
      ],
      analogy: `With three kinds of bread and four fillings, a snack bar offers twelve sandwiches. Nobody writes twelve lines on the board. The two short lists say it all.`,
      wrongCode: `type Column = "a" | "b" | "c";
type Row = 1 | 2 | 3;
type Square = \`\${Column}\${Row}\`;

const target: Square = "d2";`,
      compilerError: `index.ts(5,7): error TS2322: Type '"d2"' is not assignable to type '"a1" | "a2" | "a3" | "b1" | "b2" | "b3" | "c1" | "c2" | "c3"'.`,
      code: `type Column = "a" | "b" | "c";
type Row = 1 | 2 | 3;
type Square = \`\${Column}\${Row}\`;

function toIndex(square: Square): number {
  const column = "abc".indexOf(square.charAt(0));
  return (Number(square.charAt(1)) - 1) * 3 + column;
}

const marks: Partial<Record<Square, "x" | "o">> = { a1: "x", b2: "o", c3: "x" };
console.log(toIndex("a1"), toIndex("c3"));
console.log(Object.keys(marks).length, "of 9 squares taken");`,
      compilerResult: `No errors.`,
      output: `0 8
3 of 9 squares taken`,
      note: `TypeScript does not do arithmetic on literal types. row + 1 has the type number, so check the result before using it as a Row again.`
    }
  ]
};
