import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `4. Every kind of decorator at a glance`,
  level: `intermediate`,
  paragraphs: [
    `What a decorator may do depends on what it sits on. A method can be replaced by another function. A field has no value at class creation, so its decorator can only offer to change the initial value. A class can be swapped for another class. The table in the diagram gives you both systems side by side.`,
    `Each kind has its own lesson on this site, so treat this as a map. The one thing to take away is the difference in style. Standard decorators return a replacement and the runtime installs it. Legacy decorators mostly reach into the target and change it themselves.`
  ],
  analogy: `A workshop has a rule per job. Shoes may be resoled, watches may be opened, sealed letters may only be stamped on the outside. The customer brings an object, and the object decides what is possible.`,
  diagram: `kind        standard: (value, context)      may return      legacy arguments
class       the class                       a new class     (constructor)
method      the function                    a function      (target, key, descriptor)
get / set   the getter or setter            a function      (target, key, descriptor)
field       undefined                       an initializer  (target, key)
accessor    { get, set }                    { get, set, init }  (target, key, descriptor)
parameter   not available                   -               (target, key, index)`,
  code: `function sealedList(value: Function, _context: ClassDecoratorContext): void {
  Object.freeze(value.prototype);
}

function shout<This>(method: (this: This) => string, _context: ClassMethodDecoratorContext) {
  return function (this: This): string {
    return method.call(this).toUpperCase();
  };
}

function doubled(_value: undefined, _context: ClassFieldDecoratorContext) {
  return (initial: number): number => initial * 2;
}

@sealedList
class SoupOfTheDay {
  @doubled portions = 15;

  @shout
  title(): string {
    return \`leek and potato, \${this.portions} portions\`;
  }
}

console.log(new SoupOfTheDay().title());
console.log("prototype frozen:", Object.isFrozen(SoupOfTheDay.prototype));`,
  compilerResult: `No errors.`,
  output: `LEEK AND POTATO, 30 PORTIONS
prototype frozen: true`,
  note: `Read the diagram by row when you write a decorator: what comes in, what may go out. Returning something the row does not list is a compile error or a TypeError.`,
  mistakes: [
    `Trying to read a field's value inside a field decorator. No instance exists yet, so there is nothing to read.`,
    `Putting a method decorator on a field that holds an arrow function. To the runtime that is a field, and the decorator receives undefined.`
  ],
  edgeCases: [
    `Standard decorators work on #private members, legacy decorators do not. Legacy ones work on parameters, standard ones do not.`
  ],
  subsections: [
    {
      heading: `4.1 One decorator for several kinds`,
      level: `intermediate`,
      paragraphs: [
        `You can write a decorator that accepts more than one kind by typing the context as a union and switching on kind. This is handy for passive jobs such as keeping a list, where you do not need to replace anything.`,
        `The reverse is just as valuable. Asking for ClassMethodDecoratorContext and nothing wider makes the compiler reject the decorator on a field. Be as narrow as the job allows, and misuse turns into an error at the @ line.`
      ],
      analogy: `A stamp saying "seen" fits on any document. A stamp saying "paid" belongs on invoices, and a careful office keeps it in a separate drawer.`,
      wrongCode: `function uninterrupted(_method: () => void, _context: ClassMethodDecoratorContext): void {
  console.log("registered");
}

class Elevator {
  @uninterrupted floor = 0;
}`,
      compilerError: `index.ts(6,4): error TS1240: Unable to resolve signature of property decorator when called as an expression.
  Argument of type 'undefined' is not assignable to parameter of type '() => void'.`,
      code: `const publicApi: string[] = [];

function api(_value: unknown, context: ClassMethodDecoratorContext | ClassGetterDecoratorContext): void {
  publicApi.push(context.kind === "getter" ? \`\${String(context.name)}\` : \`\${String(context.name)}()\`);
}

class Elevator {
  #floor = 0;

  @api
  get floor(): number {
    return this.#floor;
  }

  @api
  goTo(floor: number): void {
    this.#floor = floor;
  }

  reset(): void {
    this.#floor = 0;
  }
}

const lift = new Elevator();
lift.goTo(7);
console.log(publicApi.join(", "), "| floor", lift.floor);`,
      compilerResult: `No errors.`,
      output: `floor, goTo() | floor 7`,
      note: `TypeScript says "property decorator" in the TS1240 message when it means a decorator on a field. The two words name the same thing.`
    },
    {
      heading: `4.2 A decorator with parentheses is a factory`,
      level: `intermediate`,
      paragraphs: [
        `You will often see @Component({...}) or @Get("users"). The parentheses mean that a function is called first and its result is the decorator. Such a function is called a decorator factory, and it is how you pass settings in.`,
        `The rule is mechanical. TypeScript evaluates the expression after the @, and the outcome must be a function that accepts the decorator arguments. If you wrote a factory and forget the parentheses, the factory itself gets called as a decorator, and the argument count or types will not fit.`
      ],
      analogy: `Asking a tailor for "a jacket" gets you a jacket. Asking for "a jacket, size 50, dark blue" first produces a pattern, and the pattern produces the jacket.`,
      wrongCode: `function maxLength(limit: number) {
  return (_value: undefined, _context: ClassFieldDecoratorContext) =>
    (initial: string): string => initial.slice(0, limit);
}

class Postcard {
  @maxLength message = "Greetings from the lighthouse";
}`,
      compilerError: `index.ts(7,4): error TS1240: Unable to resolve signature of property decorator when called as an expression.
  The runtime will invoke the decorator with 2 arguments, but the decorator expects 1.
index.ts(7,4): error TS1270: Decorator function return type '(_value: undefined, _context: ClassFieldDecoratorContext) => (initial: string) => string' is not assignable to type 'void | ((this: Postcard, value: string) => string)'.
  Type '(_value: undefined, _context: ClassFieldDecoratorContext) => (initial: string) => string' is not assignable to type '(this: Postcard, value: string) => string'.`,
      code: `function maxLength(limit: number) {
  return (_value: undefined, _context: ClassFieldDecoratorContext) =>
    (initial: string): string => initial.slice(0, limit);
}

class Postcard {
  @maxLength(9) message = "Greetings from the lighthouse";
}

console.log(new Postcard().message);`,
      compilerResult: `No errors.`,
      output: `Greetings`,
      note: `The decorator factories lesson covers options, defaults and typing. For reading other people's code, "parentheses means it was called first" is enough.`
    }
  ]
};
