import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `2. What the compiler does with your file`,
  level: `beginner`,
  paragraphs: [
    `Running tsc does two separate jobs. It checks the program and reports problems, and it writes JavaScript. People mix these up because one command does both. They are independent enough that, with default settings, tsc still writes the .js file when it found errors.`,
    `Writing the JavaScript is mostly deletion. Annotations, interfaces and type aliases are removed, and what remains is the code you typed. This is called type erasure. If your target is an older JavaScript version, newer syntax is also rewritten into older equivalents, but no type information sneaks into the output.`,
    `Erasure explains a lot of TypeScript's design. It is why adding types costs nothing at runtime, and why you cannot ask at runtime "is this value a Parcel?" when Parcel is an interface. There is no Parcel anymore.`
  ],
  analogy: `Scaffolding goes up around a house, tells the builders where everything belongs, and is taken away before anyone moves in. The people living there never see it, and they cannot hang a picture on it either.`,
  diagram: `parcel.ts --> parse --> check types --> diagnostics (errors you read)
                 |
                 +----> erase types --> parcel.js (code Node runs)`,
  code: `interface Parcel {
  code: string;
  grams: number;
}

type Zone = "local" | "abroad";

function stamp(parcel: Parcel, zone: Zone): string {
  const price: number = zone === "local" ? 3 : 9;
  return parcel.code + ":" + price;
}

console.log(stamp({ code: "PX-1", grams: 420 }, "abroad"));`,
  compilerResult: `No errors.`,
  emittedJs: `function stamp(parcel, zone) {
    const price = zone === "local" ? 3 : 9;
    return parcel.code + ":" + price;
}
console.log(stamp({ code: "PX-1", grams: 420 }, "abroad"));`,
  output: `PX-1:9`,
  note: `Compare the two versions line by line once. The interface and the Zone alias leave nothing behind, and the function body is what you typed.`,
  mistakes: [
    `Shipping the output of a failed compile because the .js files were there. Turn on noEmitOnError if you want tsc to refuse.`,
    `Blaming types for slow code. They are gone before the program starts. Slow builds are a real thing, slow execution because of annotations is not.`
  ],
  edgeCases: [
    `A few TypeScript features do produce code: enums, namespaces with values, parameter properties and decorators. They are exceptions, and each has its own lesson.`
  ],
  subsections: [
    {
      heading: `2.1 Interfaces cannot be checked at runtime`,
      level: `beginner`,
      paragraphs: [
        `The first wall most people hit is writing value instanceof SomeInterface. The operator instanceof is JavaScript, it needs a real constructor function on its right side, and an interface has been erased by then. The compiler catches it with TS2693 and says the name only refers to a type.`,
        `What you do instead is test something that exists in JavaScript: a property, the result of typeof, or a class you defined. TypeScript understands these tests and narrows the type inside the branch.`
      ],
      analogy: `You cannot ask a cake which recipe card it came from. You can cut it and see whether there are cherries inside.`,
      wrongCode: `interface Coupon {
  percent: number;
}

function describe(offer: Coupon | string): string {
  return offer instanceof Coupon ? "coupon" : "text";
}`,
      compilerError: `index.ts(6,27): error TS2693: 'Coupon' only refers to a type, but is being used as a value here.`,
      code: `interface Coupon {
  percent: number;
}

function describe(offer: Coupon | string): string {
  if (typeof offer === "string") {
    return "code " + offer.toUpperCase();
  }
  return offer.percent + "% off";
}

console.log(describe("spring"));
console.log(describe({ percent: 15 }));`,
      compilerResult: `No errors.`,
      output: `code SPRING
15% off`,
      note: `A class is both a type and a runtime value, so instanceof works for classes. That is a reason to use a class, but only when you need the check.`
    },
    {
      heading: `2.2 Same source, older target`,
      level: `intermediate`,
      paragraphs: [
        `The target option picks which JavaScript version comes out. With ES2022 your code passes through nearly untouched. With ES5 the compiler rewrites arrow functions, const, template strings and more. Behaviour stays the same, the text does not.`,
        `Notice what the option does not do. It rewrites syntax, it does not add missing library functions. If the old environment lacks Array.prototype.includes, no target setting will invent it.`
      ],
      analogy: `Translating a recipe from metric to cups changes how it reads, not how the soup tastes. And a translation will not stock your kitchen with a pan you do not own.`,
      tsconfig: `{
  "compilerOptions": {
    "target": "ES5",
    "module": "commonjs",
    "strict": true
  }
}`,
      code: `const laps = [62, 58, 60];
const report = laps.map((seconds, index) => \`lap \${index + 1}: \${seconds}s\`);
console.log(report.join(", "));`,
      compilerResult: `No errors.`,
      emittedJs: `"use strict";
var laps = [62, 58, 60];
var report = laps.map(function (seconds, index) { return "lap ".concat(index + 1, ": ").concat(seconds, "s"); });
console.log(report.join(", "));`,
      output: `lap 1: 62s, lap 2: 58s, lap 3: 60s`,
      note: `Pick the newest target your runtime supports. Older targets make the output longer and harder to debug for no benefit.`
    }
  ]
};
