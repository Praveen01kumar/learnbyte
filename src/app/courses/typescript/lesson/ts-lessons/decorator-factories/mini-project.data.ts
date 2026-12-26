import { TypeScriptMiniProject } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptMiniProject = {
  title: `Feature toolkit for a ticket shop`,
  description: [
    `A ticket shop wants to protect its methods in a uniform way: limit the quantity, retry a flaky payment, count what happens. You build a small toolkit in the standard system. createToolkit is a factory of factories, its decorators share one event list, and combine turns two of them into a named decorator for payments.`,
    `The parts come straight from this lesson: options with defaults, a check of the settings at definition time, a callback setting that is typed against the method, and composition with the first entry outermost. Exchange the two entries in combine and the counting changes, because each new attempt would then be counted.`
  ],
  code: `interface Wrapper {
  <This, Args extends unknown[], Return>(
    method: (this: This, ...args: Args) => Return,
    context: ClassMethodDecoratorContext,
  ): (this: This, ...args: Args) => Return;
}

interface RetryOptions {
  attempts?: number;
}

function combine(...wrappers: Wrapper[]): Wrapper {
  return (method, context) => wrappers.reduceRight((inner, wrapper) => wrapper(inner, context), method);
}

function createToolkit(shopName: string) {
  const events: string[] = [];

  const counted: Wrapper = (method, context) =>
    function (...args) {
      events.push(\`\${String(context.name)} called\`);
      return method.call(this, ...args);
    };

  const retry = ({ attempts = 2 }: RetryOptions = {}): Wrapper => (method, context) => {
    if (!Number.isInteger(attempts) || attempts < 1) {
      throw new RangeError(\`@retry on \${String(context.name)}: attempts must be a positive integer\`);
    }
    return function (...args) {
      for (let attempt = 1; attempt < attempts; attempt += 1) {
        try {
          return method.call(this, ...args);
        } catch (error) {
          events.push(\`attempt \${attempt} failed: \${error instanceof Error ? error.message : "unknown"}\`);
        }
      }
      return method.call(this, ...args);
    };
  };

  function limit<Args extends unknown[]>(max: number, amountOf: (...args: Args) => number) {
    return function <This>(method: (this: This, ...args: Args) => string, _context: ClassMethodDecoratorContext) {
      return function (this: This, ...args: Args): string {
        const amount = amountOf(...args);
        return amount > max ? \`\${shopName}: at most \${max}, you asked for \${amount}\` : method.call(this, ...args);
      };
    };
  }

  return { counted, retry, limit, events };
}

const kit = createToolkit("Opera shop");
const payment = combine(kit.counted, kit.retry({ attempts: 3 }));

class TicketShop {
  #failures = 2;

  @kit.limit(6, (_show: string, seats: number) => seats)
  reserve(show: string, seats: number): string {
    return \`\${seats} seats for \${show}\`;
  }

  @payment
  pay(cents: number): string {
    if (this.#failures > 0) {
      this.#failures -= 1;
      throw new Error("terminal offline");
    }
    return \`paid \${(cents / 100).toFixed(2)}\`;
  }
}

const ticketShop = new TicketShop();
console.log(ticketShop.reserve("Carmen", 2));
console.log(ticketShop.reserve("Carmen", 9));
console.log(ticketShop.pay(8450));
console.log(kit.events.join("\\n"));`,
  compilerResult: `No errors.`,
  output: `2 seats for Carmen
Opera shop: at most 6, you asked for 9
paid 84.50
pay called
attempt 1 failed: terminal offline
attempt 2 failed: terminal offline`
};
