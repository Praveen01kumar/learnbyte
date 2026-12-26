import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `6. When inheritance is the right tool`,
  level: `advanced`,
  paragraphs: [
    `Three conditions together make a good case for extends. The child really is a kind of the parent, for all its members. The parent was written to be extended, with the open steps marked. And the variation has one dimension that is unlikely to grow a second.`,
    `Add a practical fourth: something outside your code demands it. Frameworks and platform features sometimes identify objects by their class, and there you should not fight.`,
    `Also remember that you can mix. A small abstract parent for the stable skeleton, with strategies passed in for what varies, is a common and healthy result. The goal was to stop using extends as a copying machine, and not to remove the keyword from the code base.`
  ],
  analogy: `A sonnet has fourteen lines and nobody complains about the constraint. The form was made to be filled in. Trouble begins when someone tries to write a phone book as a sonnet.`,
  code: `abstract class TicketLayout {
  constructor(private readonly codeFormat: (serial: number) => string) {}
  protected abstract heading(): string;

  render(serial: number): string {
    const code = this.codeFormat(serial);
    const line = "-".repeat(Math.max(this.heading().length, code.length));
    return [this.heading(), line, code].join("\\n");
  }
}

class CinemaLayout extends TicketLayout {
  constructor(private readonly film: string, codeFormat: (serial: number) => string) {
    super(codeFormat);
  }
  protected heading(): string {
    return \`Film: \${this.film}\`;
  }
}

const padded = (serial: number): string => String(serial).padStart(6, "0");
console.log(new CinemaLayout("The Lock Keeper", padded).render(417));`,
  compilerResult: `No errors.`,
  output: `Film: The Lock Keeper
---------------------
000417`,
  note: `Layout is the stable dimension and uses a subclass. Code format is the changing one and uses a function. Each technique does what it is good at.`,
  mistakes: [
    `Extending a class from a library that was never documented for extension. A minor update may change which of its own methods it calls.`,
    `Defending a deep tree with "but it is an is-a relation". That is necessary, not sufficient.`
  ],
  edgeCases: [
    `Tests are a fair judge. If testing a subclass forces you to set up its grandparent, prefer the composed form.`
  ],
  subsections: [
    {
      heading: `6.1 Custom errors`,
      level: `intermediate`,
      paragraphs: [
        `Error classes are the most common justified use. JavaScript recognises errors by their prototype, catch blocks rely on instanceof, and stack traces come from the Error constructor. An object that merely holds an error would lose all that.`,
        `One level below Error, or two with a family parent for your application, is enough. The type of cause and extra fields can be declared as in any class.`
      ],
      analogy: `An ambulance must look like an ambulance. You can equip the inside any way you like, but other drivers have to recognise it in half a second.`,
      wrongCode: `class StockProblem {
  constructor(readonly inner: Error, readonly sku: string) {}
}

function report(problem: Error): string {
  return problem.message;
}

report(new StockProblem(new Error("empty"), "MUG-1"));`,
      compilerError: `index.ts(9,8): error TS2345: Argument of type 'StockProblem' is not assignable to parameter of type 'Error'.
  Type 'StockProblem' is missing the following properties from type 'Error': name, message`,
      code: `class ShopError extends Error {
  constructor(message: string, readonly sku: string) {
    super(message);
    this.name = new.target.name;
  }
}
class OutOfStockError extends ShopError {}
class RetiredProductError extends ShopError {}

function addToCart(sku: string): string {
  if (sku === "MUG-1") throw new OutOfStockError("No mugs left", sku);
  if (sku === "CUP-9") throw new RetiredProductError("Cup was discontinued", sku);
  return \`\${sku} added\`;
}

for (const sku of ["TEA-3", "MUG-1", "CUP-9"]) {
  try {
    console.log(addToCart(sku));
  } catch (error) {
    if (error instanceof OutOfStockError) console.log(\`notify me about \${error.sku}\`);
    else if (error instanceof ShopError) console.log(\`\${error.name}: \${error.message}\`);
    else throw error;
  }
}`,
      compilerResult: `No errors.`,
      output: `TEA-3 added
notify me about MUG-1
RetiredProductError: Cup was discontinued`,
      note: `With a target older than ES2015, instanceof on Error subclasses fails, because the emitted constructor cannot extend a built-in properly. Modern targets have no such problem.`
    },
    {
      heading: `6.2 Frameworks that expect a base class`,
      level: `advanced`,
      paragraphs: [
        `Some interfaces to the outside world are classes. Custom elements in the browser must extend HTMLElement. Node's streams and EventEmitter are designed for subclassing. Follow the framework at that border.`,
        `Keep the subclass thin, though. It translates between the framework and your own objects, which know nothing about the base class. When the framework changes, the thin layer changes.`
      ],
      analogy: `In the embassy you follow the protocol of the host country at the door. Inside your own office you still work the way you always do.`,
      code: `import { EventEmitter } from "node:events";

class StockLevel {
  constructor(private count: number, private readonly minimum: number) {}
  remove(amount: number): { left: number; low: boolean } {
    this.count = Math.max(this.count - amount, 0);
    return { left: this.count, low: this.count < this.minimum };
  }
}

class StockEvents extends EventEmitter {
  constructor(private readonly level: StockLevel) {
    super();
  }
  sell(amount: number): void {
    const { left, low } = this.level.remove(amount);
    this.emit("sold", left);
    if (low) this.emit("low", left);
  }
}

const stock = new StockEvents(new StockLevel(12, 5));
stock.on("sold", (left: number) => console.log(\`\${left} left\`));
stock.on("low", (left: number) => console.log(\`reorder, only \${left}\`));
stock.sell(4);
stock.sell(5);`,
      compilerResult: `No errors.`,
      output: `8 left
3 left
reorder, only 3`,
      note: `StockLevel holds the rule and can be tested with two lines. StockEvents only knows how to shout about it.`
    }
  ]
};
