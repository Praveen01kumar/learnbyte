import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `1. What valueOf returns`,
  level: `beginner`,
  paragraphs: [
    `Every number has the method, and on a plain number it returns that same number. The declaration is as short as it gets: valueOf(): number. No arguments, no options, no formatting.`,
    `So why does it exist? Because JavaScript has two kinds of numbers. The ordinary one is a primitive. The other is an object made with new Number(...), which carries a primitive inside. valueOf on that object opens it and hands you the content. It is the way back from the object to the primitive.`,
    `The engine checks what it is called on. The internal data of a Number object can only be read from a number or a Number object. Borrowing the method for a string ends in a TypeError.`
  ],
  analogy: `A coin in your hand and a coin in a small glass case are worth the same. To pay with the second one, you first have to take it out. valueOf opens the case, and if the coin is already in your hand there is nothing to open.`,
  wrongCode: `const lockerNumber = 27;
const label: string = lockerNumber.valueOf();`,
  compilerError: `index.ts(2,7): error TS2322: Type 'number' is not assignable to type 'string'.`,
  code: `const lockerNumber = 27;
const plain = lockerNumber.valueOf();

const boxed = new Number(27);
const unboxed = boxed.valueOf();

console.log(plain, typeof plain, plain === lockerNumber);
console.log(typeof boxed, typeof unboxed);`,
  compilerResult: `No errors.`,
  output: `27 number true
object number`,
  note: `If you see someNumber.valueOf() in a code review and someNumber has the type number, it can go. It does nothing.`,
  mistakes: [
    `Expecting valueOf to parse text. "27".valueOf() is the string "27". Use Number("27") for that.`,
    `Confusing it with toString. valueOf gives you the number for calculating, toString gives you text for showing.`
  ],
  edgeCases: [
    `Special values come back as they are: NaN.valueOf() is NaN, Infinity stays Infinity.`
  ],
  subsections: [
    {
      heading: `1.1 Calling it on literals and expressions`,
      level: `beginner`,
      paragraphs: [
        `A literal needs parentheses or a second dot, because the first dot after digits belongs to the number. TypeScript reports the mistake as a syntax problem before anything runs.`,
        `You will see such calls mostly in tests and explanations. In real code there is simply no reason to unwrap a literal.`
      ],
      analogy: `Writing "3. Street" on an envelope makes the reader wonder whether the dot ends the number or the sentence. Brackets would have helped.`,
      wrongCode: `const gates = 12.valueOf();`,
      compilerError: `index.ts(1,18): error TS1351: An identifier or keyword cannot immediately follow a numeric literal.
index.ts(1,18): error TS7005: Variable 'valueOf' implicitly has an 'any' type.
index.ts(1,25): error TS1005: ',' expected.
index.ts(1,26): error TS1109: Expression expected.`,
      code: `const inBrackets = (12).valueOf();
const fromSum = (7 + 5).valueOf();
const negative = (-12).valueOf();

console.log(inBrackets === fromSum, negative);`,
      compilerResult: `No errors.`,
      output: `true -12`,
      note: `Without brackets, -12..valueOf() negates the result of the call. For numbers this makes no difference, for formatting methods it does.`
    },
    {
      heading: `1.2 valueOf only works on real numbers`,
      level: `intermediate`,
      paragraphs: [
        `Because the method is stored on Number.prototype, you can fetch it and call it with another receiver. The engine then checks the receiver and throws if it is not a number. This makes it a strict test that accepts primitives and wrapper objects alike.`,
        `For daily work, typeof value === "number" is the better test. It is shorter, faster, and TypeScript narrows the type from it.`
      ],
      analogy: `A vending machine weighs the coin before it accepts it. A button of the same size falls straight through.`,
      wrongCode: `const readNumber = Number.prototype.valueOf;
console.log(readNumber.call(42));
console.log(readNumber.call("42"));`,
      compilerError: `No compiler error. At runtime:
42
TypeError: Number.prototype.valueOf requires that 'this' be a Number`,
      code: `function describeInput(input: string | number): string {
  if (typeof input === "number") {
    return \`number \${input}\`;
  }
  return \`text of length \${input.length}\`;
}

console.log(describeInput(42));
console.log(describeInput("42"));`,
      compilerResult: `No errors.`,
      output: `number 42
text of length 2`,
      note: `The compiler accepts call("42") because this method does not declare a type for this. The protection comes from the engine only.`
    }
  ]
};
