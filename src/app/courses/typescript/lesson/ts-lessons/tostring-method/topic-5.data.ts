import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `5. Elements with their own toString`,
  level: `intermediate`,
  paragraphs: [
    `For an object element the array asks its toString method. A class that defines one therefore prints well inside arrays, template strings and error messages, without any mapping. It is a cheap improvement for value classes such as coordinates, durations or money.`,
    `The inherited method on Object is declared as toString(): string. Your version has to be compatible, so a version that returns a number makes the class unusable wherever a printable object is expected. The override keyword is not needed, or even allowed, in a class without an extends clause. Optional parameters are allowed, but the array never passes any.`
  ],
  analogy: `At a conference, people with a name badge are introduced correctly by everybody. The others are "the person over there", however interesting they may be.`,
  wrongCode: `class Clock {
  constructor(private readonly seconds: number) {}
  toString(): number {
    return this.seconds;
  }
}

const label: { toString(): string } = new Clock(300);`,
  compilerError: `index.ts(8,7): error TS2322: Type 'Clock' is not assignable to type '{ toString(): string; }'.
  The types returned by 'toString()' are incompatible between these types.
    Type 'number' is not assignable to type 'string'.`,
  code: `class Clock {
  constructor(private readonly seconds: number) {}
  toString(): string {
    const minutes = Math.floor(this.seconds / 60);
    return \`\${minutes}:\${String(this.seconds % 60).padStart(2, "0")}\`;
  }
}

const clocks = [new Clock(300), new Clock(65)];
console.log(clocks.toString());
console.log(\`remaining: \${clocks.join(" / ")}\`);`,
  compilerResult: `No errors.`,
  output: `5:00,1:05
remaining: 5:00 / 1:05`,
  note: `toString is for people. Do not parse it anywhere, and you remain free to change the wording.`,
  mistakes: [
    `Returning JSON from toString. JSON.stringify looks for a method named toJSON, not for toString.`,
    `Doing expensive work in toString. Debuggers and loggers may call it often.`
  ],
  edgeCases: [
    `An array subclass can override toString as well. Methods such as map and filter then return instances of the subclass, which surprises most readers.`
  ],
  subsections: [
    {
      heading: `5.1 Readonly arrays, tuples and typed arrays`,
      level: `intermediate`,
      paragraphs: [
        `ReadonlyArray declares toString too, since the method changes nothing. The same goes for tuples, which are arrays at runtime. Typed arrays such as Uint8Array have their own version, with the same comma format.`,
        `The return type is the wide type string in all cases. TypeScript does not compute the text of a tuple at the type level, even if all elements are literals.`
      ],
      analogy: `A sealed display case lets you read the labels as well as an open shelf does. You just cannot move anything.`,
      wrongCode: `const size = [8, 8] as const;
const text: "8,8" = size.toString();`,
      compilerError: `index.ts(2,7): error TS2322: Type 'string' is not assignable to type '"8,8"'.`,
      code: `const size = [8, 8] as const;
const pixels = new Uint8Array([255, 0, 300]);
const files: readonly string[] = ["a", "b", "c"];

console.log(size.toString());
console.log(pixels.toString());
console.log(files.toString());`,
      compilerResult: `No errors.`,
      output: `8,8
255,0,44
a,b,c`,
      note: `The third pixel prints as 44. A Uint8Array stores values from 0 to 255 and wraps around, which happened long before toString ran.`
    },
    {
      heading: `5.2 A printable constraint for generic functions`,
      level: `intermediate`,
      paragraphs: [
        `A function that formats lists should not accept elements that end up as [object Object]. A constraint with toString(): string does not help, because every object satisfies it.`,
        `Name the allowed primitives instead, and accept objects only through a function that turns them into text. The overload below has two forms: printable elements without a function, any other elements with one.`
      ],
      analogy: `A print shop takes ready made PDF files directly. For everything else it asks for instructions first.`,
      wrongCode: `type Printable = string | number | boolean;

function bullets<T extends Printable>(items: readonly T[]): string {
  return items.map((item) => \`* \${item}\`).join("\\n");
}

bullets([{ piece: "rook" }]);`,
      compilerError: `index.ts(7,10): error TS2322: Type '{ piece: string; }' is not assignable to type 'Printable'.`,
      code: `type Printable = string | number | boolean;

function bullets(items: readonly Printable[]): string;
function bullets<T>(items: readonly T[], print: (item: T) => string): string;
function bullets<T>(items: readonly T[], print: (item: T) => string = String): string {
  return items.map((item) => \`* \${print(item)}\`).join("\\n");
}

console.log(bullets(["king", 8]));
console.log(bullets([{ piece: "rook", value: 5 }], (entry) => \`\${entry.piece} (\${entry.value})\`));`,
      compilerResult: `No errors.`,
      output: `* king
* 8
* rook (5)`,
      note: `String works as the default because it accepts every value. In the first overload the elements are known to print well.`
    }
  ]
};
