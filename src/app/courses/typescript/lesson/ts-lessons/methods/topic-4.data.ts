import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `4. Chaining and the this type`,
  level: `intermediate`,
  paragraphs: [
    `A method that returns this can be followed directly by the next call. Query builders, test libraries and configuration objects are written this way. The question is what you put as the return type.`,
    `Write the class name and it works until somebody extends the class. The inherited method then promises the base class, and the methods of the subclass disappear after the first call. The type this solves that. It means "the type of the object the method was called on", whatever subclass that may be.`,
    `If you leave out the return type and end with return this, TypeScript infers the this type for you. Spelling it out is still useful, because it documents that chaining is intended.`
  ],
  analogy: `A revolving door brings you back to where you came from. Hotel guest or courier, you are the same person on the way out as on the way in.`,
  wrongCode: `class LetterDraft {
  protected lines: string[] = [];
  line(text: string): LetterDraft {
    this.lines.push(text);
    return this;
  }
}

class FormalLetter extends LetterDraft {
  regards(name: string): string {
    return [...this.lines, \`Yours sincerely, \${name}\`].join("\\n");
  }
}

new FormalLetter().line("Dear board,").regards("U. Lind");`,
  compilerError: `index.ts(15,40): error TS2339: Property 'regards' does not exist on type 'LetterDraft'.`,
  code: `class LetterDraft {
  protected lines: string[] = [];
  line(text: string): this {
    this.lines.push(text);
    return this;
  }
}

class FormalLetter extends LetterDraft {
  regards(name: string): string {
    return [...this.lines, \`Yours sincerely, \${name}\`].join("\\n");
  }
}

const letter = new FormalLetter()
  .line("Dear board,")
  .line("the roof leaks.")
  .regards("U. Lind");
console.log(letter);`,
  compilerResult: `No errors.`,
  output: `Dear board,
the roof leaks.
Yours sincerely, U. Lind`,
  note: `return new LetterDraft() does not satisfy a return type of this. The compiler insists on the very same object, or on something typed as this.`,
  mistakes: [
    `Mixing methods that change the object and methods that return a new one in the same chain. Readers cannot tell which calls have an effect.`,
    `Returning this from every method out of habit. If nobody chains, void is the more honest type.`
  ],
  edgeCases: [
    `The type this is polymorphic only inside the class. Seen from outside, on a variable of type FormalLetter, it is simply FormalLetter.`
  ],
  subsections: [
    {
      heading: `4.1 Collecting types along the chain`,
      level: `intermediate`,
      paragraphs: [
        `A fluent object can also carry type information forward. Each call returns the object with a changed type parameter, and the last call knows everything that was added. Schema libraries work this way.`,
        `Here the method cannot return this, because the type changes. It creates a new builder that contains the old data and the new entry.`
      ],
      analogy: `On a tray in the canteen you put soup, then bread, then an apple. At the till the cashier sees exactly what is on this tray, not a list of what the canteen sells.`,
      wrongCode: `class TrayBuilder<Items extends object> {
  constructor(private readonly items: Items) {}

  put<K extends string>(name: K, price: number): TrayBuilder<Items & Record<K, number>> {
    const added = { [name]: price } as Record<K, number>;
    return new TrayBuilder({ ...this.items, ...added });
  }

  done(): Items {
    return this.items;
  }
}

const lunch = new TrayBuilder({}).put("soup", 4).put("bread", 1).done();
console.log(lunch.apple);`,
      compilerError: `index.ts(15,19): error TS2339: Property 'apple' does not exist on type 'Record<"soup", number> & Record<"bread", number>'.`,
      code: `class TrayBuilder<Items extends object> {
  constructor(private readonly items: Items) {}

  put<K extends string>(name: K, price: number): TrayBuilder<Items & Record<K, number>> {
    const added = { [name]: price } as Record<K, number>;
    return new TrayBuilder({ ...this.items, ...added });
  }

  done(): Items {
    return this.items;
  }
}

const lunch = new TrayBuilder({}).put("soup", 4).put("bread", 1).done();
console.log(lunch.soup + lunch.bread);
console.log(Object.keys(lunch));`,
      compilerResult: `No errors.`,
      output: `5
[ 'soup', 'bread' ]`,
      note: `The assertion is needed because a computed key with a generic name is typed only as a string index. It stays inside one method, and callers see exact types.`
    },
    {
      heading: `4.2 Methods that narrow their own object`,
      level: `advanced`,
      paragraphs: [
        `A method can return this is Something. When it gives true, the compiler treats the object as the narrower type inside the branch. It reads nicely for objects with states: if (ticket.isPaid()) and afterwards the payment date is there without a further check.`,
        `As with every type predicate, TypeScript believes the method. A wrong condition produces wrong types.`
      ],
      analogy: `A customs officer stamps the crate. From then on everybody in the harbour treats it as inspected, and nobody opens it a second time.`,
      wrongCode: `class RepairTicket {
  paidOn?: string;

  isPaid(): boolean {
    return this.paidOn !== undefined;
  }
}

function receiptLine(ticket: RepairTicket): string {
  return ticket.isPaid() ? ticket.paidOn.slice(0, 10) : "open";
}`,
      compilerError: `index.ts(10,28): error TS18048: 'ticket.paidOn' is possibly 'undefined'.`,
      code: `class RepairTicket {
  paidOn?: string;

  isPaid(): this is RepairTicket & { paidOn: string } {
    return this.paidOn !== undefined;
  }
}

function receiptLine(ticket: RepairTicket): string {
  return ticket.isPaid() ? \`paid \${ticket.paidOn.slice(0, 10)}\` : "open";
}

const ticket = new RepairTicket();
console.log(receiptLine(ticket));
ticket.paidOn = "2026-02-11T09:30";
console.log(receiptLine(ticket));`,
      compilerResult: `No errors.`,
      output: `open
paid 2026-02-11`,
      note: `A boolean method tells the compiler nothing about fields. If you keep testing the same field after calling it, turn it into a predicate.`
    }
  ]
};
