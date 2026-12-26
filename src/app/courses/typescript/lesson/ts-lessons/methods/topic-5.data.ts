import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `5. Losing this, and arrow function fields`,
  level: `intermediate`,
  paragraphs: [
    `this is decided by the call, not by the place where the method is written. In timer.tick() it is the timer, because of the dot. Take the method out with const tick = timer.tick and call tick(), and there is no object any more. In classes, which always run in strict mode, this is then undefined.`,
    `TypeScript does not warn by default when you pass a method as a callback. The parameter types fit, and nothing in the type says that the function needs its object. The rule unbound-method from typescript-eslint fills that gap.`,
    `There are three remedies. Wrap the call in an arrow function where you pass it. Bind it once in the constructor. Or write the method as an arrow function in a field, which remembers the this of its creation.`
  ],
  analogy: `"Water my plants, please" makes sense when said at your own front door. Written on a slip of paper without an address, it leaves the finder standing in the street.`,
  wrongCode: `class EggTimer {
  private seconds = 180;

  tick(): void {
    this.seconds -= 60;
    console.log(this.seconds);
  }
}

const timer = new EggTimer();
[1, 2].forEach(timer.tick);`,
  compilerError: `No compiler error. At runtime:
TypeError: Cannot read properties of undefined (reading 'seconds')`,
  code: `class EggTimer {
  private seconds = 180;

  tick(): void {
    this.seconds -= 60;
    console.log(this.seconds);
  }
}

const timer = new EggTimer();
[1, 2].forEach(() => timer.tick());

const boundTick = timer.tick.bind(timer);
boundTick();`,
  compilerResult: `No errors.`,
  output: `120
60
0`,
  note: `For a single callback the arrow function at the call site is the cheapest solution, and every reader understands it.`,
  mistakes: [
    `Removing a listener with a new arrow function or a second bind. Each creates a different function, so nothing is removed. Keep the reference you registered.`,
    `Destructuring methods from an instance, const { tick } = timer. That detaches them in the same way.`
  ],
  edgeCases: [
    `bind returns a function with the correct parameter types, since strictBindCallApply is part of strict.`
  ],
  subsections: [
    {
      heading: `5.1 Arrow function fields and their price`,
      level: `intermediate`,
      paragraphs: [
        `tick = (): void => { ... } is not a method but a field that holds a function. Every instance creates its own copy when it is constructed. It is safe to pass around, and for a handful of components with event handlers nobody will notice the cost.`,
        `With many thousand objects the memory adds up. And because the function is not on the prototype, a subclass cannot call it through super. TypeScript 5.0 does not even report that, and the call fails at runtime.`
      ],
      analogy: `Every guest gets a printed city map to keep. For a dozen guests that is a kind gesture, for a stadium a wall map at the entrance is more reasonable.`,
      wrongCode: `class SaveButton {
  handleClick = (): string => "saved";
}

class ConfirmingSaveButton extends SaveButton {
  handleClick = (): string => {
    return "sure? " + super.handleClick();
  };
}

console.log(new ConfirmingSaveButton().handleClick());`,
      compilerError: `No compiler error. At runtime:
TypeError: (intermediate value).handleClick is not a function`,
      code: `class SaveButton {
  clicks = 0;

  handleClick = (): number => {
    this.clicks += 1;
    return this.clicks;
  };

  label(): string {
    return \`Save (\${this.clicks})\`;
  }
}

const left = new SaveButton();
const right = new SaveButton();
const { handleClick } = left;
handleClick();
handleClick();
console.log(left.label(), right.label());
console.log(left.handleClick === right.handleClick, left.label === right.label);`,
      compilerResult: `No errors.`,
      output: `Save (2) Save (0)
false true`,
      note: `The last line shows the price: two instances, two copies of handleClick, but only one label.`
    },
    {
      heading: `5.2 Declaring this to catch detached methods`,
      level: `advanced`,
      paragraphs: [
        `You can write this as the first parameter of a method and give it a type. It is not a real parameter and vanishes from the output. Its effect is that the compiler refuses calls without a matching object.`,
        `The check helps when you call the detached method yourself, and when a callback type declares this: void, as in the example. Many library types do not declare it, forEach among them, so the protection has gaps.`
      ],
      analogy: `A stamp on the key says "belongs to flat 12". It does not stop you from carrying the key away, but anyone who tries it on another door knows at once what is wrong.`,
      wrongCode: `class PageCounter {
  private pages = 0;

  turn(this: PageCounter): number {
    this.pages += 1;
    return this.pages;
  }
}

function twice(action: (this: void) => number): number {
  action();
  return action();
}

twice(new PageCounter().turn);`,
      compilerError: `index.ts(15,7): error TS2345: Argument of type '(this: PageCounter) => number' is not assignable to parameter of type '(this: void) => number'.
  The 'this' types of each signature are incompatible.
    Type 'void' is not assignable to type 'PageCounter'.`,
      code: `class PageCounter {
  private pages = 0;

  turn(this: PageCounter): number {
    this.pages += 1;
    return this.pages;
  }
}

function twice(action: (this: void) => number): number {
  action();
  return action();
}

const novel = new PageCounter();
console.log(twice(() => novel.turn()));`,
      compilerResult: `No errors.`,
      output: `2`,
      note: `In your own functions that accept callbacks, this: void is a cheap way to announce that you will call them without an object.`
    }
  ]
};
