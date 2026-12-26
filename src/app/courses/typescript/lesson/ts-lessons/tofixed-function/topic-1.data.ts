import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `1. What toFixed gives you back`,
  level: `beginner`,
  paragraphs: [
    `Every number in JavaScript can call toFixed. You pass how many digits you want after the decimal point, and you receive a string. In the type declarations that ship with TypeScript the method reads toFixed(fractionDigits?: number): string, and the last word of that line explains most of the errors you will ever see around it.`,
    `Why a string? Because a number cannot remember trailing zeros. The numeric values 2.5 and 2.50 are the same value in memory, so there is no such thing as a number with two decimals. Only text can carry the difference. toFixed is therefore a formatting method, not a rounding method that happens to print nicely.`,
    `When it runs, the engine takes the exact stored value, looks for the integer that comes closest after scaling by the requested power of ten, writes out the digits of that integer, and places the decimal point. The original variable is never touched.`
  ],
  analogy: `A petrol pump measures fuel continuously, but the display has a fixed row of digit wheels. The display is a picture of the amount. Reading it does not change how much fuel is in your tank.`,
  wrongCode: `const litres = 41.273;
const shown: number = litres.toFixed(2);`,
  compilerError: `index.ts(2,7): error TS2322: Type 'string' is not assignable to type 'number'.`,
  code: `const litres = 41.273;
const shown: string = litres.toFixed(2);

console.log(shown, typeof shown);
console.log(litres, typeof litres);`,
  compilerResult: `No errors.`,
  output: `41.27 string
41.273 number`,
  note: `Hover over the call in your editor when in doubt. Seeing string there takes a second, finding a glued-together total in production takes an afternoon.`,
  mistakes: [
    `Expecting toFixed to change the variable. Numbers are immutable, so a call whose result you ignore does nothing.`,
    `Annotating the result as number because it looks like one. The compiler answers with TS2322.`
  ],
  edgeCases: [
    `Calling the method on an integer literal needs care: 25.toFixed(2) is a syntax error, because the parser reads the dot as a decimal point. Write (25).toFixed(2) or put the number in a variable.`
  ],
  subsections: [
    {
      heading: `1.1 Padding: the zeros people forget about`,
      level: `beginner`,
      paragraphs: [
        `toFixed does not only cut digits off. It also adds zeros until the requested count is reached. That is what makes columns of prices line up, and it is the thing you lose the moment you convert the result back to a number.`,
        `Math.round cannot do this for you. Dividing a rounded integer by 100 gives 7.5, never 7.50, however hard you round.`
      ],
      analogy: `A scoreboard at a swimming pool shows 58.10, not 58.1. Spectators compare lanes at a glance, and a missing digit would make two times look less alike than they are.`,
      code: `const laneTimes: number[] = [58.1, 57, 59.348];

for (const seconds of laneTimes) {
  const rounded = Math.round(seconds * 100) / 100;
  console.log(String(rounded).padStart(6), "|", seconds.toFixed(2).padStart(6));
}`,
      compilerResult: `No errors.`,
      output: `  58.1 |  58.10
    57 |  57.00
 59.35 |  59.35`,
      note: `Combine toFixed with padStart when you print tables. Fixed decimals align the points, padStart aligns the left edge.`
    },
    {
      heading: `1.2 Adding a formatted number to another number`,
      level: `beginner`,
      paragraphs: [
        `The plus operator is where the string return type bites. With a string on either side, plus means concatenation, and TypeScript permits it because joining text and numbers is ordinary JavaScript. No error appears at the plus sign itself.`,
        `An annotated return type moves the complaint to a useful place. Declare that the function returns number, and the accidental string is caught at the return statement.`
      ],
      analogy: `Two people write amounts on sticky notes. Laying the notes side by side gives you a longer note, not a sum. To add them you have to read the amounts first.`,
      wrongCode: `function withDelivery(basket: number, delivery: number): number {
  return basket.toFixed(2) + delivery;
}`,
      compilerError: `index.ts(2,3): error TS2322: Type 'string' is not assignable to type 'number'.`,
      code: `function withDelivery(basket: number, delivery: number): string {
  return (basket + delivery).toFixed(2);
}

const basket = 18.4;
console.log("glued:", basket.toFixed(2) + 3.5);
console.log("added:", withDelivery(basket, 3.5));`,
      compilerResult: `No errors.`,
      output: `glued: 18.403.5
added: 21.90`,
      note: `Do the arithmetic first and format last. If toFixed appears in the middle of a calculation, something is in the wrong order.`
    }
  ]
};
