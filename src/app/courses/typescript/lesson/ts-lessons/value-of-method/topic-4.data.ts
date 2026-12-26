import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `4. Giving your own classes a value`,
  level: `intermediate`,
  paragraphs: [
    `A class that wraps one quantity can define valueOf and gains three things: comparisons with < and >, sorting without a special accessor, and an obvious way to get the raw number. Weights, durations and amounts of money are typical candidates.`,
    `You need no implements clause. The method replaces the inherited one, and TypeScript accepts number as return type because a number is assignable to Object. Add toString as well, otherwise template strings fall back to the inherited text.`,
    `Keep the class immutable. If valueOf can return something different tomorrow, a list sorted by it today is wrong without anybody having touched the list.`
  ],
  analogy: `A gift voucher is a piece of paper with one number that counts. You can put vouchers in order by value and never need to look at the drawings.`,
  wrongCode: `class Voucher {
  constructor(readonly cents: number) {}
  valueOf(): number {
    return this.cents;
  }
}

const discount: number = new Voucher(500);`,
  compilerError: `index.ts(8,7): error TS2322: Type 'Voucher' is not assignable to type 'number'.`,
  code: `class Voucher {
  constructor(readonly cents: number) {}
  valueOf(): number {
    return this.cents;
  }
  toString(): string {
    return \`voucher over \${(this.cents / 100).toFixed(2)}\`;
  }
}

const vouchers = [new Voucher(2500), new Voucher(500), new Voucher(1000)];
vouchers.sort((a, b) => a.valueOf() - b.valueOf());

console.log(vouchers.join(" < "));
console.log(vouchers.every((voucher, index) => index === 0 || voucher > vouchers[index - 1]!));`,
  compilerResult: `No errors.`,
  output: `voucher over 5.00 < voucher over 10.00 < voucher over 25.00
true`,
  note: `A class with valueOf is still not a number. You cannot pass it to Math.max or to a parameter of type number, and that is a good thing.`,
  mistakes: [
    `Defining valueOf on a class with several equally important fields. What is the numeric value of a customer?`,
    `Forgetting toString. Messages then contain [object Object], and only in the cases nobody tested.`
  ],
  edgeCases: [
    `The non-null assertion in the example is needed only with noUncheckedIndexedAccess. Without the option the element already counts as present.`
  ],
  subsections: [
    {
      heading: `4.1 Comparing with less than and greater than`,
      level: `beginner`,
      paragraphs: [
        `Relational operators call valueOf on both sides and compare the numbers. TypeScript lets you compare two values of one class. A class instance and a raw number are refused with TS2365, which protects you from comparing cents with euros by accident.`,
        `If you want the comparison with a number, unwrap first. The code then shows that you thought about the unit.`
      ],
      analogy: `Two boxers stand on the scales and the heavier one is announced. The scales compare weights and do not care about names.`,
      wrongCode: `class Weight {
  constructor(private readonly kg: number) {}
  valueOf(): number {
    return this.kg;
  }
}

console.log(new Weight(72) > 70);`,
      compilerError: `index.ts(8,13): error TS2365: Operator '>' cannot be applied to types 'Weight' and 'number'.`,
      code: `class Weight {
  constructor(private readonly kg: number) {}
  valueOf(): number {
    return this.kg;
  }
}

function heavier(a: Weight, b: Weight): Weight {
  return a >= b ? a : b;
}

const winner = heavier(new Weight(72), new Weight(68.5));
console.log(winner.valueOf(), winner.valueOf() > 70);`,
      compilerResult: `No errors.`,
      output: `72 true`,
      note: `There is no compile error if a class has no valueOf at all. The comparison is then done on the text [object Object] and is always false for < and >.`
    },
    {
      heading: `4.2 Equality ignores valueOf`,
      level: `intermediate`,
      paragraphs: [
        `Here is the trap in the feature. Two objects compared with === or == are compared by identity, and valueOf is never asked. Two different objects can satisfy a >= b and a <= b and still not be equal.`,
        `Give the class an equals method. Sets and Map keys behave the same way, so use the primitive value as the key if equal quantities should coincide.`
      ],
      analogy: `Two people of the same height are neither taller nor shorter than each other. They are still two people.`,
      wrongCode: `class Duration {
  constructor(readonly seconds: number) {}
  valueOf(): number {
    return this.seconds;
  }
}

const planned = new Duration(90);
const actual = new Duration(90);
console.log(planned >= actual, planned <= actual, planned === actual);`,
      compilerError: `No compiler error. At runtime:
true true false`,
      code: `class Duration {
  constructor(readonly seconds: number) {}
  valueOf(): number {
    return this.seconds;
  }
  equals(other: Duration): boolean {
    return this.seconds === other.seconds;
  }
}

const planned = new Duration(90);
const actual = new Duration(90);
console.log(planned.equals(actual));

const distinct = new Set([planned, actual].map((duration) => duration.valueOf()));
console.log(distinct.size);`,
      compilerResult: `No errors.`,
      output: `true
1`,
      note: `Offering < and > without an equals method leaves a gap that someone will fill with ===. Write equals at the same time.`
    }
  ]
};
