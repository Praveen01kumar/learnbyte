import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `2. Methods, statics and the scope of T`,
  level: `intermediate`,
  paragraphs: [
    `The class parameter belongs to instances. Methods may add parameters of their own for types that change from call to call. Static members live on the constructor function, which exists once for all instances, so there is no T they could refer to.`,
    `Methods that create a new container of another type are the most common case for a second parameter. A transform method takes a callback, learns the new type from what it returns, and gives back an instance with that type. The original keeps its own.`,
    `When reading such a class, ask for each type parameter: fixed at creation, or open until the call? The place of declaration tells you.`
  ],
  analogy: `A printing press is set up in the morning for one paper size. The colour of the ink can change with every job. The sign on the building, which is the same for all presses, mentions neither.`,
  wrongCode: `class Reading<Value> {
  static latest: Value;
  constructor(readonly value: Value) {}
}`,
  compilerError: `index.ts(2,18): error TS2302: Static members cannot reference class type parameters.`,
  code: `class Reading<Value> {
  constructor(readonly sensor: string, readonly value: Value) {}

  convert<Converted>(change: (value: Value) => Converted): Reading<Converted> {
    return new Reading(this.sensor, change(this.value));
  }
}

const raw = new Reading("greenhouse", "21.5");
const celsius = raw.convert(Number);
const verdict = celsius.convert((degrees) => (degrees > 20 ? "ventilate" : "fine"));

console.log(celsius.value + 0.5);
console.log(\`\${verdict.sensor}: \${verdict.value}\`);`,
  compilerResult: `No errors.`,
  output: `22
greenhouse: ventilate`,
  note: `TS2302 says that static members cannot reference class type parameters. There is one static side and any number of type arguments, so the question "which one?" has no answer.`,
  mistakes: [
    `Storing per-type data in a static field and expecting Reading<string> and Reading<number> to have separate copies. They share it.`,
    `Giving the class a second parameter that only one method uses. It then has to be chosen at creation, long before it is known.`
  ],
  edgeCases: [
    `Private members can be accessed across instances of the same class, also when the type arguments differ. That is allowed, and handy for methods that merge or compare two instances.`
  ],
  subsections: [
    {
      heading: `2.1 Static factories need their own parameter`,
      level: `intermediate`,
      paragraphs: [
        `A static factory method can be generic, it just has to declare a parameter itself. By convention it often has the same name as the one of the class, which confuses readers at first. The two are independent. The factory's parameter is filled in by the call and then passed on to the class.`,
        `Factories are worth the trouble when creation needs a check or a transformation that does not belong in a constructor.`
      ],
      analogy: `The front desk of a school enrols pupils into any class. The desk does not belong to class 3B, and has to ask every time which one it should be.`,
      wrongCode: `class SeatPlan<Seat> {
  private constructor(readonly seats: readonly Seat[]) {}
  static of(seats: Seat[]): SeatPlan<Seat> {
    return new SeatPlan(seats);
  }
}`,
      compilerError: `index.ts(3,20): error TS2302: Static members cannot reference class type parameters.
index.ts(3,38): error TS2302: Static members cannot reference class type parameters.`,
      code: `class SeatPlan<Seat> {
  private constructor(readonly seats: readonly Seat[]) {}

  static of<Seat>(seats: readonly Seat[]): SeatPlan<Seat> {
    return new SeatPlan([...new Set(seats)]);
  }

  static numbered(count: number): SeatPlan<number> {
    return new SeatPlan(Array.from({ length: count }, (_, index) => index + 1));
  }
}

const balcony = SeatPlan.of(["B1", "B2", "B1"]);
const floor = SeatPlan.numbered(4);

console.log(balcony.seats.map((seat) => seat.toLowerCase()));
console.log(floor.seats.reduce((sum, seat) => sum + seat, 0));`,
      compilerResult: `No errors.`,
      output: `[ 'b1', 'b2' ]
10`,
      note: `numbered is not generic at all. A static method can settle the class parameter itself and return SeatPlan<number>.`
    },
    {
      heading: `2.2 Emitted code and what is missing in it`,
      level: `advanced`,
      paragraphs: [
        `Look at the JavaScript of a generic class once. The parameters are gone, and so are the arguments behind new. What is left is an ordinary class that takes whatever it is given.`,
        `This has a practical side. Values coming from untyped sources pass straight into a container, whatever its type argument says. If the container sits at the edge of your program, give it a check as a constructor argument, and it can defend its promise at runtime.`
      ],
      analogy: `The word "recyclables" on a bin does not stop a banana peel. A bin with a slot shaped like a bottle does.`,
      wrongCode: `class Shelf<Item> {
  private readonly items: Item[] = [];
  put(item: Item): void {
    this.items.push(item);
  }
  labels(toLabel: (item: Item) => string): string[] {
    return this.items.map(toLabel);
  }
}

const jars = new Shelf<string>();
jars.put(JSON.parse("42"));
console.log(jars.labels((jar) => jar.toUpperCase()));`,
      compilerError: `No compiler error. At runtime:
TypeError: jar.toUpperCase is not a function`,
      code: `class CheckedShelf<Item> {
  private readonly items: Item[] = [];

  constructor(private readonly accepts: (value: unknown) => value is Item) {}

  put(value: unknown): boolean {
    if (!this.accepts(value)) return false;
    this.items.push(value);
    return true;
  }

  get contents(): readonly Item[] {
    return this.items;
  }
}

const jars = new CheckedShelf((value): value is string => typeof value === "string");
console.log(jars.put(JSON.parse('"honey"')), jars.put(JSON.parse("42")));
console.log(jars.contents.map((jar) => jar.toUpperCase()));`,
      compilerResult: `No errors.`,
      emittedJs: `class CheckedShelf {
    accepts;
    items = [];
    constructor(accepts) {
        this.accepts = accepts;
    }
    put(value) {
        if (!this.accepts(value))
            return false;
        this.items.push(value);
        return true;
    }
    get contents() {
        return this.items;
    }
}
const jars = new CheckedShelf((value) => typeof value === "string");
console.log(jars.put(JSON.parse('"honey"')), jars.put(JSON.parse("42")));
console.log(jars.contents.map((jar) => jar.toUpperCase()));`,
      output: `true false
[ 'HONEY' ]`,
      note: `In the second version Item follows from the predicate. Type and check come from the same place, so they cannot contradict each other.`
    }
  ]
};
