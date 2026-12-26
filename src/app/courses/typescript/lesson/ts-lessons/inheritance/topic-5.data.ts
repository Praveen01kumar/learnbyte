import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `5. Polymorphism and the substitution principle`,
  level: `advanced`,
  paragraphs: [
    `Polymorphism means that one call has different effects depending on the object behind it. The caller works with the base type and does not ask which subclass it is dealing with. A new variant is a new class, and the calling code stays as it is.`,
    `This only works if every subclass really can stand in for the parent. That is the Liskov substitution principle: code that is correct with the base class must remain correct with each subclass. The compiler checks the half that can be expressed in types. The other half concerns behaviour, and for that you are responsible.`,
    `Typical violations: a subclass throws where the parent never did, it silently ignores a call, or it needs a preparation step that users of the parent know nothing about.`
  ],
  analogy: `You rent "a car" and get a different model from the one in the photo. That is fine as long as the pedals are where you expect them. A model on which the brake is on the left fits the contract on paper and ends up in a ditch.`,
  wrongCode: `class SavingsAccount {
  constructor(protected balance: number) {}
  withdraw(amount: number): number {
    this.balance -= amount;
    return this.balance;
  }
}

class FixedTermAccount extends SavingsAccount {
  override withdraw(): number {
    throw new Error("locked until maturity");
  }
}

const accounts: SavingsAccount[] = [new SavingsAccount(300), new FixedTermAccount(900)];
for (const account of accounts) {
  console.log(account.withdraw(50));
}`,
  compilerError: `No compiler error. At runtime:
250
Error: locked until maturity`,
  code: `abstract class Account {
  constructor(protected balance: number) {}
  abstract available(): number;

  withdraw(amount: number): string {
    if (amount > this.available()) {
      return \`refused, \${this.available()} available\`;
    }
    this.balance -= amount;
    return \`paid, \${this.balance} left\`;
  }
}

class DailyAccount extends Account {
  available(): number {
    return this.balance;
  }
}
class TermAccount extends Account {
  available(): number {
    return 0;
  }
}

for (const account of [new DailyAccount(300), new TermAccount(900)]) {
  console.log(account.withdraw(50));
}`,
  compilerResult: `No errors.`,
  output: `paid, 250 left
refused, 0 available`,
  note: `The repaired version puts refusal into the contract of the base class. Every caller has to expect it, so no subclass can surprise anyone with it.`,
  mistakes: [
    `Implementing a method in a subclass with throw new Error("not supported"). The subclass is then not a kind of the parent.`,
    `Deriving a class from another because the data looks similar. What counts is how it can be used.`
  ],
  edgeCases: [
    `The method call through the prototype chain is fast and well optimised. Do not replace clean polymorphism with a switch for reasons of speed without measuring.`
  ],
  subsections: [
    {
      heading: `5.1 Replacing a switch with subclasses`,
      level: `intermediate`,
      paragraphs: [
        `If the same switch over a kind field appears in several functions, each new kind means finding all of them. With a method per class the knowledge about one kind is gathered in one place, and the compiler demands every method when you add a class.`,
        `The reverse also holds. If the kinds are fixed and new operations are added often, a discriminated union with functions is easier to extend. Choose according to what changes more frequently.`
      ],
      analogy: `In a restaurant where each cook knows her own dishes, a new dish needs one new cook. In one where a single list explains all steps for all dishes, somebody has to edit every page.`,
      wrongCode: `abstract class Fare {
  abstract price(km: number): number;
}
class StudentFare extends Fare {
  price(km: number): number {
    return km * 0.08;
  }
}
class NightFare extends Fare {
  cost(km: number): number {
    return km * 0.2 + 3;
  }
}`,
      compilerError: `index.ts(9,7): error TS2515: Non-abstract class 'NightFare' does not implement inherited abstract member 'price' from class 'Fare'.`,
      code: `abstract class Fare {
  abstract readonly name: string;
  abstract price(km: number): number;
}
class StudentFare extends Fare {
  readonly name = "student";
  price(km: number): number {
    return km * 0.08;
  }
}
class NightFare extends Fare {
  readonly name = "night";
  price(km: number): number {
    return km * 0.2 + 3;
  }
}

function priceTable(fares: Fare[], km: number): string[] {
  return fares.map((fare) => \`\${fare.name}: \${fare.price(km).toFixed(2)}\`);
}

console.log(priceTable([new StudentFare(), new NightFare()], 25));`,
      compilerResult: `No errors.`,
      output: `[ 'student: 2.00', 'night: 8.00' ]`,
      note: `priceTable has no idea how many kinds of fare exist. That ignorance is what you were after.`
    },
    {
      heading: `5.2 Where the compiler does not protect you`,
      level: `advanced`,
      paragraphs: [
        `Method parameters are compared leniently. A subclass may declare a narrower parameter than the parent, although callers of the parent can pass more. TypeScript permits this because many existing hierarchies rely on it, and the result can fail at runtime.`,
        `Declaring the member as a field with a function type, or as a property in an interface, triggers the strict comparison. More important is the habit: in an override, accept at least everything the parent accepts.`
      ],
      analogy: `The agency advertises "we repair any clock" and sends a man who only does wristwatches. The contract looked fine until he stood in front of the church tower.`,
      wrongCode: `class Printer {
  print(content: string | string[]): string {
    return Array.isArray(content) ? content.join("\\n") : content;
  }
}

class LabelPrinter extends Printer {
  override print(content: string): string {
    return \`[\${content.trim()}]\`;
  }
}

const printer: Printer = new LabelPrinter();
console.log(printer.print("Jam 2026 "));
console.log(printer.print(["Jam", "2026"]));`,
      compilerError: `No compiler error. At runtime:
[Jam 2026]
TypeError: content.trim is not a function`,
      code: `class Printer {
  print(content: string | string[]): string {
    return Array.isArray(content) ? content.join("\\n") : content;
  }
}

class LabelPrinter extends Printer {
  override print(content: string | string[]): string {
    const text = super.print(content).replaceAll("\\n", " ");
    return \`[\${text.trim()}]\`;
  }
}

const printer: Printer = new LabelPrinter();
console.log(printer.print("Jam 2026 "));
console.log(printer.print(["Jam", "2026"]));`,
      compilerResult: `No errors.`,
      output: `[Jam 2026]
[Jam 2026]`,
      note: `Run the tests of the base class against every subclass. A small function that receives a factory and checks the common promises finds what the types cannot express.`
    },
    {
      heading: `5.3 When inheritance is the wrong tool`,
      level: `advanced`,
      paragraphs: [
        `Inheritance binds two classes together tightly. The child sees changes in the parent immediately, wanted or not, and it takes over the complete public interface, including the methods that make no sense for it. An often quoted case is a stack built on an array: whoever extends Array also gets splice.`,
        `If you want to use something and not be something, keep it in a field and forward the calls you need. That is composition, and the lessons on composition continue from here.`
      ],
      analogy: `If you need a drill once in a while, you borrow one. You do not get yourself adopted by the neighbour who owns it.`,
      wrongCode: `class PrintQueue extends Array<string> {
  next(): string | undefined {
    return this.shift();
  }
}

const queue = new PrintQueue();
queue.push("invoice", "poster");
queue.reverse();
console.log(queue.next());`,
      compilerError: `No compiler error. At runtime:
poster`,
      code: `class PrintQueue {
  private readonly jobs: string[] = [];

  add(...names: string[]): void {
    this.jobs.push(...names);
  }
  next(): string | undefined {
    return this.jobs.shift();
  }
  get length(): number {
    return this.jobs.length;
  }
}

const queue = new PrintQueue();
queue.add("invoice", "poster");
console.log(queue.next(), queue.length);`,
      compilerResult: `No errors.`,
      output: `invoice 1`,
      note: `The composed queue has three members, and each of them makes sense. Nobody can turn the order round, because there is no method for it.`
    }
  ]
};
