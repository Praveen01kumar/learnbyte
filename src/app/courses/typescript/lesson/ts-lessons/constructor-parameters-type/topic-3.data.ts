import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `3. Factories that follow the class`,
  level: `intermediate`,
  paragraphs: [
    `A factory function creates instances for you, usually with something extra: it logs, registers, caches or checks. Its parameters should be those of the class. With a rest parameter of type ConstructorParameters<typeof Ticket> they are, now and after the next refactoring.`,
    `Look at what happens at the call. TypeScript expands the tuple into ordinary parameters, so callers get names, hints and errors for each position, as if you had typed the list. Inside, args is an array you can spread into new.`,
    `Compare that with copying the list by hand. A renamed parameter does no harm there. An added optional parameter is worse: no error anywhere, and the factory silently cannot pass it.`
  ],
  analogy: `The box office sells the same tickets as the machine in the hall. If the theatre introduces seat categories, both have to offer them on the same evening, or people start asking questions.`,
  wrongCode: `class Ticket {
  constructor(readonly show: string, readonly row: number, readonly seat: number) {}
}

function sellTicket(...args: ConstructorParameters<typeof Ticket>): Ticket {
  return new Ticket(...args);
}

sellTicket("Matinee", 4);`,
  compilerError: `index.ts(9,1): error TS2554: Expected 3 arguments, but got 2.`,
  code: `class Ticket {
  constructor(readonly show: string, readonly row: number, readonly seat: number) {}
}

const sold: Ticket[] = [];

function sellTicket(...args: ConstructorParameters<typeof Ticket>): Ticket {
  const ticket = new Ticket(...args);
  sold.push(ticket);
  return ticket;
}

sellTicket("Matinee", 4, 11);
const last = sellTicket("Late show", 1, 2);
console.log(last.show, \`row \${last.row}\`, \`seat \${last.seat}\`);
console.log("sold today:", sold.length);`,
  compilerResult: `No errors.`,
  output: `Late show row 1 seat 2
sold today: 2`,
  note: `Rest parameters must come last. If your factory needs an additional argument of its own, put it first.`,
  mistakes: [
    `Typing the rest parameter as any[]. The spread into new is accepted and all checking at the call site is gone.`,
    `Writing the return type by hand as an interface that repeats the class. The class name is already the instance type.`
  ],
  edgeCases: [
    `Spreading a tuple costs a small array for each call. That matters only in very hot code, and there you should call new directly.`
  ],
  subsections: [
    {
      heading: `3.1 Test builders with sensible defaults`,
      level: `intermediate`,
      paragraphs: [
        `Tests create the same object again and again, with one interesting difference each time. A builder holds a complete argument list as default and lets the test replace single positions. ConstructorParameters keeps the default list honest: add a required parameter to the class and the default tuple stops compiling, in one place instead of eighty tests.`
      ],
      analogy: `A photographer keeps the studio lights in a standard position and moves one lamp for each portrait. She does not rebuild the studio between two customers.`,
      wrongCode: `class Loan {
  constructor(readonly amount: number, readonly months: number, readonly rate: number) {}
}

const defaults: ConstructorParameters<typeof Loan> = [1000, 12];`,
      compilerError: `index.ts(5,7): error TS2322: Type '[number, number]' is not assignable to type '[amount: number, months: number, rate: number]'.
  Source has 2 element(s) but target requires 3.`,
      code: `class Loan {
  constructor(readonly amount: number, readonly months: number, readonly rate: number) {}

  get monthly(): number {
    return (this.amount * (1 + this.rate)) / this.months;
  }
}

type LoanArgs = ConstructorParameters<typeof Loan>;
const defaults: LoanArgs = [1200, 12, 0.05];

function buildLoan(change: (args: LoanArgs) => void = () => {}): Loan {
  const args: LoanArgs = [...defaults];
  change(args);
  return new Loan(...args);
}

console.log(buildLoan().monthly);
console.log(buildLoan((args) => { args[1] = 6; }).monthly);`,
      compilerResult: `No errors.`,
      output: `105
210`,
      note: `Copy the defaults before changing them. Handing out the shared array would let one test influence the next.`
    },
    {
      heading: `3.2 Queueing work as argument lists`,
      level: `intermediate`,
      paragraphs: [
        `An argument list is data. You can store it, send it to a queue and create the object later, when there is time or when a dependency is ready. The tuple type makes sure that what comes out of the queue still fits the class.`,
        `If the list leaves the process, for example as JSON in a message, the type no longer protects you. Treat what comes back as unknown and validate it.`
      ],
      analogy: `A tailor collects measurements all morning and cuts the cloth in the afternoon. The slips of paper have to be complete, because by then the customers have left.`,
      wrongCode: `class Label {
  constructor(readonly text: string, readonly widthMm: number) {}
}

const queue: ConstructorParameters<typeof Label>[] = [];
queue.push([62, "Fragile"]);`,
      compilerError: `index.ts(6,13): error TS2322: Type 'number' is not assignable to type 'string'.
index.ts(6,17): error TS2322: Type 'string' is not assignable to type 'number'.`,
      code: `class Label {
  constructor(readonly text: string, readonly widthMm: number) {}

  print(): string {
    return \`[\${this.text.padEnd(this.widthMm / 10)}]\`;
  }
}

const queue: ConstructorParameters<typeof Label>[] = [];
queue.push(["Fragile", 100]);
queue.push(["This side up", 140]);

while (queue.length > 0) {
  const args = queue.shift();
  if (args) {
    console.log(new Label(...args).print());
  }
}`,
      compilerResult: `No errors.`,
      output: `[Fragile   ]
[This side up  ]`,
      note: `Both swapped positions are reported in the wrong example. Had both parameters been strings, swapping them would have compiled, which is a good argument against long lists of same-typed parameters.`
    }
  ]
};
