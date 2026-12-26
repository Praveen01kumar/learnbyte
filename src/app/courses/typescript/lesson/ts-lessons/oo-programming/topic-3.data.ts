import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `3. Abstraction: depend on what, not on how`,
  level: `intermediate`,
  paragraphs: [
    `Abstraction is choosing which details a caller has to know. Code that sends a reminder needs something that can send text to an address. Whether that is an SMS gateway, an email server or a line in a test array should not matter to it. If it does matter, swapping one for another means editing business logic.`,
    `The usual TypeScript tool is an interface: a list of members without any code. You write a function against the interface and pass in the specific object later. An abstract class plays a similar part when the variants also share code.`,
    `The checker only needs the member list. For sender.send(...) it verifies that send exists on the declared type and that the arguments fit. Which function runs is decided by JavaScript, from the actual object, when the call happens.`
  ],
  analogy: `A wall socket promises a voltage and a plug shape. Your lamp does not care whether the power comes from wind or coal, and the power company does not need to know that you own a lamp.`,
  wrongCode: `interface MessageSender {
  send(address: string, text: string): string;
}

class PigeonPost implements MessageSender {
  release(text: string): string {
    return "coo: " + text;
  }
}`,
  compilerError: `index.ts(5,7): error TS2420: Class 'PigeonPost' incorrectly implements interface 'MessageSender'.
  Property 'send' is missing in type 'PigeonPost' but required in type 'MessageSender'.`,
  code: `interface MessageSender {
  send(address: string, text: string): string;
}

class SmsGateway implements MessageSender {
  send(address: string, text: string): string {
    return \`SMS to \${address}: \${text.slice(0, 20)}\`;
  }
}

class MailServer implements MessageSender {
  send(address: string, text: string): string {
    return \`Mail to \${address}, \${text.length} characters\`;
  }
}

function remind(sender: MessageSender, address: string): string {
  return sender.send(address, "Your dentist appointment is tomorrow at 9:15");
}

console.log(remind(new SmsGateway(), "+47 555 01"));
console.log(remind(new MailServer(), "per@example.com"));`,
  compilerResult: `No errors.`,
  output: `SMS to +47 555 01: Your dentist appoint
Mail to per@example.com, 44 characters`,
  note: `implements is a check, not a mechanism. It adds no methods and leaves no trace in the output. Its value is that the error appears at the class and not at some faraway call.`,
  mistakes: [
    `Creating an interface for every class by reflex. With one implementation and no test double it is a second place to edit.`,
    `Leaking details through the abstraction, such as a send method that takes an smtpPort parameter.`
  ],
  edgeCases: [
    `An abstraction drawn too early tends to be wrong. Wait for the second real implementation, then extract what the two have in common.`
  ],
  subsections: [
    {
      heading: `3.1 Small roles beat large interfaces`,
      level: `intermediate`,
      paragraphs: [
        `An interface describes a role that some consumer needs. The best ones are tiny, because the consumer needs little. A report that only reads should not demand an object that can also delete, since every fake in every test would then need a delete method.`,
        `One class can play several roles. List them after implements, separated by commas, and hand the same object to different consumers under different types.`
      ],
      analogy: `A building caretaker holds a key ring, a phone and a mop. The tenant with a leaking tap needs somebody who repairs taps, and does not ask to see the mop.`,
      wrongCode: `interface StockReader {
  count(sku: string): number;
}

function shelfReport(stock: StockReader): string {
  stock.remove("TEA-1");
  return \`\${stock.count("TEA-1")} boxes of tea\`;
}`,
      compilerError: `index.ts(6,9): error TS2339: Property 'remove' does not exist on type 'StockReader'.`,
      code: `interface StockReader {
  count(sku: string): number;
}

interface StockWriter {
  receive(sku: string, amount: number): void;
}

class Warehouse implements StockReader, StockWriter {
  private boxes = new Map<string, number>();

  count(sku: string): number {
    return this.boxes.get(sku) ?? 0;
  }

  receive(sku: string, amount: number): void {
    this.boxes.set(sku, this.count(sku) + amount);
  }
}

function unload(target: StockWriter): void {
  target.receive("TEA-1", 24);
}

function shelfReport(stock: StockReader): string {
  return \`\${stock.count("TEA-1")} boxes of tea\`;
}

const warehouse = new Warehouse();
unload(warehouse);
console.log(shelfReport(warehouse));`,
      compilerResult: `No errors.`,
      output: `24 boxes of tea`,
      note: `Read the signature of shelfReport: you know it will not change the stock without reading its body.`
    },
    {
      heading: `3.2 Let the outside supply the awkward parts`,
      level: `intermediate`,
      paragraphs: [
        `Some things make code hard to test: the clock, random numbers, the network. A class that reads the clock itself can only be tested by waiting. Ask for the awkward part as a parameter and the problem is gone. In production you pass the real one, in a test you pass a fixed value.`,
        `This is called dependency inversion. The class states what it needs, in its own vocabulary, and somebody further out decides how that need is met. For a single operation a function type does the job, and no interface is required.`
      ],
      analogy: `A theatre play calls for "a storm at the window". The script does not name a brand of wind machine. A school production shakes a sheet of metal and the scene works.`,
      wrongCode: `type Clock = () => Date;

class OpeningHours {
  constructor(private readonly clock: Clock) {}
  isOpen(): boolean {
    const hour = this.clock().getUTCHours();
    return hour >= 9 && hour < 17;
  }
}

const shop = new OpeningHours(new Date("2024-03-04T10:00:00Z"));`,
      compilerError: `index.ts(11,31): error TS2345: Argument of type 'Date' is not assignable to parameter of type 'Clock'.
  Type 'Date' provides no match for the signature '(): Date'.`,
      code: `type Clock = () => Date;

class OpeningHours {
  constructor(private readonly clock: Clock) {}

  isOpen(): boolean {
    const hour = this.clock().getUTCHours();
    return hour >= 9 && hour < 17;
  }
}

const morning = new OpeningHours(() => new Date("2024-03-04T10:00:00Z"));
const evening = new OpeningHours(() => new Date("2024-03-04T19:30:00Z"));
console.log(morning.isOpen(), evening.isOpen());`,
      compilerResult: `No errors.`,
      output: `true false`,
      note: `In the application you would write new OpeningHours(() => new Date()). The class never finds out that tests do it differently.`
    }
  ]
};
