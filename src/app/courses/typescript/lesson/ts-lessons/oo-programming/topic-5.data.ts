import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `5. Polymorphism: one call, many behaviours`,
  level: `intermediate`,
  paragraphs: [
    `Polymorphism is the payoff for the previous topics. A caller holds a list of things under one type and calls the same method on each. Every object answers in its own way, and there is no if chain asking what it is.`,
    `JavaScript resolves the method on the actual object at the moment of the call. TypeScript's part is to prove beforehand that every member of the list has such a method with a fitting signature. Adding a new variant means adding a class. The loop that uses it stays as it was.`,
    `Compare that with a switch on a type field spread over six files. Each new variant sends you hunting through all of them.`
  ],
  analogy: `The conductor raises the baton and everybody plays. The violinist bows, the drummer strikes. The conductor does not walk around explaining to each musician how the instrument works.`,
  wrongCode: `interface Discount {
  apply(total: number): number;
}

const loyalty: Discount = { apply: (total) => total * 0.95 };
const banner = { text: "Sale!" };

const discounts: Discount[] = [loyalty, banner];`,
  compilerError: `index.ts(8,41): error TS2741: Property 'apply' is missing in type '{ text: string; }' but required in type 'Discount'.`,
  code: `interface Discount {
  readonly name: string;
  apply(total: number): number;
}

class PercentOff implements Discount {
  constructor(readonly name: string, private readonly percent: number) {}
  apply(total: number): number {
    return total * (1 - this.percent / 100);
  }
}

class FixedAmount implements Discount {
  constructor(readonly name: string, private readonly amount: number) {}
  apply(total: number): number {
    return Math.max(total - this.amount, 0);
  }
}

const discounts: Discount[] = [new PercentOff("loyalty", 10), new FixedAmount("voucher", 15)];
let orderTotal = 90;
for (const discount of discounts) {
  orderTotal = discount.apply(orderTotal);
  console.log(discount.name, orderTotal.toFixed(2));
}`,
  compilerResult: `No errors.`,
  output: `loyalty 81.00
voucher 66.00`,
  note: `Order matters in this example: ten percent first and then the voucher gives a different total than the reverse. Polymorphism hides how each step works, not that there are steps.`,
  mistakes: [
    `Checking instanceof inside code that already has a common type. It usually means a method is missing from the interface.`,
    `Naming the same operation differently in each class, so no shared type is possible.`
  ],
  edgeCases: [
    `Engines cache method lookups, so the indirection is rarely worth worrying about. Measure before you flatten a clean design for speed.`
  ],
  subsections: [
    {
      heading: `5.1 No common ancestor needed`,
      level: `intermediate`,
      paragraphs: [
        `In many languages polymorphism requires a declared relationship. TypeScript asks only whether the members fit. A class from a library, an object literal and your own class can sit in one array, provided each has the members the type lists.`,
        `That helps with code you cannot change. Write an interface that describes the bit you use, and existing objects already satisfy it. Built-ins such as Map and Set can match your interface without knowing about it.`
      ],
      analogy: `Anyone who can hold the ladder may help. You do not ask for a certificate of ladder holding, you look at whether they have two free hands.`,
      wrongCode: `interface Sized {
  readonly size: number;
}

const things: Sized[] = [new Set([1, 2]), ["a", "b", "c"]];`,
      compilerError: `index.ts(5,43): error TS2741: Property 'size' is missing in type '[string, string, string]' but required in type 'Sized'.`,
      code: `interface Sized {
  readonly size: number;
}

class Crate {
  constructor(private readonly bottles: number) {}
  get size(): number {
    return this.bottles;
  }
}

const things: Sized[] = [
  new Set(["oak", "pine"]),
  new Map([["door", 3]]),
  new Crate(12),
  { size: 40 },
];

const total = things.reduce((sum, thing) => sum + thing.size, 0);
console.log(total);`,
      compilerResult: `No errors.`,
      output: `55`,
      note: `Arrays fail the test only because they call it length. The Object types lesson covers how the comparison works in full.`
    },
    {
      heading: `5.2 Methods or a discriminated union?`,
      level: `advanced`,
      paragraphs: [
        `TypeScript offers a second way to handle variants: a union of plain object types with a shared literal field, and functions that switch on it. Neither approach wins everywhere.`,
        `With classes, adding a variant is cheap and adding an operation means editing every class. With a union, adding an operation is one new function and adding a variant means visiting every switch. The compiler can point you to those places if each switch ends with a never check. Ask which of the two grows faster in your project.`
      ],
      analogy: `A cookbook can be sorted by dish or by technique. Sorted by dish, a new dish is one new page. Sorted by technique, a new technique is one new page. No order makes both cheap.`,
      wrongCode: `type ParcelEvent =
  | { kind: "scanned"; place: string }
  | { kind: "delivered"; signedBy: string }
  | { kind: "lost" };

function headline(event: ParcelEvent): string {
  switch (event.kind) {
    case "scanned":
      return \`seen in \${event.place}\`;
    case "delivered":
      return \`signed by \${event.signedBy}\`;
    default: {
      const missing: never = event;
      return missing;
    }
  }
}`,
      compilerError: `index.ts(13,13): error TS2322: Type '{ kind: "lost"; }' is not assignable to type 'never'.`,
      code: `type ParcelEvent =
  | { kind: "scanned"; place: string }
  | { kind: "delivered"; signedBy: string }
  | { kind: "lost" };

function headline(event: ParcelEvent): string {
  switch (event.kind) {
    case "scanned":
      return \`seen in \${event.place}\`;
    case "delivered":
      return \`signed by \${event.signedBy}\`;
    case "lost":
      return "we are looking for it";
    default: {
      const missing: never = event;
      return missing;
    }
  }
}

const history: ParcelEvent[] = [
  { kind: "scanned", place: "Lyon" },
  { kind: "delivered", signedBy: "M. Petit" },
  { kind: "lost" },
];
console.log(history.map(headline).join(" / "));`,
      compilerResult: `No errors.`,
      output: `seen in Lyon / signed by M. Petit / we are looking for it`,
      note: `The assignment to never compiles only while every kind is handled. Forget one and the error names the forgotten object type.`
    }
  ]
};
