import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `5. Getting the body past the compiler`,
  level: `advanced`,
  paragraphs: [
    `Calling generics is comfortable, writing them is where the odd errors live. The compiler checks the body once and for all types, and it is strict about one thing above all: where the signature says T, only a value that really came in as T will do.`,
    `An object you built yourself is not a T, even if it looks right. The caller may have chosen a type with more members, and your object lacks them. The usual answer is to describe what you actually return. If you add a field, say Row & { line: number } instead of Row.`,
    `Spreading a generic value is typed as an intersection, which is exactly what you need for that. For a changed or removed field the arithmetic is harder, and an explicitly assembled return type or no annotation at all works better than a cast.`
  ],
  analogy: `Someone lends you a book with notes in the margin. Returning a brand-new copy of the same title is kind, but it is not the same book, and the notes are gone.`,
  wrongCode: `interface Shift {
  start: number;
}

function delayed<Row extends Shift>(row: Row, hours: number): Row {
  return { start: row.start + hours };
}`,
  compilerError: `index.ts(6,3): error TS2322: Type '{ start: number; }' is not assignable to type 'Row'.
  '{ start: number; }' is assignable to the constraint of type 'Row', but 'Row' could be instantiated with a different subtype of constraint 'Shift'.`,
  code: `interface Shift {
  start: number;
}

function delayed<Row extends Shift>(row: Row, hours: number): Row & Shift {
  return { ...row, start: row.start + hours };
}

const barShift = delayed({ start: 17, helper: "Ravi", stage: "East" }, 2);
console.log(barShift.start, barShift.helper, barShift.stage);`,
  compilerResult: `No errors.`,
  output: `19 Ravi East`,
  note: `Spreading first keeps every member the caller had. The type then follows the values, and the cast becomes unnecessary.`,
  mistakes: [
    `Adding as T to the return statement as soon as the error appears. Ask first which member would be missing for some caller.`,
    `Mutating the input to avoid building a new object. The types are happy, the caller who still uses the original is not.`
  ],
  edgeCases: [
    `If a caller's type narrows a field to a literal, for example start: 17, the result above still claims 17 after the change. The checker does not catch that gap in Row & Shift, so accept wide types where you modify values.`
  ],
  subsections: [
    {
      heading: `5.1 Accept readonly, return mutable`,
      level: `intermediate`,
      paragraphs: [
        `A parameter of type Item[] tells the caller you might modify the array. It also refuses every readonly array, including anything created with as const. If your function only reads, declare readonly Item[]. Mutable arrays are still accepted, because reading is all you need.`,
        `For the return value the advice is reversed. A new array you have just created belongs to the caller, so return a normal one and let them decide.`
      ],
      analogy: `"May I look at your photo album" gets a yes from more people than "may I have your photo album with these scissors".`,
      wrongCode: `function shuffleByKey<Song>(songs: Song[], keyOf: (song: Song) => number): Song[] {
  return [...songs].sort((a, b) => keyOf(a) - keyOf(b));
}

const encore = ["Slow Ferry", "Glass", "Overnight"] as const;
shuffleByKey(encore, (song) => song.length);`,
      compilerError: `index.ts(6,14): error TS2345: Argument of type 'readonly ["Slow Ferry", "Glass", "Overnight"]' is not assignable to parameter of type 'unknown[]'.
  The type 'readonly ["Slow Ferry", "Glass", "Overnight"]' is 'readonly' and cannot be assigned to the mutable type 'unknown[]'.
index.ts(6,32): error TS18046: 'song' is of type 'unknown'.`,
      code: `function sortedBy<Song>(songs: readonly Song[], keyOf: (song: Song) => number): Song[] {
  return [...songs].sort((a, b) => keyOf(a) - keyOf(b));
}

const encore = ["Slow Ferry", "Glass", "Overnight"] as const;
const byLength = sortedBy(encore, (song) => song.length);

console.log(byLength.join(", "));
console.log(encore[0]);`,
      compilerResult: `No errors.`,
      output: `Glass, Overnight, Slow Ferry
Slow Ferry`,
      note: `Array.prototype.sort changes the array in place. With a readonly parameter the compiler reminds you to copy first.`
    },
    {
      heading: `5.2 Branches inside a generic body`,
      level: `advanced`,
      paragraphs: [
        `Checking typeof inside a generic function narrows the value, but it does not change what T is. After typeof value === "string" the value is known to be a string and still a T. The return type T is not replaced by string in that branch, so returning a new string fails.`,
        `Two designs avoid the problem. Overloads list the possible cases with concrete types and leave the messy part to one implementation. Or you move the difference out of the function by accepting a callback, so there is nothing to branch on.`
      ],
      analogy: `A hotel promises to return your exact coat from the cleaner. Discovering that it is a woollen coat tells the staff how to clean it. It does not allow them to hand back another woollen coat.`,
      wrongCode: `function trimmed<Value extends string | string[]>(value: Value): Value {
  if (typeof value === "string") {
    return value.trim();
  }
  return value;
}`,
      compilerError: `index.ts(3,5): error TS2322: Type 'string' is not assignable to type 'Value'.
  'string' is assignable to the constraint of type 'Value', but 'Value' could be instantiated with a different subtype of constraint 'string | string[]'.`,
      code: `function trimmed(value: string): string;
function trimmed(value: readonly string[]): string[];
function trimmed(value: string | readonly string[]): string | string[] {
  return typeof value === "string" ? value.trim() : value.map((line) => line.trim());
}

const bandName = trimmed("  Tin Roof ");
const crew = trimmed([" Lea", "Jonas  "]);

console.log(\`[\${bandName}]\`, crew.length);
console.log(crew.join("+"));`,
      compilerResult: `No errors.`,
      output: `[Tin Roof] 2
Lea+Jonas`,
      note: `Callers of the overloaded version get string for string and string[] for a list, which is all the generic was supposed to achieve.`
    }
  ]
};
