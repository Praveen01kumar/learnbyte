import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `1. Describing something you can call with new`,
  level: `beginner`,
  paragraphs: [
    `Inside an object type, new (title: string): Quiz means that values of this type can be used as new value("..."), and that the result is a Quiz. The shorter arrow form is new (title: string) => Quiz. Both are the same type when there is nothing else in the braces, just as with call signatures.`,
    `Every class you declare produces a value with such a signature. The compiler builds it from the constructor: same parameters, and the instance type as the result. The type of that value is written typeof Quiz. If you write only Quiz, you get the type of the instance.`,
    `So a class gives you two types for one declaration. An instance has the fields and methods. The class itself has the construct signature, the static members and prototype. Whenever an error mentions typeof Something, it is talking about the class itself.`
  ],
  analogy: `A cookie cutter and a cookie have the same outline. You can press with one of them and eat the other, and asking for "a star" at the counter leaves open which you want.`,
  wrongCode: `class Quiz {
  constructor(readonly title: string) {}
}

function start(QuizClass: Quiz): string {
  return new QuizClass("Capitals").title;
}`,
  compilerError: `index.ts(6,14): error TS2351: This expression is not constructable.
  Type 'Quiz' has no construct signatures.`,
  code: `class Quiz {
  constructor(readonly title: string) {}
}

function start(QuizClass: new (title: string) => Quiz): string {
  return new QuizClass("Capitals").title;
}

class TimedQuiz extends Quiz {
  readonly seconds = 60;
}

console.log(start(Quiz));
console.log(start(TimedQuiz));`,
  compilerResult: `No errors. TimedQuiz is accepted because it can be constructed with a title and its instances are quizzes.`,
  output: `Capitals
Capitals`,
  note: `Write parameters that hold a class with a capital letter, like QuizClass. Code that reads new QuizClass(...) then looks the way readers expect, and many lint rules want it too.`,
  mistakes: [
    `Typing the parameter with the class name. That stands for an instance, and TS2351 tells you it is not constructable.`,
    `Using Function as the type for a class. It has no construct signature, so new fails with TS2351 as well.`
  ],
  edgeCases: [
    `The parameter names in a construct signature have no meaning for the check. Only order, types and the number of required parameters count.`
  ],
  subsections: [
    {
      heading: `1.1 Long form and short form`,
      level: `beginner`,
      paragraphs: [
        `When only the constructor matters, take the arrow: new (title: string) => Quiz. If the type should also demand static members, or offers several constructors, use the braces with a colon before the return type. An interface can hold a construct signature too, and has the advantage of a name.`,
        `A common convention is to end such names in Constructor or Class. ExporterConstructor says at first glance that the value is not an exporter.`
      ],
      analogy: `"Can bake bread" is enough of a job description for a small bakery. A chain writes down the certificates and the working hours as well.`,
      wrongCode: `type StampClass = {
  new (text: string) => { text: string };
};`,
      compilerError: `index.ts(2,22): error TS1005: ':' expected.`,
      code: `class Stamp {
  static readonly inkColours = ["blue", "red"];
  constructor(readonly text: string) {}
}

type StampShort = new (text: string) => Stamp;

interface StampConstructor {
  new (text: string): Stamp;
  readonly inkColours: readonly string[];
}

const make = (StampClass: StampShort): Stamp => new StampClass("PAID");
const describe = (StampClass: StampConstructor): string =>
  \`\${new StampClass("COPY").text} in \${StampClass.inkColours.join(" or ")}\`;

console.log(make(Stamp).text);
console.log(describe(Stamp));`,
      compilerResult: `No errors.`,
      output: `PAID
COPY in blue or red`,
      note: `The syntax error in the wrong version is the arrow inside braces. Members of an object type are written with a colon.`
    },
    {
      heading: `1.2 What new accepts and what it refuses`,
      level: `beginner`,
      paragraphs: [
        `The compiler lets you use new only on types with a construct signature. Arrow functions have none, and JavaScript would throw if you tried, because they cannot be constructors. Methods have none either. An ordinary function declaration is a special case: at runtime new works on it, but TypeScript reports TS7009, since the resulting object would be of type any.`,
        `Messages to remember: TS2351 says the type has no construct signatures. TS7009 says the function was not written as a constructor.`
      ],
      analogy: `You can sit on a chair, on a table and, with some courage, on a lamp. Only the first was sold to you for that purpose.`,
      wrongCode: `const createBadge = (owner: string) => ({ owner });
const badge = new createBadge("Rosa");

function LegacyBadge(owner: string) {
  return { owner };
}
const legacy = new LegacyBadge("Rosa");`,
      compilerError: `index.ts(2,15): error TS7009: 'new' expression, whose target lacks a construct signature, implicitly has an 'any' type.
index.ts(7,16): error TS7009: 'new' expression, whose target lacks a construct signature, implicitly has an 'any' type.`,
      code: `const createBadge = (owner: string) => ({ owner });

class Badge {
  constructor(readonly owner: string) {}
}

const badge = createBadge("Rosa");
const official = new Badge("Rosa");
console.log(badge.owner === official.owner, badge instanceof Badge, official instanceof Badge);

const attempt = createBadge as object as new (owner: string) => Badge;
try {
  new attempt("Rosa");
} catch (error) {
  console.log(error instanceof Error ? error.message : "failed");
}`,
      compilerResult: `No errors.`,
      output: `true false true
attempt is not a constructor`,
      note: `The assertion in the last part forces the compiler to accept nonsense. JavaScript checks for itself and throws. Never write such a line outside a demonstration.`
    }
  ]
};
