import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `4. Classes, enums and modules`,
  level: `intermediate`,
  paragraphs: [
    `A class declaration creates two things with one name. As a type, Kettle means an instance. As a value it is the constructor, and its type is typeof Kettle. If a function should accept the class itself in order to create instances, you need the second.`,
    `typeof Kettle contains the construct signature and all static members. The instance members are not in it. From the constructor type you get back to the instance with InstanceType.`,
    `Enums and namespaces behave in a similar way, since they are values with a type. For an enum, keyof typeof Level gives the member names, while Level itself stands for the values.`
  ],
  analogy: `A cookie cutter and a cookie have the same outline. You can bake with one and eat the other, and it is good to know which one you have been given.`,
  wrongCode: `class Kettle {
  static readonly maxLitres = 2;
  constructor(readonly litres: number) {}
}

function fillAll(model: Kettle, count: number): Kettle[] {
  return Array.from({ length: count }, () => new model(model.maxLitres));
}`,
  compilerError: `index.ts(7,50): error TS2351: This expression is not constructable.
  Type 'Kettle' has no construct signatures.
index.ts(7,62): error TS2576: Property 'maxLitres' does not exist on type 'Kettle'. Did you mean to access the static member 'Kettle.maxLitres' instead?`,
  code: `class Kettle {
  static readonly maxLitres = 2;
  constructor(readonly litres: number) {}
}

class CampingKettle extends Kettle {
  static override readonly maxLitres = 2;
  readonly foldable = true;
}

function fillAll(model: typeof Kettle, count: number): Kettle[] {
  return Array.from({ length: count }, () => new model(model.maxLitres));
}

const kettles = fillAll(CampingKettle, 2);
console.log(kettles.length, kettles[0].litres, kettles[0] instanceof CampingKettle);`,
  compilerResult: `No errors.`,
  output: `2 2 true`,
  note: `If you do not need the static members, a construct signature such as new (litres: number) => Kettle is less demanding, and more classes will fit.`,
  mistakes: [
    `Annotating a parameter with the class name when the class itself is passed.`,
    `Using typeof SomeClass for an abstract class and then calling new on it. The compiler refuses, because abstract classes cannot be created.`
  ],
  edgeCases: [
    `typeof SomeClass requires a compatible constructor. A subclass with an additional required constructor parameter is not assignable.`
  ],
  subsections: [
    {
      heading: `4.1 Names and values of an enum`,
      level: `intermediate`,
      paragraphs: [
        `For an enum Level the name Level as a type is the union of its values. The names of the members are the keys of the enum object, therefore keyof typeof Level. You need them if a configuration file contains "High" and you want the value for it.`,
        `The same expression works for the enum replacement, a const object with as const. There you also need a lookup to get the union of values, which the enum provides on its own.`
      ],
      analogy: `The buttons in the lift have a label and a number. The label is for you, the number for the machine, and both sets have the same size.`,
      wrongCode: `enum Level {
  Low = 10,
  High = 90,
}

function parseLevel(name: Level): number {
  return Level[name];
}`,
      compilerError: `index.ts(7,3): error TS2322: Type 'string' is not assignable to type 'number'.`,
      code: `enum Level {
  Low = 10,
  High = 90,
}
type LevelName = keyof typeof Level;

const names: readonly LevelName[] = ["Low", "High"];

function parseLevel(text: string): Level | undefined {
  const name = names.find((candidate) => candidate === text);
  return name === undefined ? undefined : Level[name];
}

console.log(parseLevel("High"), parseLevel("Medium"));`,
      compilerResult: `No errors.`,
      output: `90 undefined`,
      note: `With a numeric enum, Level[10] works as well and gives the name "Low". In the wrong version this reverse lookup is what the compiler found, and it returns a string.`
    },
    {
      heading: `4.2 The type of a whole module`,
      level: `advanced`,
      paragraphs: [
        `typeof import("./units.js") is the type of a module with everything it exports. No import takes place at runtime, the expression stands in a type position and is erased.`,
        `That is what you need for modules that are loaded with a dynamic import, for plugins that must all have the same exports, or for a fake of a complete module in tests.`
      ],
      analogy: `A table of contents tells you what is in the book. You can check whether another book has the same chapters without carrying either of them home.`,
      wrongCode: `// file: units.ts
export const symbol = "km";
export function format(value: number): string {
  return \`\${value} \${symbol}\`;
}
// file: index.ts
type UnitModule = typeof import("./units.js");

const fakeFormat: UnitModule["format"] = (value) => value * 2;`,
      compilerError: `index.ts(3,53): error TS2322: Type 'number' is not assignable to type 'string'.`,
      code: `// file: units.ts
export const symbol: string = "km";
export function format(value: number): string {
  return \`\${value} \${symbol}\`;
}
// file: index.ts
type UnitModule = typeof import("./units.js");

const fake: UnitModule = { symbol: "test", format: (value) => \`<\${value}>\` };

function report(units: UnitModule, distance: number): string {
  return \`\${units.symbol}: \${units.format(distance)}\`;
}

console.log(report(await import("./units.js"), 42));
console.log(report(fake, 42));`,
      compilerResult: `No errors.`,
      output: `km: 42 km
test: <42>`,
      note: `symbol has the annotation string here. Without it the type would be the literal "km", and a fake with other text would be refused. Single exports can be reached with brackets, as UnitModule["format"] shows.`
    }
  ]
};
