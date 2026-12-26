import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `2. Keeping the exact signature`,
  level: `intermediate`,
  paragraphs: [
    `The compiler checks that the function you return is assignable to the method you decorate. That gives you a safety net, but only if your decorator describes its input precisely. Take a Function and return a Function, and the compiler cannot tell you much.`,
    `The general form uses three type parameters: This, Args and Return. TypeScript infers all three from the decorated method, so nobody ever writes them at the @ line. Inside the wrapper you work with opaque types: you may pass them on, you may not look into them. That is exactly the discipline a general decorator needs.`,
    `When the decorator does need to look inside, replace a type parameter by something concrete. A decorator that rounds the result asks for a method returning number and leaves everything else open.`
  ],
  analogy: `A courier company ships anything in a box and never looks inside. The one that ships cakes asks for a cake box, because it needs to know which side is up.`,
  wrongCode: `function rounded<This, Args extends unknown[]>(
  method: (this: This, ...args: Args) => number,
  _context: ClassMethodDecoratorContext,
) {
  return function (this: This, ...args: Args): number {
    return Math.round(method.call(this, ...args));
  };
}

class FuelGauge {
  @rounded
  read(raw: number): string {
    return \`\${raw / 3} litres\`;
  }
}`,
  compilerError: `index.ts(11,4): error TS1241: Unable to resolve signature of method decorator when called as an expression.
  Argument of type '(raw: number) => string' is not assignable to parameter of type '(this: unknown, raw: number) => number'.
    Type 'string' is not assignable to type 'number'.
index.ts(11,4): error TS1270: Decorator function return type '(this: unknown, raw: number) => number' is not assignable to type 'void | ((raw: number) => string)'.
  Type '(this: unknown, raw: number) => number' is not assignable to type '(raw: number) => string'.
    Type 'number' is not assignable to type 'string'.`,
  code: `function rounded<This, Args extends unknown[]>(
  method: (this: This, ...args: Args) => number,
  _context: ClassMethodDecoratorContext,
) {
  return function (this: This, ...args: Args): number {
    return Math.round(method.call(this, ...args));
  };
}

class FuelGauge {
  @rounded
  litres(raw: number): number {
    return raw / 3;
  }

  @rounded
  range(raw: number, perHundred: number): number {
    return (raw / 3 / perHundred) * 100;
  }
}

const gauge = new FuelGauge();
console.log(gauge.litres(100), gauge.range(100, 6.5));`,
  compilerResult: `No errors.`,
  output: `33 513`,
  note: `Start with the most general signature that lets your wrapper compile. Each concrete type you add should be there because the body uses it.`,
  mistakes: [
    `Typing the method as Function and returning (...args: any[]) => any. It compiles everywhere, and it hides every error in the wrapper.`,
    `Changing the return type in the wrapper, for example wrapping the result in an object. The declared type of the method does not follow, so the compiler rejects it.`
  ],
  edgeCases: [
    `Overloaded methods are inferred from their last overload signature, as always with inference in TypeScript. Check the result of the wrapper against the other overloads yourself.`
  ],
  subsections: [
    {
      heading: `2.1 Changing arguments before the call`,
      level: `intermediate`,
      paragraphs: [
        `A wrapper may prepare the arguments. If only the first one matters, split the list: a concrete first parameter followed by a generic rest. The remaining parameters keep their types, whatever they are.`,
        `Use this for cleaning input, such as trimming a code or clamping a number. Do not use it to invent behaviour the reader of the method would not expect, because at the place of the call nothing hints at it.`
      ],
      analogy: `The post office corrects an obvious slip in the postcode before sorting the letter. It does not correct the name of your aunt.`,
      code: `function normalisedCode<This, Rest extends unknown[], Return>(
  method: (this: This, code: string, ...rest: Rest) => Return,
  _context: ClassMethodDecoratorContext,
) {
  return function (this: This, code: string, ...rest: Rest): Return {
    return method.call(this, code.trim().toUpperCase(), ...rest);
  };
}

class SeedBank {
  readonly #stock = new Map([["TOM-1", 40], ["PEA-3", 12]]);

  @normalisedCode
  take(code: string, amount: number): string {
    const left = (this.#stock.get(code) ?? 0) - amount;
    return left < 0 ? \`not enough \${code}\` : \`\${code}: \${left} left\`;
  }
}

const seeds = new SeedBank();
console.log(seeds.take(" tom-1 ", 15));
console.log(seeds.take("pea-3", 20));`,
      compilerResult: `No errors.`,
      output: `TOM-1: 25 left
not enough PEA-3`,
      note: `The same decorator fits a method with one parameter, with two, or with five, as long as the first is a string.`
    },
    {
      heading: `2.2 Linking the context to the method`,
      level: `advanced`,
      paragraphs: [
        `ClassMethodDecoratorContext has two type parameters, the owner and the method type. Leave them out and you get loose defaults. Fill them in when you want to use context.access or addInitializer with a typed this.`,
        `context.access.get reads the member from any instance, and access.has tests for it. Neither depends on the name being public. The most practical effect of the first type parameter is that this inside an initializer has the type of your class instead of unknown.`
      ],
      analogy: `A key with a blank tag opens a door somewhere in the house. Write the room on it and anyone can use it without trying five locks.`,
      code: `type Report<This> = (this: This) => string;
const readers: ((target: DailyReport) => string)[] = [];

function section(method: Report<DailyReport>, context: ClassMethodDecoratorContext<DailyReport, Report<DailyReport>>): void {
  readers.push((target) => \`\${String(context.name)}: \${context.access.get(target).call(target)}\`);
}

class DailyReport {
  constructor(readonly visitors: number) {}

  @section
  summary(): string {
    return \`\${this.visitors} visitors\`;
  }

  @section
  average(): string {
    return \`\${this.visitors / 8} per hour\`;
  }
}

const today = new DailyReport(120);
console.log(readers.map((read) => read(today)).join("; "));`,
      compilerResult: `No errors.`,
      output: `summary: 120 visitors; average: 15 per hour`,
      note: `access.get returns the current method, including wrappers added by decorators above yours. The method argument you received does not include those.`
    }
  ]
};
