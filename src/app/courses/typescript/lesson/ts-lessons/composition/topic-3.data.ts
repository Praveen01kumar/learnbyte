import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `3. Supplying parts from outside`,
  level: `intermediate`,
  paragraphs: [
    `So far most wholes built their own parts with new. That is fine for parts that have only one sensible version. It hurts when the part reaches outside the program: a clock, a mail server, a file. Built inside, such a part cannot be exchanged for a test or a second environment.`,
    `The fix is plain: accept the part in the constructor. People call it dependency injection, a big name for passing an argument. The class states what it needs, and somebody else decides which object fills the slot.`,
    `That somebody should be a single place, usually near the start of the program, where all the objects are created and connected. Below that point no class needs to know how its parts were made. TypeScript checks the wiring, because each constructor argument has to match its parameter type.`
  ],
  analogy: `A band brings its own instruments but uses the sound system of the venue. In the contract it says "two speakers and a desk", and each hall provides its own.`,
  wrongCode: `interface Clock {
  hour(): number;
}

class DoorGreeting {
  constructor(private readonly clock: Clock) {}
  text(): string {
    return this.clock.hour() < 12 ? "Good morning" : "Good afternoon";
  }
}

const greeting = new DoorGreeting();`,
  compilerError: `index.ts(12,18): error TS2554: Expected 1 arguments, but got 0.`,
  code: `interface Clock {
  hour(): number;
}

class DoorGreeting {
  constructor(private readonly clock: Clock) {}
  text(): string {
    return this.clock.hour() < 12 ? "Good morning" : "Good afternoon";
  }
}

const systemClock: Clock = { hour: () => new Date().getHours() };
const frozenClock = (hour: number): Clock => ({ hour: () => hour });

const live = new DoorGreeting(systemClock);
console.log(typeof live.text());
console.log(new DoorGreeting(frozenClock(9)).text());
console.log(new DoorGreeting(frozenClock(15)).text());`,
  compilerResult: `No errors.`,
  output: `string
Good morning
Good afternoon`,
  note: `The two frozen clocks test both branches in microseconds. With new Date() inside text you would have to wait for the afternoon.`,
  mistakes: [
    `Injecting everything. A class that adds two numbers does not need an Adder passed in. Inject what varies or reaches outside.`,
    `Passing the whole container or a settings object with forty fields. The constructor then hides what the class truly needs.`
  ],
  edgeCases: [
    `Constructor lists with seven or more parts are a finding, not a formatting problem. The class is probably doing several jobs.`
  ],
  subsections: [
    {
      heading: `3.1 Default parts for the common case`,
      level: `beginner`,
      paragraphs: [
        `Requiring every caller to pass a formatter they do not care about is tiresome. Give the parameter a default. Production code writes nothing, and the test or the unusual case passes its own.`,
        `With a default the parameter becomes optional for callers, but inside the class its type stays the plain interface. You never check it for undefined.`
      ],
      analogy: `The set menu comes with rice. You may ask for potatoes, and the kitchen still knows what to do if you say nothing at all.`,
      code: `interface AmountFormat {
  format(cents: number): string;
}

const plainFormat: AmountFormat = {
  format: (cents) => (cents / 100).toFixed(2),
};

class DonationLabel {
  constructor(
    private readonly cause: string,
    private readonly amounts: AmountFormat = plainFormat,
  ) {}
  print(cents: number): string {
    return \`\${this.cause}: \${this.amounts.format(cents)}\`;
  }
}

const rounded: AmountFormat = { format: (cents) => \`about \${Math.round(cents / 100)}\` };

console.log(new DonationLabel("Roof repair").print(12550));
console.log(new DonationLabel("Roof repair", rounded).print(12550));`,
      compilerResult: `No errors.`,
      output: `Roof repair: 125.50
Roof repair: about 126`,
      note: `Avoid defaults for parts with side effects. A class that silently sends real mail unless told otherwise will do so from a test one day.`
    },
    {
      heading: `3.2 Optional parts without scattered checks`,
      level: `intermediate`,
      paragraphs: [
        `Some parts really are optional, such as a logger. Typing the field as Logger | undefined forces a question mark on every use. The code stays correct and gets noisy.`,
        `A part that does nothing solves it. It satisfies the interface with empty methods, and the whole calls it without asking. This trick is called the null object.`
      ],
      analogy: `A hearing test room has a dummy panel behind the curtain. The technician presses the same buttons whether or not a speaker is connected.`,
      wrongCode: `interface AuditTrail {
  record(event: string): void;
}

class LockerRoom {
  constructor(private readonly audit?: AuditTrail) {}
  open(locker: number): string {
    this.audit.record(\`opened \${locker}\`);
    return \`locker \${locker} open\`;
  }
}`,
      compilerError: `index.ts(8,5): error TS2532: Object is possibly 'undefined'.`,
      code: `interface AuditTrail {
  record(event: string): void;
}

const silentTrail: AuditTrail = { record: () => {} };

class LockerRoom {
  constructor(private readonly audit: AuditTrail = silentTrail) {}
  open(locker: number): string {
    this.audit.record(\`opened \${locker}\`);
    return \`locker \${locker} open\`;
  }
}

const events: string[] = [];
console.log(new LockerRoom().open(7));
console.log(new LockerRoom({ record: (event) => events.push(event) }).open(8));
console.log(events);`,
      compilerResult: `No errors.`,
      output: `locker 7 open
locker 8 open
[ 'opened 8' ]`,
      note: `The arrow returning events.push gives a number, yet it fits a method returning void. TypeScript allows a void-returning type to be filled by a function that returns something, and callers ignore the value.`
    }
  ]
};
