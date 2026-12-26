import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `2. Errors: the most common use`,
  level: `beginner`,
  paragraphs: [
    `A catch clause receives whatever was thrown, typed as unknown under strict. The usual opening move is error instanceof Error, which gives you message, name and stack. From there you can go on to more specific classes.`,
    `Your own error classes make this much more useful. A class can carry facts, such as the field that failed or how long to wait before a retry, and the caller reads them after a check. Compare that with searching the message text, which breaks as soon as someone fixes a spelling mistake.`,
    `Handle the errors you understand and throw the rest again. A catch block that swallows everything hides programming mistakes along with the expected failures.`
  ],
  analogy: `A doctor's receptionist sorts calls: a prescription goes to the nurse, an accident goes to the emergency room, and anything unclear is passed on to the doctor. Nobody hangs up on the unclear ones.`,
  wrongCode: `function readAge(text: string): number {
  try {
    return JSON.parse(text).age;
  } catch (error) {
    console.log(error.message);
    return 0;
  }
}`,
  compilerError: `index.ts(5,17): error TS18046: 'error' is of type 'unknown'.`,
  code: `class FieldError extends Error {
  override name = "FieldError";
  constructor(readonly field: string, problem: string) {
    super(\`\${field} \${problem}\`);
  }
}

function readAge(text: string): number {
  const age = Number(text);
  if (!Number.isInteger(age)) {
    throw new FieldError("age", "must be a whole number");
  }
  return age;
}

for (const text of ["34", "thirty"]) {
  try {
    console.log(readAge(text));
  } catch (error) {
    if (!(error instanceof FieldError)) {
      throw error;
    }
    console.log(\`highlight "\${error.field}":\`, error.message);
  }
}`,
  compilerResult: `No errors.`,
  output: `34
highlight "age": age must be a whole number`,
  note: `After the if that rethrows, error is a FieldError for the rest of the block. The negated guard keeps the main path unindented.`,
  mistakes: [
    `Catching and logging error without a check, then reading error.message through a cast. Someone will throw a string sooner or later.`,
    `Forgetting to set name. Logs then show "Error" for every custom class, which defeats half the purpose.`
  ],
  edgeCases: [
    `A rejected promise ends in the same kind of catch block when you use await, so the pattern is identical in async code. In .catch(reason => ...) the parameter is typed any, so annotate it as unknown yourself.`
  ],
  subsections: [
    {
      heading: `2.1 A small family of errors`,
      level: `intermediate`,
      paragraphs: [
        `When several errors belong together, give them a common base class. Callers who do not care about details test for the base, and callers who do test for the leaf class. An abstract base prevents anyone from throwing the vague version.`,
        `Keep such families shallow. One base and a handful of leaves covers most applications.`
      ],
      analogy: `A hotel has one bell for "something in the room is broken". Reception hears the bell, and only the technician asks whether it is the lamp or the shower.`,
      wrongCode: `abstract class PaymentError extends Error {
  abstract readonly retryAfterSeconds: number | null;
}

throw new PaymentError("something failed");`,
      compilerError: `index.ts(5,7): error TS2511: Cannot create an instance of an abstract class.`,
      code: `abstract class PaymentError extends Error {
  abstract readonly retryAfterSeconds: number | null;
}
class CardDeclined extends PaymentError {
  readonly retryAfterSeconds = null;
}
class GatewayBusy extends PaymentError {
  constructor(readonly retryAfterSeconds: number) {
    super("gateway busy");
  }
}

function advice(error: unknown): string {
  if (error instanceof PaymentError) {
    const wait = error.retryAfterSeconds;
    return wait === null ? "use another card" : \`try again in \${wait}s\`;
  }
  return "contact support";
}

console.log(advice(new CardDeclined("declined")));
console.log(advice(new GatewayBusy(30)));
console.log(advice(new SyntaxError("bad json")));`,
      compilerResult: `No errors.`,
      output: `use another card
try again in 30s
contact support`,
      note: `The check is made against the base, the data comes from the leaf. A third kind of payment error needs no change in advice.`
    },
    {
      heading: `2.2 Custom errors compiled to ES5`,
      level: `advanced`,
      paragraphs: [
        `Here is one that has cost people whole afternoons. When the target is ES5, classes become functions, and calling the built-in Error as a function returns a fresh object that is not linked to your class. The instance you get is a plain Error, so your own instanceof check is false.`,
        `With a target of ES2015 or later the problem does not exist. If you are stuck with ES5, repair the link by hand in the constructor with Object.setPrototypeOf.`
      ],
      analogy: `You order a cake with your shop's name on it. The bakery ignores the order and sends its standard cake. It tastes right, yet the sticker on the box is not yours.`,
      tsconfig: `{
  "compilerOptions": {
    "target": "ES5",
    "module": "commonjs",
    "lib": ["ES2015", "DOM"],
    "strict": true
  }
}`,
      wrongCode: `class SeatTaken extends Error {
  constructor(readonly seat: string) {
    super("seat taken");
  }
}

const problem = new SeatTaken("14C");
console.log(problem instanceof SeatTaken, problem instanceof Error);`,
      compilerError: `No compiler error. At runtime:
false true`,
      code: `class SeatTaken extends Error {
  constructor(readonly seat: string) {
    super("seat taken");
    Object.setPrototypeOf(this, SeatTaken.prototype);
  }
}

const problem = new SeatTaken("14C");
console.log(problem instanceof SeatTaken, problem instanceof Error);
console.log(problem.seat);`,
      compilerResult: `No errors.`,
      output: `true true
14C`,
      note: `If an error check fails for no visible reason, look at the target in the tsconfig before you look at the code.`
    }
  ]
};
