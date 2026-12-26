import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `2. Refactoring a hierarchy in safe steps`,
  level: `intermediate`,
  paragraphs: [
    `Rewriting a class tree in one go is how weekends disappear. The change can be cut into steps, and after each one the program compiles and the tests pass. You can stop halfway and still have gained something.`,
    `First, list what varies between the subclasses. Usually it is one or two methods. Give each varying method an interface or a function type. Second, let the parent hold a value of that type and call it, with the current behaviour as the default. Third, turn each subclass into the parent plus a particular part. The subclass body gets empty. Fourth, replace new calls to the subclasses with a function that builds the combination, then delete the subclasses.`,
    `The compiler carries much of the weight. When you delete a subclass, every place that used it as a type or constructor turns red. Work through the list.`
  ],
  analogy: `You can replace the beams of a barn one at a time if you prop up the roof first. Pulling them all at once is quicker, for a moment.`,
  diagram: `1  Tariff <- NightTariff, WeekendTariff        overriding rate()
2  Tariff holds a rate part, default = old rate()
3  NightTariff = Tariff + nightRate             empty subclass
4  createTariff("night")                        subclass deleted`,
  wrongCode: `type RateRule = (kwh: number) => number;

class Tariff {
  constructor(readonly name: string, private readonly rate: RateRule) {}
  cost(kwh: number): number {
    return this.rate(kwh);
  }
}

const oldCall = new NightTariff("Night");`,
  compilerError: `index.ts(10,21): error TS2304: Cannot find name 'NightTariff'.`,
  code: `type RateRule = (kwh: number) => number;

const flatRate: RateRule = (kwh) => kwh * 30;
const nightRate: RateRule = (kwh) => kwh * 18;

class Tariff {
  constructor(readonly name: string, private readonly rate: RateRule = flatRate) {}
  cost(kwh: number): number {
    return this.rate(kwh);
  }
}

/** Step 3: an empty subclass keeps old callers working. */
class NightTariff extends Tariff {
  constructor() {
    super("Night", nightRate);
  }
}

/** Step 4: new callers use a function instead. */
const createNightTariff = (): Tariff => new Tariff("Night", nightRate);

console.log(new Tariff("Day").cost(100));
console.log(new NightTariff().cost(100), createNightTariff().cost(100));`,
  compilerResult: `No errors.`,
  output: `3000
1800 1800`,
  note: `Before step one, write a test that records the results of every subclass for a few inputs. It tells you after each step whether you changed behaviour.`,
  mistakes: [
    `Combining the refactoring with new features. If a number changes, you will not know which of the two caused it.`,
    `Creating one interface with every overridden method in it. If the methods vary independently, they need separate parts.`
  ],
  edgeCases: [
    `Code that uses instanceof NightTariff breaks silently once instances are plain Tariff objects. Search for those checks before the last step.`
  ],
  subsections: [
    {
      heading: `2.1 Moving parent state to the part that uses it`,
      level: `intermediate`,
      paragraphs: [
        `Behaviour is easy to move as long as it is a pure function. It gets harder when an override reads protected fields of the parent. Do not hand the entire parent to the part. Pass only the values it needs as arguments, or move the field along if no one else uses it.`,
        `What you find out during this step is valuable. A protected field that three subclasses write to is the hidden contract of the old tree, and now it gets a name and a type.`
      ],
      analogy: `When a colleague takes over your clients, give her the client files. Do not give her your house keys because the files happen to be in your study.`,
      wrongCode: `class Reminder {
  constructor(private readonly dueDay: number, private readonly urgency: UrgencyRule) {}
  text(today: number): string {
    return this.urgency.describe(this);
  }
}
interface UrgencyRule {
  describe(reminder: Reminder): string;
}

const byDaysLeft: UrgencyRule = {
  describe: (reminder) => \`\${reminder.dueDay} days\`,
};`,
      compilerError: `index.ts(12,39): error TS2341: Property 'dueDay' is private and only accessible within class 'Reminder'.`,
      code: `interface UrgencyRule {
  describe(daysLeft: number): string;
}

class Reminder {
  constructor(
    private readonly task: string,
    private readonly dueDay: number,
    private readonly urgency: UrgencyRule,
  ) {}
  text(today: number): string {
    return \`\${this.task}: \${this.urgency.describe(this.dueDay - today)}\`;
  }
}

const relaxed: UrgencyRule = { describe: (left) => (left < 0 ? "late" : "no rush") };
const strict: UrgencyRule = { describe: (left) => (left < 3 ? "do it today" : \`\${left} days\`) };

console.log(new Reminder("renew passport", 40, relaxed).text(38));
console.log(new Reminder("renew passport", 40, strict).text(38));`,
      compilerResult: `No errors.`,
      output: `renew passport: no rush
renew passport: do it today`,
      note: `The rule now depends on a number. You can test it with describe(2) and need no Reminder at all.`
    },
    {
      heading: `2.2 Keeping instanceof callers alive during the move`,
      level: `advanced`,
      paragraphs: [
        `Large programs have checks for the old subclasses all over. Replace them with a question to the object before you remove the classes. Often the check stands for a property: instanceof PremiumMember means "gets free shipping". Put that property on the object and ask for it.`,
        `Where you cannot remove the check yet, a type predicate gives you one place to change later. Callers use the function, and the function decides how to find out.`
      ],
      analogy: `Shops used to recognise regular customers by face. Then came the loyalty card. The day the staff changes, nobody loses their discount.`,
      code: `interface Benefits {
  readonly freeShipping: boolean;
  readonly pointsPerEuro: number;
}

class Member {
  constructor(readonly name: string, readonly benefits: Benefits) {}
}

const premium: Benefits = { freeShipping: true, pointsPerEuro: 3 };
const basic: Benefits = { freeShipping: false, pointsPerEuro: 1 };

type PremiumMember = Member & { readonly benefits: { readonly freeShipping: true } };

function isPremium(member: Member): member is PremiumMember {
  return member.benefits.freeShipping;
}

for (const member of [new Member("Yuki", premium), new Member("Dario", basic)]) {
  const shipping = isPremium(member) ? 0 : 495;
  console.log(member.name, shipping, 20 * member.benefits.pointsPerEuro);
}`,
      compilerResult: `No errors.`,
      output: `Yuki 0 60
Dario 495 20`,
      note: `Being premium became a value. A member can now be upgraded without creating a new object of another class.`
    }
  ]
};
