import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `2. Where context comes from`,
  level: `intermediate`,
  paragraphs: [
    `Whenever TypeScript already knows which type is expected at a position, the expression there has a context. Five sources cover almost all code you will write. An annotated variable. A parameter of a function that is being called. The declared return type of a function, for the expression after return. The type of a property inside an object that has a context itself. And an assertion or satisfies, which name a type explicitly.`,
    `Contexts pass through nested structures. If the outer object literal has an expected type, every property has one as well, and a function within a list within a property is still reached.`,
    `Even conditional expressions and the operators ?? and || pass it on. Both branches of a condition receive the context of the whole expression.`
  ],
  analogy: `In a well-organised kitchen a drawer has compartments. Whoever puts something in the compartment for knives has said what it is, even if the drawer sits in a cupboard which sits in a room.`,
  wrongCode: `interface Machine {
  name: string;
  onStop: (seconds: number) => string;
}

const press: Machine = {
  name: "press",
  onStop: (seconds) => seconds,
};`,
  compilerError: `index.ts(8,24): error TS2322: Type 'number' is not assignable to type 'string'.`,
  code: `interface Machine {
  name: string;
  onStop: (seconds: number) => string;
  checks: ((load: number) => boolean)[];
}

const press: Machine = {
  name: "press",
  onStop: (seconds) => \`stopped after \${seconds.toFixed(1)}s\`,
  checks: [(load) => load > 0, (load) => load < 80],
};

console.log(press.onStop(12.04));
console.log(press.checks.every((check) => check(75)));`,
  compilerResult: `No errors.`,
  output: `stopped after 12.0s
true`,
  note: `One annotation at the top provides types for three functions here, two of them inside an array.`,
  mistakes: [
    `Repeating the property types inside an object that is annotated anyway.`,
    `Believing that implements gives context. A class method has to state its own parameter types, even if an interface describes them.`
  ],
  edgeCases: [
    `A context of type any gives any to your parameters, without an error. If callbacks of a library feel unchecked, look at its declaration file.`
  ],
  subsections: [
    {
      heading: `2.1 From a declared return type`,
      level: `intermediate`,
      paragraphs: [
        `A function that creates functions benefits from its return type. Write the type once in the signature, and the arrow function after return needs no annotations. This also works across several levels.`,
        `It makes errors better as well. If the returned function does not fit, the message appears at the return and not in the file that uses it.`
      ],
      analogy: `The builder who has "a door that opens to the left" in his contract does not have to ask on the building site which side the hinges go on.`,
      wrongCode: `type Discount = (price: number) => number;

function studentDiscount(percent: number): Discount {
  return (price) => \`\${price - (price * percent) / 100}\`;
}`,
      compilerError: `index.ts(4,21): error TS2322: Type 'string' is not assignable to type 'number'.`,
      code: `type Discount = (price: number) => number;

function studentDiscount(percent: number): Discount {
  return (price) => price - (price * percent) / 100;
}

function capped(discount: Discount, floor: number): Discount {
  return (price) => Math.max(discount(price), floor);
}

const ticket = capped(studentDiscount(50), 9);
console.log(ticket(30), ticket(12));`,
      compilerResult: `No errors.`,
      output: `15 9`,
      note: `A named function type like Discount pays off from the second use on, and it is the easiest way to give context.`
    },
    {
      heading: `2.2 From an assertion or satisfies`,
      level: `intermediate`,
      paragraphs: [
        `Sometimes there is no variable to annotate, or you want to keep the precise type of the value. The operator satisfies, from version 4.9, supplies a context and leaves the inferred type untouched. In a table of formatters every function gets its parameter types, and the table still knows its exact keys.`,
        `An assertion with as provides context as well, but it also silences some checks. Use it only when nothing else works.`
      ],
      analogy: `A dress rehearsal tests whether the costumes fit the play. After it the actors are still themselves, nobody has turned into a king.`,
      wrongCode: `type Formatter = (value: number) => string;

const formats = {
  metres: (value) => \`\${value} m\`,
  feet: (value) => \`\${Math.round(value * 3.281)} ft\`,
} satisfies Record<string, Formatter>;

console.log(formats.miles(3));`,
      compilerError: `index.ts(8,21): error TS2339: Property 'miles' does not exist on type '{ metres: (value: number) => string; feet: (value: number) => string; }'.`,
      code: `type Formatter = (value: number) => string;

const formats = {
  metres: (value) => \`\${value} m\`,
  feet: (value) => \`\${Math.round(value * 3.281)} ft\`,
} satisfies Record<string, Formatter>;

console.log(formats.metres(120));
console.log(formats.feet(120));`,
      compilerResult: `No errors.`,
      output: `120 m
394 ft`,
      note: `With an annotation Record<string, Formatter>, formats.miles would have compiled and crashed.`
    }
  ]
};
