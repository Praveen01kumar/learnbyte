import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `4. Generic call signatures: type parameter placement`,
  level: `intermediate`,
  paragraphs: [
    `Generic callables come in two forms that look alike and behave differently. In interface Picker<T> { (items: T[]): T } the parameter belongs to the type. Whoever writes the type name chooses T, and the function then works for that T only. In interface Picker { <T>(items: T[]): T } it belongs to the signature. The function works for every T, and each call chooses anew.`,
    `Which one is right depends on who should decide. A comparator for products is made for one type, so the parameter sits on the interface. A helper that returns the last element of any list must cope with everything, so the parameter sits on the call.`,
    `A generic signature demands more from the implementer. The function must not assume anything about T, and a function written for strings is refused.`
  ],
  analogy: `A key cut for your front door and a master key are both keys. The first was fitted to one lock when it was made. The second meets a new lock every time and has to work there.`,
  wrongCode: `interface PickLast {
  <Item>(items: Item[]): Item | undefined;
}

const lastWord: PickLast = (items: string[]) => items[items.length - 1];`,
  compilerError: `index.ts(5,7): error TS2322: Type '(items: string[]) => string' is not assignable to type 'PickLast'.
  Types of parameters 'items' and 'items' are incompatible.
    Type 'Item[]' is not assignable to type 'string[]'.
      Type 'Item' is not assignable to type 'string'.`,
  code: `interface PickLast {
  <Item>(items: Item[]): Item | undefined;
}
interface PickFrom<Item> {
  (items: Item[]): Item | undefined;
}

const last: PickLast = (items) => items[items.length - 1];
const longestWord: PickFrom<string> = (words) =>
  words.reduce((best, word) => (word.length > best.length ? word : best), "");

console.log(last([3, 8, 5]), last(["reed", "willow"]));
console.log(longestWord(["reed", "willow", "ash"]));

const pickers: PickFrom<string>[] = [last, longestWord];
console.log(pickers.map((pick) => pick(["oar", "rudder", "sail"])));`,
  compilerResult: `No errors.`,
  output: `5 willow
willow
[ 'sail', 'rudder' ]`,
  note: `The general function fits where the special one is expected, as the pickers array shows. The reverse direction is the error in the wrong version.`,
  mistakes: [
    `Putting T on the interface and then adding a type argument everywhere, although each call could infer it.`,
    `Putting T on the signature when it appears only once in it. A type parameter that connects nothing is noise.`
  ],
  edgeCases: [
    `An interface with its own type parameter cannot be written without an argument. PickFrom alone gives TS2314.`
  ],
  subsections: [
    {
      heading: `4.1 Combining generic signature and properties`,
      level: `advanced`,
      paragraphs: [
        `Real tools often mix both: a generic call plus a few settings. The type parameter then applies to the one signature, and the properties stay independent of it. This is how a logging helper that passes values through can be typed.`,
        `Passing a value through unchanged is a handy pattern, because you can insert the call in the middle of an expression without restructuring anything.`
      ],
      analogy: `A customs officer with a stamp looks at each parcel and hands you back the same parcel. What is in it does not matter to him, and the counter on his desk goes up by one.`,
      wrongCode: `interface Tap {
  <Value>(label: string, value: Value): Value;
  count: number;
}

declare const tap: Tap;
const width: string = tap("width", 40);`,
      compilerError: `index.ts(7,7): error TS2322: Type 'number' is not assignable to type 'string'.`,
      code: `interface Tap {
  <Value>(label: string, value: Value): Value;
  count: number;
}

function createTap(): Tap {
  const tap = <Value>(label: string, value: Value): Value => {
    tap.count += 1;
    console.log(\`#\${tap.count} \${label}:\`, value);
    return value;
  };
  tap.count = 0;
  return tap;
}

const tap = createTap();
const area = tap("width", 40) * tap("height", 25);
console.log(area, tap.count);`,
      compilerResult: `No errors.`,
      output: `#1 width: 40
#2 height: 25
1000 2`,
      note: `tap.count is number both in the function's inferred type and in the interface. No assertion appears anywhere in this example.`
    },
    {
      heading: `4.2 Type predicates and assertions as signatures`,
      level: `advanced`,
      paragraphs: [
        `A call signature can end with value is Something or asserts value is Something. That lets you pass checking functions around, and store them in objects, without losing their narrowing effect.`,
        `For assertion signatures there is a special rule. The variable you call must have an explicit type annotation, otherwise you get TS2775. An interface with the call signature is a convenient annotation to use.`
      ],
      analogy: `It is one thing that a colleague has checked the ladder. It is another that he wrote "checked" on it. Only the label helps the next person who climbs up.`,
      wrongCode: `const assertPositive = (value: number | string): asserts value is number => {
  if (typeof value !== "number" || value <= 0) throw new Error("not positive");
};

declare const input: number | string;
assertPositive(input);
console.log(input.toFixed(1));`,
      compilerError: `index.ts(6,1): error TS2775: Assertions require every name in the call target to be declared with an explicit type annotation.
index.ts(7,19): error TS2339: Property 'toFixed' does not exist on type 'string | number'.
  Property 'toFixed' does not exist on type 'string'.`,
      code: `interface AssertPositive {
  (value: number | string): asserts value is number;
  message: string;
}

const assertPositive: AssertPositive = Object.assign(
  (value: number | string): asserts value is number => {
    if (typeof value !== "number" || value <= 0) throw new Error(assertPositive.message);
  },
  { message: "expected a positive number" },
);

function half(input: number | string): string {
  assertPositive(input);
  return (input / 2).toFixed(1);
}

console.log(half(7));
try {
  half("seven");
} catch (error) {
  console.log(error instanceof Error ? error.message : "failed");
}`,
      compilerResult: `No errors.`,
      output: `3.5
expected a positive number`,
      note: `TS2775 sounds cryptic. It wants a declared type for the name you call, so that control flow analysis can work before inference has finished.`
    }
  ]
};
