import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `3. Who calls valueOf without telling you`,
  level: `intermediate`,
  paragraphs: [
    `When an operator needs a primitive and gets an object, the engine converts it. The conversion has a preference, called the hint. Arithmetic such as minus and times, unary plus and comparisons with < or > have the hint number. They try valueOf first and toString second. Template strings and String(value) have the hint string and ask in the reverse order.`,
    `The binary plus and == have no clear wish and pass the hint default. For nearly all objects that means valueOf first. Date is the exception and prefers its text.`,
    `If valueOf returns an object, the answer is ignored and the next method is asked. When neither delivers a primitive, you get the TypeError "Cannot convert object to primitive value".`
  ],
  analogy: `A clerk who needs an amount asks for the receipt first and accepts a verbal answer second. A clerk who needs a name for the door sign does it the other way round.`,
  diagram: `expression           hint      asks first   then
+x   x - y   x < y   number    valueOf      toString
\`\${x}\`  String(x)    string    toString     valueOf
x + y   x == y       default   valueOf      toString   (Date: toString first)`,
  wrongCode: `const parkedMinutes = { valueOf: () => 95, toString: () => "95 min" };
console.log(parkedMinutes * 2);`,
  compilerError: `index.ts(2,13): error TS2362: The left-hand side of an arithmetic operation must be of type 'any', 'number', 'bigint' or an enum type.`,
  code: `const parkedMinutes = {
  valueOf(): number {
    console.log("  valueOf asked");
    return 95;
  },
  toString(): string {
    console.log("  toString asked");
    return "95 min";
  },
};

console.log(+parkedMinutes);
console.log(\`\${parkedMinutes}\`);
console.log("parked: " + parkedMinutes);`,
  compilerResult: `No errors.`,
  output: `  valueOf asked
95
  toString asked
95 min
  valueOf asked
parked: 95`,
  note: `The third line surprises most people. Joining with a plus asks valueOf, the template string asks toString. The same object, two texts.`,
  mistakes: [
    `Relying on "text" + object to use toString. Use a template string or call toString yourself.`,
    `Returning a formatted string from valueOf. Comparisons then work on text, and "9 kg" counts as greater than "10 kg".`
  ],
  edgeCases: [
    `Ordinary objects inherit a valueOf that returns the object itself. That is not a primitive, so toString is used and you see [object Object].`
  ],
  subsections: [
    {
      heading: `3.1 What TypeScript allows and what not`,
      level: `intermediate`,
      paragraphs: [
        `The checker is stricter than the language. Minus, times and divide want number, bigint, any or an enum on both sides, and an object is refused with TS2362 or TS2363, even if it has a perfect valueOf. Unary plus is accepted on any object. So is < between two values of the same type.`,
        `In effect you are free to convert an object deliberately with +value or value.valueOf(), and you are stopped when the conversion happens in the middle of a formula.`
      ],
      analogy: `The customs officer lets you declare the goods and walk through. Carrying them past the desk without a word is what gets you stopped.`,
      wrongCode: `class Distance {
  constructor(private readonly metres: number) {}
  valueOf(): number {
    return this.metres;
  }
}

const lap = new Distance(400);
const warmUp = new Distance(150);
console.log(lap - warmUp);`,
      compilerError: `index.ts(10,13): error TS2362: The left-hand side of an arithmetic operation must be of type 'any', 'number', 'bigint' or an enum type.
index.ts(10,19): error TS2363: The right-hand side of an arithmetic operation must be of type 'any', 'number', 'bigint' or an enum type.`,
      code: `class Distance {
  constructor(private readonly metres: number) {}
  valueOf(): number {
    return this.metres;
  }
}

const lap = new Distance(400);
const warmUp = new Distance(150);

console.log(lap.valueOf() - warmUp.valueOf());
console.log(+lap - +warmUp);
console.log(lap > warmUp);`,
      compilerResult: `No errors.`,
      output: `250
250
true`,
      note: `Prefer the written out valueOf() or a named method in shared code. A lonely plus sign is easy to miss when reading.`
    },
    {
      heading: `3.2 Every object has a valueOf, but not a useful one`,
      level: `advanced`,
      paragraphs: [
        `The interface Object declares valueOf(): Object, and every value inherits it. So { }.valueOf() compiles and returns the object again. A generic function that calls value.valueOf() and expects a number has to say so in its types.`,
        `An interface with valueOf(): number does that. Plain objects do not fit it, because their inherited version promises Object. Numbers, dates and your own numeric classes do fit.`
      ],
      analogy: `Every house has a letterbox. A letterbox with a parcel shelf is rarer, and the courier needs to know which kind you have before he sets out.`,
      wrongCode: `interface HasNumericValue {
  valueOf(): number;
}

const parcel = { weight: 3 };
const measurable: HasNumericValue = parcel;`,
      compilerError: `index.ts(6,7): error TS2322: Type '{ weight: number; }' is not assignable to type 'HasNumericValue'.
  The types returned by 'valueOf()' are incompatible between these types.
    Type 'Object' is not assignable to type 'number'.`,
      code: `interface HasNumericValue {
  valueOf(): number;
}

function total(items: readonly HasNumericValue[]): number {
  return items.reduce<number>((sum, item) => sum + item.valueOf(), 0);
}

const crate = { slots: 6, valueOf: () => 6 };
console.log(total([4, new Number(2), crate, new Date(1000)]));`,
      compilerResult: `No errors.`,
      output: `1012`,
      note: `The date contributes its 1000 milliseconds, which is absurd. A type that only asks for a number cannot know what the number means.`
    }
  ]
};
