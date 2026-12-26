import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `1. Observing a class without changing it`,
  level: `beginner`,
  paragraphs: [
    `This topic uses the standard system, so no flag. A class decorator is a function with two parameters. The first is the class itself, which in JavaScript is a constructor function you can store, pass around and call with new. The second is a ClassDecoratorContext holding kind, name and addInitializer.`,
    `Return nothing and the class stays exactly as written. That makes observing decorators the safest kind: they cannot break the class, they only take note of it. Most class decorators in real projects belong here.`,
    `For the type of the first parameter you have a choice. Function is enough when you only want to read the name. A constructor type such as new () => Exporter is better when you plan to create instances, because the compiler then checks each decorated class against it.`
  ],
  analogy: `A librarian receives a finished book, writes title and shelf into the catalogue and puts the book on the shelf. Not one page has been altered, and yet from now on readers can find it.`,
  code: `interface Exporter {
  write(rows: string[]): string;
}

const exporters = new Map<string, new () => Exporter>();

function exporter(value: new () => Exporter, context: ClassDecoratorContext): void {
  exporters.set(String(context.name), value);
}

@exporter
class CsvExporter implements Exporter {
  write(rows: string[]): string {
    return rows.join(";");
  }
}

@exporter
class LineExporter implements Exporter {
  write(rows: string[]): string {
    return rows.join(" / ");
  }
}

for (const [name, ExporterClass] of exporters) {
  console.log(name, "->", new ExporterClass().write(["pine", "oak"]));
}`,
  compilerResult: `No errors.`,
  output: `CsvExporter -> pine;oak
LineExporter -> pine / oak`,
  note: `The two classes are never mentioned below their definition, and the loop still finds them. A linter may call them unused, which is the price of registering things implicitly.`,
  mistakes: [
    `Creating an instance inside the decorator. The class is ready, but the module around it may not be, and you decide the moment of construction for everybody.`,
    `Forgetting to import the file with the decorated class. A decorator only runs when its module is loaded, so an exporter nobody imports is never registered.`
  ],
  edgeCases: [
    `Bundlers may drop modules without visible exports in use. Import such files for their side effect, with import "./csv-exporter.js", and mark them as having side effects.`
  ],
  subsections: [
    {
      heading: `1.1 Requiring a shape from the decorated class`,
      level: `beginner`,
      paragraphs: [
        `The type of the first parameter is a gate. If the decorator asks for a constructor that produces a HasSchedule, then only classes whose instances fit may wear it. The error appears at the @ line and says which property is missing.`,
        `You need the rest parameter any[] in the constructor type when classes with different constructor arguments should be accepted. It is one of the few places where any is the correct answer, because parameters are compared the other way round and unknown[] would reject nearly every constructor.`
      ],
      analogy: `The rental desk for ski boots asks for your shoe size, not for your name or your job. Come without feet and there is nothing to rent to you.`,
      wrongCode: `interface HasSchedule {
  cron: string;
}

function nightly(value: new (...args: any[]) => HasSchedule, _context: ClassDecoratorContext): void {
  console.log(\`\${value.name} scheduled\`);
}

@nightly
class CleanupJob {
  folder = "/tmp";
}`,
      compilerError: `index.ts(9,2): error TS1238: Unable to resolve signature of class decorator when called as an expression.
  Argument of type 'typeof CleanupJob' is not assignable to parameter of type 'new (...args: any[]) => HasSchedule'.
    Property 'cron' is missing in type 'CleanupJob' but required in type 'HasSchedule'.`,
      code: `interface HasSchedule {
  cron: string;
}

function nightly(value: new (...args: any[]) => HasSchedule, _context: ClassDecoratorContext): void {
  console.log(\`\${value.name} scheduled\`);
}

@nightly
class BackupJob {
  cron = "0 2 * * *";
  constructor(readonly target: string) {}
}

const backup = new BackupJob("archive");
console.log(backup.target, backup.cron);`,
      compilerResult: `No errors.`,
      output: `BackupJob scheduled
archive 0 2 * * *`,
      note: `To accept abstract classes too, write abstract new (...args: any[]) => HasSchedule. Without the word abstract they are rejected.`
    },
    {
      heading: `1.2 Static fields are not there yet`,
      level: `intermediate`,
      paragraphs: [
        `A detail of the standard system catches people who read configuration from static fields. The class decorator is applied before the static fields get their values. Read value.queue in the decorator body and you get undefined, although the field stands right there in the source.`,
        `The way out is addInitializer. A callback registered on the context of a class runs after the class is completely defined, static fields included. Inside the callback this is the class.`
      ],
      analogy: `You visit a new flat on the day the walls are finished. Asking where the sofa stands is pointless. Come back after the movers have been and the question makes sense.`,
      code: `interface WithQueue {
  queue?: string;
}

function consumer(value: Function & WithQueue, context: ClassDecoratorContext): void {
  console.log("in the decorator:", value.queue);
  context.addInitializer(() => {
    console.log("in the initializer:", value.queue);
  });
}

@consumer
class InvoiceConsumer {
  static queue = "invoices";

  handle(id: number): string {
    return \`\${InvoiceConsumer.queue}#\${id}\`;
  }
}

console.log(new InvoiceConsumer().handle(12));`,
      compilerResult: `No errors.`,
      output: `in the decorator: undefined
in the initializer: invoices
invoices#12`,
      note: `The legacy system behaves differently: there the class decorator runs after static fields were set. Code that moves from one system to the other can break exactly here.`
    }
  ]
};
