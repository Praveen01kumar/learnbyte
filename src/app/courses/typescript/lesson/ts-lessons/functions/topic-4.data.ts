import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `4. Callbacks: handing a function to another function`,
  level: `intermediate`,
  paragraphs: [
    `A callback is a function you pass so that somebody else can call it. The receiving function defines the signature, and you fill in the behaviour. Array methods, event listeners and timers all work that way.`,
    `For you as a caller this is comfortable, because types flow inwards. Write the callback in place and its parameters get their types from the signature it is passed to. That is called contextual typing, and it is why callbacks for map and filter need no annotations.`,
    `For the author of the receiving function the signature is a promise in the other direction. If you declare that the callback receives a number and a string, you have to call it that way.`
  ],
  analogy: `You leave a note with a neighbour: "when the parcel comes, call me with the size". The neighbour decides when to phone, you decide what to do once you hear it.`,
  wrongCode: `function eachLap(times: number[], report: (lap: number, seconds: number) => void): void {
  times.forEach((seconds, index) => report(index + 1, \`\${seconds}s\`));
}`,
  compilerError: `index.ts(2,55): error TS2345: Argument of type 'string' is not assignable to parameter of type 'number'.`,
  code: `function eachLap(times: number[], report: (lap: number, seconds: number) => void): void {
  times.forEach((seconds, index) => report(index + 1, seconds));
}

let slowest = 0;
eachLap([61, 58, 66], (lap, seconds) => {
  slowest = Math.max(slowest, seconds);
  console.log(\`lap \${lap}: \${seconds}s\`);
});
console.log("slowest:", slowest);`,
  compilerResult: `No errors.`,
  output: `lap 1: 61s
lap 2: 58s
lap 3: 66s
slowest: 66`,
  note: `Declare a callback's return type as void when you will ignore the result. Callers may then pass functions that return something, and that is fine.`,
  mistakes: [
    `Marking callback parameters as optional because "not everyone needs them". That tells the callback the value may be missing and forces needless checks on everybody.`,
    `Extracting a callback into its own function and wondering why its parameters now need types. Contextual typing only works in place, or with a named function type.`
  ],
  edgeCases: [
    `A callback that is called once per item of a large array runs often. Move expensive setup, such as creating a regular expression or a formatter, outside.`
  ],
  subsections: [
    {
      heading: `4.1 A callback may ignore parameters`,
      level: `intermediate`,
      paragraphs: [
        `Array.prototype.map passes three arguments: the element, the index and the array. Your callback usually takes one. TypeScript allows this, since a function that ignores extra information does no harm. The reverse is not allowed. A callback that needs more than it will get is rejected.`,
        `One classic trap sits right here. Passing parseInt directly to map compiles without complaint, since its second parameter, the radix, is a number and so is the index.`
      ],
      analogy: `A radio plays the news, the weather and the traffic report. You may listen only to the weather. You can't expect it to add the football results because you would like them.`,
      wrongCode: `function onTick(callback: (second: number) => void): void {
  callback(1);
}

onTick((second, label: string) => console.log(second, label));`,
      compilerError: `index.ts(5,8): error TS2345: Argument of type '(second: any, label: string) => void' is not assignable to parameter of type '(second: number) => void'.
index.ts(5,9): error TS7006: Parameter 'second' implicitly has an 'any' type.`,
      code: `const widths = ["10", "10", "10"];

const surprising = widths.map(parseInt);
const intended = widths.map((text) => parseInt(text, 10));

console.log(surprising);
console.log(intended);`,
      compilerResult: `No errors.`,
      output: `[ 10, NaN, 2 ]
[ 10, 10, 10 ]`,
      note: `When a library function has optional parameters, wrap it in an arrow function before passing it to map. The types cannot save you there.`
    },
    {
      heading: `4.2 Callbacks and functions that finish later`,
      level: `intermediate`,
      paragraphs: [
        `A function marked async returns a Promise, and its return type has to say so: Promise<number>, not number. The compiler unwraps the value for you at await. Forget the await and you hold a Promise where you wanted the number, which TypeScript spots as soon as you calculate with it.`,
        `forEach is a poor partner for async callbacks. It accepts them, because the void result allows it, and then waits for none of them. Use for...of with await for one after the other, or Promise.all with map for all at once.`
      ],
      analogy: `A pager in a restaurant is not your meal. It is a promise that a meal will exist. You can hold ten pagers and still be hungry.`,
      wrongCode: `async function stockOf(product: string): Promise<number> {
  return product.length * 3;
}

const spare = stockOf("lamp") - 2;`,
      compilerError: `index.ts(5,15): error TS2362: The left-hand side of an arithmetic operation must be of type 'any', 'number', 'bigint' or an enum type.`,
      code: `async function stockOf(product: string): Promise<number> {
  await Promise.resolve();
  return product.length * 3;
}

const products = ["lamp", "desk", "bookcase"];
const counts = await Promise.all(products.map((product) => stockOf(product)));
const total = counts.reduce((sum, count) => sum + count, 0);

console.log(counts, "total", total);
console.log("one item:", (await stockOf("lamp")) - 2);`,
      compilerResult: `No errors.`,
      output: `[ 12, 12, 24 ] total 48
one item: 10`,
      note: `The typescript-eslint rule no-floating-promises reports a Promise that nobody waits for. The compiler alone does not.`
    }
  ]
};
