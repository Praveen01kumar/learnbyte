import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `1. The problem a type parameter solves`,
  level: `beginner`,
  paragraphs: [
    `Start with a function that works for one type. It takes an array of strings and returns the final string. Someone wants it for numbers, so a second version appears. By the fifth version you are maintaining five copies of the same two lines, and a bug fixed in one copy lives on in the other four.`,
    `What all five versions share is a relationship: whatever is in the array is what comes out. A type parameter lets you state exactly that. You declare it in angle brackets after the function name, as in lastEntry<T>, and then use T wherever the type belongs. T is a variable, but one that holds a type instead of a value.`,
    `When you call the function, the compiler works out what T stands for in that particular call, substitutes it everywhere in the signature, and checks the call against the result. Another call gets its own substitution. Nothing is remembered between calls.`
  ],
  analogy: `A cloakroom ticket works for coats, umbrellas and violins. The attendant has one rule for all of them: what you handed in is what you get back. Nobody needs a separate cloakroom per kind of object.`,
  wrongCode: `function lastEntry(entries: string[]): string | undefined {
  return entries[entries.length - 1];
}

const lapTimes = [71.2, 70.8, 69.9];
console.log(lastEntry(lapTimes));`,
  compilerError: `index.ts(6,23): error TS2345: Argument of type 'number[]' is not assignable to parameter of type 'string[]'.
  Type 'number' is not assignable to type 'string'.`,
  code: `function lastEntry<T>(entries: T[]): T | undefined {
  return entries[entries.length - 1];
}

const lapTimes = [71.2, 70.8, 69.9];
const drivers = ["Noor", "Emil"];

const finalLap = lastEntry(lapTimes);
const finalDriver = lastEntry(drivers);

console.log(finalLap?.toFixed(2));
console.log(finalDriver?.toUpperCase());`,
  compilerResult: `No errors. finalLap is number | undefined and finalDriver is string | undefined, both from one declaration.`,
  output: `69.90
EMIL`,
  note: `Look for the same letter appearing in the input and in the output. That repetition is the whole point: it carries information from one place to the other.`,
  mistakes: [
    `Copying a function per type and promising to keep the copies in sync. The first forgotten copy becomes a bug report.`,
    `Reading T as "any type goes". Inside one call T is one specific type, and every place that mentions T must agree on it.`
  ],
  edgeCases: [
    `A type parameter costs nothing at runtime. There is one JavaScript function, no matter how many types it is used with.`
  ],
  subsections: [
    {
      heading: `1.1 Why any is not a generic`,
      level: `beginner`,
      paragraphs: [
        `The tempting shortcut is items: any[]. It accepts every array, and so does the generic version. The difference shows up one line later. A function returning any hands you a value the compiler has stopped watching, so a misspelled or impossible method call compiles and explodes when it runs.`,
        `A generic function forgets nothing. If numbers went in, a number comes out, and the mistake is reported before you run anything. Accepting many types and losing the type are two separate things, and only any does both.`
      ],
      analogy: `Two couriers will both carry any parcel. One keeps the label on. The other peels it off "to keep things flexible", and now you are shaking boxes to find out which one is your lamp.`,
      wrongCode: `function middleItem(items: any[]): any {
  return items[Math.floor(items.length / 2)];
}

const ticketPrice = middleItem([12, 18, 25]);
console.log(ticketPrice.toUpperCase());`,
      compilerError: `No compiler error. At runtime:
TypeError: ticketPrice.toUpperCase is not a function`,
      code: `function middleItem<Item>(items: Item[]): Item | undefined {
  return items[Math.floor(items.length / 2)];
}

const ticketPrice = middleItem([12, 18, 25]);
if (ticketPrice !== undefined) {
  console.log(\`median ticket: \${ticketPrice.toFixed(2)}\`);
}`,
      compilerResult: `No errors.`,
      output: `median ticket: 18.00`,
      note: `With the generic version, ticketPrice.toUpperCase() is a compile error, because the compiler still knows the value is a number.`
    },
    {
      heading: `1.2 Naming the blanks`,
      level: `beginner`,
      paragraphs: [
        `T is a habit, not a keyword. Any identifier works, and once there is more than one parameter, good names pay for themselves. Common short names are T for a type, K for a key, V for a value and E for an element or an error. Longer names such as Row or Payload are just as valid.`,
        `You can declare several parameters separated by commas. Each is filled independently, so a function that joins two things can keep both types apart in its result.`
      ],
      analogy: `A form with one blank line can get away with "fill in here". A form with four blanks needs labels, or people will write their postcode where the phone number goes.`,
      wrongCode: `function pairUp<Left, Right>(left: Left, right: Right): [Left, Right] {
  return [right, left];
}`,
      compilerError: `index.ts(2,11): error TS2322: Type 'Right' is not assignable to type 'Left'.
  'Left' could be instantiated with an arbitrary type which could be unrelated to 'Right'.
index.ts(2,18): error TS2322: Type 'Left' is not assignable to type 'Right'.
  'Right' could be instantiated with an arbitrary type which could be unrelated to 'Left'.`,
      code: `function pairUp<Left, Right>(left: Left, right: Right): [Left, Right] {
  return [left, right];
}

const seat = pairUp("Row F", 12);
const [rowName, seatNumber] = seat;

console.log(rowName.replace("Row ", ""), seatNumber + 1);`,
      compilerResult: `No errors.`,
      output: `F 13`,
      note: `Swapping the two values in the return statement is caught because Left and Right are different blanks, even though a particular call might fill both with string.`
    }
  ]
};
