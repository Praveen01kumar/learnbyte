import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `5. Generics, higher-order functions and async functions`,
  level: `intermediate`,
  paragraphs: [
    `So far every function had fixed types. But a function that returns the first item of a list does not care whether the list holds invoice numbers, tax codes or customer names; it only cares that what comes out is the same kind of thing that went in. A generic function expresses that with a type parameter, a placeholder written in angle brackets after the function name. The caller never has to write it, because the compiler works it out from the arguments.`,
    `Here is how inference works. For each type parameter the checker collects candidate types from the arguments that mention it. In firstOrDefault([120, 80], 0), both the array and the fallback suggest number, so T becomes number. If the candidates conflict, the first one usually wins and the second argument is reported as the error, which is why the message in the example below says that string is not assignable to number. After inference the function is instantiated with the concrete type and checked like any ordinary signature. At runtime nothing is left: type parameters are erased completely.`,
    `This topic ties four ideas together. Generic functions keep input and output types linked. Higher-order functions take or return functions, which is where the utility types Parameters and ReturnType help. Async functions return a Promise, and the retry helper shows how to write something reusable around one. Finally, TypeScript 5.0 added const type parameters, which change how literal arguments are inferred.`
  ],
  analogy: `A hotel luggage cart takes a suitcase, a trolley bag or a box of conference materials, and hands back exactly what you gave it. The cart never needs to know what is inside, only that what comes out is what went in. T is the label on the cart that says "same thing out as in".`,
  code: `function firstOrDefault<T>(items: T[], fallback: T): T {
  return items.length > 0 ? items[0] : fallback;
}

console.log(firstOrDefault([120, 80], 0), firstOrDefault([], "none"));`,
  compilerResult: `No errors. The first call infers T as number, the second infers T as string from the fallback because the empty array gives no information.`,
  emittedJs: `"use strict";
function firstOrDefault(items, fallback) {
    return items.length > 0 ? items[0] : fallback;
}
console.log(firstOrDefault([120, 80], 0), firstOrDefault([], "none"));`,
  output: `120 none`,
  wrongCode: `function firstOrDefault<T>(items: T[], fallback: T): T {
  return items.length > 0 ? items[0] : fallback;
}

firstOrDefault([120, 80], "none");`,
  compilerError: `index.ts(5,27): error TS2345: Argument of type 'string' is not assignable to parameter of type 'number'.`,
  note: `Type parameters leave no trace in the emitted JavaScript. The generic version and a hand-written untyped one compile to the same code.`,
  mistakes: [
    `Writing a type parameter that is used only once, such as function logIt<T>(value: T): void. It adds nothing a plain parameter type would not say.`,
    `Using any in the body of a generic function to "make it compile". That throws away exactly the link between input and output you were building.`,
    `Naming the parameter T everywhere without thinking. For several parameters, short descriptive names like TItem or TResult make error messages readable.`
  ],
  edgeCases: [
    `Inference from an empty array literal gives never[] in some contexts. In firstOrDefault([], "none") it is the second argument that decides T.`,
    `You can always pass type arguments explicitly, firstOrDefault<number>([], 0). Do that when inference picks something too narrow, not as a habit.`,
    `Performance note: very deep chains of generic calls, each inferring from the previous one, are one of the main things that slow the compiler down. Annotate the intermediate result when error messages get huge.`
  ],
  subsections: [
    {
      heading: `5.1 Type parameters, inference and constraints`,
      level: `intermediate`,
      paragraphs: [
        `An unconstrained type parameter could be anything, so the compiler lets you do almost nothing with a value of that type. You cannot read .length from a T, because a T might be a number. A constraint, written with extends, restricts what T can be and in return lets you use those members. The constraint says "any type, as long as it has at least this shape".`,
        `The constraint { length: number } is a structural one. It does not mention strings or arrays, just a numeric length property, so strings, arrays and a custom class with a length all qualify. The result keeps the caller's exact type: passing two strings gives back a string, passing two arrays gives back an array. That is the advantage over declaring the parameters as { length: number }, which would hand you back that bare object type and drop everything else.`,
        `If a call does not satisfy the constraint, the error names the constraint itself, as you will see below. Use constraints as narrowly as the body needs, no narrower and no broader.`
      ],
      analogy: `A courier firm will take any parcel, provided it fits through the van door. The constraint is the door's dimensions. The firm does not care about contents, but anything bigger than the door is refused at the depot.`,
      code: `function longerNote<T extends { length: number }>(a: T, b: T): T {
  return a.length >= b.length ? a : b;
}

console.log(longerNote("net 30", "due on receipt"));
console.log(longerNote([1, 2, 3], [4, 5]));`,
      compilerResult: `No errors. The first call returns string, the second number[]; the constraint only guarantees a numeric length.`,
      output: `due on receipt
[ 1, 2, 3 ]`,
      wrongCode: `function longerNote<T extends { length: number }>(a: T, b: T): T {
  return a.length >= b.length ? a : b;
}

longerNote(10, 20);`,
      compilerError: `index.ts(5,12): error TS2345: Argument of type 'number' is not assignable to parameter of type '{ length: number; }'.`,
      note: `Mixing types in one call, longerNote("abc", [1, 2]), fails too, because T must be a single type that both arguments fit.`
    },
    {
      heading: `5.2 Functions that return functions, Parameters and ReturnType`,
      level: `intermediate`,
      paragraphs: [
        `A higher-order function either accepts a function or returns one. The second kind is a factory: you give it some settings once, and it returns a specialised function. A function makeTaxer(18) that returns a function adding eighteen per cent tax is a tiny example, and the technique scales up to loggers, validators and middleware. When you chain such calls, writing f(a)(b), it is often called currying, though a strict definition is narrower.`,
        `The inner function remembers the settings through a closure, and TypeScript tracks the types of the whole thing. You will usually annotate the outer return type, because it documents the factory's contract: (amount: number) => number. The inner arrow can then drop its own annotations, since it takes its shape from that contract.`,
        `Two utility types let you derive types from existing functions instead of repeating them. Parameters<typeof fn> gives the parameter list as a tuple, and ReturnType<typeof fn> gives the result. Both need typeof, as you saw in subtopic 3.2, because fn is a value. They are handy for wrapping a function while keeping its signature in sync.`
      ],
      analogy: `A tailor takes your measurements once and makes a jacket pattern. Every jacket cut from that pattern fits you, and you do not repeat the measurements each time. makeTaxer(18) is the measuring session; the function it returns is the pattern.`,
      code: `function makeTaxer(ratePercent: number): (amount: number) => number {
  return (amount) => Math.round(amount * (1 + ratePercent / 100));
}

function applyDiscount(amount: number, percent: number, label: string): string {
  return label + ": " + (amount - (amount * percent) / 100);
}

type DiscountArgs = Parameters<typeof applyDiscount>;
type Taxer = ReturnType<typeof makeTaxer>;

const addGst = makeTaxer(18);
const sameTaxer: Taxer = addGst;
const promoArgs: DiscountArgs = [200, 10, "promo"];

console.log(addGst(1000), sameTaxer(500));
console.log(applyDiscount(...promoArgs));`,
      compilerResult: `No errors. DiscountArgs is [amount: number, percent: number, label: string] and Taxer is (amount: number) => number.`,
      output: `1180 590
promo: 180`,
      wrongCode: `function makeTaxer(ratePercent: number): (amount: number) => number {
  return (amount) => Math.round(amount * (1 + ratePercent / 100));
}

const addGst = makeTaxer(18);
addGst("1000");`,
      compilerError: `index.ts(6,8): error TS2345: Argument of type 'string' is not assignable to parameter of type 'number'.`,
      note: `Parameters and ReturnType on an overloaded function look only at the last overload signature, which is rarely the one you wanted.`
    },
    {
      heading: `5.3 Async functions, Promise<T>, Awaited and a retry helper`,
      level: `advanced`,
      paragraphs: [
        `An async function always returns a promise, so its return type is Promise<T> where T is what the body returns. If you annotate an async function with plain number, the compiler stops with TS1064, The return type of an async function or method must be the global Promise<T> type. The easy-to-miss detail is that async changes the type of the whole function, even though the return statements inside still return plain values.`,
        `A retry helper is a good exercise in generics because the helper does not care what the task produces. It takes a function that returns Promise<T>, runs it up to a certain number of times, and gives back Promise<T>. The caller gets a correctly typed result without a cast. Inside the catch block, the caught value is unknown under strict (useUnknownInCatchVariables), so narrow it with instanceof Error before reading message.`,
        `Awaited<T> is the utility type that unwraps a promise, recursively, the same way await does at runtime. Combine it with ReturnType to get the resolved value type of any async function: Awaited<ReturnType<typeof loadRate>> is number. You need it whenever you derive a type from an async function you cannot edit.`
      ],
      analogy: `Calling a flaky phone line: you dial, it drops, you dial again, up to five times, and the conversation you end up with is the same one you wanted on the first call. The retry helper is the patient person at the keypad; it does not care what the call is about.`,
      code: `async function retry<T>(task: () => Promise<T>, attempts: number): Promise<T> {
  let lastError = new Error("no attempts made");
  for (let attempt = 1; attempt <= attempts; attempt++) {
    try {
      return await task();
    } catch (err) {
      lastError = err instanceof Error ? err : new Error(String(err));
      console.log("attempt " + attempt + " failed: " + lastError.message);
    }
  }
  throw lastError;
}

let calls = 0;
async function loadRate(): Promise<number> {
  calls += 1;
  if (calls < 3) throw new Error("rate service busy");
  return 18;
}

type LoadedRate = Awaited<ReturnType<typeof loadRate>>;
retry(loadRate, 5).then((rate: LoadedRate) => console.log("rate " + rate));`,
      compilerResult: `No errors. retry(loadRate, 5) is a Promise<number>, so rate in the then callback is a number without a cast.`,
      output: `attempt 1 failed: rate service busy
attempt 2 failed: rate service busy
rate 18`,
      wrongCode: `async function loadRate(): number {
  return 18;
}`,
      compilerError: `index.ts(1,28): error TS1064: The return type of an async function or method must be the global Promise<T> type. Did you mean to write 'Promise<number>'?`,
      note: `Retrying only makes sense for work that is safe to repeat. A task that charges a card should be made idempotent before you wrap it in a retry loop.`
    },
    {
      heading: `5.4 Const type parameters, generators and NoInfer`,
      level: `advanced`,
      paragraphs: [
        `By default, when a generic function receives a literal array, the compiler widens it: ["draft", "sent", "paid"] is inferred as string[]. That loses the exact values, which hurts when the values are meant to be a fixed list of states or keys. Before TypeScript 5.0 you made callers write as const at the call site. A const type parameter, written as const T, tells the compiler to infer the literal arguments as if as const had been applied, and a readonly tuple of literal types comes out.`,
        `A const type parameter only affects arguments written directly in the call as literals. A variable that already holds string[] stays string[]. Because the inferred type is readonly, the constraint also has to allow readonly arrays; writing extends string[] would reject the readonly tuple that const produces, so use readonly string[] as the example does.`,
        `Generators have a three-part return type: Generator<Yielded, Returned, NextArg>. For a function* that yields numbers and returns nothing, you write Generator<number, void, undefined>, and most of the time inference gives you the same without writing it. One more thing is newer than the compiler this lesson was verified on. NoInfer<T> arrived in TypeScript 5.4 (course only, not usable in this site's code, which runs on a 5.0 to 5.1 compiler). It marks a parameter position as not contributing to inference, so function pickRate<T extends string>(rates: T[], fallback: NoInfer<T>) makes pickRate(["standard", "reduced"], "zero") an error instead of quietly widening T to include "zero". I checked that on the newest compiler; it does not compile on 5.0.`
      ],
      analogy: `Imagine ordering stationery. If you say "some pens, some pencils" the shop sends a mixed box and you lose track of which is which. If you hand over the exact list, written out item by item, the shop keeps it as a checklist. const T is handing over the checklist.`,
      code: `function defineSteps<const T extends readonly string[]>(steps: T): T {
  return steps;
}

const orderedSteps = defineSteps(["draft", "sent", "paid"]);
type Step = (typeof orderedSteps)[number];

const current: Step = "sent";
console.log(orderedSteps.join(" > "), current);`,
      compilerResult: `No errors. orderedSteps has the type readonly ["draft", "sent", "paid"] and Step is "draft" | "sent" | "paid". Requires TypeScript 5.0 or newer.`,
      output: `draft > sent > paid sent`,
      wrongCode: `function defineSteps<T extends readonly string[]>(steps: T): T {
  return steps;
}

const orderedSteps = defineSteps(["draft", "sent", "paid"]);
const exact: readonly ["draft", "sent", "paid"] = orderedSteps;`,
      compilerError: `index.ts(6,7): error TS2322: Type 'string[]' is not assignable to type 'readonly ["draft", "sent", "paid"]'.
  Target requires 3 element(s) but source may have fewer.`,
      note: `Before 5.0 the workaround was defineSteps(["draft", "sent", "paid"] as const). Const type parameters move that burden from every caller to the one author.`
    }
  ]
};
