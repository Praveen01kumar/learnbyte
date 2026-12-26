import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `2. Letting the compiler check settings against the method`,
  level: `intermediate`,
  paragraphs: [
    `At runtime a factory sees the setting first and the method second. The compiler is better informed. It knows which member the @ line belongs to, infers the type parameters of the outer function from the settings, and then checks the resulting decorator against that member. With the right signature a setting that does not suit the method is an error at the @ line.`,
    `The typical case is a fallback value. If fallback(0) produces a decorator for methods that return number, it cannot sit on a method that returns a string. You need one type parameter in the outer function for the value and the usual ones in the inner function for this and the arguments.`,
    `Watch out when the setting is only one case of a wider type. For a method that returns string or null, fallback(null) infers null as the type and is rejected. The same happens with one member of a union of literals. Name the type yourself then, as in fallback<string | null>(null).`
  ],
  analogy: `A spare wheel is only useful if it fits the car. A good garage compares the size when you buy it, not in the rain by the road.`,
  wrongCode: `function fallback<Value>(value: Value) {
  return function <This, Args extends unknown[]>(
    method: (this: This, ...args: Args) => Value,
    _context: ClassMethodDecoratorContext,
  ) {
    return function (this: This, ...args: Args): Value {
      try {
        return method.call(this, ...args);
      } catch {
        return value;
      }
    };
  };
}

class Dictionary {
  @fallback("missing")
  pageOf(word: string): number {
    return word.length;
  }
}`,
  compilerError: `index.ts(17,4): error TS1241: Unable to resolve signature of method decorator when called as an expression.
  Argument of type '(word: string) => number' is not assignable to parameter of type '(this: unknown, word: string) => string'.
    Type 'number' is not assignable to type 'string'.
index.ts(17,4): error TS1270: Decorator function return type '(this: unknown, word: string) => string' is not assignable to type 'void | ((word: string) => number)'.
  Type '(this: unknown, word: string) => string' is not assignable to type '(word: string) => number'.
    Type 'string' is not assignable to type 'number'.`,
  code: `function fallback<Value>(value: Value) {
  return function <This, Args extends unknown[]>(
    method: (this: This, ...args: Args) => Value,
    _context: ClassMethodDecoratorContext,
  ) {
    return function (this: This, ...args: Args): Value {
      try {
        return method.call(this, ...args);
      } catch {
        return value;
      }
    };
  };
}

class Dictionary {
  readonly #pages = new Map([["anchor", 12], ["buoy", 31]]);

  @fallback(-1)
  pageOf(word: string): number {
    const page = this.#pages.get(word);
    if (page === undefined) {
      throw new Error("no such word");
    }
    return page;
  }
}

const dictionary = new Dictionary();
console.log(dictionary.pageOf("buoy"), dictionary.pageOf("cork"));`,
  compilerResult: `No errors.`,
  output: `31 -1`,
  note: `The message expects a method that returns string. The setting fixed the type here, and the method failed the comparison.`,
  mistakes: [
    `Typing the setting as unknown to make every use compile. The mistake moves from the @ line to the user of the method.`,
    `Trusting inference with an empty array or null as the setting. The inferred type is too narrow, and the error appears although the value would be fine.`
  ],
  edgeCases: [
    `A fallback that is an object is shared by all calls. If callers may change it, take a function that creates a new one.`
  ],
  subsections: [
    {
      heading: `2.1 Naming a member of the class as a setting`,
      level: `advanced`,
      paragraphs: [
        `Sometimes a setting is the name of another member, say a flag that switches the method on and off. A plain string accepts every typo. With a type parameter for the key and a constraint on This, the compiler demands that the class has such a member with the right type.`,
        `The trick is that Record<Key, boolean> describes "an object with a boolean under this name". Key comes from the setting, This from the class, and the constraint connects the two.`
      ],
      analogy: `You tell the electrician "this lamp hangs on the switch by the door". Before he leaves he checks that there is a switch by the door.`,
      wrongCode: `function onlyWhen<Key extends string>(flag: Key) {
  return function <This extends Record<Key, boolean>>(
    method: (this: This) => string,
    _context: ClassMethodDecoratorContext<This>,
  ) {
    return function (this: This): string {
      return this[flag] ? method.call(this) : "skipped";
    };
  };
}

class Sprinkler {
  enabled = true;

  @onlyWhen("enbled")
  start(): string {
    return "watering";
  }
}`,
      compilerError: `index.ts(15,4): error TS1241: Unable to resolve signature of method decorator when called as an expression.
  Argument of type 'ClassMethodDecoratorContext<Sprinkler, () => string> & { name: "start"; private: false; static: false; }' is not assignable to parameter of type 'ClassMethodDecoratorContext<Record<"enbled", boolean>, (this: Record<"enbled", boolean>, ...args: any) => any>'.
    The types of 'access.has' are incompatible between these types.
      Type '(object: Sprinkler) => boolean' is not assignable to type '(object: Record<"enbled", boolean>) => boolean'.
        Types of parameters 'object' and 'object' are incompatible.
          Type 'Record<"enbled", boolean>' is missing the following properties from type 'Sprinkler': enabled, start`,
      code: `function onlyWhen<Key extends string>(flag: Key) {
  return function <This extends Record<Key, boolean>>(
    method: (this: This) => string,
    _context: ClassMethodDecoratorContext<This>,
  ) {
    return function (this: This): string {
      return this[flag] ? method.call(this) : "skipped";
    };
  };
}

class Sprinkler {
  enabled = true;
  frostGuard = false;

  @onlyWhen("enabled")
  start(): string {
    return "watering";
  }

  @onlyWhen("frostGuard")
  drain(): string {
    return "pipes emptied";
  }
}

const sprinkler = new Sprinkler();
console.log(sprinkler.start(), sprinkler.drain());
sprinkler.enabled = false;
sprinkler.frostGuard = true;
console.log(sprinkler.start(), sprinkler.drain());`,
      compilerResult: `No errors.`,
      output: `watering skipped
skipped pipes emptied`,
      note: `The error text contains the misspelled name inside a Record type. Look for that word first, the rest of the message is only the path to it.`
    },
    {
      heading: `2.2 Callbacks as settings`,
      level: `advanced`,
      paragraphs: [
        `Settings can be functions, and then things get interesting: the callback should know the types of the arguments. You might expect to write them down, because the callback stands before the method. You do not have to. When the factory is called directly behind the @, TypeScript uses the decorated method as context and fills in the callback parameters from it.`,
        `The example builds a log entry from the arguments. order and crates have no annotation and are still numbers. If you do annotate them, the annotation is compared with the method, and a wrong one makes the @ line an error.`
      ],
      analogy: `A caption writer sits next to the photographer. Nobody has to tell him what is in the picture, he can see it. If he writes "sunset" under a photo of a bicycle, the editor sends it back.`,
      wrongCode: `function labelled<Args extends unknown[]>(describe: (...args: Args) => string) {
  return function <This>(
    method: (this: This, ...args: Args) => void,
    _context: ClassMethodDecoratorContext,
  ) {
    return function (this: This, ...args: Args): void {
      console.log(describe(...args));
      method.call(this, ...args);
    };
  };
}

class Forklift {
  @labelled((pallet: number) => \`lifting \${pallet.toFixed(0)}\`)
  lift(pallet: string): void {
    console.log(pallet);
  }
}`,
      compilerError: `index.ts(14,4): error TS1241: Unable to resolve signature of method decorator when called as an expression.
  Argument of type '(pallet: string) => void' is not assignable to parameter of type '(this: unknown, pallet: number) => void'.
    Types of parameters 'pallet' and 'pallet' are incompatible.
      Type 'number' is not assignable to type 'string'.
index.ts(14,4): error TS1270: Decorator function return type '(this: unknown, pallet: number) => void' is not assignable to type 'void | ((pallet: string) => void)'.
  Type '(this: unknown, pallet: number) => void' is not assignable to type '(pallet: string) => void'.
    Types of parameters 'pallet' and 'pallet' are incompatible.
      Type 'string' is not assignable to type 'number'.`,
      code: `const auditLog: string[] = [];

function audited<Args extends unknown[]>(describe: (...args: Args) => string) {
  return function <This, Return>(
    method: (this: This, ...args: Args) => Return,
    _context: ClassMethodDecoratorContext,
  ) {
    return function (this: This, ...args: Args): Return {
      auditLog.push(describe(...args));
      return method.call(this, ...args);
    };
  };
}

class Warehouse {
  @audited((order, crates) => \`order \${order}: \${crates} crates out\`)
  release(order: number, crates: number): boolean {
    return crates < 100 && order > 0;
  }

  @audited((aisle) => \`aisle \${aisle.toUpperCase()} swept\`)
  sweep(aisle: string): void {
    this.lastSwept = aisle;
  }

  lastSwept = "none";
}

const warehouse = new Warehouse();
warehouse.release(8812, 14);
warehouse.sweep("c");
console.log(auditLog.join("; "), "|", warehouse.lastSwept);`,
      compilerResult: `No errors.`,
      output: `order 8812: 14 crates out; aisle C swept | c`,
      note: `aisle.toUpperCase() compiles, which proves that the string type arrived. If you build the decorator in a constant above the class, there is no method to look at, and you have to annotate the parameters.`
    }
  ]
};
