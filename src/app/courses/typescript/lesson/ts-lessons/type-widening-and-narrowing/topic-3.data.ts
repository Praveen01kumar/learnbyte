import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `3. Variables that start without a type`,
  level: `intermediate`,
  paragraphs: [
    `What about let result; with neither a type nor a value? TypeScript has nothing to infer from, but it does not give up. Under noImplicitAny it follows the assignments. After result = 5 the variable counts as number, after result = "five" as string. This is known as an evolving let.`,
    `At first sight that looks like narrowing, and it uses the same machinery. The difference is that there is no declared type that limits you. Every assignment is allowed and sets a new type.`,
    `It is convenient for old JavaScript code. In new code an annotation costs three seconds and catches the wrong assignment on the line where it happens.`
  ],
  analogy: `An empty jar without a label. Whatever you put in last decides what you call it, and nothing prevents you from pouring paint where the honey was.`,
  wrongCode: `let reading;
reading = 21.5;
reading = "21.5 C";
console.log(reading.toFixed(1));`,
  compilerError: `index.ts(4,21): error TS2551: Property 'toFixed' does not exist on type 'string'. Did you mean 'fixed'?`,
  code: `let reading;
reading = 21.5;
console.log(reading.toFixed(1));
reading = "21.5 C";
console.log(reading.length);

let strictReading: number;
strictReading = 19;
console.log(strictReading.toFixed(1));`,
  compilerResult: `No errors.`,
  output: `21.5
6
19.0`,
  note: `The error in the wrong version appears at toFixed, not at the assignment that caused it. With strictReading the assignment itself would be rejected.`,
  mistakes: [
    `Leaving out the type because the compiler "works it out". It does, and it will accept anything you assign.`,
    `Declaring at the top and assigning far below. Declare the variable where its first value is available, and the question disappears.`
  ],
  edgeCases: [
    `With strictNullChecks switched off, null and undefined widen to any. Under strict they keep their own types, one more reason to leave strict on.`
  ],
  subsections: [
    {
      heading: `3.1 Empty arrays that grow`,
      level: `intermediate`,
      paragraphs: [
        `A const initialised with [] is treated in a similar way. The element type grows with each push, and when you read the array, you get the union of everything that went in.`,
        `The evolution works only as long as the compiler can follow the code in order. Use the array inside a nested function and it reports an implicit any, because it cannot tell which pushes have happened by then.`
      ],
      analogy: `A visitors' book with blank pages. By the evening you can say who signed. Ask a friend in another town at noon, and all he can say is that there is a book.`,
      wrongCode: `const kilometres = [];
kilometres.push(4.2);

function diary(): string {
  return kilometres.join(" + ");
}`,
      compilerError: `index.ts(1,7): error TS7034: Variable 'kilometres' implicitly has type 'any[]' in some locations where its type cannot be determined.
index.ts(5,10): error TS7005: Variable 'kilometres' implicitly has an 'any[]' type.`,
      code: `const kilometres = [];
kilometres.push(4.2);
kilometres.push(7);
console.log(kilometres.map((km) => km.toFixed(1)).join(" | "));

const steps: number[] = [];

function addSteps(count: number): number {
  steps.push(count);
  return steps.reduce((sum, value) => sum + value, 0);
}

addSteps(4000);
console.log(addSteps(2500));`,
      compilerResult: `No errors.`,
      output: `4.2 | 7.0
6500`,
      note: `The two codes TS7034 and TS7005 come as a pair: one marks the declaration, the other the place where the type was needed. Writing number[] solves both.`
    },
    {
      heading: `3.2 Starting with null`,
      level: `intermediate`,
      paragraphs: [
        `Initialising with null raises the same question in a stricter form. let current = null under strict gives an evolving variable too, and assignments change its type. In a class field or an object property there is no such evolution: the property has the type null, and nothing else ever fits.`,
        `The remedy is to write the union you have in mind: the thing itself or null.`
      ],
      analogy: `A coat hook labelled "empty" is of little use. The label should say "coats", and it is fine that none is hanging there yet.`,
      wrongCode: `const player = { track: null, volume: 5 };
player.track = "Slow Harbour";`,
      compilerError: `index.ts(2,1): error TS2322: Type '"Slow Harbour"' is not assignable to type 'null'.`,
      code: `interface Player {
  track: string | null;
  volume: number;
}

const player: Player = { track: null, volume: 5 };
player.track = "Slow Harbour";
console.log(player.track.toUpperCase(), player.volume);`,
      compilerResult: `No errors. After the assignment the compiler knows that track is a string, so toUpperCase is accepted without a check.`,
      output: `SLOW HARBOUR 5`,
      note: `That last fact is narrowing by assignment, which is the subject of the next topic.`
    }
  ]
};
