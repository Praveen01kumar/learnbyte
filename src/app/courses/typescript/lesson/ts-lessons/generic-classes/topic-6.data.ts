import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `6. Choosing between a class and something lighter`,
  level: `advanced`,
  paragraphs: [
    `Not everything that holds a value of type T needs a class. If there is no behaviour, a generic interface with an object literal is enough. If there is behaviour but only one operation, a closure returned by a generic function is shorter and hides its data completely.`,
    `A class pays off with several methods on the same private data, with inheritance or instanceof, or when many instances are created and methods should be shared through the prototype.`,
    `There is no difference in type safety. Both forms carry the type argument in the same way: in a class as part of its type, in a closure through the types of the functions returned.`
  ],
  analogy: `For one picture you hammer in a nail. For forty pictures that change every month you install a rail. Both hold pictures.`,
  wrongCode: `function createCounter<Label>() {
  const counts = new Map<Label, number>();
  return {
    hit: (label: Label) => counts.set(label, (counts.get(label) ?? 0) + 1).get(label),
  };
}

const birds = createCounter<"robin" | "heron">();
birds.hit("sparrow");`,
  compilerError: `index.ts(9,11): error TS2345: Argument of type '"sparrow"' is not assignable to parameter of type '"robin" | "heron"'.`,
  code: `function createCounter<Label>() {
  const counts = new Map<Label, number>();
  return {
    hit(label: Label): number {
      const count = (counts.get(label) ?? 0) + 1;
      counts.set(label, count);
      return count;
    },
    seen: (): Label[] => [...counts.keys()],
  };
}

const birds = createCounter<"robin" | "heron">();
birds.hit("heron");
console.log(birds.hit("heron"), birds.seen());`,
  compilerResult: `No errors.`,
  output: `2 [ 'heron' ]`,
  note: `You can name the type of such an object with ReturnType, but for generic functions that gets awkward. If others have to mention the type, write an interface or use a class.`,
  mistakes: [
    `Wrapping a Map in a class with four methods that only pass calls on. Use the Map.`,
    `Creating a class because other languages require one for every container.`
  ],
  edgeCases: [
    `With very many small instances, prototype methods save memory, because closures are created anew for each object.`
  ],
  subsections: [
    {
      heading: `6.1 Class expressions returned from functions`,
      level: `intermediate`,
      paragraphs: [
        `A generic function can also return a class. The type parameter of the function is then settled when the class is made, and all its instances share it. This is useful for producing typed variants, for example an identifier class per kind of thing.`,
        `The classes created are distinct at runtime, so instanceof does tell them apart, in contrast to two instantiations of one generic class.`
      ],
      analogy: `A stamp maker takes an order and produces a stamp. From then on, every imprint shows the same company, and imprints of two different stamps can be distinguished.`,
      wrongCode: `function defineUnit<Name extends string>(name: Name) {
  return class {
    readonly unit = name;
    constructor(readonly amount: number) {}
  };
}

const Litres = defineUnit("l");
const Kilos = defineUnit("kg");
const milk: InstanceType<typeof Litres> = new Kilos(2);`,
      compilerError: `index.ts(10,7): error TS2322: Type 'defineUnit<"kg">.(Anonymous class)' is not assignable to type 'defineUnit<"l">.(Anonymous class)'.
  Type '"kg"' is not assignable to type '"l"'.`,
      code: `function defineUnit<Name extends string>(name: Name) {
  return class {
    readonly unit = name;
    constructor(readonly amount: number) {}
    print(): string {
      return \`\${this.amount} \${this.unit}\`;
    }
  };
}

const Litres = defineUnit("l");
const Kilos = defineUnit("kg");
const milk = new Litres(2);

console.log(milk.print(), "/", new Kilos(0.5).print());
console.log(milk instanceof Litres, milk instanceof Kilos);`,
      compilerResult: `No errors.`,
      output: `2 l / 0.5 kg
true false`,
      note: `The two classes differ for the compiler because unit has the literal types "l" and "kg". Without that field they would be interchangeable.`
    },
    {
      heading: `6.2 Subscriptions with typed payloads`,
      level: `intermediate`,
      paragraphs: [
        `Many state containers are a value plus a list of listeners. It is a small class, and generics make sure that listeners receive exactly what was stored. The current value is passed to the constructor, so the type argument is inferred.`,
        `Return a function from subscribe that removes the listener. Callers then do not need a second method or an identifier, and forgetting to clean up becomes easier to spot.`
      ],
      analogy: `At a village noticeboard you leave your number to be called when the ferry timetable changes. You expect the new timetable, not the weather, and you want a way to get your number off the list.`,
      wrongCode: `class Signal<Value> {
  private readonly listeners = new Set<(value: Value) => void>();
  constructor(private current: Value) {}
  subscribe(listener: (value: Value) => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }
}

const ferryDelay = new Signal(0);
ferryDelay.subscribe((minutes) => console.log(minutes.trim()));`,
      compilerError: `index.ts(11,55): error TS2339: Property 'trim' does not exist on type 'number'.`,
      code: `class Signal<Value> {
  private readonly listeners = new Set<(value: Value) => void>();

  constructor(private current: Value) {}

  set(next: Value): void {
    if (Object.is(next, this.current)) return;
    this.current = next;
    for (const listener of this.listeners) listener(next);
  }

  subscribe(listener: (value: Value) => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }
}

const ferryDelay = new Signal(0);
const stop = ferryDelay.subscribe((minutes) => console.log(\`ferry is \${minutes} min late\`));
ferryDelay.set(10);
ferryDelay.set(10);
stop();
ferryDelay.set(25);`,
      compilerResult: `No errors.`,
      output: `ferry is 10 min late`,
      note: `Setting the same value twice notifies nobody. Object.is compares objects by identity, so changing a property inside a stored object goes unnoticed. Set a new object instead.`
    }
  ]
};
