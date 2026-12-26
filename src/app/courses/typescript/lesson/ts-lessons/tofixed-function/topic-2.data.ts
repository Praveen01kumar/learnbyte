import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `2. Choosing the number of digits`,
  level: `beginner`,
  paragraphs: [
    `The parameter is optional. Leave it out and you get zero decimals, so toFixed() on 7.8 returns the text 8. Allowed values run from 0 up to and including 100. Anything outside that range throws a RangeError while the program runs.`,
    `TypeScript types the parameter as plain number, which means the compiler accepts -1, 250 and 2.7 without a word. Its number type has no notion of a range. Fractional arguments are truncated, so 2.7 behaves as 2, and that is rarely what the caller meant.`,
    `Most applications need two or three different precisions in total. Naming them in a union type is cheap and removes the whole class of mistakes.`
  ],
  analogy: `A tailor's tape has marks for centimetres and millimetres. You may ask for a tenth of a millimetre, but the tape has no such mark, and it is better to be told so at the counter than after the cut.`,
  wrongCode: `type Decimals = 0 | 1 | 2 | 3;

function cutLength(metres: number, decimals: Decimals): string {
  return metres.toFixed(decimals) + " m";
}

console.log(cutLength(2.4381, 12));`,
  compilerError: `index.ts(7,31): error TS2345: Argument of type '12' is not assignable to parameter of type 'Decimals'.`,
  code: `type Decimals = 0 | 1 | 2 | 3;

function cutLength(metres: number, decimals: Decimals = 2): string {
  return metres.toFixed(decimals) + " m";
}

console.log(cutLength(2.4381));
console.log(cutLength(2.4381, 0));
console.log(cutLength(2.4381, 3));`,
  compilerResult: `No errors.`,
  output: `2.44 m
2 m
2.438 m`,
  note: `A union of literal numbers documents the options in autocomplete as well. The caller sees 0, 1, 2 and 3 offered as arguments.`,
  mistakes: [
    `Passing the digit count as text read from a form. toFixed("2") is rejected with TS2345, and the fix is to convert and check the input, not to cast it.`,
    `Relying on the default and being surprised that all decimals vanish. Write toFixed(0) when you want none, so the next reader knows it was deliberate.`
  ],
  edgeCases: [
    `Older engines only supported up to 20 digits. The limit of 100 came with ES2018, and every maintained browser and Node version has it.`
  ],
  subsections: [
    {
      heading: `2.1 When the digit count comes from settings`,
      level: `intermediate`,
      paragraphs: [
        `Configuration files and query strings deliver numbers you did not choose. Here the union type is no help on its own, because the value arrives as a plain number and has to be tested before it can become one of the literals.`,
        `Decide what an invalid setting should do. Throwing is right for a typo in a config file. Clamping to the nearest legal value is friendlier for something a user drags with a slider.`
      ],
      analogy: `A thermostat turned past its end stop does not explode. It simply stays at the highest setting. That is clamping, built into the hardware.`,
      wrongCode: `const settings: { decimals: number } = JSON.parse('{"decimals":-1}');
console.log((21.456).toFixed(settings.decimals));`,
      compilerError: `No compiler error. At runtime:
RangeError: toFixed() digits argument must be between 0 and 100`,
      code: `function clampDigits(requested: number): number {
  if (Number.isNaN(requested)) {
    return 0;
  }
  return Math.min(Math.max(Math.trunc(requested), 0), 100);
}

const temperature = 21.456;
for (const requested of [-1, 1, 2.9]) {
  console.log(requested, "->", temperature.toFixed(clampDigits(requested)));
}`,
      compilerResult: `No errors.`,
      output: `-1 -> 21
1 -> 21.5
2.9 -> 21.46`,
      note: `The RangeError is thrown by the engine, not by TypeScript. A try/catch around formatting is a sign that the digit count should have been checked earlier.`
    },
    {
      heading: `2.2 More digits do not mean more accuracy`,
      level: `intermediate`,
      paragraphs: [
        `Ask for twenty decimals of 0.1 and the output stops looking like 0.1. Nothing is broken. You are seeing the value that was stored all along, since a binary fraction cannot represent one tenth exactly.`,
        `Numbers carry roughly 15 to 17 significant decimal digits. Whatever you print beyond that is a faithful description of the stored approximation, and tells you nothing about the quantity you measured.`
      ],
      analogy: `Enlarging a photo of a street sign makes the letters bigger, then blocky. At some point you are studying the pixels of the camera, not the sign.`,
      code: `const sensorReading = 0.1;

console.log(sensorReading.toFixed(1));
console.log(sensorReading.toFixed(10));
console.log(sensorReading.toFixed(20));
console.log((0.5).toFixed(20));`,
      compilerResult: `No errors.`,
      output: `0.1
0.1000000000
0.10000000000000000555
0.50000000000000000000`,
      note: `Printing twenty digits is a handy debugging trick. It shows whether a value sits slightly above or slightly below the decimal you typed, which the next topic depends on.`
    }
  ]
};
