import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `1. Counting digits that matter`,
  level: `beginner`,
  paragraphs: [
    `A significant digit is one that tells you something about the size of a value. Counting starts at the first digit that is not zero and goes on to the right, straight across the decimal point. In 0.0482 there are three of them, in 4.82 there are three as well, and in 48.2 the same three.`,
    `Calling value.toPrecision(3) means: keep three such digits, round the rest away. The decimal point moves wherever it has to be. That is the whole difference from toFixed, which nails the point down and lets the number of meaningful digits vary.`,
    `Inside the engine, the exponent of the value is determined first, that is the power of ten of its leading digit. Then the closest integer with exactly the requested number of digits is computed and the point is inserted. The declared signature is toPrecision(precision?: number): string.`
  ],
  analogy: `Describing a journey, you say 3 minutes, 40 minutes or 11 hours. You never say 11 hours, 3 minutes and 20 seconds. Without thinking, you keep one or two digits that matter and drop the rest.`,
  wrongCode: `const sampleGrams = 0.00048213;
const rounded: number = sampleGrams.toPrecision(3);`,
  compilerError: `index.ts(2,7): error TS2322: Type 'string' is not assignable to type 'number'.`,
  code: `const samples: number[] = [0.00048213, 0.0482131, 4.82131, 482.131];

for (const grams of samples) {
  console.log(grams.toPrecision(3).padEnd(10), grams.toFixed(3));
}`,
  compilerResult: `No errors.`,
  output: `0.000482   0.000
0.0482     0.048
4.82       4.821
482        482.131`,
  note: `Read the two columns downwards. On the left every row has three meaningful digits. On the right the first row has none at all.`,
  mistakes: [
    `Reading the argument as "digits after the point". toPrecision(2) on 3.14159 gives 3.1, not 3.14.`,
    `Assigning the result to a number. The method returns a string and TypeScript reports TS2322.`
  ],
  edgeCases: [
    `Zero has no first non-zero digit. By convention (0).toPrecision(3) gives 0.00, one digit before the point and two behind it.`
  ],
  subsections: [
    {
      heading: `1.1 Zeros at the front, zeros at the end`,
      level: `beginner`,
      paragraphs: [
        `Leading zeros only locate the decimal point, so they are never counted. Zeros at the end are different. toPrecision adds them until the requested count is reached, because writing 2.50 says that the last digit was measured and happened to be zero.`,
        `This is a real difference for the reader. A length of 2.5 metres may be off by a few centimetres. A length of 2.500 metres claims millimetre accuracy.`
      ],
      analogy: `"I'll be there in 10 minutes" and "I'll be there in 10 minutes and 0 seconds" are the same amount of time and two very different promises.`,
      code: `const boardMetres = 2.5;

console.log(boardMetres.toPrecision(2));
console.log(boardMetres.toPrecision(4));
console.log((0.025).toPrecision(2));
console.log((0).toPrecision(3));`,
      compilerResult: `No errors.`,
      output: `2.5
2.500
0.025
0.00`,
      note: `If you do not want those zeros, wrap the call in Number(). The value stays rounded and the padding is gone.`
    },
    {
      heading: `1.2 Calling it without an argument`,
      level: `beginner`,
      paragraphs: [
        `The parameter is optional, and omitting it does something unusual: no precision is applied at all. The result equals String(value). A variable that happens to be undefined therefore does not cause an error, the rounding is just skipped.`,
        `TypeScript lets this through, since undefined is a legal value for an optional parameter. If a precision must always be given in your code, wrap the method in a function with a required parameter.`
      ],
      analogy: `You ask a photographer to crop the picture and forget to say where. He hands you the full image, and he was not even being difficult.`,
      wrongCode: `function report(value: number, digits: number): string {
  return value.toPrecision(digits);
}

const configured: { digits?: number } = {};
console.log(report(17.28571, configured.digits));`,
      compilerError: `index.ts(6,30): error TS2345: Argument of type 'number | undefined' is not assignable to parameter of type 'number'.
  Type 'undefined' is not assignable to type 'number'.`,
      code: `function report(value: number, digits: number): string {
  return value.toPrecision(digits);
}

const configured: { digits?: number } = {};

console.log((17.28571).toPrecision(configured.digits));
console.log(report(17.28571, configured.digits ?? 4));`,
      compilerResult: `No errors.`,
      output: `17.28571
17.29`,
      note: `The first output line shows the silent case: all digits are printed because the setting was missing.`
    }
  ]
};
