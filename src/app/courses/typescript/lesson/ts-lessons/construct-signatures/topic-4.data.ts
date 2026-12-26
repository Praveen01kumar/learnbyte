import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `4. Abstract classes and closed constructors`,
  level: `advanced`,
  paragraphs: [
    `An abstract class has a constructor, yet nobody may call it directly. TypeScript expresses that with a separate kind of signature: abstract new (...) => T, introduced in 4.2. A value of this type cannot be used with new. You can extend it, use it with instanceof, or read its types.`,
    `The assignment rules follow from that. A concrete class fits an abstract signature, because someone who promises not to create instances cannot be harmed by a class that would allow it. An abstract class does not fit a concrete signature, since the receiver would call new. The compiler says so clearly: "Cannot assign an abstract constructor type to a non-abstract constructor type".`,
    `Use the abstract form in the parameters of functions that only compare or register classes. It accepts more, and it tells the reader that nothing will be created here.`
  ],
  analogy: `The pattern for a coat is not a coat, and a shop that sells coats sends you away if you want to buy the pattern. A museum of tailoring takes both.`,
  wrongCode: `abstract class Payment {
  constructor(readonly cents: number) {}
  abstract settle(): string;
}

function open(Kind: new (cents: number) => Payment): Payment {
  return new Kind(500);
}

open(Payment);`,
  compilerError: `index.ts(10,6): error TS2345: Argument of type 'typeof Payment' is not assignable to parameter of type 'new (cents: number) => Payment'.
  Cannot assign an abstract constructor type to a non-abstract constructor type.`,
  code: `abstract class Payment {
  constructor(readonly cents: number) {}
  abstract settle(): string;
}
class CardPayment extends Payment {
  settle(): string { return \`card \${this.cents}\`; }
}
class CashPayment extends Payment {
  settle(): string { return \`cash \${Math.round(this.cents / 5) * 5}\`; }
}

function onlyOf<T>(Kind: abstract new (...args: never[]) => T, items: object[]): T[] {
  return items.filter((item): item is T & object => item instanceof Kind);
}

const today = [new CardPayment(1299), new CashPayment(703), new Date(0)];
console.log(onlyOf(Payment, today).map((payment) => payment.settle()));
console.log(onlyOf(CashPayment, today).length);`,
  compilerResult: `No errors.`,
  output: `[ 'card 1299', 'cash 705' ]
1`,
  note: `onlyOf(Payment, today) returns Payment[] although Payment is abstract. With a plain new signature the first call would not compile.`,
  mistakes: [
    `Removing abstract from a base class because a helper refuses it. Change the helper's parameter to abstract new.`,
    `Using instanceof across different copies of a package. Each copy has its own class, and the test is false.`
  ],
  edgeCases: [
    `never[] in the parameter position means that this function will not construct anything. Any constructor matches it.`
  ],
  subsections: [
    {
      heading: `4.1 Private and protected constructors`,
      level: `advanced`,
      paragraphs: [
        `A class with a private constructor does not fit a public construct signature. The compiler refuses with TS2322 and names the reason. That is intended: the author wants all instances to come from a factory method, and handing the class to a generic creator would get around it.`,
        `What you can pass on is the factory method. It is a function, so its type is a function type, and any class can offer one.`
      ],
      analogy: `The kitchen door says "staff only". Guests who want soup order it from the waiter, and he knows how to get in.`,
      wrongCode: `class Voucher {
  private constructor(readonly code: string) {}
  static issue(code: string): Voucher {
    return new Voucher(code.toUpperCase());
  }
}

const VoucherClass: new (code: string) => Voucher = Voucher;`,
      compilerError: `index.ts(8,7): error TS2322: Type 'typeof Voucher' is not assignable to type 'new (code: string) => Voucher'.
  Cannot assign a 'private' constructor type to a 'public' constructor type.`,
      code: `class Voucher {
  private constructor(readonly code: string) {}
  static issue(code: string): Voucher {
    return new Voucher(code.toUpperCase());
  }
}
class Coupon {
  constructor(readonly code: string) {}
}

function printAll<T extends { code: string }>(create: (code: string) => T, codes: string[]): string {
  return codes.map((code) => create(code).code).join(" ");
}

console.log(printAll(Voucher.issue, ["may10", "june5"]));
console.log(printAll((code) => new Coupon(code), ["may10"]));`,
      compilerResult: `No errors.`,
      output: `MAY10 JUNE5
may10`,
      note: `A parameter of type (code: string) => T is more flexible than a class. It accepts factories, arrows that call new, and functions that reuse instances.`
    },
    {
      heading: `4.2 Which parameter lists fit`,
      level: `advanced`,
      paragraphs: [
        `As with functions, a constructor with fewer parameters fits a signature with more, because extra arguments are ignored. A constructor that requires more than the signature provides is refused. Optional parameters do not count as required.`,
        `This explains a common frustration: a registry with new (config: Config) => Plugin happily accepts plugins without a constructor. They never see the config, and nobody told their author that there is one.`
      ],
      analogy: `If the caterer brings plates and cutlery, a guest who eats with his fingers causes no problem. A guest who needs a steak knife does if there is none.`,
      wrongCode: `class Barrel {
  constructor(readonly wood: string, readonly litres: number) {}
}

type FromWood = new (wood: string) => { wood: string };
const Container: FromWood = Barrel;`,
      compilerError: `index.ts(6,7): error TS2322: Type 'typeof Barrel' is not assignable to type 'FromWood'.
  Types of construct signatures are incompatible.
    Type 'new (wood: string, litres: number) => Barrel' is not assignable to type 'new (wood: string) => { wood: string; }'.`,
      code: `class Barrel {
  constructor(readonly wood: string, readonly litres = 225) {}
}
class Crate {
  readonly wood = "pine";
}

type FromWood = new (wood: string) => { wood: string };
const containers: FromWood[] = [Barrel, Crate];

for (const Container of containers) {
  console.log(Container.name, new Container("oak").wood);
}`,
      compilerResult: `No errors.`,
      output: `Barrel oak
Crate pine`,
      note: `Crate ignores the argument and remains pine. The types are satisfied, the expectation of the caller perhaps not.`
    }
  ]
};
