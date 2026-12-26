import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `2. Encapsulation: one place owns the rules`,
  level: `beginner`,
  paragraphs: [
    `Encapsulation means that an object guards its own consistency. A condition that must always hold is called an invariant: the seats sold never exceed the seats available, a thermostat target stays between 5 and 30 degrees. If outside code can write the fields directly, you cannot promise any of that.`,
    `In TypeScript you mark such fields private, and the compiler rejects access from outside the class body with TS2341. Everything then goes through methods, and the methods are where the checks live.`,
    `The benefit shows up while debugging. When a private value is wrong, the culprit is in one file. When a public value is wrong, the culprit is anywhere. Changing the storage later is safer too, since nobody outside depended on it.`
  ],
  analogy: `The fuse box in a flat has a cover. Residents use light switches. An electrician who has to trace a fault is glad that nobody has been rewiring from the living room.`,
  wrongCode: `class Thermostat {
  private target = 20;

  set(degrees: number): void {
    this.target = Math.min(Math.max(degrees, 5), 30);
  }
}

const hallway = new Thermostat();
hallway.target = 90;`,
  compilerError: `index.ts(10,9): error TS2341: Property 'target' is private and only accessible within class 'Thermostat'.`,
  code: `class Thermostat {
  private target = 20;

  set(degrees: number): void {
    this.target = Math.min(Math.max(degrees, 5), 30);
  }

  read(): number {
    return this.target;
  }
}

const hallway = new Thermostat();
hallway.set(90);
console.log(hallway.read());
hallway.set(18.5);
console.log(hallway.read());`,
  compilerResult: `No errors.`,
  output: `30
18.5`,
  note: `Start with everything private and open up only what a caller asks for. Going from private to public breaks nobody. The other direction does.`,
  mistakes: [
    `Making a field private and then adding a getter and a setter that do nothing. The outside can still write any value, only with more typing.`,
    `Checking an invariant in one method and forgetting it in the next. List the methods that write a field, and make each of them respect the rule.`
  ],
  edgeCases: [
    `private is a compile-time check. The access modifiers lesson compares it with #fields, which the JavaScript engine enforces.`
  ],
  subsections: [
    {
      heading: `2.1 Do not hand out your internals`,
      level: `intermediate`,
      paragraphs: [
        `A private array returned from a method is no longer private. Arrays and objects are passed by reference, so the caller now holds the very list your class depends on and can push to it. The compiler is content, because the method is public and returns what it said it would.`,
        `Return a readonly type to make the compiler object, and a copy when you want real separation. Many classes need neither, since they can expose a count or a formatted summary in place of the list.`
      ],
      analogy: `Showing visitors a photograph of the guest book is fine. Giving them the book and a pen means you can no longer vouch for what is written in it.`,
      wrongCode: `class WaitingList {
  private names: string[] = [];

  add(name: string): void {
    this.names.push(name);
  }

  all(): readonly string[] {
    return this.names;
  }
}

const list = new WaitingList();
list.add("Rosa");
list.all().push("Queue jumper");`,
      compilerError: `index.ts(15,12): error TS2339: Property 'push' does not exist on type 'readonly string[]'.`,
      code: `class WaitingList {
  private names: string[] = [];

  add(name: string): void {
    if (!this.names.includes(name)) {
      this.names.push(name);
    }
  }

  all(): readonly string[] {
    return [...this.names];
  }
}

const list = new WaitingList();
list.add("Rosa");
const snapshot = list.all();
list.add("Emeka");
list.add("Rosa");
console.log(snapshot);
console.log(list.all());`,
      compilerResult: `No errors.`,
      output: `[ 'Rosa' ]
[ 'Rosa', 'Emeka' ]`,
      note: `The copy is a snapshot: it does not grow when the list does. If callers expect a live view, say so in the method name.`
    },
    {
      heading: `2.2 Methods as the list of legal moves`,
      level: `intermediate`,
      paragraphs: [
        `Read the public methods of a good class and you know its life story. A loan application can be submitted, approved or rejected. There is no setStatus, because "set the status to whatever you like" is not something the business allows.`,
        `Name methods after events in the domain and check the current state inside each one. A caller who attempts an illegal move gets told at once, at the line that made the mistake, not three screens later when a report looks odd.`
      ],
      analogy: `A chess set does not come with a "put any piece anywhere" rule. The knight has its moves, and an illegal one is challenged immediately by the person across the table.`,
      wrongCode: `class LoanApplication {
  private status: "draft" | "submitted" | "approved" = "draft";

  submit(): void {
    this.status = "submitted";
  }
}

const application = new LoanApplication();
application.setStatus("approved");`,
      compilerError: `index.ts(10,13): error TS2339: Property 'setStatus' does not exist on type 'LoanApplication'.`,
      code: `class LoanApplication {
  private status: "draft" | "submitted" | "approved" = "draft";

  submit(): void {
    this.move("draft", "submitted");
  }

  approve(): void {
    this.move("submitted", "approved");
  }

  private move(from: typeof this.status, to: typeof this.status): void {
    if (this.status !== from) {
      throw new Error(\`cannot go from \${this.status} to \${to}\`);
    }
    this.status = to;
    console.log("now", to);
  }
}

const application = new LoanApplication();
try {
  application.submit();
  application.approve();
  application.submit();
} catch (error) {
  console.log(error instanceof Error ? error.message : "failed");
}`,
      compilerResult: `No errors.`,
      output: `now submitted
now approved
cannot go from approved to submitted`,
      note: `typeof this.status in a parameter type reuses the union of the field, so the list of states is written once.`
    }
  ]
};
