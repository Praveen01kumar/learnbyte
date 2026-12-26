import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `5. Encapsulation as a design decision`,
  level: `intermediate`,
  paragraphs: [
    `Modifiers are the tool, encapsulation is the purpose. The idea: an object is responsible for its own validity. Conditions that must always hold are called invariants. A date range ends after it begins. A booking never has more guests than beds. If all changes go through the object's methods, you have to enforce such a rule in only one place.`,
    `Begin with the rule and not with the fields. Ask which combinations of values would be nonsense, and then make sure that no public path leads there. What remains public are operations with names from the domain: extend, cancel, checkIn.`,
    `Information hiding goes a step further. The public methods should not reveal how the data is stored either. If you later turn the array into a map, nobody ought to notice.`
  ],
  analogy: `A bank does not let you reach into the vault and note the new balance yourself. You say "deposit" or "withdraw", and the bank makes sure the books are right.`,
  wrongCode: `class DateRange {
  constructor(public from: string, public to: string) {
    if (to < from) {
      throw new Error("ends before it starts");
    }
  }
}

const holiday = new DateRange("2026-07-01", "2026-07-14");
holiday.from = "2026-08-01";
console.log(holiday.from, "until", holiday.to);`,
  compilerError: `No compiler error. At runtime:
2026-08-01 until 2026-07-14`,
  code: `class DateRange {
  private constructor(readonly from: string, readonly to: string) {}

  static between(from: string, to: string): DateRange {
    if (to < from) {
      throw new Error("ends before it starts");
    }
    return new DateRange(from, to);
  }

  startingAt(from: string): DateRange {
    return DateRange.between(from, this.to);
  }
}

const holiday = DateRange.between("2026-07-01", "2026-07-14");
console.log(holiday.startingAt("2026-07-05").from);
try {
  holiday.startingAt("2026-08-01");
} catch (error) {
  console.log(error instanceof Error ? error.message : "failed");
}`,
  compilerResult: `No errors.`,
  output: `2026-07-05
ends before it starts`,
  note: `Checking in the constructor alone does not help if the fields can be written afterwards. Either make them readonly or let every change run through the same check.`,
  mistakes: [
    `Creating getters and setters for all fields by reflex. That shows the storage format to the whole world.`,
    `Checking the same rule at every caller. One of them will forget it.`
  ],
  edgeCases: [
    `Classes that only carry data, such as the shape of a request body, have no invariants. An interface with public properties is the honest solution there.`
  ],
  subsections: [
    {
      heading: `5.1 Telling objects what to do`,
      level: `intermediate`,
      paragraphs: [
        `If outside code reads values from an object, decides something, and writes a result back, the decision belongs in the object. The method then has a name, sits next to the data, and is available to every caller.`,
        `A quick test: does the calling code contain an if about the inner state of another object? Move it.`
      ],
      analogy: `You tell the taxi driver "to the station, please". You do not ask for the fuel level, work out the route and turn the steering wheel from the back seat.`,
      wrongCode: `class GameCharacter {
  private health = 100;
  private shield = 20;
}

function hit(hero: GameCharacter, damage: number): void {
  const rest = Math.max(damage - hero.shield, 0);
  hero.health -= rest;
}`,
      compilerError: `index.ts(7,39): error TS2341: Property 'shield' is private and only accessible within class 'GameCharacter'.
index.ts(8,8): error TS2341: Property 'health' is private and only accessible within class 'GameCharacter'.`,
      code: `class GameCharacter {
  private health = 100;
  private shield = 20;

  takeHit(damage: number): string {
    const absorbed = Math.min(damage, this.shield);
    this.shield -= absorbed;
    this.health = Math.max(this.health - (damage - absorbed), 0);
    return this.health === 0 ? "defeated" : \`health \${this.health}, shield \${this.shield}\`;
  }
}

const hero = new GameCharacter();
console.log(hero.takeHit(15));
console.log(hero.takeHit(30));
console.log(hero.takeHit(90));`,
      compilerResult: `No errors.`,
      output: `health 100, shield 5
health 75, shield 0
defeated`,
      note: `Nobody outside knows that shields exist. You could add armour tomorrow without changing a single caller.`
    },
    {
      heading: `5.2 Leaks through shared references`,
      level: `advanced`,
      paragraphs: [
        `A private field protects the reference, not the object behind it. If a method returns the internal array, the caller can change it. The same happens on the way in: an array passed to the constructor still belongs to the caller as well.`,
        `The remedy is a copy at the border, or a readonly type for the outside. A copy is safe at runtime, too. A readonly type costs nothing but relies on nobody casting it away.`
      ],
      analogy: `You keep your diary locked up but lend out the key to be polite. The lock was not the problem.`,
      wrongCode: `class GuestList {
  private names: string[];
  constructor(names: string[]) {
    this.names = names;
  }
  all(): string[] {
    return this.names;
  }
}

const input = ["Ida", "Omar"];
const party = new GuestList(input);
input.push("Uninvited One");
party.all().length = 1;
console.log(party.all());`,
      compilerError: `No compiler error. At runtime:
[ 'Ida' ]`,
      code: `class GuestList {
  private readonly names: string[];

  constructor(names: readonly string[]) {
    this.names = [...names];
  }
  all(): readonly string[] {
    return this.names;
  }
  sorted(): string[] {
    return [...this.names].sort();
  }
}

const input = ["Omar", "Ida"];
const party = new GuestList(input);
input.push("Uninvited One");
party.sorted().length = 0;
console.log(party.all());`,
      compilerResult: `No errors.`,
      output: `[ 'Omar', 'Ida' ]`,
      note: `Dates are affected as well. A Date object can be changed with setMonth, so return new Date(this.start) or store a string.`
    },
    {
      heading: `5.3 Testing a class with private state`,
      level: `intermediate`,
      paragraphs: [
        `Tests should look at the class from the outside, as every other caller does. If you can only check something by reading a private field, ask yourself who would ever notice it. Perhaps nobody, and then the test is superfluous.`,
        `If a private piece of logic is complicated enough to need its own tests, that speaks for moving it out into a function or a class of its own. There it is public, small and easy to test.`
      ],
      analogy: `To test a kettle you boil water. You do not have to saw it open to find out if the heating coil is warm.`,
      wrongCode: `class PasswordPolicy {
  private score(text: string): number {
    return text.length + (/\\d/.test(text) ? 5 : 0);
  }
  accepts(text: string): boolean {
    return this.score(text) >= 15;
  }
}

console.log(new PasswordPolicy().score("lighthouse7") === 16);`,
      compilerError: `index.ts(10,34): error TS2341: Property 'score' is private and only accessible within class 'PasswordPolicy'.`,
      code: `export function passwordScore(text: string): number {
  return text.length + (/\\d/.test(text) ? 5 : 0);
}

class PasswordPolicy {
  constructor(private readonly minimum = 15) {}
  accepts(text: string): boolean {
    return passwordScore(text) >= this.minimum;
  }
}

function check(name: string, passed: boolean): void {
  console.log(\`\${passed ? "ok" : "FAILED"} - \${name}\`);
}

check("digits count extra", passwordScore("lighthouse7") === 16);
check("accepts a long one", new PasswordPolicy().accepts("lighthouse7"));
check("refuses a short one", !new PasswordPolicy().accepts("tide"));`,
      compilerResult: `No errors.`,
      output: `ok - digits count extra
ok - accepts a long one
ok - refuses a short one`,
      note: `Tests that know private fields break at every internal change, although nothing is wrong. After a while people stop believing them.`
    }
  ]
};
