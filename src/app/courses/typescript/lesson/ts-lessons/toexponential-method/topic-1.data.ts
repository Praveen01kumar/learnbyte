import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `1. Reading and writing exponent notation`,
  level: `beginner`,
  paragraphs: [
    `In 6.4e+3 the part before the e is the mantissa and the part after it is the exponent. The value is the mantissa times ten to the power of the exponent, so 6.4 times 1000. A negative exponent moves the point to the left: 6.4e-3 is 0.0064.`,
    `toExponential(2) produces this form with two digits behind the point. The mantissa has exactly one digit before the point, and that digit is never zero, except for the number zero itself. The sign of the exponent is always written, and there are no leading zeros in it.`,
    `The declaration is toExponential(fractionDigits?: number): string. As with the other number formatters, the string in that line matters. It is a picture of the number, not a number.`
  ],
  analogy: `Astronomers note the size of a star field as "about four, with nine zeros". The first part tells you how much, the second in which league it plays.`,
  wrongCode: `const dustGrainKg = 0.00000000067;
const shown: number = dustGrainKg.toExponential(1);`,
  compilerError: `index.ts(2,7): error TS2322: Type 'string' is not assignable to type 'number'.`,
  code: `const dustGrainKg = 0.00000000067;
const planetKg = 6417100000000000000000000;

const shown: string = dustGrainKg.toExponential(1);
console.log(shown);
console.log(planetKg.toExponential(3));
console.log((5).toExponential(1), (0).toExponential(1));`,
  compilerResult: `No errors.`,
  output: `6.7e-10
6.417e+24
5.0e+0 0.0e+0`,
  note: `Compare exponents first, mantissas second. Between 9.9e+4 and 1.1e+5 the second one is larger, although 1.1 looks small.`,
  mistakes: [
    `Reading the e as the mathematical constant 2.718. Here it only stands for "times ten to the power of".`,
    `Treating the result as a number. Adding 1 to it glues a character to the end.`
  ],
  edgeCases: [
    `Zero is written as 0e+0, with the requested number of zeros behind the point. It has no real exponent, so do not calculate with that one.`
  ],
  subsections: [
    {
      heading: `1.1 Exponents in your source code`,
      level: `beginner`,
      paragraphs: [
        `The same notation works for literals. You may write 3e8 instead of 300000000. For TypeScript that is a plain number literal with the type number, nothing special remains of the way you typed it.`,
        `console.log and String() switch to exponents by themselves for values from 1e21 upwards and for values below one millionth. If one shows up in your output unasked, that is the reason.`
      ],
      analogy: `Whether you write a cheque in words or in figures, the bank books the same amount.`,
      code: `const lightSpeed = 3e8;
const waferThickness = 7.25e-4;
const atomsInSample = 1.5e21;

console.log(lightSpeed === 300_000_000, lightSpeed);
console.log(waferThickness);
console.log(atomsInSample, 0.0000005);`,
      compilerResult: `No errors.`,
      output: `true 300000000
0.000725
1.5e+21 5e-7`,
      note: `Numeric separators, as in 300_000_000, are the other way to keep long literals readable. Use exponents for physical quantities and separators for counts.`
    },
    {
      heading: `1.2 From text back to a number`,
      level: `beginner`,
      paragraphs: [
        `Number() and unary plus understand exponent notation, and so does parseFloat. The way back is therefore simple. What you lose are the digits that toExponential rounded away.`,
        `parseInt does not understand it. It stops at the first character that is not a digit and turns "6.4e+3" into 6. TypeScript cannot warn you, since a string goes in and a number comes out in both cases.`
      ],
      analogy: `Someone who only reads up to the first comma gets a sentence that is short, grammatically fine, and wrong.`,
      wrongCode: `const reading = "6.4e+3";
console.log(parseInt(reading, 10));`,
      compilerError: `No compiler error. At runtime:
6`,
      code: `const original = 6432.789;
const text = original.toExponential(2);

console.log(text);
console.log(Number(text), parseFloat(text));
console.log(Number(original.toExponential()) === original);`,
      compilerResult: `No errors.`,
      output: `6.43e+3
6430 6430
true`,
      note: `The last line has no digits argument. In that form the text carries enough digits to restore the exact value.`
    }
  ]
};
