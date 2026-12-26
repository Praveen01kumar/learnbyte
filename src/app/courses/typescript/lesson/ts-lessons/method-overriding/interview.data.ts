import { TypeScriptReviewQuestion } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptReviewQuestion[] = [
  {
    question: `What does the override keyword do, and why is it not enough on its own?`,
    answer: `It makes the compiler check that the base class has a member with that name. That catches typing errors and renames. It says nothing about methods that override without the keyword. The option noImplicitOverride adds that check, and it must be set separately from strict.`
  },
  {
    question: `Which changes to a signature are allowed in an override?`,
    answer: `You may drop parameters, add optional ones, widen parameter types and narrow the return type. Required additional parameters or a different return type give TS2416. Narrower parameter types also compile, because methods are compared bivariantly, but they can fail at runtime.`
  },
  {
    question: `Why should a constructor not call overridable methods?`,
    answer: `The base constructor runs before the fields of the subclass are initialised. An override would work with undefined, or its results would be overwritten by the initialisers afterwards. TypeScript does not report it.`,
    code: `class Base {
  readonly summary = this.describe();
  describe(): string {
    return "base";
  }
}

class Derived extends Base {
  private readonly tag = "ready";
  override describe(): string {
    return \`tag is \${this.tag}\`;
  }
}

const derived = new Derived();
console.log(derived.summary, "/", derived.describe());`
  },
  {
    question: `Why does super.handler() fail when handler is an arrow function in a field?`,
    answer: `super searches the prototype of the base class. A field is stored on the object, not on the prototype, so the lookup yields undefined and the call throws a TypeError. Use a method for anything that subclasses should extend.`
  },
  {
    question: `What is the difference between overriding and overloading?`,
    answer: `Overriding replaces an inherited implementation in a subclass, and the object decides at runtime. Overloading gives one implementation several signatures for the compiler, and the choice is made at compile time.`
  }
];
