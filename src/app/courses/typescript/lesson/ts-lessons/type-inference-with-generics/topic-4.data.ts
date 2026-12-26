import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `4. The order in which callbacks are typed`,
  level: `advanced`,
  paragraphs: [
    `A callback like (stop) => stop.name poses a problem. Its return type depends on the type of stop, which is only known once T is settled. Such a function is called context sensitive, because it has parameters without annotations.`,
    `The compiler therefore works in two rounds. In the first it uses all arguments that need no context: plain values, annotated functions, functions without parameters. In the second it takes the context-sensitive ones from left to right. Before each, it fixes the type parameters needed for the callback's parameters, types them, checks the body and gains new candidates from the return type.`,
    `Fixed means fixed. Once T has been handed to a callback parameter, later evidence no longer changes it. If there was no candidate at that moment, it is unknown for good.`
  ],
  analogy: `In a relay the second runner can only start with the baton. If he is standing on the track before the first one, he can wave as much as he likes: he has nothing in his hand.`,
  wrongCode: `function produceAndUse<Value>(use: (value: Value) => void, produce: (seed: number) => Value): void {
  use(produce(7));
}

produceAndUse((text) => console.log(text.length), (seed) => \`seed \${seed}\`);`,
  compilerError: `index.ts(5,37): error TS18046: 'text' is of type 'unknown'.`,
  code: `function produceAndUse<Value>(produce: (seed: number) => Value, use: (value: Value) => void): void {
  use(produce(7));
}

produceAndUse(
  (seed) => \`seed \${seed}\`,
  (text) => console.log(text.length),
);
produceAndUse(
  (seed) => Array.from({ length: seed }, (_, i) => i * i),
  (squares) => console.log(squares.at(-1)),
);`,
  compilerResult: `No errors.`,
  output: `6
36`,
  note: `Only the parameter order changed. Design signatures so that producers stand before consumers, and callers never have to annotate.`,
  mistakes: [
    `Annotating the consumer's parameter to repair the call. It works, but every caller has to do it.`,
    `Adding an unused parameter to a producer. A function without parameters is evaluated in the first round, one with an untyped parameter in the second.`
  ],
  edgeCases: [
    `A callback with annotated parameters counts as evidence in the first round, even if it is the last argument.`
  ],
  subsections: [
    {
      heading: `4.1 Functions inside an object literal`,
      level: `intermediate`,
      paragraphs: [
        `Until version 4.6, an object with several callbacks was treated as one unit. If one of them was context sensitive, the whole object waited, and properties could not learn from each other. Since 4.7 the compiler goes through the members of the literal from left to right, just like arguments.`,
        `The order of the properties in the literal thus became relevant. Write the property that produces the type before the one that uses it. A library's documentation usually shows this order, now you know why.`
      ],
      analogy: `In a recipe "strain the stock" must come after "boil the bones". The list of ingredients may be shuffled, the steps may not.`,
      wrongCode: `interface Job<Result> {
  run: (attempt: number) => Result;
  done: (result: Result) => void;
}

function schedule<Result>(job: Job<Result>): void {
  job.done(job.run(1));
}

schedule({
  done: (result) => console.log(result.toFixed(1)),
  run: (attempt) => attempt * 2.5,
});`,
      compilerError: `index.ts(11,33): error TS18046: 'result' is of type 'unknown'.`,
      code: `interface Job<Result> {
  run: (attempt: number) => Result;
  done: (result: Result) => void;
}

function schedule<Result>(job: Job<Result>): void {
  job.done(job.run(1));
}

schedule({
  run: (attempt) => attempt * 2.5,
  done: (result) => console.log(result.toFixed(1)),
});
schedule({
  run: () => ["sweep", "mop"],
  done: (tasks) => console.log(tasks.join(" then ")),
});`,
      compilerResult: `No errors.`,
      output: `2.5
sweep then mop`,
      note: `If your team sorts object keys alphabetically with a linter, this rule can break such calls: done comes before run.`
    },
    {
      heading: `4.2 Starting values that are too narrow`,
      level: `intermediate`,
      paragraphs: [
        `A second trap concerns accumulators. In fold([1, 2], [], ...) the starting value [] fixes the type of the result to never[] before the callback is examined. Whatever the callback then returns does not fit.`,
        `The cure is to give the starting value a type. That can be an annotated variable or the explicit type argument. Assertions like [] as string[] do the job as well, and are harmless for an empty array.`
      ],
      analogy: `If you turn up for potato picking with an egg cup, the fault lies not with the potatoes.`,
      wrongCode: `function foldAll<Item, Result>(items: Item[], start: Result, step: (result: Result, item: Item) => Result): Result {
  let result = start;
  for (const item of items) result = step(result, item);
  return result;
}

foldAll([3, 8, 5], [], (big, frames) => (frames > 4 ? [...big, frames] : big));`,
      compilerError: `index.ts(7,41): error TS2322: Type 'number[]' is not assignable to type 'never[]'.
  Type 'number' is not assignable to type 'never'.`,
      code: `function foldAll<Item, Result>(items: Item[], start: Result, step: (result: Result, item: Item) => Result): Result {
  let result = start;
  for (const item of items) result = step(result, item);
  return result;
}

const none: number[] = [];
const bigHives = foldAll([3, 8, 5], none, (big, frames) => (frames > 4 ? [...big, frames] : big));

console.log(bigHives);
console.log(foldAll(["a", "bb"], 0, (length, text) => length + text.length));`,
      compilerResult: `No errors.`,
      output: `[ 8, 5 ]
3`,
      note: `The built-in reduce behaves in the same way. If you see "is not assignable to type 'never'" near a reduce, check the starting value first.`
    }
  ]
};
