import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `5. What a replaced class breaks`,
  level: `advanced`,
  paragraphs: [
    `We are back in the standard system. As soon as your decorator returns another class, there are two of them: the original and the replacement. Most code only ever sees the second, and instanceof works because one extends the other. A few details still give it away.`,
    `The name is the most visible. A class expression that is returned directly has no name, so Cinema.name becomes an empty string and log lines lose their label. You can define the name property on the replacement yourself. It is configurable, so Object.defineProperty is allowed to change it.`,
    `Then there is everything that stored the original earlier. A method decorator or another class decorator below yours has seen the class before you replaced it. If it put that class into a registry, the registry now holds a class without your additions.`
  ],
  analogy: `A colleague leaves and a successor takes over the phone number. Callers notice nothing. The badge at the door still has to be reprinted, and whoever wrote down the private number reaches the wrong person.`,
  code: `type AnyClass = new (...args: any[]) => object;

function nameless<T extends AnyClass>(value: T, _context: ClassDecoratorContext<T>) {
  return class extends value {};
}

function named<T extends AnyClass>(value: T, context: ClassDecoratorContext<T>) {
  const Replacement = class extends value {};
  Object.defineProperty(Replacement, "name", { value: context.name, configurable: true });
  return Replacement;
}

@nameless
class Violin {}

@named
class Cello {}

console.log(JSON.stringify(Violin.name), JSON.stringify(Cello.name));
console.log(new Cello() instanceof Cello, Object.getPrototypeOf(Cello).name);`,
  compilerResult: `No errors.`,
  output: `"" "Cello"
true Cello`,
  note: `Dependency injection containers and error trackers often print constructor.name. Copying the name is one line and saves an evening of searching.`,
  mistakes: [
    `Placing a registering decorator below a replacing one. It is applied first and records the original. Put it on top, so that it records the final class.`,
    `Comparing constructors with === when a decorator may have replaced one of them. Use instanceof.`
  ],
  edgeCases: [
    `Every replacing decorator adds a level to the prototype chain. Two or three are fine, but a deep stack makes debugger output hard to read.`
  ],
  subsections: [
    {
      heading: `5.1 Which class does the name refer to inside`,
      level: `advanced`,
      paragraphs: [
        `When a method of the class mentions the class by its own name, which one does it get? The replacement. TypeScript rewrites the inner references, so a static factory that says new Ticket() builds the extended version. The same is true for the legacy system.`,
        `This matters for factories and for clone methods. Without it they would hand out plain originals, and half of your objects would miss the behaviour from the decorator.`
      ],
      analogy: `A company changes its owner and keeps its name. Letters that employees address to "the company" reach the new owner, even if the employees wrote the address years ago.`,
      code: `type TicketConstructor = new (...args: any[]) => { price: number };

function withFee<T extends TicketConstructor>(value: T, _context: ClassDecoratorContext<T>) {
  return class extends value {
    constructor(...args: any[]) {
      super(...args);
      this.price += 2;
    }
  };
}

@withFee
class Ticket {
  constructor(public price: number) {}

  static child(): Ticket {
    return new Ticket(5);
  }

  copy(): Ticket {
    return new Ticket(this.price);
  }
}

console.log(Ticket.child().price);
console.log(new Ticket(10).price);
console.log(new Ticket(10).copy().price);`,
      compilerResult: `No errors.`,
      output: `7
12
14`,
      note: `Look at the copy: the fee was added twice, because copying calls the decorated constructor again. Decorators that change constructor results and methods that create new objects do not mix well.`
    },
    {
      heading: `5.2 Applying a decorator by hand`,
      level: `advanced`,
      paragraphs: [
        `A class decorator is a function, so for a test or for a class you do not own you can call it yourself. In the legacy system that takes one argument and is trivial. In the standard system you would have to supply a context, which is why it pays to split the logic out.`,
        `The pattern is simple: write the real work as a plain function on the class, and let the decorator be a thin caller. The plain function can then be used on a class from a library, where you cannot write an @ line.`
      ],
      analogy: `A stamp machine at the entrance is convenient. Keep a hand stamp in the drawer as well, for the visitors who came in through the garage.`,
      code: `const printable = new Map<string, Function>();

function registerPrintable(label: string, value: Function): void {
  if (printable.has(label)) {
    throw new Error(\`\${label} is already registered\`);
  }
  printable.set(label, value);
}

function printableAs(label: string) {
  return (value: Function, _context: ClassDecoratorContext): void => registerPrintable(label, value);
}

@printableAs("badge")
class VisitorBadge {}

registerPrintable("link", URL);

console.log([...printable].map(([label, value]) => \`\${label}=\${value.name}\`).join(", "));
try {
  registerPrintable("badge", VisitorBadge);
} catch (error) {
  console.log(error instanceof Error ? error.message : error);
}`,
      compilerResult: `No errors.`,
      output: `badge=VisitorBadge, link=URL
badge is already registered`,
      note: `Refusing duplicates early is worth the three lines. Two classes fighting over the same label is a bug that otherwise shows up as "the wrong one is printed sometimes".`
    }
  ]
};
