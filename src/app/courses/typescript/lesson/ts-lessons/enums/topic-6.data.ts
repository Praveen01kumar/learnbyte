import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `6. Const enums and the alternatives`,
  level: `advanced`,
  paragraphs: [
    `Everything so far created an object at runtime. Sometimes you do not want one. TypeScript offers const enum, which is inlined away, and the language gives you two more options without any enum: a union of literals, and an object with as const.`,
    `There is no single winner. A union of string literals is the lightest and reads well in error messages. A const object adds a runtime list. An enum adds names as types, protects against raw strings, and keeps the value in a single spot. A sensible rule is to follow what the codebase already does and to have a reason before mixing styles.`,
    `One more point to weigh. Tools that only strip types, without understanding them, cannot handle enums because enums need code generated. TypeScript 5.8 added the option erasableSyntaxOnly, which forbids them for that reason (course only, not usable in this site's code). For a library meant to run in such setups, the alternatives are safer.`
  ],
  analogy: `You can carry a printed map, remember the route, or follow signs. All three get you there. The map weighs something, but you can show it to someone else.`,
  code: `type RoastLevel = "light" | "medium" | "dark";

enum Grind {
  Fine = "fine",
  Coarse = "coarse",
}

function orderCoffee(roast: RoastLevel, grind: Grind): string {
  return \`\${roast} roast, \${grind} grind\`;
}

console.log(orderCoffee("dark", Grind.Coarse));`,
  compilerResult: `No errors.`,
  emittedJs: `var Grind;
(function (Grind) {
    Grind["Fine"] = "fine";
    Grind["Coarse"] = "coarse";
})(Grind || (Grind = {}));
function orderCoffee(roast, grind) {
    return \`\${roast} roast, \${grind} grind\`;
}
console.log(orderCoffee("dark", Grind.Coarse));`,
  output: `dark roast, coarse grind`,
  note: `The union leaves nothing in the output and callers type plain strings. The enum stays, and callers must import it.`,
  mistakes: [
    `Rewriting every enum in a working project because a blog post said they are bad. Unions are a fine default for new code, that does not make existing enums a bug.`,
    `Exporting a const enum from a published package. Consumers who compile file by file cannot inline it.`
  ],
  edgeCases: [
    `With isolatedModules turned on, the compiler keeps the object of a const enum and reads members from it, because a single file compiled alone cannot know values from elsewhere.`
  ],
  subsections: [
    {
      heading: `6.1 const enum disappears`,
      level: `advanced`,
      paragraphs: [
        `Put const in front of enum and the compiler replaces every use with the value, followed by a comment with the name. No object, no lookup. In return you give up everything that needs the object: listing values, passing the enum to a function, reading a name that you only know at runtime.`,
        `The saving is rarely measurable in an application. It can matter for a tight loop in a parser, and hardly anywhere else.`
      ],
      analogy: `A cook who knows the recipe by heart works without the book. Ask to borrow the book, and there is none.`,
      wrongCode: `const enum Suit {
  Hearts,
  Spades,
}

console.log(Object.keys(Suit));`,
      compilerError: `index.ts(6,25): error TS2475: 'const' enums can only be used in property or index access expressions or the right hand side of an import declaration or export assignment or type query.`,
      code: `const enum Suit {
  Hearts,
  Spades,
}

function isRed(suit: Suit): boolean {
  return suit === Suit.Hearts;
}

console.log(isRed(Suit.Hearts), isRed(Suit.Spades));`,
      compilerResult: `No errors.`,
      emittedJs: `function isRed(suit) {
    return suit === 0 /* Suit.Hearts */;
}
console.log(isRed(0 /* Suit.Hearts */), isRed(1 /* Suit.Spades */));`,
      output: `true false`,
      note: `If you build with Babel, esbuild or swc, assume every const enum is a regular one and do not count on inlining across files.`
    },
    {
      heading: `6.2 An object with as const`,
      level: `advanced`,
      paragraphs: [
        `A frozen-looking object literal and one derived type give you most of what a string enum offers. The object exists at runtime under your control, with no generated function, and the type is a plain union of its values.`,
        `What you lose is protection against raw text. Callers may pass "north" directly. Some teams call that a loophole, others the main advantage.`
      ],
      analogy: `A home-made spice rack does the same as a bought one. You know every screw in it, and it will not stop anybody from putting a jar on the kitchen counter.`,
      wrongCode: `const Compass = { North: "north", South: "south" } as const;
type Compass = (typeof Compass)[keyof typeof Compass];

const heading: Compass = "up";`,
      compilerError: `index.ts(4,7): error TS2322: Type '"up"' is not assignable to type 'Compass'.`,
      code: `const Compass = { North: "north", South: "south" } as const;
type Compass = (typeof Compass)[keyof typeof Compass];

function turnBack(heading: Compass): Compass {
  return heading === Compass.North ? Compass.South : Compass.North;
}

console.log(turnBack(Compass.South));
console.log(turnBack("north"));`,
      compilerResult: `No errors.`,
      emittedJs: `const Compass = { North: "north", South: "south" };
function turnBack(heading) {
    return heading === Compass.North ? Compass.South : Compass.North;
}
console.log(turnBack(Compass.South));
console.log(turnBack("north"));`,
      output: `north
south`,
      note: `The object and the type may share one name since they live in separate worlds. From the outside it then reads like an enum.`
    }
  ]
};
