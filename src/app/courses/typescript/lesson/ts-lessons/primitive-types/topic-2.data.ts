import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `2. number: one type for every whole number and every decimal`,
  level: `beginner`,
  paragraphs: [
    `TypeScript has a single type for ordinary numbers, and it is called number. It covers 4, 12.5, -7, 0xff, 1e6, and also the odd members NaN and Infinity. There is no int, no float, no double and no long. A ticket count, a ticket price, a wallet balance and a latitude are all just number, so the type tells you far less than you might hope.`,
    `Internally a number is a 64-bit IEEE-754 double: one sign bit, eleven exponent bits and 52 fraction bits. That gives you exact whole numbers up to 2 to the power 53 minus 1, which is 9007199254740991 and is exposed as Number.MAX_SAFE_INTEGER. Past that point neighbouring integers collapse onto the same double. Fractions are worse, because a value such as 0.1 has no exact binary form and gets rounded on the way in. The engine may store small whole numbers more cheaply, but you cannot see or control that from the type system.`,
    `The syntax is as short as it gets: const seatsBooked: number = 4, or simply const seatsBooked = 4 and let the checker infer number. The catch is what the compiler does not check. It will happily accept 1.5 where you meant a whole number of seats, and it cannot tell a price from a quantity. Ranges and integer-ness have to be checked at runtime, or approximated with branded types, which topic 6 previews.`
  ],
  analogy: `A pocket calculator has a fixed-width display. It shows plenty of digits, but one third gets cut off after a while, and multiplying the cut-off result by three never quite returns to one. A double behaves like that calculator: fine for everyday sums, quietly wrong at the edges.`,
  wrongCode: `const seats: int = 4;
console.log(seats);`,
  compilerError: `index.ts(1,14): error TS2304: Cannot find name 'int'.`,
  code: `const seatsBooked = 4;
const ticketPrice = 12.5;
const orderTotal = seatsBooked * ticketPrice;

console.log(orderTotal, typeof orderTotal, Number.isInteger(seatsBooked));
console.log(Number.MAX_SAFE_INTEGER);
console.log(Number.MAX_SAFE_INTEGER + 1 === Number.MAX_SAFE_INTEGER + 2);`,
  compilerResult: `No errors. All three constants are inferred as number, and the last comparison shows two different sums landing on one double.`,
  output: `50 number true
9007199254740991
true`,
  note: `When someone asks how to declare an integer in TypeScript, the honest answer is that you cannot at the type level. You validate with Number.isInteger and move on.`,
  mistakes: [
    `Searching for int, float or double types. Only number exists, and bigint is a separate, incompatible type.`,
    `Comparing the results of decimal arithmetic with ===, as in a total equal to 0.3, instead of working in whole cents.`,
    `Treating NaN as an error that gets thrown. It is a perfectly ordinary number value that spreads silently through every later calculation.`
  ],
  edgeCases: [
    `Whole numbers above Number.MAX_SAFE_INTEGER are not exact. A database id of 9007199254740993 read as a number is stored as ...992, so large ids belong in strings or bigint.`,
    `There is a negative zero. 0 * -1 gives -0, which is === to 0 but different under Object.is, and String(-0) is "0", so you rarely notice it until you divide by it and get -Infinity.`,
    `The bitwise operators convert their operands to 32-bit signed integers first, so 2 ** 32 | 0 is 0. Do not use them on money or on ids that can be large.`
  ],
  subsections: [
    {
      heading: `2.1 Decimal, hexadecimal, octal, binary and exponent literals`,
      level: `beginner`,
      paragraphs: [
        `A number literal can be written in several bases, and all of them produce the same kind of value. Plain digits are decimal. A leading 0x means hexadecimal, 0o means octal and 0b means binary. Scientific notation uses e, so 2.5e3 is 2500. Once the program is running there is no memory of how you spelled the literal, since the engine just holds a double.`,
        `The old octal form with only a leading zero, like 0755, is a trap from the C era. Strict-mode JavaScript refuses it at runtime with a SyntaxError, and TypeScript refuses it at compile time with TS1085, which suggests the 0o755 spelling. Notice that tsc is protecting you from a different spelling of the same number, not from a type mistake.`,
        `If you need to see a value in another base, call toString with the radix, as in value.toString(16) or value.toString(2). Pair it with padStart when you want fixed-width output. The reverse direction, from text to number in a given base, is parseInt(text, radix), and it is the one place where parseInt is still the right tool.`
      ],
      analogy: `One hundred and fifty written as 150 on a price tag, as CL in Roman numerals, or as 10010110 on a binary counter is still the same number of coins in the till. The base is how you wrote it down.`,
      wrongCode: `const walletMode = 0755;
console.log(walletMode);`,
      compilerError: `index.ts(1,20): error TS1085: Octal literals are not available when targeting ECMAScript 5 and higher. Use the syntax '0o755'.`,
      code: `const ticketLimit = 255;
const sameLimitInHex = 0xff;
const walletMode = 0o755;
const walletFlags = 0b1010;
const bigRefund = 2.5e3;

console.log(ticketLimit === sameLimitInHex, walletMode, walletFlags, bigRefund);
console.log(sameLimitInHex.toString(16), walletFlags.toString(2).padStart(8, "0"));`,
      compilerResult: `No errors. Every constant is inferred as the literal-typed number it is written as, and all of them behave like ordinary numbers.`,
      output: `true 493 10 2500
ff 00001010`,
      note: `Hex and binary shine in flag fields and colour codes. For money and counts, stay with decimal, because it is what the reader of the code expects.`
    },
    {
      heading: `2.2 Numeric separators and what each target emits`,
      level: `intermediate`,
      paragraphs: [
        `Numeric separators let you put underscores inside a literal to group digits, so 1_000_000 reads as one million. They arrived in ECMAScript 2021, and TypeScript has understood them since version 2.7. The underscore is purely visual and the value is the same as if you had left it out.`,
        `What gets written to the output file depends on your target. With target ES2021 or later, tsc keeps the underscores because the runtime can parse them. With anything lower it removes them and writes the plain number, so an older browser never sees a syntax it cannot read. The compiled code below was produced with target ES2020, which is why the separators are gone.`,
        `There are rules about where an underscore may sit. You cannot put two in a row, cannot put one at the start or end of the digits, and cannot put one next to the decimal point or right after a base prefix such as 0x. The compiler reports those as TS6189 and TS6188. In the other direction, the number text you read from a user may not contain separators, so Number("1_000") is NaN.`
      ],
      analogy: `A cheque has the amount written both in digits and in words, and the commas in the digits help your eye. The bank only cares about the amount. Numeric separators are those commas, written for the human reader.`,
      tsconfig: `{
  "compilerOptions": {
    "target": "ES2020",
    "strict": true
  }
}`,
      wrongCode: `const dailyLimit = 1__000_000;
console.log(dailyLimit);`,
      compilerError: `index.ts(1,22): error TS6189: Multiple consecutive numeric separators are not permitted.`,
      code: `const dailyLimit = 1_000_000;
const ticketsSold = 12_500;
const hexMask = 0xFF_EC_DE_5E;
const refundRate = 0.000_5;

console.log(dailyLimit + ticketsSold, hexMask, refundRate);
console.log(Number("1_000"));`,
      compilerResult: `No errors. With target ES2020 the separators are removed in the emitted JavaScript.`,
      emittedJs: `const dailyLimit = 1000000;
const ticketsSold = 12500;
const hexMask = 4293713502;
const refundRate = 0.0005;
console.log(dailyLimit + ticketsSold, hexMask, refundRate);
console.log(Number("1_000"));`,
      output: `1012500 4293713502 0.0005
NaN`,
      note: `Use separators for constants that are read often by humans, like limits and timeouts. Do not group the digits of an id, which is not a quantity.`
    },
    {
      heading: `2.3 NaN, Infinity and turning text into numbers safely`,
      level: `intermediate`,
      paragraphs: [
        `Text that comes from an input element is always a string, and several JavaScript functions can turn it into a number, each with its own personality. Number(text) is strict about the whole string: "12abc" gives NaN, but it treats an empty string as 0 and Number(null) as 0, which surprises people. parseInt("12abc", 10) reads as far as it can and returns 12, and parseFloat does the same for decimals. The unary plus in +text behaves exactly like Number(text).`,
        `NaN stands for not-a-number, yet typeof NaN is "number", and NaN is the only value that is not equal to itself. That means balance === NaN is always false. TypeScript spots the pattern and reports TS2845, This condition will always return 'false'. The way out is Number.isNaN(value). Avoid the global isNaN: it coerces its argument first, so isNaN("hello") is true for a reason you did not intend, and the compiler only accepts numbers there anyway.`,
        `Infinity comes from dividing by zero or from overflowing the double range, and Number.isFinite rejects both Infinity and NaN in a single call. A careful parser combines the pieces: trim the text, reject the empty string, convert with Number, and accept the result only if it is finite. The function below returns number or null, so callers are forced to handle the failure.`
      ],
      analogy: `A ticket scanner at an event gate either beeps green or shows a red light. NaN is the red light, except it never turns off and taints every later count at the gate. You check the light on each scan, not after the evening headcount has been printed.`,
      wrongCode: `const walletBalance = Number("abc");
if (walletBalance === NaN) {
  console.log("balance is not a number");
}`,
      compilerError: `index.ts(2,5): error TS2845: This condition will always return 'false'.`,
      code: `function parseAmount(text: string): number | null {
  const trimmed = text.trim();
  const value = Number(trimmed);
  return trimmed !== "" && Number.isFinite(value) ? value : null;
}

console.log(parseAmount("250.75"), parseAmount(" 40 "), parseAmount("12abc"), parseAmount(""));
console.log(parseInt("12abc", 10), Number("12abc"), +"", Number(null), Number(undefined));
console.log(1 / 0, -1 / 0, 0 / 0, Number.isNaN(Number("abc")));`,
      compilerResult: `No errors. The return type number | null tells every caller that parsing can fail.`,
      output: `250.75 40 null null
12 NaN 0 0 NaN
Infinity -Infinity NaN true`,
      note: `Always pass the radix to parseInt. Leaving it off is legal, but "0x1A" is then read as hexadecimal, which is rarely what you wanted.`
    },
    {
      heading: `2.4 Floating-point error, money in cents and formatting for display`,
      level: `intermediate`,
      paragraphs: [
        `The famous result 0.1 + 0.2 is 0.30000000000000004, and it is not a JavaScript bug. Both operands are stored as the nearest double and the tiny errors add up. The same thing happens in any language that uses binary floating point. For a wallet, the practical answer is to keep amounts as a whole number of the smallest unit, cents or paise, and do arithmetic on those integers, which stay exact until you cross 2 to the power 53.`,
        `Display is a separate job. Dividing by one hundred and formatting at the last moment keeps the rounding out of your business logic. Intl.NumberFormat gives locale-aware currency output with the right grouping and symbol, and it is a better choice than building strings with toFixed. toFixed returns a string, not a number, and the compiler enforces that by raising TS2322 when you assign the result to a number variable.`,
        `toFixed also rounds the stored double, not the decimal you typed, so (1.005).toFixed(2) is "1.00" and not "1.01", because the double behind 1.005 is just below it. If you must round in code, round integer cents with Math.round. Use a decimal library or integer arithmetic for anything that gets audited. We keep to cents because it needs no extra dependency.`
      ],
      analogy: `A cashier who handles coins never says that a till holds 59.97 rupees. They count 5997 paise, which are whole coins and cannot be split further. The receipt printed for the customer shows rupees and a decimal point, but the till drawer deals only in paise.`,
      wrongCode: `const shownTotal: number = (1234.5678).toFixed(2);
console.log(shownTotal);`,
      compilerError: `index.ts(1,7): error TS2322: Type 'string' is not assignable to type 'number'.`,
      code: `console.log(0.1 + 0.2, 0.1 + 0.2 === 0.3);

const topUpCents = 1999;
const topUps = 3;
const balanceCents = topUpCents * topUps;

const rupees = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" });
console.log(balanceCents, rupees.format(balanceCents / 100));
console.log((1234.5678).toFixed(2), typeof (1234.5678).toFixed(2));`,
      compilerResult: `No errors. toFixed has the type string, so the last typeof prints string.`,
      output: `0.30000000000000004 false
5997 ₹59.97
1234.57 string`,
      note: `The en-IN locale groups 1234567.5 as 12,34,567.5, with three digits first and pairs after that. Ask for a locale instead of hard-coding commas.`
    }
  ]
};
