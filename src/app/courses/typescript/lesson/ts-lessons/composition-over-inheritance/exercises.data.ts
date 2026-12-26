import { TypeScriptExercise } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptExercise[] = [
  {
    title: `From subclass to strategy`,
    task: `A class Exporter has subclasses UpperExporter and TrimExporter that override clean(line). Write a single class Exporter that takes the cleaning rule as a function, with "leave unchanged" as the default. Export the lines "  Oslo " and "Rome" with trimming and with capitals.`,
    hint: `The type of the rule is (line: string) => string.`,
    solution: `type CleanRule = (line: string) => string;
const unchanged: CleanRule = (line) => line;

class Exporter {
  constructor(private readonly clean: CleanRule = unchanged) {}
  export(lines: readonly string[]): string {
    return lines.map((line) => this.clean(line)).join("|");
  }
}

const cities = ["  Oslo ", "Rome"];
console.log(new Exporter().export(cities));
console.log(new Exporter((line) => line.trim()).export(cities));
console.log(new Exporter((line) => line.toUpperCase()).export(cities));`,
    expectedOutput: `  Oslo |Rome
Oslo|Rome
  OSLO |ROME`
  },
  {
    title: `A wrapper that guards`,
    task: `Given an interface Door with open(badge: string): string, write a class OfficeHoursDoor that wraps any Door and answers "closed" outside 8 to 18 o'clock. Pass the current hour in as a function. Show it around a simple door at 10 and at 22.`,
    hint: `The wrapper holds two parts: the inner door and a function returning a number.`,
    solution: `interface Door {
  open(badge: string): string;
}

const mainDoor: Door = { open: (badge) => \`welcome \${badge}\` };

class OfficeHoursDoor implements Door {
  constructor(private readonly inner: Door, private readonly hour: () => number) {}
  open(badge: string): string {
    const now = this.hour();
    return now >= 8 && now < 18 ? this.inner.open(badge) : "closed";
  }
}

console.log(new OfficeHoursDoor(mainDoor, () => 10).open("E-17"));
console.log(new OfficeHoursDoor(mainDoor, () => 22).open("E-17"));`,
    expectedOutput: `welcome E-17
closed`
  },
  {
    title: `Untangle two dimensions`,
    task: `A hierarchy has SmsAlert, MailAlert, UrgentSmsAlert and UrgentMailAlert. Redesign it so that the channel and the urgency are independent and a third channel costs one definition. Print an urgent text message and a normal mail.`,
    hint: `One dimension becomes a channel function, the other a function that shapes the text.`,
    solution: `type Channel = (to: string, text: string) => string;
type Tone = (text: string) => string;

const sms: Channel = (to, text) => \`SMS \${to}: \${text}\`;
const mail: Channel = (to, text) => \`MAIL \${to}: \${text}\`;
const normal: Tone = (text) => text;
const urgent: Tone = (text) => \`!! \${text} !!\`;

class Alert {
  constructor(private readonly channel: Channel, private readonly tone: Tone) {}
  send(to: string, text: string): string {
    return this.channel(to, this.tone(text));
  }
}

console.log(new Alert(sms, urgent).send("Ola", "server room is warm"));
console.log(new Alert(mail, normal).send("Ola", "monthly summary"));`,
    expectedOutput: `SMS Ola: !! server room is warm !!
MAIL Ola: monthly summary`
  },
  {
    title: `Recognise the self-call trap`,
    task: `A Counter class has add(n) and addAll(numbers), where addAll calls this.add for each number. Someone wraps it to double every number passed to add. Show that addAll through the wrapper is not doubled if it only forwards, then fix it by passing the change in as a function.`,
    hint: `The final version needs no wrapper, only a transform parameter.`,
    solution: `class Counter {
  total = 0;
  constructor(private readonly transform: (n: number) => number = (n) => n) {}
  add(n: number): void {
    this.total += this.transform(n);
  }
  addAll(numbers: readonly number[]): void {
    for (const n of numbers) this.add(n);
  }
}

class DoublingWrapper {
  constructor(private readonly inner: Counter) {}
  add(n: number): void {
    this.inner.add(n * 2);
  }
  addAll(numbers: readonly number[]): void {
    this.inner.addAll(numbers);
  }
}

const inner = new Counter();
new DoublingWrapper(inner).addAll([1, 2, 3]);
console.log("forwarding wrapper:", inner.total);

const doubling = new Counter((n) => n * 2);
doubling.addAll([1, 2, 3]);
console.log("strategy:", doubling.total);`,
    expectedOutput: `forwarding wrapper: 6
strategy: 12`
  }
];
