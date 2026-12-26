import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `1. Objects that hold other objects`,
  level: `beginner`,
  paragraphs: [
    `The relation behind composition is has-a. An espresso machine has a boiler and has a grinder. In code, that is a field whose type is the part. The whole owns the combination, the part owns its own rules, and neither needs to know the inside of the other.`,
    `What do you gain over one big class? Each part can be understood alone. The boiler guards its temperature and nothing else in the program can set it to four hundred degrees, because the number is private to the boiler. The machine only says heat up and asks whether it is ready.`,
    `In memory there is nothing special going on. The field stores a reference, so the part is a separate object that other code could also be holding. TypeScript checks each access along the path: machine.boiler has type Boiler, so only the public members of Boiler are available after the next dot.`
  ],
  analogy: `A bicycle shop does not cast a bicycle from one lump of metal. It bolts a wheel to a frame. When the wheel bends, you replace the wheel, and the bell keeps working.`,
  diagram: `EspressoMachine
   |-- boiler:  Boiler    (temperature, heatTo)
   |-- grinder: Grinder   (beans left, grind)
   '-- brew()             asks both, owns neither rule`,
  wrongCode: `class Boiler {
  private celsius = 20;
  heatTo(target: number): void {
    this.celsius = Math.min(target, 96);
  }
}

class EspressoMachine {
  private readonly boiler = new Boiler();
  brew(): string {
    this.boiler.celsius = 400;
    return "espresso";
  }
}`,
  compilerError: `index.ts(11,17): error TS2341: Property 'celsius' is private and only accessible within class 'Boiler'.`,
  code: `class Boiler {
  private celsius = 20;
  heatTo(target: number): number {
    this.celsius = Math.min(target, 96);
    return this.celsius;
  }
}

class Grinder {
  constructor(private beansLeft: number) {}
  grind(grams: number): boolean {
    if (grams > this.beansLeft) return false;
    this.beansLeft -= grams;
    return true;
  }
}

class EspressoMachine {
  private readonly boiler = new Boiler();
  private readonly grinder = new Grinder(30);
  brew(): string {
    if (!this.grinder.grind(18)) return "refill beans";
    return \`espresso at \${this.boiler.heatTo(120)} degrees\`;
  }
}

const machine = new EspressoMachine();
console.log(machine.brew());
console.log(machine.brew());`,
  compilerResult: `No errors.`,
  output: `espresso at 96 degrees
refill beans`,
  note: `The request for 120 degrees came out as 96. The limit sits in one class, so every machine that ever uses a Boiler gets it for free.`,
  mistakes: [
    `Splitting a class into parts that constantly read each other's fields. If two parts cannot do anything without each other's private data, they are one part.`,
    `Leaving the part public and mutable. Then any caller can go around the whole and talk to the boiler directly.`
  ],
  edgeCases: [
    `An extra object per part costs a small allocation. That only matters when you create hundreds of thousands of wholes, and you should measure before merging parts for it.`
  ],
  subsections: [
    {
      heading: `1.1 Finding the seams of a class`,
      level: `beginner`,
      paragraphs: [
        `Look for fields that are always used together. If three of a class's eight fields appear only in the two methods about discounts, those three fields and two methods are a part waiting for a name. If you cannot find a decent noun for it, the seam is probably in the wrong place.`,
        `Values with rules are good first candidates: a money amount, a date range, an address. They are small, they have no dependencies, and moving their validation out of the big class shrinks it straight away.`
      ],
      analogy: `When you move house you pack by use. The kettle goes with the mugs, not with whatever happened to stand next to it on moving day.`,
      code: `class DateSpan {
  constructor(readonly startDay: number, readonly endDay: number) {
    if (endDay < startDay) throw new RangeError("span ends before it starts");
  }
  get nights(): number {
    return this.endDay - this.startDay;
  }
  overlaps(other: DateSpan): boolean {
    return this.startDay < other.endDay && other.startDay < this.endDay;
  }
}

class CabinStay {
  constructor(readonly guest: string, private readonly span: DateSpan) {}
  invoice(nightlyRate: number): string {
    return \`\${this.guest}: \${this.span.nights} nights, \${this.span.nights * nightlyRate}\`;
  }
  clashesWith(other: CabinStay): boolean {
    return this.span.overlaps(other.span);
  }
}

const first = new CabinStay("Brandt", new DateSpan(3, 7));
const second = new CabinStay("Silva", new DateSpan(6, 9));
console.log(first.invoice(80));
console.log(first.clashesWith(second));`,
      compilerResult: `No errors.`,
      output: `Brandt: 4 nights, 320
true`,
      note: `CabinStay can read other.span even though the field is private. Private in TypeScript is checked per class, not per instance.`
    },
    {
      heading: `1.2 Describing a part by what the whole needs`,
      level: `intermediate`,
      paragraphs: [
        `A field typed with a concrete class accepts whatever that class offers. Often the whole uses one method of it. Declare a small interface with that one method, use it as the field type, and any object with the method fits.`,
        `This is where structural typing pays off. The class that supplies the part does not have to mention the interface, and in a test you can pass an object literal.`
      ],
      analogy: `The lamp asks for a socket that delivers power. It has no opinion on whether a wind farm or a coal plant is at the other end of the cable.`,
      wrongCode: `interface PriceSource {
  priceOf(sku: string): number;
}

class Basket {
  constructor(private readonly prices: PriceSource) {}
  total(skus: string[]): number {
    return skus.reduce((sum, sku) => sum + this.prices.priceOf(sku), 0);
  }
}

const basket = new Basket({ priceFor: (sku: string) => sku.length });`,
      compilerError: `index.ts(12,29): error TS2345: Argument of type '{ priceFor: (sku: string) => number; }' is not assignable to parameter of type 'PriceSource'.
  Object literal may only specify known properties, but 'priceFor' does not exist in type 'PriceSource'. Did you mean to write 'priceOf'?`,
      code: `interface PriceSource {
  priceOf(sku: string): number;
}

class Basket {
  constructor(private readonly prices: PriceSource) {}
  total(skus: string[]): number {
    return skus.reduce((sum, sku) => sum + this.prices.priceOf(sku), 0);
  }
}

class CatalogueFile {
  readonly version = 12;
  private readonly rows = new Map([["tea", 420], ["mug", 990]]);
  priceOf(sku: string): number {
    return this.rows.get(sku) ?? 0;
  }
}

console.log(new Basket(new CatalogueFile()).total(["tea", "mug"]));
console.log(new Basket({ priceOf: () => 100 }).total(["a", "b", "c"]));`,
      compilerResult: `No errors.`,
      output: `1410
300`,
      note: `Put the interface next to the class that uses the part, not next to the class that implements it. It states a need of the user.`
    }
  ]
};
