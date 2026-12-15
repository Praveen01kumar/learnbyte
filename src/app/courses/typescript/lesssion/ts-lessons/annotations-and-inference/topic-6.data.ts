import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `6. Advanced inference: generics, assertions and the limits of the checker`,
  level: `advanced`,
  paragraphs: [
    `Generic functions bring inference to its most useful form. When a function declares a type parameter, such as function firstOf<T>(items: T[]): T | undefined, you never write T at the call site. The checker looks at the arguments, collects candidates for T, and picks the one that fits. Pass an array of strings and T becomes string; pass an array of numbers and it becomes number. One definition then gives each caller a precisely typed result. If several arguments mention T and disagree, the checker tries to unify them into a union, and when that fails it reports the argument that does not fit.`,
    `The process has an order. Arguments that need no context, such as plain values, are examined first and give T its candidates. Arguments that are context-sensitive, such as arrow functions with unannotated parameters, are put off until T has been fixed from the others. That is how numbers.map(n => String(n)) can work out both the parameter type and the result type in one pass. It also explains the limits. When inference has no candidates, or the answer depends on itself, or the types grow past a reasonable size, the checker stops and either reports an error or uses any. Then you intervene with an annotation, an explicit type argument such as firstOf<string>([]), or an assertion.`,
    `Assertions are the manual override, and they pair badly with strictNullChecks if used carelessly. The return type T | undefined in firstOf is the compiler telling you that an empty array has no first element. You can handle that honestly with a check, or you can silence it with an exclamation mark, which says "trust me, it is not undefined". The second option moves the failure from the compiler to the user's browser. This topic shows each override and where it goes wrong, so you can pick the right one and know what it costs.`
  ],
  analogy: `A good translator can usually work out the topic of a sentence from the words around it. When the sentence is ambiguous they ask for a hint, and when they are overruled by the client who insists on a particular wording, the translator writes it down as asked and the resulting mistake belongs to whoever gave the instruction.`,
  wrongCode: `function firstOf<T>(items: T[]): T | undefined {
  return items[0];
}

const firstDrink = firstOf(['latte', 'mocha']);
console.log(firstDrink.toUpperCase());`,
  compilerError: `index.ts(6,13): error TS18048: 'firstDrink' is possibly 'undefined'.`,
  code: `function firstOf<T>(items: T[]): T | undefined {
  return items[0];
}

const firstDrink = firstOf(['latte', 'mocha']);
const firstQty = firstOf([2, 3]);

console.log(firstDrink?.toUpperCase(), (firstQty ?? 0) + 1);`,
  compilerResult: `No errors. T is inferred as string for the first call and number for the second, so the results are string | undefined and number | undefined.`,
  output: `LATTE 3`,
  note: `Optional chaining and the nullish coalescing operator are the honest ways to deal with a | undefined result. Both are plain JavaScript and survive compilation as written when the target is ES2020 or later.`,
  mistakes: [
    `Silencing a possibly-undefined error with an exclamation mark instead of handling the empty case. The crash then happens at runtime, in front of a user.`,
    `Using as to make an error disappear. The assertion changes what the compiler believes, not what the data is.`,
    `Giving an explicit type argument that disagrees with the arguments (firstOf<number>(['a'])) and then being surprised by the error. If inference already picks the right type, leave it alone.`,
    `Expecting inference to see inside values that arrive as any, such as the result of JSON.parse. The checker cannot infer a type from something that has none.`
  ],
  edgeCases: [
    `With strictNullChecks switched off, T | undefined collapses to T and the exclamation mark does nothing at all. That is one more reason to keep the strict flag on.`,
    `ReturnType on an overloaded function reads the last declared signature only. If the last overload is the most general, the type you get may be narrower or wider than the one a caller sees.`,
    `A union of function types can be called only with arguments that satisfy every member, so the parameter types intersect. string and number intersect to never, and the call fails.`,
    `Performance: inferred types are recomputed whenever the checker needs them, and a huge inferred type can become the slowest part of a build. The compiler reports TS7056 when an inferred type is too large to write out and TS2589 when instantiation looks infinite. Run tsc --extendedDiagnostics to see how long checking takes, and tsc --generateTrace to find the culprit.`,
    `TypeScript 5.5 (course only, not usable in this site's code) infers type predicates, so fees.filter(fee => fee !== undefined) narrows to number[] without a hand-written guard. On 5.0 the result is still (number | undefined)[].`
  ],
  subsections: [
    {
      heading: `6.1 Type assertions: as, angle brackets, double assertions and the non-null operator`,
      level: `advanced`,
      paragraphs: [
        `An assertion tells the compiler to use the type you name instead of the one it computed. The usual spelling is expression as Type. The older angle-bracket form <Type>expression means exactly the same, but it clashes with JSX and so cannot be used in .tsx files, which is why most teams standardise on as. The compiler allows an assertion only when one type is assignable to the other (they "sufficiently overlap"). Otherwise you get TS2352.`,
        `When you are certain, and the types do not overlap, you can go through unknown with a double assertion. It works, and it is as dangerous as it looks, because nothing at all connects the two types any more. The non-null assertion operator (a trailing exclamation mark) is a smaller version of the same thing: it removes null and undefined from a type without checking anything. All of these compile away completely. The program below shows the damage: rating claims to be a number but is the string '4', so rating + 1 glues two strings together.`
      ],
      analogy: `Telling a hotel receptionist "I am the manager, give me the master key" may work if they do not check. The key opens the doors regardless of who you are, and when the real manager turns up the receptionist is the one who gets the questions.`,
      wrongCode: `const quote = { fee: 4 } as { fee: string };
console.log(quote.fee);`,
      compilerError: `index.ts(1,15): error TS2352: Conversion of type '{ fee: number; }' to type '{ fee: string; }' may be a mistake because neither type sufficiently overlaps with the other. If this was intentional, convert the expression to 'unknown' first.
  Types of property 'fee' are incompatible.
    Type 'number' is not comparable to type 'string'.`,
      code: `const stock = new Map<string, number>([['oat milk', 12]]);

const oat = stock.get('oat milk')!;
const sameOat = <number>oat;
// unknown appears here only as a stepping stone; the any/unknown lesson covers it properly
const rating = '4' as unknown as number;

console.log(oat + 1, sameOat, typeof rating, rating + 1);`,
      compilerResult: `No errors, which is the problem: the compiler believes rating is a number while the output below proves it is a string.`,
      emittedJs: `const stock = new Map([['oat milk', 12]]);
const oat = stock.get('oat milk');
const sameOat = oat;
// unknown appears here only as a stepping stone; the any/unknown lesson covers it properly
const rating = '4';
console.log(oat + 1, sameOat, typeof rating, rating + 1);`,
      output: `13 12 string 41`,
      note: `stock.get('chai')! would compile just as happily and then produce undefined. Every assertion is a promise you make to the compiler. Break it and you get the bug back.`
    },
    {
      heading: `6.2 Definite assignment assertions and strictPropertyInitialization`,
      level: `advanced`,
      paragraphs: [
        `Under strict mode, a class property with no initialiser must be assigned in the constructor, otherwise the compiler stops you with TS2564. That makes sense for most code, but not for fields that a framework or an init method fills in a moment later. For those you write an exclamation mark between the property name and the colon: total!: number. It is called a definite assignment assertion, and it tells the compiler "I will assign this before anybody reads it, leave me alone".`,
        `The same operator works on a local variable (let cartId!: string;), though that is much rarer. Remember what it is: another unchecked promise. If nothing ever assigns the field, reading it gives you undefined with a number type. There is also an emit detail. With a modern target such as ES2022, class fields are part of the language, so the compiler writes the declaration as a real field (total;) and it starts out as undefined. If you had relied on the old behaviour, where an uninitialised declaration vanished, check the useDefineForClassFields setting.`
      ],
      analogy: `A chef writes "sauce supplied by the sous chef before service" on the recipe, and the head chef lets it through the checks. If the sous chef is off sick, the dish still goes out with a hole where the sauce should be.`,
      tsconfig: `{
  "compilerOptions": {
    "target": "ES2022",
    "strict": true,
    "useDefineForClassFields": true
  }
}`,
      wrongCode: `class Receipt {
  total: number;

  load(prices: number[]): void {
    this.total = prices.reduce((sum, price) => sum + price, 0);
  }
}`,
      compilerError: `index.ts(2,3): error TS2564: Property 'total' has no initializer and is not definitely assigned in the constructor.`,
      code: `class Receipt {
  total!: number;
  lines: string[] = [];

  load(prices: number[]): void {
    this.total = prices.reduce((sum, price) => sum + price, 0);
    this.lines = prices.map(price => price.toFixed(2));
  }
}

const receipt = new Receipt();
receipt.load([3, 4.5]);
console.log(receipt.total, receipt.lines);`,
      compilerResult: `No errors. The field is declared with a definite assignment assertion and load() fills it in before it is read.`,
      emittedJs: `class Receipt {
    total;
    lines = [];
    load(prices) {
        this.total = prices.reduce((sum, price) => sum + price, 0);
        this.lines = prices.map(price => price.toFixed(2));
    }
}
const receipt = new Receipt();
receipt.load([3, 4.5]);
console.log(receipt.total, receipt.lines);`,
      output: `7.5 [ '3.00', '4.50' ]`,
      note: `Prefer giving the field a value (total = 0) when a sensible default exists. Reach for the exclamation mark only when initialisation really must happen later.`
    },
    {
      heading: `6.3 Reusing inferred types: typeof, ReturnType and const type parameters`,
      level: `advanced`,
      paragraphs: [
        `Sometimes the best definition of a type is a value you already have. The typeof operator in a type position reads the type of a value: type CartShape = typeof defaultCart. You write the shape once, as data, and the type follows it. ReturnType<typeof buildReceipt> does the same for a function's result, and it is the neat answer to "what does this function give back?" when the function's return type is inferred. Note the typeof in there: ReturnType expects a type, and a function name on its own is a value.`,
        `Generic inference has a refinement from TypeScript 5.0, the const type parameter. A signature such as <const T extends readonly string[]> tells the checker to infer T as if the argument had been written with as const, so a literal array argument is read as a readonly tuple of literal strings. The caller no longer needs to remember to add as const. This site's package.json pins TypeScript to ~5.0.2, so the feature is usable in the site's own code. Related newer features are covered in the edge cases of this topic and in the interview section.`
      ],
      analogy: `Instead of retyping the dimensions of a window every time you order curtains, you point at the measuring tape on the frame and say "that size". The measurement stays in one place, and if the window gets replaced, every order follows.`,
      wrongCode: `function buildReceipt(total: number) {
  return { total, label: 'paid ' + total.toFixed(2) };
}

type ReceiptShape = ReturnType<buildReceipt>;`,
      compilerError: `index.ts(5,32): error TS2749: 'buildReceipt' refers to a value, but is being used as a type here. Did you mean 'typeof buildReceipt'?`,
      code: `const defaultCart = { items: ['mug'], shipping: 4.5 };
type CartShape = typeof defaultCart;

function buildReceipt(total: number) {
  return { total, label: 'paid ' + total.toFixed(2) };
}
type ReceiptShape = ReturnType<typeof buildReceipt>;

function pickTags<const T extends readonly string[]>(tags: T): T {
  return tags;
}

const copy: CartShape = { items: ['cup'], shipping: 3 };
const receipt: ReceiptShape = buildReceipt(copy.shipping);
const tags = pickTags(['hot', 'iced']);

console.log(copy.items.length, receipt.label, tags[1]);`,
      compilerResult: `No errors. CartShape is { items: string[]; shipping: number; }, ReceiptShape is { total: number; label: string; } and tags is readonly ["hot", "iced"] (const type parameter, TypeScript 5.0).`,
      output: `1 paid 3.00 iced`,
      note: `Keep the typeof alias next to the value it describes. If you rename or move the value, the compiler walks you straight to every alias that depended on it.`
    },
    {
      heading: `6.4 Where inference gives up: circular references, TS7022 and cost`,
      level: `advanced`,
      paragraphs: [
        `Inference stops when the answer depends on itself. Take a const whose initialiser calls a function, where the function's own inferred return type depends on that const. To type the const the checker needs the function's return type, and to type the return it needs the const. It cannot pick a starting point, so it reports TS7022 on the variable and TS7023 on the function. Nothing is wrong with the logic of the program, only with the fact that no annotation anywhere breaks the circle.`,
        `The cure is always the same: write one annotation somewhere on the loop, typically the return type of the function, since that is the cheapest place. The loop disappears and everything else is inferred again. A related cost is size. A deeply nested inferred object, such as the result of a long chain of transformations, can exceed the checker's printing limits and give TS7056. Annotating the large, exported types in a library also saves the compiler from recomputing them on every edit and makes declaration files smaller and clearer to read.`
      ],
      analogy: `Two people each say "I will leave when the other one leaves". Both are perfectly polite and neither can ever start. The moment one of them says "I am going at five regardless", the whole arrangement unlocks.`,
      wrongCode: `const feeCap = capFee(10);

function capFee(km: number) {
  if (km > 100) return feeCap;
  return km * 0.5;
}`,
      compilerError: `index.ts(1,7): error TS7022: 'feeCap' implicitly has type 'any' because it does not have a type annotation and is referenced directly or indirectly in its own initializer.
index.ts(3,10): error TS7023: 'capFee' implicitly has return type 'any' because it does not have a return type annotation and is referenced directly or indirectly in one of its return expressions.`,
      code: `const feeCap = capFee(10);

function capFee(km: number): number {
  if (km > 100) return feeCap;
  return km * 0.5;
}

console.log(feeCap, capFee(500));`,
      compilerResult: `No errors. The return annotation on capFee cuts the loop, and feeCap is then inferred as number.`,
      output: `5 5`,
      note: `TypeScript 5.4 (course only, not usable in this site's code) added NoInfer<T> to stop a parameter from contributing to inference. The interview section shows it in a short tagged snippet.`
    }
  ]
};
