import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `3. Requiring static members`,
  level: `intermediate`,
  paragraphs: [
    `The class side of a class is an object with properties. You can therefore demand more than a constructor: a static method for parsing, a constant with a file extension, a version number. Put them next to the construct signature in one interface.`,
    `That fills a gap that annoys many people: implements checks only the instance side. There is no static implements. A class can claim to implement Exporter and lack the static property your registry relies on. The check happens when you use the class as a value where the constructor interface is expected.`,
    `If you want to be told at the class itself, assign it to a constant of the interface type or use satisfies in an expression right below the declaration. The error then appears in the file of the class and not in some distant registry.`
  ],
  analogy: `The driving test checks what the driver does. Whether the driving school has a licence to teach is a different file in a different office, and nobody looks at it during the test.`,
  wrongCode: `interface Exporter {
  export(rows: string[][]): string;
}
interface ExporterConstructor {
  new (): Exporter;
  readonly extension: string;
}

class CsvExporter implements Exporter {
  export(rows: string[][]): string {
    return rows.map((row) => row.join(",")).join("\\n");
  }
}

const formats: ExporterConstructor[] = [CsvExporter];`,
  compilerError: `index.ts(15,41): error TS2741: Property 'extension' is missing in type 'typeof CsvExporter' but required in type 'ExporterConstructor'.`,
  code: `interface Exporter {
  export(rows: string[][]): string;
}
interface ExporterConstructor {
  new (): Exporter;
  readonly extension: string;
}

class CsvExporter implements Exporter {
  static readonly extension = "csv";
  export(rows: string[][]): string {
    return rows.map((row) => row.join(",")).join("\\n");
  }
}
class MarkdownExporter implements Exporter {
  static readonly extension = "md";
  export(rows: string[][]): string {
    return rows.map((row) => \`| \${row.join(" | ")} |\`).join("\\n");
  }
}

const formats: ExporterConstructor[] = [CsvExporter, MarkdownExporter];
for (const Format of formats) {
  console.log(\`report.\${Format.extension}\\n\${new Format().export([["ice", "4"], ["fog", "2"]])}\`);
}`,
  compilerResult: `No errors.`,
  output: `report.csv
ice,4
fog,2
report.md
| ice | 4 |
| fog | 2 |`,
  note: `The class with the missing member compiles by itself, implements clause included. Only the array of constructors asks about the static side.`,
  mistakes: [
    `Putting the construct signature into the interface that the class implements. The instance would then have to be constructable, and you get TS2420.`,
    `Believing that implements covers static members.`
  ],
  edgeCases: [
    `static members are inherited. A subclass of CsvExporter has an extension too, namely the same one, unless it declares its own.`
  ],
  subsections: [
    {
      heading: `3.1 Checking at the declaration`,
      level: `intermediate`,
      paragraphs: [
        `A line like CsvExporter satisfies ExporterConstructor; below the class makes the compiler check without creating anything of importance at runtime. In the emitted JavaScript only the name of the class remains as an expression statement. satisfies needs 4.9; before that a typed constant did the job.`,
        `Class decorators can check it as well, but for a plain type check they are oversized.`
      ],
      analogy: `Checking your rucksack at home costs a minute. Finding out at the hut that the sleeping bag is missing costs a night.`,
      wrongCode: `interface ReaderConstructor {
  new (text: string): { next(): string | undefined };
  canRead(fileName: string): boolean;
}

class LineReader {
  constructor(private readonly text: string) {}
  static canRead = "txt";
  next(): string | undefined {
    return this.text;
  }
}
LineReader satisfies ReaderConstructor;`,
      compilerError: `index.ts(13,22): error TS1360: Type 'typeof LineReader' does not satisfy the expected type 'ReaderConstructor'.
  Types of property 'canRead' are incompatible.
    Type 'string' is not assignable to type '(fileName: string) => boolean'.`,
      code: `interface ReaderConstructor {
  new (text: string): { next(): string | undefined };
  canRead(fileName: string): boolean;
}

class LineReader {
  private readonly lines: string[];
  constructor(text: string) {
    this.lines = text.split("\\n");
  }
  static canRead(fileName: string): boolean {
    return fileName.endsWith(".txt");
  }
  next(): string | undefined {
    return this.lines.shift();
  }
}
LineReader satisfies ReaderConstructor;

const reader = new LineReader("low tide\\nhigh tide");
console.log(LineReader.canRead("tides.txt"), reader.next(), reader.next(), reader.next());`,
      compilerResult: `No errors.`,
      output: `true low tide high tide undefined`,
      note: `Prefer satisfies to an annotated constant here. The constant would have only the interface type, and you would lose access to other static members through it.`
    },
    {
      heading: `3.2 typeof Class or a handwritten signature`,
      level: `intermediate`,
      paragraphs: [
        `Sometimes typeof LineReader as a parameter type is enough. It demands everything the class has on its static side: constructor, all static members, prototype. This is convenient when you mean this class or its subclasses.`,
        `The disadvantage is that you ask for too much. A test double must imitate all static members, including the ones you do not use. A handwritten construct signature lists what you need, and everything that fits is welcome.`
      ],
      analogy: `"Bring Anna or someone from her family" narrows the choice more than "bring someone who can play the violin". It depends on whether you need Anna or music.`,
      wrongCode: `class RealGateway {
  static readonly host = "pay.example";
  static connections = 0;
  constructor(readonly shop: string) {}
  charge(cents: number): boolean {
    return cents > 0;
  }
}
class FakeGateway {
  constructor(readonly shop: string) {}
  charge(): boolean {
    return true;
  }
}

function checkout(Gateway: typeof RealGateway): boolean {
  return new Gateway("books").charge(1999);
}
checkout(FakeGateway);`,
      compilerError: `index.ts(19,10): error TS2345: Argument of type 'typeof FakeGateway' is not assignable to parameter of type 'typeof RealGateway'.
  Type 'typeof FakeGateway' is missing the following properties from type 'typeof RealGateway': host, connections`,
      code: `class RealGateway {
  static readonly host = "pay.example";
  constructor(readonly shop: string) {}
  charge(cents: number): boolean {
    return cents > 0;
  }
}
class FakeGateway {
  static readonly charged: number[] = [];
  constructor(readonly shop: string) {}
  charge(cents: number): boolean {
    FakeGateway.charged.push(cents);
    return true;
  }
}

type GatewayClass = new (shop: string) => { charge(cents: number): boolean };

function checkout(Gateway: GatewayClass): boolean {
  return new Gateway("books").charge(1999);
}

console.log(checkout(RealGateway), checkout(FakeGateway), FakeGateway.charged);`,
      compilerResult: `No errors.`,
      output: `true true [ 1999 ]`,
      note: `The error for the wrong version complains about missing static members that checkout never touches. That is a sign that the parameter type asks for too much.`
    }
  ]
};
