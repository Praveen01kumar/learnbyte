import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `4. Abstract classes as a foundation`,
  level: `intermediate`,
  paragraphs: [
    `Some base classes make no sense on their own. A payment method in general cannot pay, only a card or a voucher can. Mark such a class abstract and TypeScript refuses new on it. Subclasses fill the gaps.`,
    `An abstract class can have abstract members: a signature without a body, which each concrete subclass has to implement. Everything else is ordinary code that all subclasses share. That mixture of demand and supply is what sets it apart from an interface, which only demands.`,
    `In the emitted JavaScript abstract disappears together with the abstract members. What remains is a normal class. So nothing prevents new at runtime, and calling a missing method there fails like any other call of undefined.`
  ],
  analogy: `A crossword grid is printed with black squares and numbers, but you cannot hang it up as a solved puzzle. Every solver fills in the white squares, and the grid is the same for all.`,
  wrongCode: `abstract class PaymentMethod {
  abstract charge(cents: number): string;
}

class GiftVoucher extends PaymentMethod {
  constructor(private balance: number) {
    super();
  }
}

new PaymentMethod();`,
  compilerError: `index.ts(5,7): error TS2515: Non-abstract class 'GiftVoucher' does not implement inherited abstract member 'charge' from class 'PaymentMethod'.
index.ts(11,1): error TS2511: Cannot create an instance of an abstract class.`,
  code: `abstract class PaymentMethod {
  abstract charge(cents: number): string;

  receipt(cents: number): string {
    return \`\${this.charge(cents)} (\${(cents / 100).toFixed(2)} euro)\`;
  }
}

class GiftVoucher extends PaymentMethod {
  constructor(private balance: number) {
    super();
  }
  charge(cents: number): string {
    this.balance -= cents;
    return \`voucher, \${this.balance} cents left\`;
  }
}

console.log(new GiftVoucher(2000).receipt(1250));`,
  compilerResult: `No errors.`,
  emittedJs: `class PaymentMethod {
    receipt(cents) {
        return \`\${this.charge(cents)} (\${(cents / 100).toFixed(2)} euro)\`;
    }
}
class GiftVoucher extends PaymentMethod {
    balance;
    constructor(balance) {
        super();
        this.balance = balance;
    }
    charge(cents) {
        this.balance -= cents;
        return \`voucher, \${this.balance} cents left\`;
    }
}
console.log(new GiftVoucher(2000).receipt(1250));`,
  output: `voucher, 750 cents left (12.50 euro)`,
  note: `The wrong version has two problems and gets two errors: GiftVoucher lacks charge, and an abstract class cannot be created.`,
  mistakes: [
    `Using an abstract class without any shared code. An interface does the same, produces no output and can be combined with others.`,
    `Reading abstract fields in the base class constructor. The subclass has not set them yet, and TypeScript reports it as TS2715.`
  ],
  edgeCases: [
    `An abstract class can be used as a type without restriction: for parameters, arrays and instanceof.`
  ],
  subsections: [
    {
      heading: `4.1 The template method pattern`,
      level: `intermediate`,
      paragraphs: [
        `Let the base class fix the sequence of steps and leave single steps to the subclasses. The public method is written once and calls protected abstract ones. That way no subclass can forget the validation or mix up the order.`,
        `Offer a default for steps that few subclasses change. Make only those abstract that have no sensible default.`
      ],
      analogy: `Every guided tour starts with a head count, goes through the rooms, and ends at the shop. Which rooms, and what is said in them, is up to the guide.`,
      wrongCode: `abstract class GuidedTour {
  run(): string {
    return ["head count", ...this.stops(), "shop"].join(" > ");
  }
  protected abstract stops(): string[];
}

class CellarTour extends GuidedTour {
  protected stops(): string {
    return "vaults";
  }
}`,
      compilerError: `index.ts(9,13): error TS2416: Property 'stops' in type 'CellarTour' is not assignable to the same property in base type 'GuidedTour'.
  Type '() => string' is not assignable to type '() => string[]'.
    Type 'string' is not assignable to type 'string[]'.`,
      code: `abstract class GuidedTour {
  run(): string {
    return [this.welcome(), ...this.stops(), "shop"].join(" > ");
  }
  protected welcome(): string {
    return "head count";
  }
  protected abstract stops(): string[];
}

class CellarTour extends GuidedTour {
  protected override stops(): string[] {
    return ["vaults", "wine press"];
  }
}

class ChildrenTour extends GuidedTour {
  protected override welcome(): string {
    return "sing a song";
  }
  protected override stops(): string[] {
    return ["dragon room"];
  }
}

for (const tour of [new CellarTour(), new ChildrenTour()]) {
  console.log(tour.run());
}`,
      compilerResult: `No errors.`,
      output: `head count > vaults > wine press > shop
sing a song > dragon room > shop`,
      note: `TypeScript has no final. Nothing keeps a subclass from overriding run itself, so say in a comment that it is meant to stay as it is.`
    },
    {
      heading: `4.2 Abstract properties and abstract constructors`,
      level: `advanced`,
      paragraphs: [
        `Fields and accessors can be abstract as well. A subclass may satisfy an abstract property with a field, a getter or a parameter property, whichever suits it.`,
        `When you pass abstract classes around as values, a normal constructor type does not fit, since it promises that new works. For that there is abstract new (...args) => T, available since 4.2. You may use such a value for instanceof checks and as a parent class, but not with new.`
      ],
      analogy: `A blank passport form is a document you can sort, count and compare with others. You just cannot travel on it.`,
      wrongCode: `abstract class Sensor {
  abstract readonly unit: string;
}

function create(kind: new () => Sensor): Sensor {
  return new kind();
}

create(Sensor);`,
      compilerError: `index.ts(9,8): error TS2345: Argument of type 'typeof Sensor' is not assignable to parameter of type 'new () => Sensor'.
  Cannot assign an abstract constructor type to a non-abstract constructor type.`,
      code: `abstract class Sensor {
  abstract readonly unit: string;
  constructor(readonly value: number) {}
  toString(): string {
    return \`\${this.value} \${this.unit}\`;
  }
}

class HumiditySensor extends Sensor {
  readonly unit = "%";
}
class PressureSensor extends Sensor {
  get unit(): string {
    return this.value > 2000 ? "Pa" : "hPa";
  }
}

function count(sensors: Sensor[], kind: abstract new (value: number) => Sensor): number {
  return sensors.filter((sensor) => sensor instanceof kind).length;
}

const sensors = [new HumiditySensor(48), new PressureSensor(1013), new PressureSensor(99800)];
console.log(sensors.join(", "));
console.log(count(sensors, Sensor), count(sensors, PressureSensor));`,
      compilerResult: `No errors.`,
      output: `48 %, 1013 hPa, 99800 Pa
3 2`,
      note: `The parameter kind accepts both the abstract Sensor and the concrete subclasses. A type without the word abstract would reject the first.`
    }
  ]
};
