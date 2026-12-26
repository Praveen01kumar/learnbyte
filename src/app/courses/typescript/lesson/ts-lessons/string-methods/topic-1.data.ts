import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `1. How string methods behave`,
  level: `beginner`,
  paragraphs: [
    `A string in JavaScript never changes. Methods that seem to modify it return a new string and leave the original alone. If you ignore the return value, you have done nothing, and TypeScript will not point that out, because calling a function and ignoring its result is legal.`,
    `You also call methods on something that is not an object. A string is a primitive, so when you write a dot after it, the engine looks the method up on String.prototype and calls it with your value. TypeScript mirrors this: for a value of type string it takes the members from an interface named String, declared in the bundled lib files.`,
    `Which methods you see depends on the lib setting. It defaults to match your target, and a method that is missing from the lib gives an error even if your Node version has it.`
  ],
  analogy: `A rubber stamp shop does not alter your original document. You hand in a page, you get back a stamped copy, and if you leave the copy on the counter you walk out with what you brought.`,
  wrongCode: `const plate: string = "kr 204 ab";
plate.toUppercase();`,
  compilerError: `index.ts(2,7): error TS2551: Property 'toUppercase' does not exist on type 'string'. Did you mean 'toUpperCase'?`,
  code: `const plate = "kr 204 ab";

plate.toUpperCase();
console.log("ignored result:", plate);

const printed = plate.toUpperCase().replace(" ", "-");
console.log("kept result:", printed);
console.log(printed.length, plate.length);`,
  compilerResult: `No errors. The first call compiles although its result is thrown away.`,
  output: `ignored result: kr 204 ab
kept result: KR-204 AB
9 9`,
  note: `Chains read left to right, and every step works on the result of the previous one. Break a long chain over several lines, one method per line.`,
  mistakes: [
    `Calling text.trim() on a line of its own and wondering why the spaces are still there.`,
    `Annotating with String, capital S. That is the wrapper object type, and a String is not assignable to string.`
  ],
  edgeCases: [
    `Because strings are immutable, building a large text with += in a loop creates many intermediate values. Engines optimise this well, but collecting parts in an array and calling join is clearer for lists.`
  ],
  subsections: [
    {
      heading: `1.1 Reading single characters`,
      level: `beginner`,
      paragraphs: [
        `Three ways lead to a character. Square brackets, text[0], are typed as string, even when the index is out of range and the result is undefined. The method charAt returns an empty string in that case. The method at accepts negative positions, counting from the end, and its type is string | undefined, which is the honest one.`,
        `There is no separate character type. A single character is a string of length one.`
      ],
      analogy: `Asking for "the last person in the queue" is easier than counting everyone and then asking for number 23. And if the queue is empty, somebody should tell you so.`,
      wrongCode: `const isbn = "978030640615X";
const checkDigit = isbn.at(-1);
console.log(checkDigit.toLowerCase());`,
      compilerError: `index.ts(3,13): error TS18048: 'checkDigit' is possibly 'undefined'.`,
      code: `const isbn = "978030640615X";
const empty = "";

function lastSign(code: string): string {
  return code.at(-1) ?? "(none)";
}

console.log(lastSign(isbn), lastSign(empty));
console.log(isbn.charAt(0), \`[\${empty.charAt(0)}]\`);
console.log(isbn[99]);`,
      compilerResult: `No errors.`,
      output: `X (none)
9 []
undefined`,
      note: `The option noUncheckedIndexedAccess also changes text[0] to string | undefined. Without it, prefer at when the string could be empty.`
    },
    {
      heading: `1.2 Methods that your lib does not know`,
      level: `intermediate`,
      paragraphs: [
        `Newer methods arrive with newer lib versions. If tsconfig says ES2019, replaceAll is unknown to the compiler and you get TS2550, with a suggestion to change the lib option. The message is about declarations only. Whether the method exists when the program runs depends on the browser or Node version.`,
        `Do not silence it with a cast. Either raise lib to what your runtime really offers, or use an older method that does the same.`
      ],
      analogy: `The restaurant's printed menu is from last spring. The kitchen may well cook the new dish, yet the waiter who only knows the printed card says it does not exist.`,
      tsconfig: `{
  "compilerOptions": {
    "target": "ES2019",
    "lib": ["ES2019", "DOM"],
    "strict": true
  }
}`,
      wrongCode: `const tagLine = "sun,sea,sand";
console.log(tagLine.replaceAll(",", " + "));`,
      compilerError: `index.ts(2,21): error TS2550: Property 'replaceAll' does not exist on type '"sun,sea,sand"'. Do you need to change your target library? Try changing the 'lib' compiler option to 'es2021' or later.`,
      code: `const tagLine = "sun,sea,sand";

console.log(tagLine.split(",").join(" + "));
console.log(tagLine.replace(/,/g, " + "));`,
      compilerResult: `No errors.`,
      output: `sun + sea + sand
sun + sea + sand`,
      note: `split followed by join was the standard replacement for replaceAll for twenty years, and you will still find it in older code.`
    }
  ]
};
