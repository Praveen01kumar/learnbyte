import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `1. How an override takes effect`,
  level: `beginner`,
  paragraphs: [
    `A method written in a class is stored once, on the prototype of that class. The prototype of a subclass points to the prototype of its base. When you call ticket.price(), the engine looks on the object, then on the prototype of its class, then one level up, and stops at the first hit. An override is a hit on a lower level. Nothing in the base class is changed or deleted.`,
    `The object decides, not the variable. If a variable has the base type and holds an instance of the subclass, the subclass version runs. This also applies to calls inside the base class: this.price() in inherited code ends up in the override.`,
    `For the type checker, the declared type of the variable matters. It allows only members the base type knows. Which of the implementations runs is settled at runtime.`
  ],
  analogy: `In an office, holiday requests go to "the team lead". The form does not change when the person does. Whoever holds the post today decides by her own rules.`,
  wrongCode: `class Ticket {
  constructor(protected readonly base: number) {}
  price(): number {
    return this.base;
  }
}

class StudentTicket extends Ticket {
  price(): number {
    return this.base * 0.6;
  }
  showCard(): string {
    return "student card required";
  }
}

const ticket: Ticket = new StudentTicket(20);
console.log(ticket.showCard());`,
  compilerError: `index.ts(18,20): error TS2339: Property 'showCard' does not exist on type 'Ticket'.`,
  code: `class Ticket {
  constructor(protected readonly base: number) {}
  price(): number {
    return this.base;
  }
  label(): string {
    return \`\${this.price().toFixed(2)} EUR\`;
  }
}

class StudentTicket extends Ticket {
  price(): number {
    return this.base * 0.6;
  }
}

const tickets: Ticket[] = [new Ticket(20), new StudentTicket(20)];
console.log(tickets.map((ticket) => ticket.label()).join(" | "));`,
  compilerResult: `No errors.`,
  output: `20.00 EUR | 12.00 EUR`,
  note: `label exists only once, in the base class, and prints two different prices. That is the whole purpose of overriding.`,
  mistakes: [
    `Thinking of overriding and overloading as the same thing. Overloading is one method with several signatures in one class.`,
    `Checking the class with instanceof in the base class to pick the behaviour. The lookup already does that for you.`
  ],
  edgeCases: [
    `A lookup across several levels costs next to nothing. Engines remember the result for each call site.`
  ],
  subsections: [
    {
      heading: `1.1 Extending instead of replacing with super`,
      level: `beginner`,
      paragraphs: [
        `Often the inherited behaviour is right and only needs an addition. super.method() calls the version one level up with the current object as this. You decide whether it runs first, last or in the middle.`,
        `If you leave the call out, the inherited work is gone. That may be intended. If it is not, nobody tells you, as the compiler cannot know which of the two you meant.`
      ],
      analogy: `A cook takes over her grandmother's soup and adds lemon at the end. Everything before that step stays grandmother's work.`,
      wrongCode: `class LeaveForm {
  problems(days: number): string[] {
    return days <= 0 ? ["days must be positive"] : [];
  }
}

class SummerLeaveForm extends LeaveForm {
  problems(days: number): string[] {
    return days > 15 ? ["at most 15 days in summer"] : [];
  }
}

console.log(new SummerLeaveForm().problems(-4).length, "problems");`,
      compilerError: `No compiler error. At runtime:
0 problems`,
      code: `class LeaveForm {
  problems(days: number): string[] {
    return days <= 0 ? ["days must be positive"] : [];
  }
}

class SummerLeaveForm extends LeaveForm {
  problems(days: number): string[] {
    const inherited = super.problems(days);
    return days > 15 ? [...inherited, "at most 15 days in summer"] : inherited;
  }
}

const form = new SummerLeaveForm();
console.log(form.problems(-4).join(), "/", form.problems(20).join());`,
      compilerResult: `No errors.`,
      output: `days must be positive / at most 15 days in summer`,
      note: `Return a new array instead of pushing into the inherited one. The base class might keep a reference to it.`
    },
    {
      heading: `1.2 What super is and what it is not`,
      level: `intermediate`,
      paragraphs: [
        `super is not an object that you can store or pass on. It is a way of starting the method lookup one level above the class in which the code is written. The receiver stays the same. If the inherited method calls another method on this, the lookup starts at the bottom again and may end in the subclass.`,
        `That is why a super call can come back to you. It is harmless as long as you know it, and an endless loop if both sides keep passing the ball.`
      ],
      analogy: `You forward a letter to your predecessor. He answers it, but for one question he writes "please ask the current holder of the post", and that is you again.`,
      code: `class Report {
  title(): string {
    return "Report";
  }
  print(): string {
    return \`== \${this.title()} ==\`;
  }
}

class SalesReport extends Report {
  title(): string {
    return \`Sales \${super.title()}\`;
  }
  print(): string {
    return \`\${super.print()} confidential\`;
  }
}

console.log(new SalesReport().print());`,
      compilerResult: `No errors.`,
      output: `== Sales Report == confidential`,
      note: `super.print() runs the code of Report, which calls this.title() and lands in SalesReport. Follow it once with a debugger.`
    }
  ]
};
