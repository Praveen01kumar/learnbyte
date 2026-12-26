import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `6. What arrow functions cannot do`,
  level: `advanced`,
  paragraphs: [
    `Arrows were designed to be small, and several features of ordinary functions were left out. They cannot be called with new, since they have no prototype. They have no arguments object. They cannot be generators. They cannot be overloaded directly, and they are not hoisted, because the variable they are stored in is not.`,
    `None of this is a defect. It only means that a declaration or a method remains the right choice in some places. TypeScript reports most of these cases, though the wording is not always obvious.`,
    `For very old targets the compiler rewrites arrows into ordinary functions and saves this in a variable called _this. Looking at that output once is a good way to understand what lexical this means.`
  ],
  analogy: `A folding bike is great on the train. For moving house you call somebody with a van, and it is not a criticism of the bike.`,
  tsconfig: `{
  "compilerOptions": {
    "target": "ES5",
    "module": "commonjs",
    "strict": true
  }
}`,
  wrongCode: `const Ticket = (seat: string) => {
  return { seat };
};

const ticket = new Ticket("F12");`,
  compilerError: `index.ts(5,16): error TS7009: 'new' expression, whose target lacks a construct signature, implicitly has an 'any' type.`,
  code: `const kiosk = {
  city: "Ghent",
  labels(streets: string[]): string[] {
    return streets.map((street) => \`\${street}, \${this.city}\`);
  },
};

console.log(kiosk.labels(["Dock 1", "Mill 7"]).join(" | "));`,
  compilerResult: `No errors.`,
  emittedJs: `"use strict";
var kiosk = {
    city: "Ghent",
    labels: function (streets) {
        var _this = this;
        return streets.map(function (street) { return "".concat(street, ", ").concat(_this.city); });
    },
};
console.log(kiosk.labels(["Dock 1", "Mill 7"]).join(" | "));`,
  output: `Dock 1, Ghent | Mill 7, Ghent`,
  note: `In the ES5 output _this is an ordinary variable captured by an ordinary closure. That is the entire secret of lexical this.`,
  mistakes: [
    `Choosing an arrow for an event handler that relies on this being the element. Use the event's currentTarget instead, it is typed and works with both forms.`,
    `Converting a whole file of declarations to arrows for uniformity. You lose hoisting and overloads and gain nothing.`
  ],
  edgeCases: [
    `An arrow assigned to a variable gets the variable's name for stack traces. An arrow passed directly as an argument stays anonymous.`
  ],
  subsections: [
    {
      heading: `6.1 No arguments object, use rest parameters`,
      level: `advanced`,
      paragraphs: [
        `In an arrow, arguments refers to the surrounding function, if there is one. At the top of a module it does not exist, and the compiler looks for a variable with that name and finds none.`,
        `Rest parameters do the job better in any case. They are a real array with a real element type, and the signature shows that the function takes many values.`
      ],
      analogy: `The box for suggestions belongs to the department. A guest without a department who asks for "the box" gets directed to somebody else's.`,
      wrongCode: `const longest = (): number => {
  let result = 0;
  for (const word of arguments) {
    result = Math.max(result, word.length);
  }
  return result;
};`,
      compilerError: `index.ts(3,22): error TS2304: Cannot find name 'arguments'.`,
      code: `const longest = (...words: string[]): number =>
  words.reduce((result, word) => Math.max(result, word.length), 0);

console.log(longest("oak", "sycamore", "ash"));
console.log(longest());`,
      compilerResult: `No errors.`,
      output: `8
0`,
      note: `The option to spread an array into such a call, longest(...list), is covered in the lesson on rest parameters.`
    },
    {
      heading: `6.2 Overloaded and constructible function types`,
      level: `advanced`,
      paragraphs: [
        `An arrow cannot list several signatures, but its variable can have a type that does. The compiler then checks the arrow against each signature, and that check is strict: an arrow returning string | number does not satisfy a signature that promises string. In practice you end up with an assertion, and a function declaration would have been cleaner.`,
        `Whenever you notice that you are bending an arrow to fit, take the hint and write function.`
      ],
      analogy: `You can fold a newspaper into a rain hat. If it rains every day, buy a hat.`,
      wrongCode: `type Measure = {
  (value: string): string;
  (value: number): number;
};

const double: Measure = (value: string | number) =>
  typeof value === "string" ? value + value : value * 2;`,
      compilerError: `index.ts(6,7): error TS2322: Type '(value: string | number) => string | number' is not assignable to type 'Measure'.
  Type 'string | number' is not assignable to type 'string'.
    Type 'number' is not assignable to type 'string'.`,
      code: `function double(value: string): string;
function double(value: number): number;
function double(value: string | number): string | number {
  return typeof value === "string" ? value + value : value * 2;
}

const halve = (value: number): number => value / 2;

console.log(double("ha"));
console.log(halve(double(21)));`,
      compilerResult: `No errors.`,
      output: `haha
21`,
      note: `One arrow and one declaration, side by side in the same file. There is no rule that a module must use only one of them.`
    }
  ]
};
