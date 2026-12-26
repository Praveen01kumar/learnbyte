import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `5. Composing functions into pipelines`,
  level: `intermediate`,
  paragraphs: [
    `Objects are not the only things you can put together. Two functions fit when the output type of the first is acceptable as the input type of the second. Composition glues them into a new function, and TypeScript checks that joint.`,
    `The need arises as soon as you nest calls: publish(shorten(clean(text))) is read from the inside out. A pipeline is read in order of execution. It also makes the steps into values that you can store, test and swap.`,
    `For the checker, a compose helper has three type parameters: where you start, the middle, where you end. The middle type appears twice, once as the result of the first function and once as the parameter of the second. If those two do not agree, you get an error at the place where you join them.`
  ],
  analogy: `On a bottling line, the filler passes bottles to the capper. It works because both agree on the width of the neck. Swap in a machine for jars and the line stops at exactly that point.`,
  wrongCode: `function chain<A, B, C>(first: (input: A) => B, second: (input: B) => C) {
  return (input: A): C => second(first(input));
}

const countWords = (text: string): number => text.split(" ").length;
const shout = (text: string): string => text.toUpperCase();

const broken = chain(countWords, shout);`,
  compilerError: `index.ts(8,22): error TS2345: Argument of type '(text: string) => number' is not assignable to parameter of type '(input: string) => string'.
  Type 'number' is not assignable to type 'string'.`,
  code: `function chain<A, B, C>(first: (input: A) => B, second: (input: B) => C) {
  return (input: A): C => second(first(input));
}

const countWords = (text: string): number => text.trim().split(/\\s+/).length;
const readingTime = (words: number): string => \`\${Math.ceil(words / 3)} min read\`;

const estimate = chain(countWords, readingTime);
console.log(estimate("Fold the paper along the dotted line"));
console.log(estimate("Stop"));`,
  compilerResult: `No errors.`,
  output: `3 min read
1 min read`,
  note: `Name the steps after what they return or do. A pipeline of well-named steps needs no comment.`,
  mistakes: [
    `Composing functions with side effects in unclear order, then relying on that order. Keep steps pure and put the effect at the end.`,
    `Passing a method such as parser.read as a step. It loses its this. Wrap it in an arrow function.`
  ],
  edgeCases: [
    `A pipeline over an array with four map calls creates four arrays. Compose the four functions first and map once if the array is large.`
  ],
  subsections: [
    {
      heading: `5.1 A pipe with several typed steps`,
      level: `intermediate`,
      paragraphs: [
        `Functions with a variable number of steps need one signature per length, because each step's type depends on the one before. Overloads do that. It looks repetitive, and it is what popular libraries do as well.`,
        `Starting with the value has an advantage over building a function first: TypeScript knows the type of the value, so inline arrow functions get their parameter types from the previous step.`
      ],
      analogy: `A tailor fits the sleeve to the shoulder she has just sewn, not to a shoulder described in a letter. Each step works from the actual result of the last one.`,
      code: `function pipe<A, B>(value: A, ab: (a: A) => B): B;
function pipe<A, B, C>(value: A, ab: (a: A) => B, bc: (b: B) => C): C;
function pipe<A, B, C, D>(value: A, ab: (a: A) => B, bc: (b: B) => C, cd: (c: C) => D): D;
function pipe(value: unknown, ...steps: Array<(input: never) => unknown>): unknown {
  return steps.reduce((current, step) => step(current as never), value);
}

const slug = pipe(
  "  Winter Market: Opening Night ",
  (title) => title.trim().toLowerCase(),
  (title) => title.split(/[^a-z]+/),
  (words) => words.filter((word) => word !== "").join("-"),
);

const letters: number = pipe("tram", (word) => word.length);
console.log(slug);
console.log(letters);`,
      compilerResult: `No errors.`,
      output: `winter-market-opening-night
4`,
      note: `The implementation uses unknown and a cast because it cannot follow the types through an array. Callers only see the overloads, so the looseness stays inside three lines.`
    },
    {
      heading: `5.2 Wrapping a function to add behaviour`,
      level: `advanced`,
      paragraphs: [
        `Another kind of composition takes a function and returns one with the same signature that does a little more: remembers results, counts calls, retries. Because the type in and the type out match, wrappers can be stacked in any number.`,
        `To keep the signature, make the parameter list and the result type parameters. Args extends readonly unknown[] captures the parameters as a tuple, including their names in editor hints.`
      ],
      analogy: `A gift box around a gift box is still a gift. The person receiving it holds it the same way, however many layers you added.`,
      wrongCode: `function counted<Args extends readonly unknown[], Result>(work: (...args: Args) => Result) {
  let calls = 0;
  return (...args: Args): Result => {
    calls += 1;
    console.log(\`call \${calls}\`);
    return work(...args);
  };
}

const tileCount = counted((widthCm: number, heightCm: number) => (widthCm * heightCm) / 100);
tileCount("300", 200);`,
      compilerError: `index.ts(11,11): error TS2345: Argument of type 'string' is not assignable to parameter of type 'number'.`,
      code: `function remembered<Key, Result>(work: (key: Key) => Result): (key: Key) => Result {
  const known = new Map<Key, Result>();
  return (key) => {
    const hit = known.get(key);
    if (hit !== undefined) return hit;
    const result = work(key);
    known.set(key, result);
    return result;
  };
}

function announced<Key, Result>(name: string, work: (key: Key) => Result): (key: Key) => Result {
  return (key) => {
    console.log(\`\${name} runs for \${String(key)}\`);
    return work(key);
  };
}

const roofArea = (side: number): number => side * side * 2;
const area = remembered(announced("roofArea", roofArea));

console.log(area(5));
console.log(area(5));`,
      compilerResult: `No errors.`,
      output: `roofArea runs for 5
50
50`,
      note: `Order matters. Here the announcement appears once, since the memory sits outside it. Swap the two wrappers and it appears for every call.`
    }
  ]
};
