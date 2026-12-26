import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `4. JavaScript private fields with a hash`,
  level: `intermediate`,
  paragraphs: [
    `A field whose name starts with # is private in JavaScript itself. Only code between the braces of that class can name it. From outside it does not merely look forbidden, there is no way to reach it: no bracket access, no Object.keys, no cast.`,
    `The TypeScript keyword private is a different thing, a rule the compiler enforces and then erases. Which of the two to use is a design question for the Access modifiers lesson. Here we look at what the hash does to a property.`,
    `You declare a #field in the class body like any other, with type, initial value or readonly. The hash is part of the name, so #pin and pin are two properties that can exist side by side. Modifiers such as public or private in front of a hash name are not allowed.`
  ],
  analogy: `A diary with a lock is not the same as a diary with "please do not read" on the cover. Both work among polite people. Only one works among siblings.`,
  wrongCode: `class SafeDepositBox {
  #pin: string;

  constructor(pin: string) {
    this.#pin = pin;
  }
}

const box = new SafeDepositBox("4711");
console.log(box.#pin);`,
  compilerError: `index.ts(10,17): error TS18013: Property '#pin' is not accessible outside class 'SafeDepositBox' because it has a private identifier.`,
  code: `class SafeDepositBox {
  #pin: string;
  #failures = 0;

  constructor(pin: string) {
    this.#pin = pin;
  }

  open(attempt: string): string {
    if (this.#failures >= 2) {
      return "blocked";
    }
    if (attempt !== this.#pin) {
      this.#failures += 1;
      return "wrong pin";
    }
    this.#failures = 0;
    return "open";
  }
}

const box = new SafeDepositBox("4711");
console.log(box.open("0000"), box.open("1234"), box.open("4711"));
console.log(Object.keys(box).length, JSON.stringify(box));`,
  compilerResult: `No errors.`,
  output: `wrong pin wrong pin blocked
0 {}`,
  note: `JSON.stringify printed an empty object. Hash fields do not take part in serialisation, spreading or structuredClone.`,
  mistakes: [
    `Trying to read a # field dynamically with this["#pin"]. That looks for an ordinary property whose name contains a hash and finds nothing.`,
    `Forgetting to declare the field. Unlike normal JavaScript properties, a #name that is used without being declared in the class is a syntax error.`
  ],
  edgeCases: [
    `A Proxy around an instance with # fields breaks its methods, because the proxy itself does not own the private field. Reactive libraries that wrap objects in proxies are a known source of this TypeError.`
  ],
  subsections: [
    {
      heading: `4.1 Checking ownership with #name in object`,
      level: `intermediate`,
      paragraphs: [
        `The expression #pin in value is true when value was built by this class. It does not throw, it does not look at the prototype, and it cannot be fooled by an object that merely resembles yours. TypeScript, since 4.5, also narrows the type in the true branch.`,
        `A typical place is an equals method or a static guard that accepts all kinds of input.`
      ],
      analogy: `A mint recognises its own coins by a mark under ultraviolet light. A coin of the right size and colour without the mark goes back over the counter.`,
      wrongCode: `class Token {
  #seed = 17;

  static isToken(value: object): boolean {
    return value.#seed === 17;
  }
}`,
      compilerError: `index.ts(5,18): error TS2339: Property '#seed' does not exist on type 'object'.`,
      code: `class Token {
  #seed: number;

  constructor(seed: number) {
    this.#seed = seed;
  }

  static same(left: object, right: object): boolean {
    return #seed in left && #seed in right && left.#seed === right.#seed;
  }
}

const imitation = Object.create(Token.prototype);
console.log(Token.same(new Token(17), new Token(17)));
console.log(Token.same(new Token(17), imitation));
console.log(imitation instanceof Token);`,
      compilerResult: `No errors.`,
      output: `true
false
true`,
      note: `The imitation passes instanceof and fails the # test. For a check that has to be reliable, the private field wins.`
    },
    {
      heading: `4.2 What older targets do with # fields`,
      level: `advanced`,
      paragraphs: [
        `Hash fields became part of JavaScript with ES2022. For older targets TypeScript rewrites them with a WeakMap that is kept outside the class, plus two small helper functions for reading and writing. The behaviour is the same, the output is longer and access is slower.`,
        `Look at the output of this tiny class with target ES2021. In code that runs in a hot loop for old browsers, that is a reason to prefer the private keyword.`
      ],
      analogy: `If a house has no wall safe, you can rent a box at the bank and note which box belongs to which house. Your things are just as safe, only the walk is longer.`,
      tsconfig: `{
  "compilerOptions": {
    "target": "ES2021",
    "module": "NodeNext",
    "strict": true
  }
}`,
      code: `class StepCounter {
  #steps = 0;

  walk(count: number): number {
    this.#steps += count;
    return this.#steps;
  }
}

const counter = new StepCounter();
counter.walk(1200);
console.log(counter.walk(800));`,
      compilerResult: `No errors.`,
      emittedJs: `var __classPrivateFieldGet = (this && this.__classPrivateFieldGet) || function (receiver, state, kind, f) {
    if (kind === "a" && !f) throw new TypeError("Private accessor was defined without a getter");
    if (typeof state === "function" ? receiver !== state || !f : !state.has(receiver)) throw new TypeError("Cannot read private member from an object whose class did not declare it");
    return kind === "m" ? f : kind === "a" ? f.call(receiver) : f ? f.value : state.get(receiver);
};
var __classPrivateFieldSet = (this && this.__classPrivateFieldSet) || function (receiver, state, value, kind, f) {
    if (kind === "m") throw new TypeError("Private method is not writable");
    if (kind === "a" && !f) throw new TypeError("Private accessor was defined without a setter");
    if (typeof state === "function" ? receiver !== state || !f : !state.has(receiver)) throw new TypeError("Cannot write private member to an object whose class did not declare it");
    return (kind === "a" ? f.call(receiver, value) : f ? f.value = value : state.set(receiver, value)), value;
};
var _StepCounter_steps;
class StepCounter {
    constructor() {
        _StepCounter_steps.set(this, 0);
    }
    walk(count) {
        __classPrivateFieldSet(this, _StepCounter_steps, __classPrivateFieldGet(this, _StepCounter_steps, "f") + count, "f");
        return __classPrivateFieldGet(this, _StepCounter_steps, "f");
    }
}
_StepCounter_steps = new WeakMap();
const counter = new StepCounter();
counter.walk(1200);
console.log(counter.walk(800));`,
      output: `2000`,
      note: `With ES2022 or newer as the target, the class is emitted exactly as you wrote it. Node 20 understands hash fields natively.`
    }
  ]
};
