import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `6. Deferred answers and recursion`,
  level: `advanced`,
  paragraphs: [
    `When the checked type still contains an open type parameter, the compiler postpones the decision. The type is then a deferred conditional type, and you can do very little with it. Assigning a value to it fails, because either branch might be chosen later. Reading from it is limited to what both branches guarantee.`,
    `A branch may also refer to the alias itself. That gives you recursion, the only kind of loop there is at the type level. Each round must work on something smaller, or the compiler stops you with an error.`,
    `Both facts lead to the same habit. Do the conditional work in type aliases, resolve it at the call site with concrete types, and keep generic function bodies simple.`
  ],
  analogy: `A sealed envelope with "yes" or "no" inside is no use for planning. You can carry it around, but not act on it until someone opens it.`,
  wrongCode: `type Fee<Plan> = Plan extends "free" ? 0 : number;

function charge<Plan extends "free" | "pro">(plan: Plan, amount: number): Fee<Plan> {
  const fee: Fee<Plan> = plan === "free" ? 0 : amount;
  return fee;
}`,
  compilerError: `index.ts(4,9): error TS2322: Type 'number' is not assignable to type 'Fee<Plan>'.`,
  code: `type Fee<Plan> = Plan extends "free" ? 0 : number;

const amounts: { [Plan in "free" | "pro"]: (amount: number) => Fee<Plan> } = {
  free: () => 0,
  pro: (amount) => amount,
};

const nothing: 0 = amounts.free(25);
const monthly: number = amounts.pro(25);
console.log(nothing, monthly);`,
  compilerResult: `No errors. Both functions sit in positions where Plan is already a literal, so Fee is resolved and no assertion is needed.`,
  output: `0 25`,
  note: `Even 0, which is valid in both branches, is rejected in the generic version. The compiler does not compare your value with the branches of a deferred type.`,
  mistakes: [
    `Declaring local variables inside a generic function with a deferred conditional type. Use the plain union inside and convert once at the return.`,
    `Recursing without making the input smaller. The error is TS2589 at the place of use, sometimes far from the alias.`
  ],
  edgeCases: [
    `Two deferred conditional types are assignable to each other only if they check the same type against the same type and their branches are related, so splitting one alias into two similar ones can cause errors.`
  ],
  subsections: [
    {
      heading: `6.1 Walk nested data recursively`,
      level: `advanced`,
      paragraphs: [
        `Unwrapping a list of lists shows the pattern. If T is an array, take the item type and ask again, otherwise you have arrived. The recursion ends at the first thing that is not an array, so its depth is the nesting depth, which stays small in practice.`,
        `The runtime version has the same structure, and it helps to write both with the same names. An assertion joins them, because the checker cannot see that they agree.`
      ],
      analogy: `To find the sweet in a gift wrapped in six layers of paper you follow one rule: if there is paper, remove it and start again.`,
      wrongCode: `type Core<T> = T extends readonly (infer Item)[] ? Core<Item> : T;

const seatPlan = [[[4, 5], [6]], [[7]]];
const seat: Core<typeof seatPlan> = [4];`,
      compilerError: `index.ts(4,7): error TS2322: Type 'number[]' is not assignable to type 'number'.`,
      code: `type Core<T> = T extends readonly (infer Item)[] ? Core<Item> : T;

function firstCore<T>(value: T): Core<T> | undefined {
  let current: unknown = value;
  while (Array.isArray(current)) {
    current = current[0];
  }
  return current as Core<T> | undefined;
}

const seatPlan = [[[4, 5], [6]], [[7]]];
const seat: number | undefined = firstCore(seatPlan);
console.log(seat, firstCore("standing room"));`,
      compilerResult: `No errors.`,
      output: `4 standing room`,
      note: `For arrays the library type FlatArray, used by Array.prototype.flat, does a similar job with a depth argument.`
    },
    {
      heading: `6.2 Tail recursion and the depth limit`,
      level: `advanced`,
      paragraphs: [
        `Ordinary recursion runs into a depth limit after a few dozen rounds. Since 4.5 there is an exception: if a branch consists of nothing but the recursive call, the compiler can loop instead of nesting, and the limit rises to 1,000 rounds.`,
        `To get there, pass the intermediate result along as an extra parameter with a default, an accumulator. Reversing a string is a good demonstration. Without the accumulator the call sits inside a template literal and every round has to wait for the next one.`
      ],
      analogy: `One clerk adds each amount to a running total and forgets the receipt. Another keeps all receipts open on the desk until the last one arrives. Guess whose desk fills up first.`,
      wrongCode: `type Mirror<S extends string> = S extends \`\${infer Head}\${infer Tail}\` ? \`\${Mirror<Tail>}\${Head}\` : S;

declare const long: Mirror<"0123456789012345678901234567890123456789012345678901234567890123456789">;`,
      compilerError: `index.ts(3,21): error TS2589: Type instantiation is excessively deep and possibly infinite.`,
      code: `type Mirror<S extends string, Done extends string = ""> =
  S extends \`\${infer Head}\${infer Tail}\` ? Mirror<Tail, \`\${Head}\${Done}\`> : Done;

function mirror<S extends string>(text: S): Mirror<S> {
  return [...text].reverse().join("") as Mirror<S>;
}

const palette: "eulb" = mirror("blue");
const long = mirror("0123456789012345678901234567890123456789012345678901234567890123456789");
console.log(palette, long.length);`,
      compilerResult: `No errors.`,
      output: `eulb 70`,
      note: `If you need more than a handful of rounds on real data, take it as a sign that the work belongs at runtime.`
    }
  ]
};
