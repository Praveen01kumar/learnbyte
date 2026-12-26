import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `5. Accessors and inheritance`,
  level: `advanced`,
  paragraphs: [
    `A subclass can replace an accessor like a method, and super.name reaches the version of the parent. The catch is that get and set form a single entry on the prototype. Define only one of them in the child, and the child's entry hides the parent's entry completely, including the half you did not mention.`,
    `A child with only a new getter therefore has no setter any more. TypeScript treats the property as readonly on the child type and stops direct writes. It does not notice writes that go through the parent type or through an inherited method. Those fail when the program runs.`,
    `The remedy is short: if you override one half, write the other half too, and let it forward to super.`
  ],
  analogy: `Replace the front door of a house and you replace the lock with it. You cannot keep the old lock hanging in the air because you only wanted a different colour.`,
  wrongCode: `class Alarm {
  protected minutes = 10;
  get snooze(): number {
    return this.minutes;
  }
  set snooze(value: number) {
    this.minutes = value;
  }
  relax(): void {
    this.snooze = 20;
  }
}

class LoudAlarm extends Alarm {
  override get snooze(): number {
    return this.minutes / 2;
  }
}

new LoudAlarm().relax();`,
  compilerError: `No compiler error. At runtime:
TypeError: Cannot set property snooze of #<LoudAlarm> which has only a getter`,
  code: `class Alarm {
  protected minutes = 10;
  get snooze(): number {
    return this.minutes;
  }
  set snooze(value: number) {
    this.minutes = value;
  }
  relax(): void {
    this.snooze = 20;
  }
}

class LoudAlarm extends Alarm {
  override get snooze(): number {
    return super.snooze / 2;
  }
  override set snooze(value: number) {
    super.snooze = value;
  }
}

const alarm = new LoudAlarm();
console.log(alarm.snooze);
alarm.relax();
console.log(alarm.snooze);`,
  compilerResult: `No errors.`,
  output: `5
10`,
  note: `The wrong version compiles without a word. Search for lone override get lines when you review a class hierarchy.`,
  mistakes: [
    `Overriding the getter alone and losing the setter.`,
    `Expecting the setter of a child to run for a field that the parent initialises. Parent field initialisers and accessors of children do not cooperate well.`
  ],
  edgeCases: [
    `An abstract class can declare abstract get and abstract set. The child may then satisfy them with accessors.`
  ],
  subsections: [
    {
      heading: `5.1 A field cannot replace an accessor`,
      level: `advanced`,
      paragraphs: [
        `Suppose the parent has a getter label and the child writes label = "x". The parent's accessor sits on the prototype, the child's field on the instance, and they would silently compete. TypeScript refuses with TS2610. The reverse, replacing a field with an accessor, is TS2611.`,
        `Decide at the top of the hierarchy which form a property has. If children should be free to choose, make it abstract in the parent. Then the parent has neither form, and both are accepted.`
      ],
      analogy: `A shared kitchen has one drawer labelled "knives". Somebody puts a second box with the same label on the table. From then on, people find different knives depending on where they look first.`,
      wrongCode: `class Badge {
  get label(): string {
    return "visitor";
  }
}

class CrewBadge extends Badge {
  label = "crew";
}`,
      compilerError: `index.ts(8,3): error TS2610: 'label' is defined as an accessor in class 'Badge', but is overridden here in 'CrewBadge' as an instance property.`,
      code: `abstract class Badge {
  abstract readonly label: string;

  print(): string {
    return \`*** \${this.label} ***\`;
  }
}

class CrewBadge extends Badge {
  readonly label = "crew";
}

class GuestBadge extends Badge {
  constructor(private readonly host: string) {
    super();
  }
  get label(): string {
    return \`guest of \${this.host}\`;
  }
}

console.log(new CrewBadge().print());
console.log(new GuestBadge("Dr. Amari").print());`,
      compilerResult: `No errors.`,
      output: `*** crew ***
*** guest of Dr. Amari ***`,
      note: `Here a field and a getter fulfil the same abstract member, and print does not care which it gets.`
    },
    {
      heading: `5.2 Extending the parent's getter`,
      level: `intermediate`,
      paragraphs: [
        `Often the child wants to add to the value and not replace it. super.name works in getters just as it does in methods. It runs the parent's getter with this still pointing at the current object, so the parent's code sees the child's data.`,
        `Keep the types compatible. The child may return something more specific than the parent, never something wider.`
      ],
      analogy: `A regional edition of a newspaper takes the national front page and adds a column. It does not write the national news again.`,
      wrongCode: `class Listing {
  constructor(protected readonly street: string) {}
  get headline(): string {
    return this.street;
  }
}

class RentalListing extends Listing {
  override get headline(): string | undefined {
    return this.street === "" ? undefined : this.street;
  }
}`,
      compilerError: `index.ts(9,16): error TS2416: Property 'headline' in type 'RentalListing' is not assignable to the same property in base type 'Listing'.
  Type 'string | undefined' is not assignable to type 'string'.
    Type 'undefined' is not assignable to type 'string'.`,
      code: `class Listing {
  constructor(protected readonly street: string) {}
  get headline(): string {
    return \`Flat in \${this.street}\`;
  }
}

class RentalListing extends Listing {
  constructor(street: string, private readonly monthly: number) {
    super(street);
  }
  override get headline(): string {
    return \`\${super.headline}, \${this.monthly} a month\`;
  }
}

const listings: Listing[] = [new Listing("Quay Street"), new RentalListing("Mill Lane", 950)];
for (const listing of listings) {
  console.log(listing.headline);
}`,
      compilerResult: `No errors.`,
      output: `Flat in Quay Street
Flat in Mill Lane, 950 a month`,
      note: `These getters have no setters anywhere in the chain, so overriding only the getter is complete here.`
    }
  ]
};
