import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `2. Where void appears without being written`,
  level: `beginner`,
  paragraphs: [
    `You often meet void without typing it. A function declaration with no return statement, or with only bare ones, is inferred as void. As soon as one path returns a value, inference switches to that value's type and adds undefined for the paths which return nothing.`,
    `The second case is worth watching. You meant to write a function with an answer, forgot a path, and the inferred type changed from number to number | undefined. An explicit return type moves the error into the function, where the mistake is. Without it, the error shows up at some caller, or nowhere.`,
    `This is the best argument for annotating void as well. When you write : void on a function that only acts, a later edit that adds return someValue is reported at once.`
  ],
  analogy: `A shop assistant who comes back from the stockroom with empty hands and says nothing leaves you wondering. Was there nothing, or did he forget why he went? Agree in advance on what silence means.`,
  wrongCode: `function fare(zones: number): number {
  if (zones > 0) {
    return 1.5 + zones * 0.8;
  }
}`,
  compilerError: `index.ts(1,31): error TS2366: Function lacks ending return statement and return type does not include 'undefined'.`,
  code: `function fare(zones: number): number {
  if (zones <= 0) {
    throw new RangeError("a trip covers at least one zone");
  }
  return 1.5 + zones * 0.8;
}

function printFare(zones: number) {
  console.log(\`\${zones} zones: \${fare(zones).toFixed(2)}\`);
}

printFare(1);
printFare(4);`,
  compilerResult: `No errors. printFare has no annotation and is inferred as returning void.`,
  output: `1 zones: 2.30
4 zones: 4.70`,
  note: `Hover over the name of a function to see the inferred type. An unexpected "| undefined" at the end means that one path forgot to return.`,
  mistakes: [
    `Adding return at the end of each void function out of habit. It does nothing.`,
    `Relying on inference for exported functions with effects. A stray return value then becomes part of your public API.`
  ],
  edgeCases: [
    `A block-bodied arrow function without a return is inferred as void as well. One with an expression body takes the type of the expression, so () => list.push(1) returns number.`
  ],
  subsections: [
    {
      heading: `2.1 Using a result that is not there`,
      level: `beginner`,
      paragraphs: [
        `The checker refuses most uses of a void value. Testing it in a condition gives TS1345. Reading a property from it gives TS2339. Assigning it to a string gives TS2322. Each of them points to the same misunderstanding: somebody thought the function returns something.`,
        `Array sort and reverse return the array, forEach returns nothing. Mixing up these two groups is the classic way of getting here.`
      ],
      analogy: `Trying to read the answer from the back of a letter you have just posted. The letter box did its job. It does not write back.`,
      wrongCode: `const queue = ["amber", "blue", "coral"];

const shouted = queue.forEach((colour) => colour.toUpperCase());
if (shouted) {
  console.log(shouted.length);
}`,
      compilerError: `index.ts(4,5): error TS1345: An expression of type 'void' cannot be tested for truthiness.
index.ts(5,23): error TS2339: Property 'length' does not exist on type 'never'.`,
      code: `const queue = ["amber", "blue", "coral"];

const shouted = queue.map((colour) => colour.toUpperCase());
if (shouted.length > 0) {
  console.log(shouted.join(" "));
}

queue.forEach((colour, index) => console.log(index + 1, colour));`,
      compilerResult: `No errors.`,
      output: `AMBER BLUE CORAL
1 amber
2 blue
3 coral`,
      note: `console.log(doSomething()) with a void function compiles and prints undefined. Seeing undefined in your terminal is often just that.`
    },
    {
      heading: `2.2 void against never`,
      level: `intermediate`,
      paragraphs: [
        `void says that the function comes back without an answer. never says that it does not come back: it throws, or it loops for ever. The checker uses never to understand that the code after the call cannot be reached, which helps with narrowing.`,
        `A function declaration that always throws is still inferred as void, for historical reasons. If you want never, annotate it.`
      ],
      analogy: `A colleague who leaves for lunch and returns with nothing is void. One who has moved to another country is never. You plan the afternoon differently.`,
      wrongCode: `function abort(reason: string) {
  throw new Error(\`stopped: \${reason}\`);
}

function depth(reading: string | undefined): number {
  if (reading === undefined) {
    abort("no reading");
  }
  return Number(reading.trim());
}`,
      compilerError: `index.ts(9,17): error TS18048: 'reading' is possibly 'undefined'.`,
      code: `function abort(reason: string): never {
  throw new Error(\`stopped: \${reason}\`);
}

function depth(reading: string | undefined): number {
  if (reading === undefined) {
    abort("no reading");
  }
  return Number(reading.trim());
}

console.log(depth(" 14.5 "));
try {
  depth(undefined);
} catch (error) {
  console.log(error instanceof Error ? error.message : "failed");
}`,
      compilerResult: `No errors.`,
      output: `14.5
stopped: no reading`,
      note: `The two versions differ by one word. With never the checker knows that reading is a string on the last line.`
    }
  ]
};
