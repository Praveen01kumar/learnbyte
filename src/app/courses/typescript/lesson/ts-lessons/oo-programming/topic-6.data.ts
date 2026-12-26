import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `6. Where TypeScript's OO differs from Java and C#`,
  level: `advanced`,
  paragraphs: [
    `Two facts explain nearly all the surprises. Types are compared by structure, and types are erased. The first means that two unrelated classes with the same public members are interchangeable. The second means that interfaces, generics, private and abstract are not there when the program runs.`,
    `As soon as a class declares a private or protected member, the comparison changes: it then accepts only instances that come from the same declaration. Many teams benefit from this without noticing.`,
    `Erasure has design consequences as well. You cannot ask an object whether it implements an interface, and you cannot write two methods with the same name and different bodies. One name means one function in JavaScript.`
  ],
  analogy: `Two countries use banknotes of the same size and colour. A machine that only measures paper takes both. Add a hidden thread to one of them and the machine can tell them apart.`,
  wrongCode: `class Celsius {
  constructor(private readonly degrees: number) {}
}

class Fahrenheit {
  constructor(private readonly degrees: number) {}
}

function preheat(oven: Celsius): void {
  console.log("heating", oven);
}

preheat(new Fahrenheit(390));`,
  compilerError: `index.ts(13,9): error TS2345: Argument of type 'Fahrenheit' is not assignable to parameter of type 'Celsius'.
  Types have separate declarations of a private property 'degrees'.`,
  code: `class Miles {
  constructor(readonly amount: number) {}
}

class Kilometres {
  constructor(readonly amount: number) {}
}

function fuelFor(distance: Kilometres): string {
  return (distance.amount * 0.06).toFixed(1) + " litres";
}

console.log(fuelFor(new Kilometres(200)));
console.log(fuelFor(new Miles(200)));`,
  compilerResult: `No errors. The second call passes Miles where Kilometres is expected and is accepted, because both classes have the same public shape.`,
  output: `12.0 litres
12.0 litres`,
  note: `The second block is a trap that compiles. The first one shows the cure: with a private member in each class, the two stop being interchangeable.`,
  mistakes: [
    `Expecting a type error because class names differ. Without private or protected members, names do not count.`,
    `Porting a Java design one to one, with an interface, a factory and a manager for each class. Functions and modules replace a good deal of that.`
  ],
  edgeCases: [
    `An empty class accepts nearly anything, since it demands nothing. Avoid empty classes as marker types.`
  ],
  subsections: [
    {
      heading: `6.1 Objects lose their class on the wire`,
      level: `intermediate`,
      paragraphs: [
        `Send an instance through JSON and only its data arrives. The methods lived on the prototype, and JSON carries no prototypes. If you then claim the parsed value is your class, the compiler believes you and the first method call throws.`,
        `Keep two shapes apart: a plain type for what travels, and a class for what works. A small static function turns the first into the second, and it is also the natural place to validate. The same applies to local storage and to worker messages.`
      ],
      analogy: `Post a recipe to a friend and the paper arrives. The cook does not. Somebody at the other end has to do the cooking.`,
      wrongCode: `class Invoice {
  constructor(readonly net: number) {}
  gross(): number {
    return this.net * 1.2;
  }
}

const text = JSON.stringify(new Invoice(50));
const received = JSON.parse(text) as Invoice;
console.log(received.net);
console.log(received.gross());`,
      compilerError: `No compiler error. At runtime:
50
TypeError: received.gross is not a function`,
      code: `interface InvoiceData {
  net: number;
}

class Invoice {
  constructor(readonly net: number) {}

  static from(data: InvoiceData): Invoice {
    return new Invoice(data.net);
  }

  gross(): number {
    return this.net * 1.2;
  }
}

const text = JSON.stringify(new Invoice(50));
const data = JSON.parse(text) as InvoiceData;
const received = Invoice.from(data);
console.log(received instanceof Invoice, received.gross());`,
      compilerResult: `No errors.`,
      output: `true 60`,
      note: `HTTP clients in Angular and elsewhere return plain objects even when you write a class as the type argument. Convert them or use an interface.`
    },
    {
      heading: `6.2 Entities and values`,
      level: `advanced`,
      paragraphs: [
        `Two objects can be "the same" in two ways. A customer who moves house is still that customer, because identity is what counts. Such an object is an entity, and you compare entities by id. A sum of 5 euros is equal to any other 5 euros. That is a value, compared by content.`,
        `JavaScript compares objects by reference with ===, which fits neither case perfectly. For values, make the object readonly, give it an equals method, and let operations return a new object. Nobody can then change a shared amount behind your back.`
      ],
      analogy: `You would mind if someone swapped your grandmother's ring for a similar one. You do not mind which five euro note comes back as change.`,
      wrongCode: `class Money {
  constructor(readonly cents: number, readonly currency: string) {}
}

const fee = new Money(500, "EUR");
fee.cents = 0;`,
      compilerError: `index.ts(6,5): error TS2540: Cannot assign to 'cents' because it is a read-only property.`,
      code: `class Money {
  constructor(readonly cents: number, readonly currency: string) {}

  plus(other: Money): Money {
    if (other.currency !== this.currency) {
      throw new Error("currencies differ");
    }
    return new Money(this.cents + other.cents, this.currency);
  }

  equals(other: Money): boolean {
    return this.cents === other.cents && this.currency === other.currency;
  }
}

const fee = new Money(500, "EUR");
const sameFee = new Money(500, "EUR");
console.log(fee === sameFee, fee.equals(sameFee));
console.log(fee.plus(sameFee).cents, fee.cents);`,
      compilerResult: `No errors.`,
      output: `false true
1000 500`,
      note: `Set and Map use reference identity for object keys. To look up a value object, build a string key from its contents.`
    }
  ]
};
