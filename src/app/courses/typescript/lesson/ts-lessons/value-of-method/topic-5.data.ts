import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `5. valueOf on the other built-in types`,
  level: `intermediate`,
  paragraphs: [
    `Number is not alone. String, Boolean, BigInt and Symbol have a valueOf that returns their primitive. Date returns the time in milliseconds, the same number as getTime. Arrays and ordinary objects keep the inherited version and return themselves.`,
    `The declared return types reflect this: string, boolean, bigint, symbol, and number for Date. In a union, the call gives you the union of the results. For string | number the expression value.valueOf() has the type string | number, so no narrowing took place.`
  ],
  analogy: `Ask people at a party what they do, and each answers in their own terms. The question is the same, the kind of answer is not.`,
  code: `const parts = {
  text: new String("aisle 9"),
  flag: new Boolean(false),
  stamp: new Date(Date.UTC(2024, 0, 1)),
  big: 12n,
};

console.log(typeof parts.text.valueOf(), typeof parts.flag.valueOf());
console.log(typeof parts.stamp.valueOf(), typeof parts.big.valueOf());

const shelves = ["A", "B"];
const result: Object = shelves.valueOf();
console.log(result === shelves);`,
  compilerResult: `No errors.`,
  output: `string boolean
number bigint
true`,
  note: `The last line shows that an array has no simpler value than itself. Converting it to a primitive goes through toString instead.`,
  mistakes: [
    `Expecting valueOf to copy an object or an array. You get the very same reference.`,
    `Calling valueOf on a value that may be null or undefined. Those two have no methods, and strict mode tells you so.`
  ],
  edgeCases: [
    `A wrapped false is truthy like every object. Unwrap Boolean objects before testing them, or better, never create them.`
  ],
  subsections: [
    {
      heading: `5.1 Dates as numbers`,
      level: `beginner`,
      paragraphs: [
        `Subtracting dates is common in JavaScript and forbidden in TypeScript, since Date is not one of the arithmetic types. Call getTime() on both sides. It returns the same value as valueOf and says more clearly what you mean.`,
        `Comparisons with < and > are allowed for two dates. Equality is not useful there, for the reason given above.`
      ],
      analogy: `To find out how long the film lasted, you note the time at the start and at the end and subtract the numbers. You do not subtract one clock from the other.`,
      wrongCode: `const doorsOpen = new Date("2024-05-02T18:00:00Z");
const showStart = new Date("2024-05-02T19:30:00Z");
const waitMinutes = (showStart - doorsOpen) / 60000;`,
      compilerError: `index.ts(3,22): error TS2362: The left-hand side of an arithmetic operation must be of type 'any', 'number', 'bigint' or an enum type.
index.ts(3,34): error TS2363: The right-hand side of an arithmetic operation must be of type 'any', 'number', 'bigint' or an enum type.`,
      code: `const doorsOpen = new Date("2024-05-02T18:00:00Z");
const showStart = new Date("2024-05-02T19:30:00Z");

const waitMinutes = (showStart.getTime() - doorsOpen.getTime()) / 60000;
console.log(waitMinutes, showStart > doorsOpen);
console.log(showStart.valueOf() === showStart.getTime());`,
      compilerResult: `No errors.`,
      output: `90 true
true`,
      note: `For dates that may be invalid, check the number: Number.isNaN(date.getTime()). A comparison with an invalid date is always false.`
    },
    {
      heading: `5.2 bigint has its own value`,
      level: `intermediate`,
      paragraphs: [
        `A bigint primitive unwraps to a bigint, never to a number. Mixing the two in one calculation is an error in both worlds: TypeScript reports TS2365, and the engine would throw a TypeError.`,
        `A function that accepts either needs to decide on one target type. Converting to number loses digits above 9007199254740991, converting to bigint fails for fractions.`
      ],
      analogy: `Two pipes with different threads do not fit together, however hard you turn. You need an adapter, and you have to pick its direction.`,
      wrongCode: `const donors = 3n;
const matched = donors.valueOf() * 2;`,
      compilerError: `index.ts(2,17): error TS2365: Operator '*' cannot be applied to types 'bigint' and 'number'.`,
      code: `function toBigInt(value: number | bigint): bigint {
  if (typeof value === "bigint") {
    return value;
  }
  if (!Number.isSafeInteger(value)) {
    throw new RangeError(\`\${value} cannot be converted safely\`);
  }
  return BigInt(value);
}

console.log(toBigInt(3n) * toBigInt(2));
try {
  toBigInt(0.5);
} catch (error) {
  console.log(error instanceof Error ? error.message : "failed");
}`,
      compilerResult: `No errors.`,
      output: `6n
0.5 cannot be converted safely`,
      note: `typeof on a bigint gives "bigint", and the checker narrows the union from it. No call to valueOf is needed here.`
    }
  ]
};
