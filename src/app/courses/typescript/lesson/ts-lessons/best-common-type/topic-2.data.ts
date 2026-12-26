import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `2. Choosing among the candidates`,
  level: `intermediate`,
  paragraphs: [
    `Before the union is formed, TypeScript tidies up. If a candidate is a subtype of another one, it contributes nothing new and is removed. An array with a base class instance and a derived instance is therefore an array of the base class.`,
    `The word "best" refers to this step. It is the best among the candidates and not the best conceivable type. If you list a tram and a ferry, both derived from Vehicle, Vehicle is not among the candidates since no element has exactly this type. The result is (Tram | Ferry)[].`,
    `The compiler does not go searching through your class hierarchy or your interfaces. With shape-based types there would be countless common supertypes, and picking one would be a guess.`
  ],
  analogy: `If you ask two people "Lisbon or Porto?", the answer will be one of the two, or both. Nobody replies "somewhere in Europe", though it would cover the two cities.`,
  wrongCode: `class Vehicle {
  constructor(readonly line: string) {}
}
class Tram extends Vehicle {
  readonly cars = 3;
}
class Ferry extends Vehicle {
  readonly decks = 2;
}

const fleet = [new Tram("T4"), new Ferry("F1")];
fleet.push(new Vehicle("X9"));`,
  compilerError: `index.ts(12,12): error TS2345: Argument of type 'Vehicle' is not assignable to parameter of type 'Tram | Ferry'.
  Property 'decks' is missing in type 'Vehicle' but required in type 'Ferry'.`,
  code: `class Vehicle {
  constructor(readonly line: string) {}
}
class Tram extends Vehicle {
  readonly cars = 3;
}
class Ferry extends Vehicle {
  readonly decks = 2;
}

const fleet: Vehicle[] = [new Tram("T4"), new Ferry("F1")];
fleet.push(new Vehicle("X9"));

const withBase = [new Tram("T5"), new Vehicle("X1")];
withBase.push(new Ferry("F2"));

console.log(fleet.map((vehicle) => vehicle.line).join(" "));
console.log(withBase.length);`,
  compilerResult: `No errors. withBase is inferred as Vehicle[], because a Vehicle is among its elements.`,
  output: `T4 F1 X9
3`,
  note: `If you mean the base type, write it. One annotation states your intention better than any trick with an additional element.`,
  mistakes: [
    `Expecting the compiler to find the common base class or interface.`,
    `Adding a dummy element of the base class to influence the type.`
  ],
  edgeCases: [
    `Reading works well with the union too: members that all candidates have in common are accessible. Trouble starts when you add an element of the base type or of a further subclass.`
  ],
  subsections: [
    {
      heading: `2.1 Same shape, different name`,
      level: `intermediate`,
      paragraphs: [
        `The tidying up is based on structure. If two classes have the same public members, each is assignable to the other, and in many operations they are interchangeable. If you rely on being able to tell them apart later, the type will not help you.`,
        `A tag with a literal type makes the difference visible to the compiler and to the running program. It turns an accidental similarity into two clearly separate members of a union.`
      ],
      analogy: `Two identical suitcases at the baggage belt. The owners know that they are not the same, the belt does not. A ribbon on the handle settles the matter.`,
      wrongCode: `class Kelvin {
  readonly unit = "K";
  constructor(readonly value: number) {}
}
class Celsius {
  readonly unit = "C";
  constructor(readonly value: number) {}
}

const readings = [new Kelvin(290), new Celsius(17)];
const kelvins: Kelvin[] = readings;`,
      compilerError: `index.ts(11,7): error TS2322: Type '(Kelvin | Celsius)[]' is not assignable to type 'Kelvin[]'.
  Type 'Kelvin | Celsius' is not assignable to type 'Kelvin'.
    Type 'Celsius' is not assignable to type 'Kelvin'.
      Types of property 'unit' are incompatible.
        Type '"C"' is not assignable to type '"K"'.`,
      code: `class Kelvin {
  readonly unit = "K";
  constructor(readonly value: number) {}
}
class Celsius {
  readonly unit = "C";
  constructor(readonly value: number) {}
}

const readings = [new Kelvin(290), new Celsius(17)];
const celsius = readings.map((reading) =>
  reading.unit === "K" ? reading.value - 273 : reading.value);

console.log(celsius);`,
      compilerResult: `No errors.`,
      output: `[ 17, 17 ]`,
      note: `Without the unit field both classes would have the same shape, and the assignment to Kelvin[] would compile.`
    },
    {
      heading: `2.2 An interface as the common denominator`,
      level: `advanced`,
      paragraphs: [
        `When the elements are unrelated but share an ability, describe the ability. The array is annotated with a small interface, and each element is checked against it on its own. The error then concerns the element that does not fit, not the whole list.`,
        `This is the counterpart to the compiler's caution. It does not look for the common ground, you name it.`
      ],
      analogy: `For a relay team you do not look for people from the same family. You look for people who can run, and you say so on the notice.`,
      wrongCode: `interface Printable {
  print(): string;
}

const invoice = { total: 90, print: () => "invoice over 90" };
const poster = { size: "A2", show: () => "poster A2" };

const queue: Printable[] = [invoice, poster];`,
      compilerError: `index.ts(8,38): error TS2741: Property 'print' is missing in type '{ size: string; show: () => string; }' but required in type 'Printable'.`,
      code: `interface Printable {
  print(): string;
}

const invoice = { total: 90, print: () => "invoice over 90" };
const poster = { size: "A2", print: () => "poster A2" };

const queue: Printable[] = [invoice, poster];
for (const item of queue) {
  console.log(item.print());
}`,
      compilerResult: `No errors.`,
      output: `invoice over 90
poster A2`,
      note: `With the annotation you give up access to total and size within the loop. That is the price of a common denominator, and usually it is right.`
    }
  ]
};
