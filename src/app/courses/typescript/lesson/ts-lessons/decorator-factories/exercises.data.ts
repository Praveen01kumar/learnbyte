import { TypeScriptExercise } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptExercise[] = [
  {
    title: `A factory for a unit`,
    task: `Write a standard factory inUnit(unit, digits) for fields of type string that turns an initial text such as "3.14159" into "3.14 m". digits should default to 1. Use it once with and once without the second argument.`,
    hint: `Return a field decorator that returns an initializer. Number and toFixed do the conversion.`,
    solution: `function inUnit(unit: string, digits = 1) {
  return (_value: undefined, _context: ClassFieldDecoratorContext) =>
    (initial: string): string => \`\${Number(initial).toFixed(digits)} \${unit}\`;
}

class Plank {
  @inUnit("m", 2) length = "3.14159";
  @inUnit("kg") weight = "7.86";
}

const plank = new Plank();
console.log(plank.length, plank.weight);`,
    expectedOutput: `3.14 m 7.9 kg`
  },
  {
    title: `Keep settings and method in step`,
    task: `Write a factory withDefault(value) for methods that return Value | undefined. The wrapped method should return the default where the original returned undefined. The declared type stays, only the value changes. Try it on a method that looks up a phone extension.`,
    hint: `The type parameter for the value belongs to the outer function, This and Args to the inner one.`,
    solution: `function withDefault<Value>(value: Value) {
  return function <This, Args extends unknown[]>(
    method: (this: This, ...args: Args) => Value | undefined,
    _context: ClassMethodDecoratorContext,
  ) {
    return function (this: This, ...args: Args): Value | undefined {
      return method.call(this, ...args) ?? value;
    };
  };
}

class Switchboard {
  readonly #extensions = new Map([["reception", 100], ["workshop", 230]]);

  @withDefault(100)
  extension(department: string): number | undefined {
    return this.#extensions.get(department);
  }
}

const switchboard = new Switchboard();
console.log(switchboard.extension("workshop"), switchboard.extension("cellar"));`,
    expectedOutput: `230 100`
  },
  {
    title: `Compose field decorators`,
    task: `Field decorators can be combined as well. Write pipeline(...steps) that takes functions from string to string and returns one field decorator which applies them from left to right to the initial value. Use it with trimming, lower case and a function that replaces spaces.`,
    hint: `No context is needed. Return an initializer that uses reduce over the steps.`,
    solution: `type Step = (text: string) => string;

function pipeline(...steps: Step[]) {
  return (_value: undefined, _context: ClassFieldDecoratorContext) =>
    (initial: string): string => steps.reduce((text, step) => step(text), initial);
}

const trim: Step = (text) => text.trim();
const lower: Step = (text) => text.toLowerCase();
const dashes: Step = (text) => text.replaceAll(" ", "-");

class Workshop {
  @pipeline(trim, lower, dashes) slug = "  Basket Weaving For Two ";
}

console.log(new Workshop().slug);`,
    expectedOutput: `basket-weaving-for-two`
  }
];
