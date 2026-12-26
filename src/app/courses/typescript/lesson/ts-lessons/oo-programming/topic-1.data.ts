import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `1. Objects that own their data and behaviour`,
  level: `beginner`,
  paragraphs: [
    `An object in the OO sense is a bundle of state and the operations that make sense for that state. The state answers "what do I know right now", the operations answer "what can you ask me to do". A record with three fields is data. Add the functions that keep those fields consistent and you have an object with a job.`,
    `In TypeScript you normally describe such objects with a class. The class lists the fields and their types, the constructor puts a new object into a valid starting state, and the methods are the only sanctioned way to move it to another state.`,
    `Under the hood nothing exotic happens. Fields are stored on each instance, methods are stored once on the prototype and shared. A thousand objects carry a thousand sets of fields and one set of methods.`
  ],
  analogy: `A coat check has hooks, coats and an attendant. You hand over a coat and get a ticket. You do not walk behind the counter and rearrange hooks, because the attendant is the one who knows which ticket belongs where.`,
  wrongCode: `class CoatCheck {
  private coats = new Map<number, string>();
  private nextTicket = 1;

  accept(coat: string): number {
    this.coats.set(this.nextTicket, coat);
    return this.nextTicket++;
  }
}

const desk = new CoatCheck();
desk.nextTicket = 500;`,
  compilerError: `index.ts(12,6): error TS2341: Property 'nextTicket' is private and only accessible within class 'CoatCheck'.`,
  code: `class CoatCheck {
  private coats = new Map<number, string>();
  private nextTicket = 1;

  accept(coat: string): number {
    this.coats.set(this.nextTicket, coat);
    return this.nextTicket++;
  }

  collect(ticket: number): string {
    const coat = this.coats.get(ticket);
    if (coat === undefined) {
      return \`ticket \${ticket} is not valid\`;
    }
    this.coats.delete(ticket);
    return coat;
  }
}

const desk = new CoatCheck();
const ticket = desk.accept("grey raincoat");
console.log(desk.collect(ticket));
console.log(desk.collect(ticket));`,
  compilerResult: `No errors.`,
  output: `grey raincoat
ticket 1 is not valid`,
  note: `The ticket counter and the map only make sense together. That is a good test for whether something deserves a class: two or more pieces of state that must change in step.`,
  mistakes: [
    `Writing a class whose methods never touch this. Those are plain functions wearing a costume, and a module with exported functions is shorter.`,
    `Naming classes after actions, such as BookingProcessor or DataManager. The name hides which state the class owns, often because it owns none.`
  ],
  edgeCases: [
    `Each call to new allocates one object plus its fields. Methods add nothing per instance, but arrow functions assigned to fields do.`
  ],
  subsections: [
    {
      heading: `1.1 Record, function or object?`,
      level: `beginner`,
      paragraphs: [
        `Not everything needs a class. Data that is only read and passed along is happiest as a typed object literal. A calculation that depends on nothing but its arguments is a function. An object earns its place when something has to be remembered between calls and guarded while it is remembered.`,
        `Mixing the three is normal. In the example the line items are records, the sum is a function, and only the receipt numbering needs memory.`
      ],
      analogy: `A price tag, a pocket calculator and a cash register sit on the same counter. Only the register remembers what happened an hour ago, so only the register has a lock.`,
      wrongCode: `interface LineItem {
  readonly name: string;
  readonly cents: number;
}

const tea: LineItem = { name: "tea", cents: 350 };
tea.addSugar();`,
      compilerError: `index.ts(7,5): error TS2339: Property 'addSugar' does not exist on type 'LineItem'.`,
      code: `interface LineItem {
  readonly name: string;
  readonly cents: number;
}

function sumCents(items: readonly LineItem[]): number {
  return items.reduce((sum, item) => sum + item.cents, 0);
}

class ReceiptPrinter {
  private lastNumber = 0;

  print(items: readonly LineItem[]): string {
    this.lastNumber += 1;
    return \`#\${this.lastNumber} total \${(sumCents(items) / 100).toFixed(2)}\`;
  }
}

const printer = new ReceiptPrinter();
console.log(printer.print([{ name: "tea", cents: 350 }, { name: "scone", cents: 420 }]));
console.log(printer.print([{ name: "tea", cents: 350 }]));`,
      compilerResult: `No errors.`,
      output: `#1 total 7.70
#2 total 3.50`,
      note: `When you are unsure, start with a type and a function. Promoting them to a class later is easy, and by then you know which state needs guarding.`
    },
    {
      heading: `1.2 Tell the object, do not interrogate it`,
      level: `intermediate`,
      paragraphs: [
        `Beginners often write classes with fields and then put the decisions in the calling code: read the balance, compare, subtract, write it back. The rule about not going below zero now lives in every caller, and one of them forgets it. OO works the other way round. You tell the object what you want, and it decides whether that is allowed.`,
        `There is a quick way to spot the smell. If a line reads several properties of another object and then changes that same object, the logic probably belongs inside it.`
      ],
      analogy: `At a restaurant you say "the soup, please". You do not walk into the kitchen, check how much soup is left and pour it yourself.`,
      wrongCode: `class PrepaidCard {
  constructor(public balance: number) {}
}

const card = new PrepaidCard(12);
const fare = 15;
card.balance = card.balance - fare;
console.log("balance after ride:", card.balance);`,
      compilerError: `No compiler error. At runtime:
balance after ride: -3`,
      code: `class PrepaidCard {
  constructor(private balance: number) {}

  pay(fare: number): boolean {
    if (fare <= 0 || fare > this.balance) {
      return false;
    }
    this.balance -= fare;
    return true;
  }

  describe(): string {
    return \`\${this.balance.toFixed(2)} left\`;
  }
}

const card = new PrepaidCard(12);
console.log(card.pay(4.5), card.describe());
console.log(card.pay(15), card.describe());`,
      compilerResult: `No errors.`,
      output: `true 7.50 left
false 7.50 left`,
      note: `Returning a boolean or a result object keeps the caller informed without handing it the internals.`
    }
  ]
};
