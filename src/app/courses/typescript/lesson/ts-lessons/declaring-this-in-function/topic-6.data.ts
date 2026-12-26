import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `6. this as a type in classes`,
  level: `advanced`,
  paragraphs: [
    `Inside a class or interface you can use this as a type as well, and it means something else than the parameter. As a return type, this stands for "the type of the object on which the method was called". For a subclass instance that is the subclass. The feature is called polymorphic this, and it is what makes fluent APIs work across inheritance.`,
    `If a method returned the name of its class, a chain that starts on a subclass would fall back to the parent after the first call, and the subclass methods would be gone. With this as the return type the chain keeps its type.`,
    `The checker treats this in a class like a hidden type parameter that is constrained to the class. That explains the error you get when a method promises this and returns a new instance: a new Query is not necessarily what this stands for in a subclass.`
  ],
  analogy: `If a waiter says "I'll bring you the same again", he means whatever is in your glass, and not what the first guest of the evening ordered.`,
  wrongCode: `class Label {
  protected parts: string[] = [];
  text(part: string): Label {
    this.parts.push(part);
    return this;
  }
}
class PriceLabel extends Label {
  price(amount: number): this {
    return this;
  }
}

new PriceLabel().text("Pears").price(2.4);`,
  compilerError: `index.ts(14,32): error TS2339: Property 'price' does not exist on type 'Label'.`,
  code: `class Label {
  protected parts: string[] = [];
  text(part: string): this {
    this.parts.push(part);
    return this;
  }
  build(): string {
    return this.parts.join(" ");
  }
}
class PriceLabel extends Label {
  price(amount: number): this {
    this.parts.push(amount.toFixed(2));
    return this;
  }
}

console.log(new PriceLabel().text("Pears").price(2.4).text("per kilo").build());`,
  compilerResult: `No errors.`,
  output: `Pears 2.40 per kilo`,
  note: `If you omit the annotation, a method that ends with return this gets the return type this by inference. Writing it down protects the promise when the method changes.`,
  mistakes: [
    `Annotating a fluent method with the class name.`,
    `Returning new SomeClass() from a method declared to return this. TS2322 explains that this could be a different subtype.`
  ],
  edgeCases: [
    `this types are not available in static methods. There, declare a this parameter for the class itself.`
  ],
  subsections: [
    {
      heading: `6.1 Narrowing with this is`,
      level: `advanced`,
      paragraphs: [
        `A method can return a type predicate about its own object: isLoaded(): this is Loaded. In the true branch the compiler knows more about the object, for instance that an optional property is present. That reads better than checking the property in each place.`,
        `As with other predicates, the compiler takes your word for it. The test in the body must really show what the signature claims.`
      ],
      analogy: `The green light on a coffee machine tells you that there is water in the tank. You no longer look into the tank, and you rely on the light being wired correctly.`,
      wrongCode: `class Scan {
  text?: string;
  isRead(): boolean {
    return this.text !== undefined;
  }
}

const scan = new Scan();
if (scan.isRead()) {
  console.log(scan.text.length);
}`,
      compilerError: `index.ts(10,15): error TS18048: 'scan.text' is possibly 'undefined'.`,
      code: `class Scan {
  constructor(readonly page: number, readonly text?: string) {}
  isRead(): this is { text: string } {
    return this.text !== undefined;
  }
}

const scans = [new Scan(1, "Invoice 77"), new Scan(2)];
for (const scan of scans) {
  if (scan.isRead()) {
    console.log(scan.page, scan.text.toUpperCase());
  } else {
    console.log(scan.page, "still in the queue");
  }
}`,
      compilerResult: `No errors.`,
      output: `1 INVOICE 77
2 still in the queue`,
      note: `For objects with several clearly separate states a discriminated union is usually the better model. this is suits a class with one optional part.`
    },
    {
      heading: `6.2 Static methods and the class as this`,
      level: `advanced`,
      paragraphs: [
        `In a static method, this is the class on which the method was called. Declare it with a construct signature and a type parameter, and an inherited factory method returns the right subclass: static create<T>(this: new () => T): T.`,
        `That way each subclass has a create method with an exact result, although it was written only once in the base class.`
      ],
      analogy: `A franchise manual says "bake the bread of your house". The same sentence produces rye bread in one shop and baguettes in the next.`,
      wrongCode: `class Entry {
  id = 1;
  static create(): Entry {
    return new this();
  }
}
class Invoice extends Entry {
  total = 0;
}

console.log(Invoice.create().total);`,
      compilerError: `index.ts(11,30): error TS2339: Property 'total' does not exist on type 'Entry'.`,
      code: `class Entry {
  id = 1;
  static create<T extends Entry>(this: new () => T, id: number): T {
    const entry = new this();
    entry.id = id;
    return entry;
  }
}
class Invoice extends Entry {
  total = 0;
}
class Reminder extends Entry {
  level: "friendly" | "firm" = "friendly";
}

const invoice = Invoice.create(204);
invoice.total += 80;
console.log(invoice);
console.log(Reminder.create(205).level);`,
      compilerResult: `No errors.`,
      output: `Invoice { id: 204, total: 80 }
friendly`,
      note: `A subclass whose constructor has required parameters does not fit new () => T, and its create call is refused. That is the check you want.`
    }
  ]
};
