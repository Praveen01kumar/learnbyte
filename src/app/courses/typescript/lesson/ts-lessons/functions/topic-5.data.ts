import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `5. Functions that return functions`,
  level: `intermediate`,
  paragraphs: [
    `A function can create another function and give it back. The inner one keeps access to the variables of the outer one, which is a neat way to fix some information now and supply the rest later. You configure once and use the result many times.`,
    `The types follow the same path. The return type of the outer function is itself a function type, and the compiler checks both levels. Reading (rate: number) => (cents: number) => number gets easier if you go from left to right: give me a rate, and I will give you a function from cents to number.`
  ],
  analogy: `Setting the combination of a suitcase lock once gives you a lock that everybody can use with those three digits. You do not set it again each time you travel.`,
  wrongCode: `function vatCalculator(rate: number): (cents: number) => number {
  return (cents) => Math.round(cents * rate);
}

const vat: number = vatCalculator(0.2);`,
  compilerError: `index.ts(5,21): error TS2322: Type '(cents: number) => number' is not assignable to type 'number'.`,
  code: `function vatCalculator(rate: number): (cents: number) => number {
  return (cents) => Math.round(cents * (1 + rate));
}

const withVat = vatCalculator(0.2);
const withReducedVat = vatCalculator(0.05);

console.log([999, 2500].map(withVat));
console.log([999, 2500].map(withReducedVat));
console.log(vatCalculator(0.1)(1000));`,
  compilerResult: `No errors.`,
  output: `[ 1199, 3000 ]
[ 1049, 2625 ]
1100`,
  note: `Calling both levels at once, as in the last line, is legal. If you find yourself doing it always, the function wants two ordinary parameters.`,
  mistakes: [
    `Nesting three or four levels because it looks clever. Every caller pays for it when reading.`,
    `Leaving out the return type of the outer function in a shared module. Hovering then shows whatever the current body implies, not what you meant to promise.`
  ],
  edgeCases: [
    `Each call to the outer function creates a new inner function. In code that compares functions by identity, such as removing an event listener, keep the one you registered.`
  ],
  subsections: [
    {
      heading: `5.1 Combining small functions`,
      level: `intermediate`,
      paragraphs: [
        `When several functions have the same input and output type, you can run them in sequence. An array of such functions is a pipeline, and reduce sends a value through it. New steps are added to the list without touching the existing ones.`,
        `With mixed types it becomes harder to express. For those cases plain intermediate variables usually beat a clever helper.`
      ],
      analogy: `At a car wash each station does one thing and passes on a car. The order can be changed and a station can be added because they all accept a car and return a car.`,
      code: `type TextStep = (text: string) => string;

const trimEnds: TextStep = (text) => text.trim();
const collapseSpaces: TextStep = (text) => text.replace(/\\s+/g, " ");
const capitalise: TextStep = (text) => text.charAt(0).toUpperCase() + text.slice(1);

function pipeline(...steps: TextStep[]): TextStep {
  return (text) => steps.reduce((current, step) => step(current), text);
}

const cleanTitle = pipeline(trimEnds, collapseSpaces, capitalise);
console.log(\`[\${cleanTitle("   the   quiet harbour ")}]\`);
console.log(\`[\${pipeline()("unchanged")}]\`);`,
      compilerResult: `No errors.`,
      output: `[The quiet harbour]
[unchanged]`,
      note: `Test pipelines with an empty list of steps. A good one hands the input back unchanged, as the last line shows.`
    },
    {
      heading: `5.2 State that belongs to a function`,
      level: `advanced`,
      paragraphs: [
        `A variable in the outer function survives between calls of the inner one, and nobody else can reach it. That gives you private state without a class. Limiting how often something runs, counting calls and caching results are typical uses.`,
        `Once there are more than two or three operations on the same state, a class is easier to follow. Until then the closure is less ceremony.`
      ],
      analogy: `The barman remembers how many you have had. You cannot see the tally, you cannot edit it, and he uses it to decide about the next one.`,
      wrongCode: `function allowTimes(limit: number): () => boolean {
  let used = 0;
  return () => ++used <= limit;
}

const mayRetry = allowTimes(2);
console.log(mayRetry.used);`,
      compilerError: `index.ts(7,22): error TS2339: Property 'used' does not exist on type '() => boolean'.`,
      code: `function allowTimes(limit: number): () => boolean {
  let used = 0;
  return () => {
    used += 1;
    return used <= limit;
  };
}

const mayRetry = allowTimes(2);
let attempts = 0;
while (mayRetry()) {
  attempts += 1;
  console.log(\`attempt \${attempts}\`);
}
console.log("another limiter starts fresh:", allowTimes(1)());`,
      compilerResult: `No errors.`,
      output: `attempt 1
attempt 2
another limiter starts fresh: true`,
      note: `State hidden in a closure is hard to inspect in a debugger or a test. Return a second function that reports it when you need to know.`
    }
  ]
};
