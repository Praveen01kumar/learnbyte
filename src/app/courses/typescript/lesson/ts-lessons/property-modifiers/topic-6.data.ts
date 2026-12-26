import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `6. Order and combinations`,
  level: `advanced`,
  paragraphs: [
    `TypeScript insists on an order. First the access modifier, then static or abstract, then override, then readonly or accessor. Break it and you get TS1029, whose message names the two words and which has to come first. Nobody memorises that list for long. The message is good enough to fix the line at once.`,
    `A few pairs are contradictions and can never appear together, whatever the order. abstract and private is one: a subclass must supply the member but could not see it. The compiler reports TS1243 for these.`,
    `For a team the useful step is agreeing on style beyond what the compiler demands, for instance whether to write public at all, and grouping members as static, then instance fields, then constructor, then methods.`
  ],
  analogy: `English has an unwritten order for adjectives: a small old red suitcase. Say it another way and everybody understands you, and everybody notices. The compiler is the friend who always corrects you.`,
  diagram: `1. public | protected | private
2. static | abstract
3. override
4. readonly | accessor
declare: usually first or right after the access modifier`,
  wrongCode: `class TollRoad {
  readonly static currency = "NOK";
  static private booths = 4;
}`,
  compilerError: `index.ts(2,12): error TS1029: 'static' modifier must precede 'readonly' modifier.
index.ts(3,10): error TS1029: 'private' modifier must precede 'static' modifier.`,
  code: `class TollRoad {
  static readonly currency: string = "NOK";
  protected static readonly baseFee: number = 20;

  static fee(axles: number): string {
    return \`\${this.baseFee * axles} \${this.currency}\`;
  }
}

class BridgeRoad extends TollRoad {
  protected static override readonly baseFee = 45;
}

console.log(TollRoad.fee(2));
console.log(BridgeRoad.fee(2));`,
  compilerResult: `No errors.`,
  output: `40 NOK
90 NOK`,
  note: `In a static method, this is the class it was called on. That is why BridgeRoad.fee picks up the overridden value.`,
  mistakes: [
    `Fighting the order by trial and error. Read TS1029, it tells you which word must precede which.`,
    `Stacking every modifier that compiles. protected static readonly on a value used in one method is a const in disguise.`
  ],
  edgeCases: [
    `On a constructor parameter only the access modifiers, override and readonly are allowed. That shorthand has its own lesson.`
  ],
  subsections: [
    {
      heading: `6.1 Pairs that exclude each other`,
      level: `intermediate`,
      paragraphs: [
        `Knowing why a pair is forbidden is easier than knowing the list. abstract with static fails because abstract members are filled in on instances of subclasses. abstract with private fails because the subclass could not see the gap it must fill. readonly with accessor fails because an accessor always creates a setter. declare with override is refused as well, although redeclaring an inherited member is what declare is often used for.`,
        `Names that start with a hash have rules of their own. They are private by syntax, so an access modifier in front is an error, while static and readonly are fine.`
      ],
      analogy: `"Members only" and "open house" cannot hang on the same door. Neither sign is wrong, but together they tell the visitor nothing.`,
      wrongCode: `abstract class RadioShow {
  private abstract jingle: string;
  static abstract station: string;
  private #listeners = 0;
}`,
      compilerError: `index.ts(2,11): error TS1243: 'private' modifier cannot be used with 'abstract' modifier.
index.ts(3,10): error TS1243: 'static' modifier cannot be used with 'abstract' modifier.
index.ts(4,3): error TS18010: An accessibility modifier cannot be used with a private identifier.`,
      code: `abstract class RadioShow {
  static readonly station = "Fjord FM";
  protected abstract readonly jingle: string;
  readonly #minutes: number;

  constructor(minutes: number) {
    this.#minutes = minutes;
  }

  intro(): string {
    return \`\${this.jingle} \${RadioShow.station}, \${this.#minutes} minutes\`;
  }
}

class NightShow extends RadioShow {
  protected override readonly jingle = "~hoot~";
}

console.log(new NightShow(90).intro());`,
      compilerResult: `No errors.`,
      output: `~hoot~ Fjord FM, 90 minutes`,
      note: `When two words refuse to combine, ask which of them expresses what you mean. Usually one was added by habit.`
    },
    {
      heading: `6.2 readonly, private and the outside view`,
      level: `advanced`,
      paragraphs: [
        `Sometimes you want a value that everybody may read and only the class may change. No single modifier says that. readonly is too strict, because it also stops your own methods, and private hides the value completely.`,
        `The usual answer is a private field plus a getter. In 5.0 that is the shortest correct form. If callers only see the object through an interface, there is a second option: a public writable field in the class and a readonly property in the interface.`
      ],
      analogy: `The scoreboard in a stadium can be read from every seat. The controls are in a small room with a lock.`,
      wrongCode: `class Scoreboard {
  readonly home = 0;

  goal(): void {
    this.home += 1;
  }
}`,
      compilerError: `index.ts(5,10): error TS2540: Cannot assign to 'home' because it is a read-only property.`,
      code: `class Scoreboard {
  private homeGoals = 0;

  get home(): number {
    return this.homeGoals;
  }

  goal(): void {
    this.homeGoals += 1;
  }
}

interface ScoreView {
  readonly home: number;
}

const board = new Scoreboard();
board.goal();
board.goal();
const view: ScoreView = board;
console.log(view.home);`,
      compilerResult: `No errors.`,
      output: `2`,
      note: `A property with only a getter is treated as readonly by the checker, so board.home = 9 is an error from outside and from inside.`
    }
  ]
};
