import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `3. Behaviour that travels with the data`,
  level: `beginner`,
  paragraphs: [
    `Methods are functions written inside the class body. They reach the instance through this, and TypeScript knows that this is an instance of the class, so every access through it is checked. Forgetting this is a typical early mistake, and the compiler has a message for that too.`,
    `Why put a function in the class at all? Because the rules about the data then live next to the data. If a jar can hold twelve cookies at most, one add method can enforce it. When twenty places in the code change the count directly, no single place does.`,
    `Internally a method is stored on the prototype, an object that all instances point to. When you write jar.add(3), JavaScript finds no add on the jar itself, follows the link to the prototype and finds it there. That is why adding methods does not make instances heavier.`
  ],
  analogy: `Every branch of a bank has its own safe, but all of them follow the same handbook. You do not print a new handbook for each safe.`,
  wrongCode: `class CookieJar {
  count = 0;

  add(amount: number): void {
    count += amount;
  }
}`,
  compilerError: `index.ts(5,5): error TS2663: Cannot find name 'count'. Did you mean the instance member 'this.count'?`,
  code: `class CookieJar {
  count = 0;
  readonly capacity = 12;

  add(amount: number): number {
    const room = this.capacity - this.count;
    const stored = Math.min(room, amount);
    this.count += stored;
    return amount - stored;
  }
}

const jar = new CookieJar();
console.log(jar.add(9));
console.log(jar.add(5));
console.log(jar.count, Object.hasOwn(jar, "add"));`,
  compilerResult: `No errors.`,
  output: `0
2
12 false`,
  note: `The last value printed is false. The jar owns its count, but add belongs to CookieJar.prototype.`,
  mistakes: [
    `Leaving out this and expecting the field to be in scope, as it would be in Java or C#. In TypeScript and JavaScript this is never implied.`,
    `Passing a method around as a bare function, for example jar.add handed to an event listener. The object is lost on the way and this is no longer the jar.`
  ],
  edgeCases: [
    `Return types on methods are inferred, but writing them on public methods catches a forgotten return and keeps error messages near the mistake.`
  ],
  subsections: [
    {
      heading: `3.1 Computed values with get`,
      level: `beginner`,
      paragraphs: [
        `A getter looks like a property from outside and runs a function inside. Use one for values that follow from other fields, such as a total or a formatted name. There is then no second field to keep in step.`,
        `When a class has a getter and no setter, TypeScript treats the property as readonly. Assigning to it is a compile error rather than a surprise.`
      ],
      analogy: `The clock on an oven shows the time remaining. You can read it, but you cannot make the cake finish by writing a new number on the glass.`,
      wrongCode: `class PlantTray {
  constructor(readonly rows: number, readonly perRow: number) {}

  get total(): number {
    return this.rows * this.perRow;
  }
}

const tray = new PlantTray(4, 6);
tray.total = 30;`,
      compilerError: `index.ts(10,6): error TS2540: Cannot assign to 'total' because it is a read-only property.`,
      code: `class PlantTray {
  constructor(public rows: number, readonly perRow: number) {}

  get total(): number {
    return this.rows * this.perRow;
  }
}

const seedlings = new PlantTray(4, 6);
console.log(seedlings.total);
seedlings.rows = 5;
console.log(seedlings.total);`,
      compilerResult: `No errors.`,
      output: `24
30`,
      note: `Keep getters cheap and free of side effects. People read a property without expecting it to sort ten thousand records.`
    },
    {
      heading: `3.2 Testing for a class at runtime`,
      level: `intermediate`,
      paragraphs: [
        `Because the class exists in the output, value instanceof SomeClass works, and TypeScript uses it to narrow a union. This is the main practical advantage over interfaces when a function receives several kinds of object.`,
        `The test looks at the prototype chain, not at the fields. An object that came out of JSON.parse has the right data and still fails it.`
      ],
      analogy: `A club checks the stamp on your wrist, not whether you look like a member. Someone with the same haircut and no stamp waits outside.`,
      wrongCode: `class CardPayment {
  constructor(readonly lastDigits: string) {}
}
class CashPayment {
  constructor(readonly tendered: number) {}
}

function receipt(payment: CardPayment | CashPayment): string {
  return "card " + payment.lastDigits;
}`,
      compilerError: `index.ts(9,28): error TS2339: Property 'lastDigits' does not exist on type 'CardPayment | CashPayment'.
  Property 'lastDigits' does not exist on type 'CashPayment'.`,
      code: `class CardPayment {
  constructor(readonly lastDigits: string) {}
}
class CashPayment {
  constructor(readonly tendered: number) {}
}

function receipt(payment: CardPayment | CashPayment): string {
  if (payment instanceof CardPayment) {
    return \`card ending \${payment.lastDigits}\`;
  }
  return \`cash, received \${payment.tendered}\`;
}

console.log(receipt(new CardPayment("4242")));
console.log(receipt(new CashPayment(50)));
const parsed: CardPayment = JSON.parse('{"lastDigits":"4242"}');
console.log(parsed instanceof CardPayment);`,
      compilerResult: `No errors.`,
      output: `card ending 4242
cash, received 50
false`,
      note: `The parsed object satisfies the compiler because JSON.parse returns any. It has no link to the class, so rebuild real instances with new when you load data.`
    }
  ]
};
