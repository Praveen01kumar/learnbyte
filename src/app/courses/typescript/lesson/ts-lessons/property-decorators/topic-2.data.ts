import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `2. Watching writes with accessor fields`,
  level: `intermediate`,
  paragraphs: [
    `If you need every read or write, a plain field is the wrong target. Put the keyword accessor in front, available since TypeScript 4.9, and the compiler creates a private storage slot with a getter and a setter. From the outside it still looks like a field.`,
    `A decorator on such a member is called with an object that holds the original get and set functions. It can return an object with up to three functions: get, set and init. Leave one out and the original stays in place.`,
    `The types are ClassAccessorDecoratorTarget<This, Value> for the input and ClassAccessorDecoratorResult<This, Value> for the output. In all of these functions this is the instance, so call the original functions with target.get.call(this) and target.set.call(this, value).`
  ],
  analogy: `A box at home has no lock and nobody asks who opened it. The same box in a bank goes through a clerk who writes down every visit. If you care about visits, you want the bank.`,
  code: `function limitedTo(max: number) {
  return function <This>(
    target: ClassAccessorDecoratorTarget<This, number>,
    context: ClassAccessorDecoratorContext<This, number>,
  ): ClassAccessorDecoratorResult<This, number> {
    return {
      set(value) {
        if (value > max) {
          console.log(\`\${String(context.name)}: \${value} reduced to \${max}\`);
        }
        target.set.call(this, Math.min(value, max));
      },
    };
  };
}

class Heater {
  @limitedTo(28) accessor degrees = 19;
}

const heater = new Heater();
heater.degrees = 22;
console.log(heater.degrees);
heater.degrees = 35;
console.log(heater.degrees);`,
  compilerResult: `No errors.`,
  output: `22
degrees: 35 reduced to 28
28`,
  note: `Compared with the field version one word was added to the class: accessor. For the code that uses Heater nothing changed.`,
  mistakes: [
    `Assigning to this.degrees inside set. That calls the setter again and ends in a stack overflow. Use target.set.`,
    `Putting an accessor decorator on a plain field. The compiler refuses, because a field hands over undefined and not a get/set pair.`
  ],
  edgeCases: [
    `Accessor fields live on the prototype, so Object.keys and JSON.stringify do not list them. A toJSON method or an explicit list helps.`
  ],
  subsections: [
    {
      heading: `2.1 Including the initial value with init`,
      level: `intermediate`,
      paragraphs: [
        `The initial value does not pass through set. It is stored directly, so a check in set alone lets a wrong default slip through. The init function closes that gap: it receives the initial value and returns the one to store.`,
        `Put the check in one helper function and call it from both. Then default values and assignments follow the same rule.`
      ],
      analogy: `The bouncer checks everybody who walks in. The guests who were already sitting inside when he started work have not been checked by anyone.`,
      code: `function oneOf<Value extends string>(...allowed: Value[]) {
  const check = (value: Value): Value => {
    if (!allowed.includes(value)) {
      throw new RangeError(\`"\${value}" is not one of \${allowed.join(", ")}\`);
    }
    return value;
  };
  return function <This>(
    target: ClassAccessorDecoratorTarget<This, Value>,
    _context: ClassAccessorDecoratorContext<This, Value>,
  ): ClassAccessorDecoratorResult<This, Value> {
    return {
      init: check,
      set(value) {
        target.set.call(this, check(value));
      },
    };
  };
}

class TeaOrder {
  @oneOf<string>("small", "large") accessor size = "small";
}

class BrokenOrder {
  @oneOf<string>("small", "large") accessor size = "huge";
}

const order = new TeaOrder();
order.size = "large";
console.log(order.size);
try {
  new BrokenOrder();
} catch (error) {
  console.log(error instanceof RangeError ? error.message : error);
}`,
      compilerResult: `No errors.`,
      output: `large
"huge" is not one of small, large`,
      note: `For fixed values a union type such as "small" | "large" is better, since it fails at compile time. A runtime check is for values that come from outside.`
    },
    {
      heading: `2.2 Notifying others about a change`,
      level: `advanced`,
      paragraphs: [
        `Many UI libraries are built on the idea that a write triggers an update. With an accessor decorator the class declares its state, and the notification happens on its own. The decorator compares old and new value first, because an update without a change is wasted work.`,
        `How the instance reports the change is up to you. Here the decorator asks for a method named changed, and the constraint on This makes sure that it exists.`
      ],
      analogy: `A good neighbour rings when something happened to your house. One who rings every evening to report that nothing happened will soon be ignored.`,
      code: `interface Observer {
  changed(name: string, value: string): void;
}

function observed<This extends Observer, Value>(
  target: ClassAccessorDecoratorTarget<This, Value>,
  context: ClassAccessorDecoratorContext<This, Value>,
): ClassAccessorDecoratorResult<This, Value> {
  return {
    set(value) {
      if (Object.is(target.get.call(this), value)) {
        return;
      }
      target.set.call(this, value);
      this.changed(String(context.name), String(value));
    },
  };
}

class ScoreBoard implements Observer {
  readonly events: string[] = [];
  @observed accessor home = 0;
  @observed accessor status = "waiting";

  changed(name: string, value: string): void {
    this.events.push(\`\${name}=\${value}\`);
  }
}

const boardView = new ScoreBoard();
boardView.status = "running";
boardView.home = 1;
boardView.home = 1;
console.log(boardView.events.join(", "));`,
      compilerResult: `No errors.`,
      output: `status=running, home=1`,
      note: `Object.is treats NaN as equal to itself, unlike ===. With === a NaN value would report a change on every write.`
    }
  ]
};
