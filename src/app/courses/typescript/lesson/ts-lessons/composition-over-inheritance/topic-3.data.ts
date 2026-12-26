import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `3. Strategies in place of overridden methods`,
  level: `intermediate`,
  paragraphs: [
    `A strategy is a rule you pass in. The class knows when to apply it, the strategy knows how. This covers the most common reason for subclassing, one method that differs, and in TypeScript the lightest form is a function type.`,
    `Overriding fixes the choice when the object is created and hides it in the class name. A strategy is visible at the call to the constructor, can come from configuration, and can be tested without the class around it. Two objects may share the same strategy, and one object may switch.`,
    `Types keep the rules exchangeable. Every strategy of a kind has the same signature, so the class never asks which one it received. If you find a check for a certain strategy inside the class, the signature is missing something.`
  ],
  analogy: `A referee's whistle works the same in every match. What counts as a foul depends on the rule sheet he was handed in the dressing room.`,
  wrongCode: `type SeatPicker = (free: readonly number[]) => number | undefined;

class Auditorium {
  constructor(private readonly pick: SeatPicker) {}
  seat(free: readonly number[]): string {
    return \`seat \${this.pick(free) ?? "none"}\`;
  }
}

new Auditorium((free: number[]) => free.sort()[0]);`,
  compilerError: `index.ts(10,16): error TS2345: Argument of type '(free: number[]) => number' is not assignable to parameter of type 'SeatPicker'.
  Types of parameters 'free' and 'free' are incompatible.
    The type 'readonly number[]' is 'readonly' and cannot be assigned to the mutable type 'number[]'.`,
  code: `type SeatPicker = (free: readonly number[]) => number | undefined;

const frontFirst: SeatPicker = (free) => (free.length ? Math.min(...free) : undefined);
const backFirst: SeatPicker = (free) => (free.length ? Math.max(...free) : undefined);
const nearest = (target: number): SeatPicker => (free) =>
  [...free].sort((a, b) => Math.abs(a - target) - Math.abs(b - target))[0];

class Auditorium {
  private readonly free: Set<number>;
  constructor(seats: number, private readonly pick: SeatPicker) {
    this.free = new Set(Array.from({ length: seats }, (_, index) => index + 1));
  }
  admit(): string {
    const seat = this.pick([...this.free]);
    if (seat === undefined) return "sold out";
    this.free.delete(seat);
    return \`seat \${seat}\`;
  }
}

console.log(new Auditorium(9, frontFirst).admit());
console.log(new Auditorium(9, backFirst).admit());
const middle = new Auditorium(9, nearest(5));
console.log(middle.admit(), middle.admit(), middle.admit());`,
  compilerResult: `No errors.`,
  output: `seat 1
seat 9
seat 5 seat 4 seat 6`,
  note: `The wrong version failed because the strategy asked for a mutable array and was only offered a readonly one. The signature protects the caller's data from a careless rule.`,
  mistakes: [
    `Passing a string such as "front" and switching on it inside the class. The rules are back in the class, plus a list of names.`,
    `Giving a strategy access to the whole object with this. It then depends on everything, like the subclass did.`
  ],
  edgeCases: [
    `If the rule never varies in practice, a strategy is only an indirection. Inline it until the second rule appears.`
  ],
  subsections: [
    {
      heading: `3.1 Selecting a strategy by name`,
      level: `intermediate`,
      paragraphs: [
        `Users and configuration files deliver names, not functions. Map names to strategies with an object, and let the type of its keys be the list of valid names. The satisfies operator (4.9) checks each entry against the strategy type and preserves the exact keys.`,
        `Adding a rule is then one new property. There is no enum to extend and no switch to update, and an unknown name can be reported with a list of the ones that exist.`
      ],
      analogy: `A jukebox has buttons with titles and a record behind each one. Adding a song means adding a record and a label, not rebuilding the jukebox.`,
      wrongCode: `type Rounding = (cents: number) => number;

const roundings = {
  exact: (cents) => cents,
  cash: (cents) => Math.round(cents / 5) * 5,
  text: (cents) => \`\${cents} cents\`,
} satisfies Record<string, Rounding>;`,
      compilerError: `index.ts(6,20): error TS2322: Type 'string' is not assignable to type 'number'.`,
      code: `type Rounding = (cents: number) => number;

const roundings = {
  exact: (cents) => cents,
  cash: (cents) => Math.round(cents / 5) * 5,
  charity: (cents) => Math.ceil(cents / 100) * 100,
} satisfies Record<string, Rounding>;

type RoundingName = keyof typeof roundings;

function isRoundingName(text: string): text is RoundingName {
  return Object.hasOwn(roundings, text);
}

function checkout(cents: number, setting: string): string {
  if (!isRoundingName(setting)) {
    return \`unknown rounding "\${setting}", use \${Object.keys(roundings).join(", ")}\`;
  }
  return \`\${setting}: \${roundings[setting](cents)}\`;
}

for (const setting of ["cash", "charity", "swiss"]) console.log(checkout(1238, setting));`,
      compilerResult: `No errors.`,
      output: `cash: 1240
charity: 1300
unknown rounding "swiss", use exact, cash, charity`,
      note: `Object.hasOwn is safer here than the in operator, which would answer true for "toString".`
    },
    {
      heading: `3.2 Strategies with several methods or memory`,
      level: `advanced`,
      paragraphs: [
        `A function is enough for one decision. Some rules consist of matching pairs, such as compress and expand, or need to remember earlier calls. Then the strategy is an object behind an interface, and splitting it into separate functions would let someone combine halves that do not match.`,
        `A strategy with memory must not be shared by accident. Pass a function that creates one, so that each owner gets a fresh instance.`
      ],
      analogy: `A lock and its key are sold together. Nobody profits from a shop that lets you mix them freely.`,
      code: `interface RetryPlan {
  nextDelay(): number | undefined;
  reset(): void;
}

function doublingPlan(firstMs: number, attempts: number): RetryPlan {
  let used = 0;
  return {
    nextDelay: () => (used < attempts ? firstMs * 2 ** used++ : undefined),
    reset: () => {
      used = 0;
    },
  };
}

class Uploader {
  private readonly plan: RetryPlan;
  constructor(createPlan: () => RetryPlan) {
    this.plan = createPlan();
  }
  send(failures: number): string {
    this.plan.reset();
    const waits: number[] = [];
    for (let failed = 0; failed < failures; failed++) {
      const delay = this.plan.nextDelay();
      if (delay === undefined) return \`gave up after waiting \${waits.join("+")} ms\`;
      waits.push(delay);
    }
    return \`sent, waited \${waits.join("+") || "0"} ms\`;
  }
}

const uploader = new Uploader(() => doublingPlan(100, 3));
console.log(uploader.send(0));
console.log(uploader.send(2));
console.log(uploader.send(5));`,
      compilerResult: `No errors.`,
      output: `sent, waited 0 ms
sent, waited 100+200 ms
gave up after waiting 100+200+400 ms`,
      note: `The simulated failures keep the example predictable. Real code would await a timer for each delay.`
    }
  ]
};
