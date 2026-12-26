import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `6. How private members change type compatibility`,
  level: `advanced`,
  paragraphs: [
    `TypeScript compares types by structure, but private and protected members are an exception. Two classes with a private member of the same name and type are still not compatible, because the members come from different declarations. An object literal can never satisfy such a class.`,
    `There is a good reason for that. If an outsider were accepted, methods of the class that use other.secret would work with an object on which this value means something else.`,
    `In effect the class becomes nominal: only its own instances and those of subclasses count. That can be useful when you want to keep two similar concepts apart. It can also be annoying, for instance in tests or if the same package is installed in two versions.`
  ],
  analogy: `Two clubs both have a secret handshake. Knowing that a handshake exists does not get you in. It has to be the one from this club.`,
  wrongCode: `class CelsiusReading {
  private kind = "c";
  constructor(readonly value: number) {}
}
class FahrenheitReading {
  private kind = "f";
  constructor(readonly value: number) {}
}

function isFreezing(reading: CelsiusReading): boolean {
  return reading.value <= 0;
}

isFreezing(new FahrenheitReading(20));`,
  compilerError: `index.ts(14,12): error TS2345: Argument of type 'FahrenheitReading' is not assignable to parameter of type 'CelsiusReading'.
  Types have separate declarations of a private property 'kind'.`,
  code: `class CelsiusReading {
  private kind = "c";
  constructor(readonly value: number) {}

  print(): string {
    return \`\${this.value} \${this.kind.toUpperCase()}\`;
  }
}
class FahrenheitReading {
  private kind = "f";
  constructor(readonly value: number) {}

  toCelsius(): CelsiusReading {
    return new CelsiusReading(Math.round(((this.value - 32) * 5) / 9));
  }
  print(): string {
    return \`\${this.value} \${this.kind.toUpperCase()}\`;
  }
}

function isFreezing(reading: CelsiusReading): boolean {
  return reading.value <= 0;
}

const outside = new FahrenheitReading(20);
console.log(outside.print(), "=", outside.toCelsius().print());
console.log(isFreezing(outside.toCelsius()));`,
  compilerResult: `No errors.`,
  output: `20 F = -7 C
true`,
  note: `Without the private member both classes would be interchangeable, and 20 degrees Fahrenheit would count as warm.`,
  mistakes: [
    `Reading "Types have separate declarations of a private property" as a mistake in your own code. Often two copies of the same package are installed. npm ls shows it.`,
    `Typing function parameters with a class that has private members although one method is all you need. An interface keeps callers flexible.`
  ],
  edgeCases: [
    `# fields have the same effect. A class with a # member is nominal as well.`
  ],
  subsections: [
    {
      heading: `6.1 Interfaces instead of classes in parameters`,
      level: `intermediate`,
      paragraphs: [
        `A function that wants a concrete class with private members forces its callers to build that class. If you describe the needed part as an interface, everything that has the method will fit, including a small literal in a test.`,
        `The class does not have to know the interface. As its public members match, it is accepted.`
      ],
      analogy: `Whoever asks for "something to write with" gets a pen, a pencil or chalk. Whoever insists on the engraved fountain pen from the locked drawer will wait.`,
      wrongCode: `class SmsGateway {
  private apiUrl = "https://sms.example";
  send(to: string): string {
    return \`\${this.apiUrl}?to=\${to}\`;
  }
}

function alarm(gateway: SmsGateway): string {
  return gateway.send("112");
}

alarm({ send: (to) => \`fake \${to}\` });`,
      compilerError: `index.ts(12,7): error TS2345: Argument of type '{ send: (to: string) => string; }' is not assignable to parameter of type 'SmsGateway'.
  Property 'apiUrl' is missing in type '{ send: (to: string) => string; }' but required in type 'SmsGateway'.`,
      code: `interface Sender {
  send(to: string): string;
}

class SmsGateway {
  private apiUrl = "https://sms.example";
  send(to: string): string {
    return \`\${this.apiUrl}?to=\${to}\`;
  }
}

function alarm(sender: Sender): string {
  return sender.send("112");
}

console.log(alarm(new SmsGateway()));
console.log(alarm({ send: (to) => \`fake \${to}\` }));`,
      compilerResult: `No errors.`,
      output: `https://sms.example?to=112
fake 112`,
      note: `This is the way out in most cases in which you would otherwise be tempted to write as SmsGateway behind a test object.`
    },
    {
      heading: `6.2 What keyof and mapped types see`,
      level: `advanced`,
      paragraphs: [
        `keyof lists only public members. Types built on it, such as Pick, Partial or a mapped type of your own, therefore contain no private and no protected parts. The result is a purely structural type again.`,
        `You can use that to derive the public side of a class. The type { [K in keyof T]: T[K] } has the same public members and no longer insists on the origin.`
      ],
      analogy: `A photo of a house front shows doors and windows. From the photo you could build a backdrop that looks the same, and nobody would find pipes inside.`,
      wrongCode: `class Turnstile {
  private passed = 0;
  open = true;
  enter(): number {
    return (this.passed += 1);
  }
}

const name: keyof Turnstile = "passed";`,
      compilerError: `index.ts(9,7): error TS2322: Type '"passed"' is not assignable to type 'keyof Turnstile'.`,
      code: `class Turnstile {
  private passed = 0;
  open = true;
  enter(): number {
    return (this.passed += 1);
  }
}

type PublicPart<T> = { [K in keyof T]: T[K] };

const names: Array<keyof Turnstile> = ["open", "enter"];
const fake: PublicPart<Turnstile> = { open: false, enter: () => -1 };
const real: PublicPart<Turnstile> = new Turnstile();

console.log(names.join(", "));
console.log(fake.enter(), real.enter(), real.enter());`,
      compilerResult: `No errors.`,
      output: `open, enter
-1 1 2`,
      note: `Mocking libraries use the same trick to offer you a substitute for a class with private state.`
    }
  ]
};
