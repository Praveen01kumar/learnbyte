import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `4. Getters, setters, static and private methods`,
  level: `intermediate`,
  paragraphs: [
    `Getters and setters are functions too, but they are their own kinds. A getter decorator receives a function without parameters and a ClassGetterDecoratorContext, a setter decorator receives a function with one parameter and a ClassSetterDecoratorContext. Each decorates only its half. Decorating the getter leaves the setter alone.`,
    `A typical use for a getter decorator is lazy calculation. The first access does the work and puts the result as an ordinary property on the instance, where it hides the getter. Later reads never call a function.`
  ],
  analogy: `You look up the train times once and write them on the fridge. From then on you read the fridge. Should the timetable change, the fridge is wrong, and that is the deal.`,
  code: `function lazy<This extends object, Value>(
  getter: (this: This) => Value,
  context: ClassGetterDecoratorContext<This, Value>,
) {
  return function (this: This): Value {
    const value = getter.call(this);
    Object.defineProperty(this, context.name, { value, enumerable: true });
    return value;
  };
}

class Manuscript {
  constructor(readonly text: string) {}

  @lazy
  get wordCount(): number {
    console.log("counting words");
    return this.text.split(/\\s+/).length;
  }
}

const novel = new Manuscript("The tide came in and took the letters");
console.log(novel.wordCount);
console.log(novel.wordCount);`,
  compilerResult: `No errors.`,
  output: `counting words
8
8`,
  note: `Only use this for values that cannot change. If text were writable, wordCount would be out of date after the first read.`,
  mistakes: [
    `Putting a method decorator on a getter. The kinds differ, so the compiler reports TS1241.`,
    `Decorating the getter and expecting the check to run on assignment. That is the job of a decorator on the setter.`
  ],
  edgeCases: [
    `defineProperty without writable creates a read-only property. In strict mode an assignment to it throws a TypeError.`
  ],
  subsections: [
    {
      heading: `4.1 Checking values in a setter`,
      level: `intermediate`,
      paragraphs: [
        `A setter decorator sees each assigned value before the class does. It can refuse it, correct it or let it through. The replacement returns nothing, so its return type is void.`,
        `The type of the value comes from the setter's parameter. Constrain it and the decorator can only sit on setters that take a number.`
      ],
      analogy: `The turnstile at the pool counts how many people are inside. It does not discuss with the forty-first guest, it just stays shut.`,
      code: `function notNegative<This>(
  setter: (this: This, value: number) => void,
  context: ClassSetterDecoratorContext,
) {
  return function (this: This, value: number): void {
    if (value < 0) {
      throw new RangeError(\`\${String(context.name)} cannot be \${value}\`);
    }
    setter.call(this, value);
  };
}

class WineCellar {
  #bottles = 0;

  get bottles(): number {
    return this.#bottles;
  }

  @notNegative
  set bottles(count: number) {
    this.#bottles = count;
  }
}

const cellar = new WineCellar();
cellar.bottles = 24;
try {
  cellar.bottles = -1;
} catch (error) {
  console.log(error instanceof RangeError ? error.message : error);
}
console.log(cellar.bottles);`,
      compilerResult: `No errors.`,
      output: `bottles cannot be -1
24`,
      note: `If the same check applies to many plain fields, look at decorators for accessor fields in the property decorators lesson. They cover reading and writing in one go.`
    },
    {
      heading: `4.2 Private and static members`,
      level: `advanced`,
      paragraphs: [
        `Standard decorators work on #private methods. The context says private: true, and name contains the # as part of the text. You could not reach such a method from outside, so this is something the legacy system can never offer.`,
        `Static methods work the same way, with static: true and with the class as this. A general decorator needs no special case. Only if it stores something per instance should you think about what the key means when this is the class.`
      ],
      analogy: `The cleaning company has contracts for the shop floor and for the room marked "staff only". It has been given a key to the second one, visitors have not.`,
      code: `function inspected<This, Args extends unknown[], Return>(
  method: (this: This, ...args: Args) => Return,
  context: ClassMethodDecoratorContext,
) {
  const visibility = context.private ? "private" : "public";
  const side = context.static ? "static" : "instance";
  return function (this: This, ...args: Args): Return {
    console.log(\`\${visibility} \${side} \${String(context.name)}\`);
    return method.call(this, ...args);
  };
}

class Safe {
  #code: string;
  constructor(code: string) {
    this.#code = code;
  }

  @inspected
  static withCode(code: string): Safe {
    return new Safe(code);
  }

  @inspected
  #matches(attempt: string): boolean {
    return attempt === this.#code;
  }

  open(attempt: string): string {
    return this.#matches(attempt) ? "open" : "locked";
  }
}

console.log(Safe.withCode("4711").open("0000"));`,
      compilerResult: `No errors.`,
      output: `public static withCode
private instance #matches
locked`,
      note: `Do not print arguments of private methods in a general logging decorator. Things are private for a reason, and logs are read by many people.`
    }
  ]
};
