import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `5. What the compiler emits and infers`,
  level: `advanced`,
  paragraphs: [
    `It pays to know what is left at runtime. A question mark vanishes, and nothing else happens. A default stays in the code for ES2015 and later, and for ES5 it is rewritten into a test: if the parameter is void 0, assign the default. void 0 is just a safe way to write undefined.`,
    `The declaration file, which other projects see, contains neither the default nor its value. Both forms appear with a question mark. If callers should know the standard value, put it into the JSDoc comment.`,
    `One small effect concerns the length property of a function. It counts parameters before the first default. An optional parameter without a default does count, because after erasure it looks like any other. A few libraries, Express among them, look at length to decide how to call your function.`
  ],
  analogy: `The guest sees "breakfast included" on the booking. What is on the table is decided in the kitchen in the morning, and if you want to advertise the pancakes, you must write them on the booking.`,
  tsconfig: `{
  "compilerOptions": {
    "target": "ES5",
    "module": "commonjs",
    "strict": true
  }
}`,
  wrongCode: `type Greeter = (guest: string, language = "en") => string;`,
  compilerError: `index.ts(1,32): error TS2371: A parameter initializer is only allowed in a function or constructor implementation.`,
  code: `/** @param nights Number of nights, 1 when omitted. */
function breakfastPlan(guest: string, nights = 1, diet?: string): string {
  return \`\${guest}: \${nights} breakfast(s)\${diet ? ", " + diet : ""}\`;
}

function withoutDefault(guest: string, diet?: string): string {
  return guest + (diet ? " (" + diet + ")" : "");
}

console.log(breakfastPlan("Room 4"));
console.log(breakfastPlan("Room 5", 3, "vegan"));
console.log(breakfastPlan.length, withoutDefault.length);`,
  compilerResult: `No errors.`,
  emittedJs: `"use strict";
/** @param nights Number of nights, 1 when omitted. */
function breakfastPlan(guest, nights, diet) {
    if (nights === void 0) { nights = 1; }
    return "".concat(guest, ": ").concat(nights, " breakfast(s)").concat(diet ? ", " + diet : "");
}
function withoutDefault(guest, diet) {
    return guest + (diet ? " (" + diet + ")" : "");
}
console.log(breakfastPlan("Room 4"));
console.log(breakfastPlan("Room 5", 3, "vegan"));
console.log(breakfastPlan.length, withoutDefault.length);`,
  output: `Room 4: 1 breakfast(s)
Room 5: 3 breakfast(s), vegan
3 2`,
  note: `The output shows the default as an if statement in ES5. That also explains the 3: the ES5 function has three ordinary parameters. With target ES2022 the default stays in the parameter list, and the same line prints 1 and 2.`,
  mistakes: [
    `Relying on fn.length in your own code. One added default changes it silently.`,
    `Expecting the default to be visible in the published types. Consumers only see that the parameter may be omitted.`
  ],
  edgeCases: [
    `The check for undefined is as cheap as anything in the language. Don't avoid defaults for performance.`
  ],
  subsections: [
    {
      heading: `5.1 How a default shapes the inferred type`,
      level: `intermediate`,
      paragraphs: [
        `An initial value is widened like that of a let variable. unit = "kg" gives string, retries = 3 gives number. If only certain values are allowed, you have to say so with an annotation.`,
        `Two starting values deserve extra care. An empty array is inferred as never[] and an empty object as {}. Both are useless for callers, and the error shows up at the call and not in the signature.`
      ],
      analogy: `"Something like this blue one" is a fine description if any colour will do. If only the three colours in the catalogue are possible, hand over the catalogue.`,
      wrongCode: `function tagPhoto(file: string, tags = []): string {
  return \`\${file} #\${tags.join(" #")}\`;
}

tagPhoto("dune.jpg", ["beach", "sunset"]);`,
      compilerError: `index.ts(5,23): error TS2322: Type 'string' is not assignable to type 'never'.
index.ts(5,32): error TS2322: Type 'string' is not assignable to type 'never'.`,
      code: `function tagPhoto(
  file: string,
  tags: readonly string[] = [],
  visibility: "private" | "friends" | "public" = "private",
): string {
  const list = tags.length === 0 ? "no tags" : tags.map((tag) => \`#\${tag}\`).join(" ");
  return \`\${file} (\${visibility}) \${list}\`;
}

console.log(tagPhoto("dune.jpg"));
console.log(tagPhoto("dune.jpg", ["beach", "sunset"], "public"));`,
      compilerResult: `No errors.`,
      output: `dune.jpg (private) no tags
dune.jpg (public) #beach #sunset`,
      note: `If the annotation gets long, that is no reason to leave it out. Give the union a name, and the parameter list is short again.`
    },
    {
      heading: `5.2 Defaults and generics do not mix easily`,
      level: `advanced`,
      paragraphs: [
        `In a generic function the caller decides the type. A default that you choose cannot be right for all of them. If somebody calls your function with Item as string, a default of 0 would be a lie, and the compiler reports it with TS2322.`,
        `There are two honest ways out. Make the parameter optional and return the possible undefined, or use two overloads so that the result includes undefined only when no fallback is given.`
      ],
      analogy: `A vending machine that sells anything cannot promise a spare "in case it is empty". A spare what? Ask the customer to bring the spare.`,
      wrongCode: `function pick<Item>(items: readonly Item[], index: number, fallback: Item = 0): Item {
  return items[index] ?? fallback;
}`,
      compilerError: `index.ts(1,60): error TS2322: Type 'number' is not assignable to type 'Item'.
  'Item' could be instantiated with an arbitrary type which could be unrelated to 'number'.`,
      code: `function pick<Item>(items: readonly Item[], index: number): Item | undefined;
function pick<Item>(items: readonly Item[], index: number, fallback: Item): Item;
function pick<Item>(items: readonly Item[], index: number, fallback?: Item): Item | undefined {
  return index < items.length ? items[index] : fallback;
}

const lanes = ["left", "middle"];
console.log(pick(lanes, 1)?.toUpperCase());
console.log(pick(lanes, 5));
console.log(pick(lanes, 5, "closed").toUpperCase());`,
      compilerResult: `No errors.`,
      output: `MIDDLE
undefined
CLOSED`,
      note: `The third call needs no question mark before toUpperCase. The overload tells the compiler that a fallback rules out undefined.`
    }
  ]
};
