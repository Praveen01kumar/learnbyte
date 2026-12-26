import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `1. Literal types and the moment they widen`,
  level: `beginner`,
  paragraphs: [
    `Every literal in your source has a very precise type. The expression "north" has the type "north", a type with exactly one value. 42 has the type 42. If TypeScript kept that precision for every variable, you could never assign a second value to anything.`,
    `So the compiler looks at where the literal goes. A const cannot change, and the precise type is kept. A let is going to change, otherwise you would not have written let, and its type becomes the general one: string, number or boolean. This step from the literal type to its general type is called widening.`,
    `Technically a literal you type directly is marked as fresh. Fresh literal types widen when they arrive in a changeable place. The mark is what the compiler checks, and you will see below how to get rid of it.`
  ],
  analogy: `A museum label says "vase, blue, 31 cm". A shelf label in the storeroom says "vases". The first describes one thing that will not be swapped, the second a place where things come and go.`,
  wrongCode: `type Direction = "north" | "south" | "east" | "west";

function steer(direction: Direction): string {
  return "heading " + direction;
}

let course = "north";
console.log(steer(course));`,
  compilerError: `index.ts(8,19): error TS2345: Argument of type 'string' is not assignable to parameter of type 'Direction'.`,
  code: `type Direction = "north" | "south" | "east" | "west";

function steer(direction: Direction): string {
  return "heading " + direction;
}

const course = "north";
console.log(steer(course));

let nextCourse: Direction = "east";
console.log(steer(nextCourse));
nextCourse = "south";
console.log(steer(nextCourse));`,
  compilerResult: `No errors.`,
  output: `heading north
heading east
heading south`,
  note: `Two fixes, two meanings. Use const if the value never changes, and an annotation if it changes within a known set.`,
  mistakes: [
    `Assuming the compiler reads the rest of the function to see that you never reassign a let. It decides at the declaration.`,
    `Annotating a const as string. That throws away precision you would have received for free.`
  ],
  edgeCases: [
    `Widening affects types only. The value and the emitted JavaScript are the same with const, let and any annotation.`
  ],
  subsections: [
    {
      heading: `1.1 Copying a const into a let`,
      level: `beginner`,
      paragraphs: [
        `Here is a small puzzle. A const has the type "metric". You assign it to a let. Which type does the let get? It gets string, because the literal in the const is still fresh, and freshness is passed on.`,
        `Write the literal type as an annotation and the behaviour changes. An annotated type is not fresh. You stated it on purpose, so the compiler does not widen it in later copies.`
      ],
      analogy: `Repeat something you overheard and people take it loosely. Repeat something from a signed contract and they take it word for word.`,
      wrongCode: `const guessed = "metric";
let system = guessed;

const chosen: "metric" = guessed;
let fixedSystem = chosen;
fixedSystem = "imperial";`,
      compilerError: `index.ts(6,1): error TS2322: Type '"imperial"' is not assignable to type '"metric"'.`,
      code: `const guessed = "metric";
let system = guessed;
system = "imperial";

type System = "metric" | "imperial";
const chosen: System = "metric";
let current: System = chosen;
console.log(system, current);
current = "imperial";
console.log(current);`,
      compilerResult: `No errors.`,
      output: `imperial metric
imperial`,
      note: `Only the last line of the wrong version fails. system accepts any text, while fixedSystem was copied from an annotated constant and stays at one value.`
    },
    {
      heading: `1.2 Numbers, booleans and enum members`,
      level: `beginner`,
      paragraphs: [
        `The rule is not special to strings. A let initialised with 5 becomes number, one with true becomes boolean, and one with an enum member becomes the whole enum. Each literal type has exactly one general type it widens to.`,
        `For booleans you hardly notice, as boolean is just true | false. With numbers it matters as soon as an API accepts only a few of them, such as dice faces or column counts.`
      ],
      analogy: `One ticket for seat 14 is precise. "A ticket" is what you call it after you have put it in the box with the others.`,
      wrongCode: `type Columns = 1 | 2 | 3;

let columns = 2;
const layout: Columns = columns;`,
      compilerError: `index.ts(4,7): error TS2322: Type 'number' is not assignable to type 'Columns'.`,
      code: `type Columns = 1 | 2 | 3;

function columnWidth(columns: Columns): string {
  return (100 / columns).toFixed(1) + "%";
}

let columns: Columns = 2;
console.log(columnWidth(columns));
columns = 3;
console.log(columnWidth(columns));`,
      compilerResult: `No errors.`,
      output: `50.0%
33.3%`,
      note: `The message says that number is not assignable to Columns. Whenever you read a general type on the left of such a message, look for a let or a property where a literal was widened.`
    }
  ]
};
