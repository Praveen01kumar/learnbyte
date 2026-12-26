import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `1. Anatomy of a method decorator`,
  level: `beginner`,
  paragraphs: [
    `A standard method decorator receives the method as a function and a ClassMethodDecoratorContext. If it returns a function, that function takes the place of the method on the prototype. If it returns nothing, the method stays.`,
    `The replacement has three duties. It must be a regular function so that it receives this from the call. It must pass this and all arguments to the original with call or apply. And it must return what the original returned. Skip one of them and the method is damaged in a way that only certain callers notice.`,
    `Since the replacement sits on the prototype, all instances share it. A variable you declare in the decorator body is therefore shared by all instances too. That is right for a setting and wrong for a counter per object, a point we come back to with WeakMap.`
  ],
  analogy: `A receptionist screens calls for a doctor. She may ask a question first and write down a note afterwards, but the patient must still reach the right doctor and the answer must get back to the patient.`,
  code: `function officeHours<This, Args extends unknown[]>(
  method: (this: This, ...args: Args) => string,
  context: ClassMethodDecoratorContext,
) {
  return function (this: This, ...args: Args): string {
    const answer = method.call(this, ...args);
    return \`\${answer} (via \${String(context.name)})\`;
  };
}

class VetPractice {
  #nextSlot = 9;

  @officeHours
  book(pet: string): string {
    this.#nextSlot += 1;
    return \`\${pet} at \${this.#nextSlot}:00\`;
  }
}

const practice = new VetPractice();
console.log(practice.book("Rex"));
console.log(practice.book("Momo"));`,
  compilerResult: `No errors.`,
  output: `Rex at 10:00 (via book)
Momo at 11:00 (via book)`,
  note: `The private field works because this is passed on correctly. Replace method.call(this, ...args) with method(...args) and the compiler complains about the this context before Node can throw.`,
  mistakes: [
    `Using an arrow function as the replacement. It keeps the this of the decorator body, which is not your instance.`,
    `Keeping per-instance data in a variable of the decorator body. Every instance shares that variable.`
  ],
  edgeCases: [
    `Methods called through super are looked up on the parent prototype, so a decorated parent method stays decorated for them. Overriding a method without super discards the wrapper, since the subclass has its own, undecorated method.`
  ],
  subsections: [
    {
      heading: `1.1 Naming the owner with the This parameter`,
      level: `beginner`,
      paragraphs: [
        `A type parameter for this lets one decorator serve every class. If your wrapper needs something from the instance, constrain it. This extends HasBalance means the decorator reads this.balance, and only classes with a balance can use it.`,
        `The check happens at the @ line, which is where you want it. Without the constraint you would cast this inside the wrapper and find out at runtime.`
      ],
      analogy: `A swimming coach can train anyone who can stand in water. For the diving course she asks for proof that you can swim, and she asks before the first lesson, not at the bottom of the pool.`,
      wrongCode: `interface HasBalance {
  balance: number;
}

function needsCredit<This extends HasBalance>(
  method: (this: This, cost: number) => string,
  _context: ClassMethodDecoratorContext<This>,
) {
  return function (this: This, cost: number): string {
    return this.balance < cost ? "top up first" : method.call(this, cost);
  };
}

class FreeLocker {
  @needsCredit
  open(cost: number): string {
    return \`open for \${cost}\`;
  }
}`,
      compilerError: `index.ts(15,4): error TS1241: Unable to resolve signature of method decorator when called as an expression.
  Argument of type 'ClassMethodDecoratorContext<FreeLocker, (cost: number) => string> & { name: "open"; private: false; static: false; }' is not assignable to parameter of type 'ClassMethodDecoratorContext<HasBalance, (this: HasBalance, ...args: any) => any>'.
    The types of 'access.has' are incompatible between these types.
      Type '(object: FreeLocker) => boolean' is not assignable to type '(object: HasBalance) => boolean'.
        Types of parameters 'object' and 'object' are incompatible.
          Property 'open' is missing in type 'HasBalance' but required in type 'FreeLocker'.`,
      code: `interface HasBalance {
  balance: number;
}

function needsCredit<This extends HasBalance>(
  method: (this: This, cost: number) => string,
  _context: ClassMethodDecoratorContext<This>,
) {
  return function (this: This, cost: number): string {
    return this.balance < cost ? "top up first" : method.call(this, cost);
  };
}

class LaundryCard {
  balance = 5;

  @needsCredit
  wash(cost: number): string {
    this.balance -= cost;
    return \`washing, \${this.balance} left\`;
  }
}

const card = new LaundryCard();
console.log(card.wash(3));
console.log(card.wash(3));`,
      compilerResult: `No errors.`,
      output: `washing, 2 left
top up first`,
      note: `Pass This to the context type too, as the example does. That is what ties the constraint to the decorated class. The price is a long message that talks about access.has, so when you see that, look for a member your class does not have. Constrained members must also be public.`
    },
    {
      heading: `1.2 Decorating async methods`,
      level: `intermediate`,
      paragraphs: [
        `An async method returns a promise immediately. A wrapper that runs code after method.call therefore runs it before the work is done, and a try block around the call never sees the rejection. If the wrapper needs the outcome, it has to be async itself and await the original.`,
        `Type it by saying that the original returns Promise<Value>. Then the decorator can only be placed on async methods, which prevents the opposite mistake: turning a synchronous method into one that returns a promise although its type says otherwise.`
      ],
      analogy: `Dropping a letter into the box is not the same as the letter being delivered. If you want to write "arrived" in your list, you have to wait for the confirmation.`,
      wrongCode: `function patient<This, Value>(
  method: (this: This) => Promise<Value>,
  _context: ClassMethodDecoratorContext,
) {
  return async function (this: This): Promise<Value> {
    return await method.call(this);
  };
}

class Parcel {
  @patient
  weight(): number {
    return 12;
  }
}`,
      compilerError: `index.ts(11,4): error TS1241: Unable to resolve signature of method decorator when called as an expression.
  Argument of type '() => number' is not assignable to parameter of type '(this: unknown) => Promise<unknown>'.
    Type 'number' is not assignable to type 'Promise<unknown>'.
index.ts(11,4): error TS1270: Decorator function return type '(this: unknown) => Promise<unknown>' is not assignable to type 'void | (() => number)'.
  Type '(this: unknown) => Promise<unknown>' is not assignable to type '() => number'.
    Type 'Promise<unknown>' is not assignable to type 'number'.`,
      code: `function retryOnce<This, Args extends unknown[], Value>(
  method: (this: This, ...args: Args) => Promise<Value>,
  context: ClassMethodDecoratorContext,
) {
  return async function (this: This, ...args: Args): Promise<Value> {
    try {
      return await method.call(this, ...args);
    } catch (error) {
      console.log(\`\${String(context.name)} failed: \${error instanceof Error ? error.message : "unknown"}\`);
      return method.call(this, ...args);
    }
  };
}

class TrackingService {
  #attempts = 0;

  @retryOnce
  async locate(parcel: string): Promise<string> {
    this.#attempts += 1;
    if (this.#attempts === 1) {
      throw new Error("line busy");
    }
    return \`\${parcel} is in Leipzig\`;
  }
}

console.log(await new TrackingService().locate("P-9"));`,
      compilerResult: `No errors.`,
      output: `locate failed: line busy
P-9 is in Leipzig`,
      note: `The await in return await matters inside try. Without it the promise leaves the block before it rejects, and catch never runs.`
    }
  ]
};
