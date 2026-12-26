import { TypeScriptExercise } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptExercise[] = [
  {
    title: `Counter with a reset`,
    task: `Define an interface Turnstile that can be called without arguments and returns the number of visitors so far, and has a method reset. Write a factory and show that two turnstiles count independently.`,
    hint: `Keep the count in a closure and combine the function and reset with Object.assign.`,
    solution: `interface Turnstile {
  (): number;
  reset(): void;
}

function createTurnstile(): Turnstile {
  let visitors = 0;
  return Object.assign(() => (visitors += 1), {
    reset: () => {
      visitors = 0;
    },
  });
}

const north = createTurnstile();
const south = createTurnstile();
north();
north();
south();
console.log(north(), south());
north.reset();
console.log(north());`,
    expectedOutput: `3 2
1`
  },
  {
    title: `An overloaded parser`,
    task: `Create a type ParseSize with two signatures: a text such as "3x4" gives a tuple of two numbers, and a number gives a square of that size as a tuple. Then add a third form with a fallback for unreadable text. Assign an implementation without an assertion.`,
    hint: `Write a function declaration with the same overloads and assign it to a const of type ParseSize.`,
    solution: `type Size = [width: number, height: number];

interface ParseSize {
  (side: number): Size;
  (text: string): Size | undefined;
  (text: string, fallback: Size): Size;
}

function parse(side: number): Size;
function parse(text: string): Size | undefined;
function parse(text: string, fallback: Size): Size;
function parse(input: string | number, fallback?: Size): Size | undefined {
  if (typeof input === "number") return [input, input];
  const match = /^(\\d+)x(\\d+)$/.exec(input);
  return match ? [Number(match[1]), Number(match[2])] : fallback;
}

const parseSize: ParseSize = parse;
console.log(parseSize(5), parseSize("3x4"), parseSize("huge"), parseSize("huge", [1, 1]));`,
    expectedOutput: `[ 5, 5 ] [ 3, 4 ] undefined [ 1, 1 ]`
  },
  {
    title: `Generic sorter with a direction`,
    task: `Write an interface Sorter with a generic call signature that takes a list and a key function and returns a sorted copy, plus a property descending that holds a second function with the same signature.`,
    hint: `The signature of descending can refer to a separate type that has only the generic call. Never sort the original array.`,
    solution: `interface SortBy {
  <Item>(items: readonly Item[], key: (item: Item) => number): Item[];
}
interface Sorter extends SortBy {
  descending: SortBy;
}

const ascending: SortBy = (items, key) => [...items].sort((a, b) => key(a) - key(b));
const sorter: Sorter = Object.assign(
  <Item>(items: readonly Item[], key: (item: Item) => number) => ascending(items, key),
  { descending: ((items, key) => ascending(items, (item) => -key(item))) as SortBy },
);

const boats = [{ name: "Tern", metres: 9 }, { name: "Gull", metres: 6 }, { name: "Swan", metres: 14 }];
console.log(sorter(boats, (boat) => boat.metres).map((boat) => boat.name));
console.log(sorter.descending(boats, (boat) => boat.metres).map((boat) => boat.name));`,
    expectedOutput: `[ 'Gull', 'Tern', 'Swan' ]
[ 'Swan', 'Tern', 'Gull' ]`
  },
  {
    title: `Chainable validator`,
    task: `Build a Validator type: calling it with a value returns a list of problems, and its method and combines it with a second validator. Create two validators for a nickname and combine them.`,
    hint: `The method and returns a new Validator, so create both with the same factory function.`,
    solution: `interface Validator<Value> {
  (value: Value): string[];
  and(other: Validator<Value>): Validator<Value>;
}

function validator<Value>(check: (value: Value) => string[]): Validator<Value> {
  return Object.assign((value: Value) => check(value), {
    and: (other: Validator<Value>) =>
      validator<Value>((value) => [...check(value), ...other(value)]),
  });
}

const longEnough = validator<string>((name) => (name.length < 3 ? ["too short"] : []));
const noSpaces = validator<string>((name) => (name.includes(" ") ? ["contains a space"] : []));
const nickname = longEnough.and(noSpaces);

console.log(nickname("Bo"), nickname("a b"), nickname(" x"));`,
    expectedOutput: `[ 'too short' ] [ 'contains a space' ] [ 'too short', 'contains a space' ]`
  }
];
