import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `3. Interfaces as boundaries, and classes that implement them`,
  level: `intermediate`,
  paragraphs: [
    `The word contract becomes real when two parts of a program are written by different people, or by you in different weeks. Put an interface between them and both sides can work independently. The part that needs something states its need. The part that offers something is free to choose any implementation with that shape.`,
    `Who should own the contract? The habit from other languages is to write the class first and then extract an interface with every public method. The result is wide and tells you nothing. An interface written from the consumer's side is small: it lists the one or two methods the consumer actually calls.`,
    `Because compatibility goes by shape, the provider does not have to mention the interface at all. You can plug in objects from libraries whose authors never heard of your code. The comparison happens where you pass the object along, and that is where an error shows up if the two drift apart.`
  ],
  analogy: `A wall socket is the agreement between the power company and the toaster maker. Neither has visited the other's factory. If the plug fits, breakfast happens.`,
  wrongCode: `interface RateSource {
  rateFor(currency: string): number;
}

function toEuro(amount: number, currency: string, source: RateSource): number {
  return amount * source.rateFor(currency);
}

const bankRates = { getRate: (currency: string) => (currency === "SEK" ? 0.09 : 1) };
toEuro(200, "SEK", bankRates);`,
  compilerError: `index.ts(10,20): error TS2345: Argument of type '{ getRate: (currency: string) => 0.09 | 1; }' is not assignable to parameter of type 'RateSource'.
  Property 'rateFor' is missing in type '{ getRate: (currency: string) => 0.09 | 1; }' but required in type 'RateSource'.`,
  code: `interface RateSource {
  rateFor(currency: string): number;
}

function toEuro(amount: number, currency: string, source: RateSource): string {
  return (amount * source.rateFor(currency)).toFixed(2);
}

const fixedRates: RateSource = {
  rateFor: (currency) => (currency === "SEK" ? 0.09 : 1),
};

const table = new Map([["CHF", 1.05]]);
const tableRates = { rateFor: (code: string) => table.get(code) ?? 1, loadedFrom: "csv" };

console.log(toEuro(200, "SEK", fixedRates));
console.log(toEuro(200, "CHF", tableRates));`,
  compilerResult: `No errors.`,
  output: `18.00
210.00`,
  note: `Tests become easy with this style. fixedRates above is a perfectly good fake, written in three lines without any mocking library.`,
  mistakes: [
    `Passing an interface with twenty methods to functions that use one of them. Every fake then needs twenty methods.`,
    `Creating an interface for each class out of habit. If there is one implementation and no boundary, the class is already a type, and the extra name is one more thing to keep in sync.`
  ],
  edgeCases: [
    `Import a contract with import type and the import is guaranteed to disappear from the emitted JavaScript.`
  ],
  subsections: [
    {
      heading: `3.1 Checking a class early with implements`,
      level: `intermediate`,
      paragraphs: [
        `A class can state implements RateSource after its name. The compiler then compares the instance side of the class with the interface at the declaration and reports a mismatch there, instead of at some distant call. That earlier, closer error is the entire benefit.`,
        `What implements does not do is give the class anything. No members are copied, optional members of the interface do not appear on the class, and parameter types do not flow into the methods. An unannotated parameter is still an implicit any. You write the class in full.`
      ],
      analogy: `Ticking "I meet the height requirement" before queueing for a ride does not make you taller. It saves you from hearing no after forty minutes in line.`,
      wrongCode: `interface Printer {
  print(lines: string[]): number;
}

class ReceiptPrinter implements Printer {
  print(lines) {
    return lines.length;
  }
}`,
      compilerError: `index.ts(6,9): error TS7006: Parameter 'lines' implicitly has an 'any' type.`,
      code: `interface Printer {
  print(lines: string[]): number;
}

class ReceiptPrinter implements Printer {
  private paperMm = 600;

  print(lines: string[]): number {
    this.paperMm -= lines.length * 4;
    lines.forEach((line) => console.log("|", line));
    return this.paperMm;
  }
}

const till: Printer = new ReceiptPrinter();
console.log("paper left:", till.print(["2x espresso", "1x bagel"]), "mm");`,
      compilerResult: `No errors.`,
      output: `| 2x espresso
| 1x bagel
paper left: 592 mm`,
      note: `The error in the wrong version is about the parameter, not about the contract. People expect the interface to fill the type in, as it does for object literals.`
    },
    {
      heading: `3.2 One class, several contracts`,
      level: `intermediate`,
      paragraphs: [
        `A class can extend only one other class, but it may implement as many interfaces as you like, separated by commas. Each one describes a role. Consumers ask for the role they need and remain blind to the rest.`,
        `That blindness is useful. A function that receives the reading role cannot call the writing methods, even though the object has them. You have limited what it can do without writing a wrapper.`
      ],
      analogy: `The same neighbour can be the football coach on Tuesday and the choir's treasurer on Friday. The choir has no reason to know about the football.`,
      wrongCode: `interface GuestReader {
  has(guest: string): boolean;
}
interface GuestWriter {
  add(guest: string): void;
}

class GuestList implements GuestReader, GuestWriter {
  private readonly names = new Set<string>();
  has(guest: string): boolean {
    return this.names.has(guest);
  }
}`,
      compilerError: `index.ts(8,7): error TS2420: Class 'GuestList' incorrectly implements interface 'GuestWriter'.
  Property 'add' is missing in type 'GuestList' but required in type 'GuestWriter'.`,
      code: `interface GuestReader {
  has(guest: string): boolean;
}
interface GuestWriter {
  add(guest: string): void;
}

class GuestList implements GuestReader, GuestWriter {
  private readonly names = new Set<string>();
  has(guest: string): boolean {
    return this.names.has(guest);
  }
  add(guest: string): void {
    this.names.add(guest);
  }
}

function invite(list: GuestWriter, guests: string[]): void {
  guests.forEach((guest) => list.add(guest));
}
function doorman(list: GuestReader, guest: string): string {
  return list.has(guest) ? \`welcome \${guest}\` : \`sorry \${guest}\`;
}

const party = new GuestList();
invite(party, ["Sunniva", "Kofi"]);
console.log(doorman(party, "Kofi"));
console.log(doorman(party, "Bruno"));`,
      compilerResult: `No errors.`,
      output: `welcome Kofi
sorry Bruno`,
      note: `An interface cannot demand private members or a particular constructor. It only covers what outsiders can do with a finished instance.`
    }
  ]
};
