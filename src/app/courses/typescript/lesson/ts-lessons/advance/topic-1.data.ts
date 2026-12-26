import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `1. Stop one: functions that are more than functions`,
  level: `intermediate`,
  paragraphs: [
    `The arrow form, (minutes: number) => string, describes most functions you write. It has a ceiling: it says how to call something and nothing more. JavaScript functions are also objects. They can hold properties, some are meant to be called with new, and some depend on what this happens to be.`,
    `For those cases you write the function type as an object type. Inside the braces, a line with a parameter list and no name is a call signature. A line starting with new is a construct signature. Ordinary properties sit beside them. When you call a value, the compiler looks for call signatures on its type; when you write new, it looks for construct signatures. If the right kind is missing you get an error, however sensible the call would be at runtime.`,
    `You still have to build a value that fits. Object.assign is the usual way, because its return type is the intersection of what you pass in. The Call Signatures lesson covers the details, including overload sets inside types.`
  ],
  analogy: `A coffee machine makes a drink when you press the button, and it also has a counter on the side saying how many cups it has made. Describing only the button leaves out half the machine.`,
  wrongCode: `interface RunningTotal {
  (amount: number): number;
  label: string;
}

const donations: RunningTotal = (amount: number) => amount;`,
  compilerError: `index.ts(6,7): error TS2741: Property 'label' is missing in type '(amount: number) => number' but required in type 'RunningTotal'.`,
  code: `interface RunningTotal {
  (amount: number): number;
  label: string;
}

function createTotal(label: string): RunningTotal {
  let sum = 0;
  const add = (amount: number): number => {
    sum += amount;
    return sum;
  };
  return Object.assign(add, { label });
}

const donations = createTotal("Roof fund");
donations(40);
console.log(donations.label, donations(15));`,
  compilerResult: `No errors. The value returned by Object.assign has both the call signature and the label property, so it matches RunningTotal.`,
  output: `Roof fund 55`,
  note: `Inside an object type the return type follows a colon. The arrow belongs to the short form only, and mixing the two up is the most common typo here.`,
  mistakes: [
    `Writing a call signature with a name in front, such as run(amount: number): number. That declares a method called run, not a callable object.`,
    `Reaching for a callable object when a plain object with two methods would be easier to read. The pattern exists mostly to describe libraries that already work that way.`
  ],
  edgeCases: [
    `A class is not callable without new, and its type says so. Calling it like a function is reported before the TypeError can happen.`
  ],
  subsections: [
    {
      heading: `1.1 Handing over the class itself`,
      level: `intermediate`,
      paragraphs: [
        `Sometimes you pass a class and let the receiver create the instance. Plugin systems, test helpers and dependency injection containers all do it. The parameter type then has to say "something I can call with new, and this is what I get back". That is a construct signature, and it has its own lesson.`
      ],
      analogy: `A franchise contract does not ask for a finished restaurant. It asks for a builder who can put one up at any address you name.`,
      wrongCode: `class CsvExport {
  constructor(readonly fileName: string) {}
}

function openExport(maker: new (fileName: string) => CsvExport): CsvExport {
  return new maker("march.csv");
}

openExport(new CsvExport("april.csv"));`,
      compilerError: `index.ts(9,12): error TS2345: Argument of type 'CsvExport' is not assignable to parameter of type 'new (fileName: string) => CsvExport'.
  Type 'CsvExport' provides no match for the signature 'new (fileName: string): CsvExport'.`,
      code: `interface Exporter {
  render(rows: string[][]): string;
}

class CommaExporter implements Exporter {
  render(rows: string[][]): string {
    return rows.map((row) => row.join(",")).join("\\n");
  }
}

class PipeExporter implements Exporter {
  render(rows: string[][]): string {
    return rows.map((row) => row.join(" | ")).join("\\n");
  }
}

function exportWith(Maker: new () => Exporter, rows: string[][]): string {
  return new Maker().render(rows);
}

const rows = [["bolt", "120"], ["washer", "300"]];
console.log(exportWith(CommaExporter, rows));
console.log(exportWith(PipeExporter, rows));`,
      compilerResult: `No errors.`,
      output: `bolt,120
washer,300
bolt | 120
washer | 300`,
      note: `Pass the class name without new. An instance has no construct signature, and that is what the error in the wrong version is telling you.`
    },
    {
      heading: `1.2 Pinning down what this is`,
      level: `intermediate`,
      paragraphs: [
        `Functions that use this are fragile, because the caller decides what this is. TypeScript lets you declare it as a fake first parameter named this. The parameter vanishes in the output, but every call is checked against it.`,
        `You need it far less often than you did ten years ago, since arrow functions and classes solve most cases. It still pays off for functions shared between several objects. See Declaring this in a Function for the event handler cases and the ThisType helper.`
      ],
      analogy: `A master key is safe as long as it is only used in the building it was cut for. The this parameter is the building's address stamped on the key.`,
      wrongCode: `interface Tank {
  litres: number;
}

function drain(this: Tank, amount: number): number {
  this.litres -= amount;
  return this.litres;
}

drain(20);`,
      compilerError: `index.ts(10,1): error TS2684: The 'this' context of type 'void' is not assignable to method's 'this' of type 'Tank'.`,
      code: `interface Tank {
  litres: number;
}

function drain(this: Tank, amount: number): number {
  this.litres = Math.max(this.litres - amount, 0);
  return this.litres;
}

const rainwater = { litres: 90, drain };
const fishPond = { litres: 30 };

console.log(rainwater.drain(20));
console.log(drain.call(fishPond, 50));`,
      compilerResult: `No errors.`,
      output: `70
0`,
      note: `drain.call is checked too, because strict turns on strictBindCallApply. Pass an object without litres and the compiler objects.`
    }
  ]
};
