import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `2. What counts as a constant expression`,
  level: `intermediate`,
  paragraphs: [
    `The compiler has a small calculator for enum initialisers. It understands number and string literals, brackets, the signs + and - in front of a number, the operator ~, the arithmetic operators including remainder and exponentiation, the shifts and the bitwise operators. Between strings and numbers it understands + as concatenation.`,
    `It also follows references to other constant members, in the same enum or in another one. A constant expression may therefore be built on top of other constants as deep as you like.`,
    `Everything outside that list makes the member computed. Function calls, property access on ordinary values, conditional expressions with a question mark and array lengths all end up there, no matter how obvious the result is to a human.`
  ],
  analogy: `A pocket calculator handles any sum you type in, but not "the number of chairs in this room". Not because the answer is hard, it simply has no way to look.`,
  wrongCode: `enum Zoom {
  Near = true ? 2 : 1,
  Far,
}`,
  compilerError: `index.ts(3,3): error TS1061: Enum member must have initializer.`,
  code: `enum Zoom {
  Near = (1 + 2) * 4,
  Far = Near ** 2,
  Mask = 1 << 5,
  Rest = 17 % 5,
  Inverted = ~Mask,
  Next,
}

console.log(Zoom);`,
  compilerResult: `No errors. Next is allowed without a value since Inverted is a constant.`,
  emittedJs: `var Zoom;
(function (Zoom) {
    Zoom[Zoom["Near"] = 12] = "Near";
    Zoom[Zoom["Far"] = 144] = "Far";
    Zoom[Zoom["Mask"] = 32] = "Mask";
    Zoom[Zoom["Rest"] = 2] = "Rest";
    Zoom[Zoom["Inverted"] = -33] = "Inverted";
    Zoom[Zoom["Next"] = -32] = "Next";
})(Zoom || (Zoom = {}));
console.log(Zoom);`,
  output: `{
  '2': 'Rest',
  '12': 'Near',
  '32': 'Mask',
  '144': 'Far',
  Near: 12,
  Far: 144,
  Mask: 32,
  Rest: 2,
  Inverted: -33,
  '-33': 'Inverted',
  Next: -32,
  '-32': 'Next'
}`,
  note: `Next is -32 here, one more than -33. Counting works on whatever number came out of the expression above.`,
  mistakes: [
    `Wrapping a constant in Number() or parseInt() "to be safe". The call turns the member into a computed one.`,
    `Expecting a conditional expression to be folded because its condition is a literal.`
  ],
  edgeCases: [
    `A constant expression in a normal enum may produce NaN or Infinity, for example with a division by zero. The compiler stays silent there and only objects in a const enum.`
  ],
  subsections: [
    {
      heading: `2.1 Building on earlier members`,
      level: `intermediate`,
      paragraphs: [
        `Inside an enum you can use the short name of a member that was declared above. From another enum you need the qualified name. In both cases the reference is constant when the target is.`,
        `The order is important. A member may not refer to one that comes later, and TypeScript reports TS2651 if it does. The emitted object is filled from top to bottom, so a later value would not exist yet.`
      ],
      analogy: `A cookbook may say "take the dough from page 12" on page 40. On page 3 that sentence would be useless to someone who cooks through the book from the front.`,
      wrongCode: `enum Margin {
  Outer = Inner * 2,
  Inner = 8,
}`,
      compilerError: `index.ts(2,11): error TS2651: A member initializer in a enum declaration cannot reference members declared after it, including members defined in other enums.`,
      code: `enum Margin {
  Inner = 8,
  Outer = Inner * 2,
}

enum PageLayout {
  Column = Margin.Outer * 10,
  Gutter,
}

console.log(Margin.Outer, PageLayout.Column, PageLayout.Gutter);`,
      compilerResult: `No errors.`,
      output: `16 160 161`,
      note: `Deriving one enum from another is handy for layouts and flags. More than one or two such links makes it hard to say what a value is without compiling.`
    },
    {
      heading: `2.2 Const variables and template strings since 5.0`,
      level: `intermediate`,
      paragraphs: [
        `Before TypeScript 5.0, a reference to a const variable was not a constant expression. Since 5.0 it is, provided that the variable is declared with const, has no type annotation, and has an initialiser that is itself a constant expression. Template strings joined at the same time, so string members can be assembled from parts.`,
        `The annotation is the trap. const step: number = 10 tells the compiler that step is some number, and it takes you at your word. Remove the annotation and the value counts as known again.`
      ],
      analogy: `"My flat is number 12" lets the courier write the label. "My flat has a number" does not, even if you were thinking of 12 when you said it.`,
      wrongCode: `const firstCode: number = 700;

enum Alert {
  Smoke = firstCode,
  Flood,
}`,
      compilerError: `index.ts(5,3): error TS1061: Enum member must have initializer.`,
      code: `const firstCode = 700;
const region = "eu";

enum Alert {
  Smoke = firstCode,
  Flood,
}

enum Topic {
  Alerts = \`\${region}/alerts\`,
  Health = region + "/health",
}

console.log(Alert.Flood, Topic.Alerts, Topic.Health);`,
      compilerResult: `No errors.`,
      emittedJs: `const firstCode = 700;
const region = "eu";
var Alert;
(function (Alert) {
    Alert[Alert["Smoke"] = 700] = "Smoke";
    Alert[Alert["Flood"] = 701] = "Flood";
})(Alert || (Alert = {}));
var Topic;
(function (Topic) {
    Topic["Alerts"] = "eu/alerts";
    Topic["Health"] = "eu/health";
})(Topic || (Topic = {}));
console.log(Alert.Flood, Topic.Alerts, Topic.Health);`,
      output: `701 eu/alerts eu/health`,
      note: `In the output the values are filled in: 701 and "eu/alerts". The variables are no longer consulted by the enum.`
    }
  ]
};
