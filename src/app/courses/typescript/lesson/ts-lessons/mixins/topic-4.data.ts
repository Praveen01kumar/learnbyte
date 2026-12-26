import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `4. Stacking order, shared names and options`,
  level: `advanced`,
  paragraphs: [
    `One mixin is easy to reason about. With three you have a small hierarchy that was assembled in one line, and two questions decide whether it behaves: which layer comes first when both define the same method, and whether two layers accidentally use the same name for their state.`,
    `The order is simple. The outermost call is closest to the instance, so its methods are found first. Through super it calls the next one in. In Outer(Inner(Base)), a call goes to Outer, then Inner, then Base.`,
    `Constructors run the other way round, as in any class chain. The base initialises first, then the fields of Inner, then those of Outer. A mixin therefore sees complete base fields in its own initialisers, but nothing from layers applied later.`
  ],
  analogy: `Clothes in winter: you put on the shirt, the pullover, the coat, in that order. Snow meets them in reverse, coat first.`,
  code: `type Constructor<T = object> = new (...args: any[]) => T;
interface Speaks {
  say(text: string): string;
}

function Polite<Base extends Constructor<Speaks>>(BaseClass: Base) {
  return class extends BaseClass {
    say(text: string): string {
      return super.say(\`\${text}, please\`);
    }
  };
}
function Loud<Base extends Constructor<Speaks>>(BaseClass: Base) {
  return class extends BaseClass {
    say(text: string): string {
      return super.say(text.toUpperCase());
    }
  };
}

class Announcer {
  say(text: string): string {
    return \`<\${text}>\`;
  }
}

const PoliteThenLoud = Polite(Loud(Announcer));
const LoudThenPolite = Loud(Polite(Announcer));
console.log(new PoliteThenLoud().say("stand back"));
console.log(new LoudThenPolite().say("stand back"));`,
  compilerResult: `No errors.`,
  output: `<STAND BACK, PLEASE>
<STAND BACK, please>`,
  note: `Same three classes, different sentence. If order changes the outcome, write a test that pins the order you want.`,
  mistakes: [
    `Assuming that the leftmost mixin runs first during construction. It is the last one to initialise.`,
    `Forgetting super in an override. The layers further in are cut off and nobody tells you.`
  ],
  edgeCases: [
    `Every layer adds a prototype to the chain. Lookups stay fast, but debugger output and stack traces get longer, so give the inner classes names.`
  ],
  subsections: [
    {
      heading: `4.1 When two mixins use the same field`,
      level: `advanced`,
      paragraphs: [
        `Suppose two mixins each keep a private count. At runtime TypeScript's private is only a rule, so both write to the same property on the same object. The compiler notices when you combine them: an intersection of two types with a private member of the same name becomes never, and extending it gives TS2509.`,
        `JavaScript's own #private fields avoid the clash. Each class body has its own #count, invisible to others, even on the same instance. For state inside mixins they are the better default.`
      ],
      analogy: `Two flatmates both label their jam "mine". It works as long as they never share a fridge. Lockable boxes settle the matter without any discussion.`,
      wrongCode: `type Constructor<T = object> = new (...args: any[]) => T;

function Viewed<Base extends Constructor>(BaseClass: Base) {
  return class extends BaseClass {
    private count = 0;
    view(): number {
      return ++this.count;
    }
  };
}
function Shared<Base extends Constructor>(BaseClass: Base) {
  return class extends BaseClass {
    private count = 0;
    share(): number {
      return ++this.count;
    }
  };
}

class Photo {}
class SocialPhoto extends Shared(Viewed(Photo)) {}`,
      compilerError: `index.ts(21,27): error TS2509: Base constructor return type 'never' is not an object type or intersection of object types with statically known members.
  The intersection 'Shared<{ new (...args: any[]): Viewed<typeof Photo>.(Anonymous class); prototype: Viewed<any>.(Anonymous class); } & typeof Photo>.(Anonymous class) & Viewed<...>.(Anonymous class) & Photo' was reduced to 'never' because property 'count' exists in multiple constituents and is private in some.`,
      code: `type Constructor<T = object> = new (...args: any[]) => T;

function Viewed<Base extends Constructor>(BaseClass: Base) {
  return class extends BaseClass {
    #count = 0;
    view(): number {
      return ++this.#count;
    }
  };
}
function Shared<Base extends Constructor>(BaseClass: Base) {
  return class extends BaseClass {
    #count = 100;
    share(): number {
      return ++this.#count;
    }
  };
}

class Clip {
  constructor(readonly file: string) {}
}
class SocialClip extends Shared(Viewed(Clip)) {}

const clip = new SocialClip("harbour.mp4");
clip.view();
console.log(clip.view(), clip.share());
console.log(Object.keys(clip));`,
      compilerResult: `No errors.`,
      output: `2 101
[ 'file' ]`,
      note: `Object.keys shows only file. Hash fields do not appear in JSON or in logs of keys either, which is usually what you want for bookkeeping.`
    },
    {
      heading: `4.2 Mixins with settings`,
      level: `advanced`,
      paragraphs: [
        `A mixin cannot take additional constructor arguments easily, because the parameter list belongs to the base. If you need a setting, wrap the mixin in another function. The outer call takes the options, the inner one takes the class.`,
        `The setting is then fixed per class, not per instance. For values that differ between instances, add a method or a property and set it after construction.`
      ],
      analogy: `You tell the framer which wood and how wide, and he sets up his saw. From then on every picture you bring gets that frame.`,
      code: `type Constructor<T = object> = new (...args: any[]) => T;

const LimitedUses = (max: number) =>
  <Base extends Constructor>(BaseClass: Base) =>
    class extends BaseClass {
      #used = 0;
      use(): string {
        if (this.#used >= max) return "used up";
        this.#used += 1;
        return \`\${max - this.#used} left\`;
      }
    };

class PoolPass {
  constructor(readonly holder: string) {}
}
class DayPass extends LimitedUses(1)(PoolPass) {}
class TenVisitPass extends LimitedUses(10)(PoolPass) {}

const day = new DayPass("Ruben");
console.log(day.holder, day.use(), day.use());
console.log(new TenVisitPass("Elif").use());`,
      compilerResult: `No errors.`,
      output: `Ruben 0 left used up
9 left`,
      note: `Two pairs of parentheses look odd the first time. LimitedUses(1) is the finished mixin, and you can store it in a const with a good name.`
    }
  ]
};
