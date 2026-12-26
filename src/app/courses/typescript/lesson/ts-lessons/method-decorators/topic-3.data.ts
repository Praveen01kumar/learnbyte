import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `3. Per-instance work with addInitializer`,
  level: `intermediate`,
  paragraphs: [
    `A decorator body runs once per class. Sometimes you need something once per object: bind a method, subscribe to an event, register the instance. For that the context offers addInitializer. The callback runs for every new, with this set to the instance, before the fields of the class get their values.`,
    `That last detail is a real trap. A callback that reads this.name sees undefined if name is a field with an initial value. Use the initializer to connect things, and read the data later, when the connected function is called.`
  ],
  analogy: `The caretaker hands you a key on the day you move in. He cannot tell you the colour of your curtains yet, because your furniture arrives an hour later.`,
  code: `const doorbell: (() => string)[] = [];

function onRing<This extends object>(
  method: (this: This) => string,
  context: ClassMethodDecoratorContext<This>,
): void {
  context.addInitializer(function () {
    doorbell.push(() => method.call(this));
  });
}

class Flat {
  resident = "nobody yet";

  constructor(resident: string) {
    this.resident = resident;
  }

  @onRing
  answer(): string {
    return \`\${this.resident} opens the door\`;
  }
}

new Flat("Ms Adeyemi");
new Flat("Mr Kowalski");
console.log(doorbell.map((ring) => ring()).join("\\n"));`,
  compilerResult: `No errors.`,
  output: `Ms Adeyemi opens the door
Mr Kowalski opens the door`,
  note: `The list keeps every instance alive. If objects come and go, offer a way to unsubscribe as well.`,
  mistakes: [
    `Reading instance fields directly in the initializer. They are not set yet.`,
    `Calling addInitializer later, for instance inside the replacement. After decoration it throws a TypeError.`
  ],
  edgeCases: [
    `For a static method the callback runs once, with the class as this, while the class is being defined.`
  ],
  subsections: [
    {
      heading: `3.1 Binding a method to its instance`,
      level: `intermediate`,
      paragraphs: [
        `Pass counter.increase to an event listener and this is gone, because the listener calls it as a plain function. A binding decorator solves that for methods you hand around: at construction it puts a bound copy on the instance, and that copy hides the one on the prototype.`,
        `It costs one function per instance and method. An arrow function in a field does the same without a decorator, so the decorator pays off mostly when a class has several such methods or when you want to see at a glance which ones are safe to detach.`
      ],
      analogy: `A walkie-talkie in a shop is tuned to one channel at the factory. You can give it to any colleague and they still reach the same team.`,
      wrongCode: `class Metronome {
  beats = 0;

  tick(): number {
    this.beats += 1;
    return this.beats;
  }
}

const { tick } = new Metronome();
console.log(tick());`,
      compilerError: `No compiler error. At runtime:
TypeError: Cannot read properties of undefined (reading 'beats')`,
      code: `function attached<This extends object>(
  method: (this: This, ...args: never[]) => unknown,
  context: ClassMethodDecoratorContext<This>,
): void {
  context.addInitializer(function () {
    Object.defineProperty(this, context.name, {
      value: method.bind(this),
      configurable: true,
      writable: true,
    });
  });
}

class Metronome {
  beats = 0;

  @attached
  tick(): number {
    this.beats += 1;
    return this.beats;
  }
}

const metronome = new Metronome();
const { tick } = metronome;
tick();
console.log(tick(), metronome.beats);`,
      compilerResult: `No errors.`,
      output: `2 2`,
      note: `unknown and never[] appear here because the decorator neither looks at the arguments nor at the result. It only binds. A class with this decorator below a wrapping one binds the unwrapped method, so put attached on top.`
    },
    {
      heading: `3.2 State per instance in a WeakMap`,
      level: `advanced`,
      paragraphs: [
        `A wrapper that caches or counts needs storage for each object. A WeakMap created in the decorator body, keyed by the instance, gives you that. When an instance is no longer used, its entry disappears with it.`,
        `The example refuses a second submission. One shared boolean would block all orders as soon as the first was sent. The WeakSet, the sibling for yes or no questions, keeps them apart.`
      ],
      analogy: `The coat check marks each guest's own card. If it used a single mark on the wall, the first guest to leave would end the evening for everybody.`,
      code: `function onlyOnce<This extends object, Args extends unknown[]>(
  method: (this: This, ...args: Args) => string,
  context: ClassMethodDecoratorContext<This>,
) {
  const done = new WeakSet<This>();
  return function (this: This, ...args: Args): string {
    if (done.has(this)) {
      return \`\${String(context.name)} ignored, already done\`;
    }
    done.add(this);
    return method.call(this, ...args);
  };
}

class PizzaOrder {
  constructor(readonly table: number) {}

  @onlyOnce
  submit(topping: string): string {
    return \`table \${this.table}: \${topping}\`;
  }
}

const tableTwo = new PizzaOrder(2);
const tableFive = new PizzaOrder(5);
console.log(tableTwo.submit("olives"));
console.log(tableTwo.submit("olives"));
console.log(tableFive.submit("ham"));`,
      compilerResult: `No errors.`,
      output: `table 2: olives
submit ignored, already done
table 5: ham`,
      note: `Think about failure before you use this for real. Here the order counts as done even if the method throws. Move done.add below the call if a failed attempt may be repeated.`
    }
  ]
};
