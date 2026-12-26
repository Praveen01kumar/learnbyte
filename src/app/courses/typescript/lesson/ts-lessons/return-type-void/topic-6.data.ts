import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `6. void in classes, constructors of promises and generics`,
  level: `advanced`,
  paragraphs: [
    `So far void sat behind an arrow or a parameter list. It also turns up as a type argument, and there it has a second special property. A parameter whose type is void can be left out of the call. This makes generic code possible in which some variants carry data and others do not.`,
    `You have used it already if you ever wrote new Promise<void>((resolve) => ...). The resolve function takes a value of type T. With T set to void, the parameter is of type void, so resolve() without an argument is correct. Forget the type argument and TypeScript 4.1 or later answers with TS2794, which even suggests adding void.`,
    `In class hierarchies the function type rule applies again. A method in a subclass may return a value although the base method is void. That is legal, and calls through the base type cannot see the value.`
  ],
  analogy: `A parcel form with a field "contents value". For ordinary parcels you must fill it in. For the category "empty box", the clerk lets you skip the field entirely.`,
  wrongCode: `function pause(ms: number): Promise<unknown> {
  return new Promise((resolve) => {
    setTimeout(() => resolve(), ms);
  });
}`,
  compilerError: `index.ts(3,22): error TS2794: Expected 1 arguments, but got 0. Did you forget to include 'void' in your type argument to 'Promise'?`,
  code: `function pause(ms: number): Promise<void> {
  return new Promise<void>((resolve) => {
    setTimeout(() => resolve(), ms);
  });
}

console.log("kettle on");
await pause(5);
console.log("tea ready");`,
  compilerResult: `No errors.`,
  output: `kettle on
tea ready`,
  note: `When a function has the return type Promise<void>, you can shorten the inside to new Promise((resolve) => ...). The type argument then comes from the return type.`,
  mistakes: [
    `Writing resolve(undefined) or resolve(null as never) to get rid of TS2794. Say Promise<void> and call resolve().`,
    `Using void as a parameter type in normal functions. An optional parameter is what readers expect.`
  ],
  edgeCases: [
    `Leaving out an argument of type void works for concrete types. In a call where the type parameter is still open, or is given as an explicit argument to a generic function, TypeScript 5.0 asks for the argument.`
  ],
  subsections: [
    {
      heading: `6.1 Messages with and without a payload`,
      level: `advanced`,
      paragraphs: [
        `Take a small typed channel. Some messages carry data, others are mere signals. With one generic class and void as the argument for signals, both kinds share the code, and send() without an argument compiles only where it should.`,
        `The alternative, an optional payload, would let someone forget the data for the messages that need it.`
      ],
      analogy: `A ship's bell and a ship's telegraph go through the same bridge. The bell just rings. The telegraph must say "half speed" or "full stop", and an empty order is refused.`,
      wrongCode: `class Channel<Payload> {
  private listeners: ((payload: Payload) => void)[] = [];
  listen(listener: (payload: Payload) => void): void {
    this.listeners.push(listener);
  }
  send(payload: Payload): void {
    this.listeners.forEach((listener) => listener(payload));
  }
}

const speedOrders = new Channel<number>();
speedOrders.send();`,
      compilerError: `index.ts(12,13): error TS2554: Expected 1 arguments, but got 0.`,
      code: `class Channel<Payload> {
  private listeners: ((payload: Payload) => void)[] = [];
  listen(listener: (payload: Payload) => void): void {
    this.listeners.push(listener);
  }
  send(payload: Payload): void {
    this.listeners.forEach((listener) => listener(payload));
  }
}

const speedOrders = new Channel<number>();
const foghorn = new Channel<void>();

speedOrders.listen((knots) => console.log(\`\${knots} knots ahead\`));
foghorn.listen(() => console.log("HOOONK"));

speedOrders.send(8);
foghorn.send();`,
      compilerResult: `No errors.`,
      output: `8 knots ahead
HOOONK`,
      note: `This works because Channel<void> is a concrete type at the call. Inside the class, listener(payload) still passes the argument on.`
    },
    {
      heading: `6.2 Overriding a void method`,
      level: `advanced`,
      paragraphs: [
        `A base class says close(): void. A subclass wants to report how many entries it wrote. It may return a number, and code that holds the subclass sees it. Code that holds the base type does not, and gets TS1345 or TS2322 when it tries.`,
        `Interfaces behave in the same way: implements does not force the method to return nothing. If you want each implementation to report, put the result into the contract.`
      ],
      analogy: `The union contract says "guards lock the building". One guard also leaves a note on each window. His own team reads the notes, and headquarters has no field for them.`,
      wrongCode: `abstract class Journal {
  abstract close(): void;
}

class ShipJournal extends Journal {
  close(): number {
    return 12;
  }
}

const journal: Journal = new ShipJournal();
const pages: number = journal.close();`,
      compilerError: `index.ts(12,7): error TS2322: Type 'void' is not assignable to type 'number'.`,
      code: `abstract class Journal {
  abstract close(): void;
}

class ShipJournal extends Journal {
  private entries = ["left port", "fog"];
  close(): number {
    return this.entries.length;
  }
}

class PlainJournal extends Journal {
  close(): void {
    console.log("plain journal closed");
  }
}

const own = new ShipJournal();
console.log("entries written:", own.close());

const all: Journal[] = [own, new PlainJournal()];
all.forEach((journal) => journal.close());`,
      compilerResult: `No errors.`,
      output: `entries written: 2
plain journal closed`,
      note: `An async override of a void method is the dangerous version of this. Callers with the base type will never wait for it.`
    }
  ]
};
