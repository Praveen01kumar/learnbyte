import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `3. The order in which an object is filled`,
  level: `intermediate`,
  paragraphs: [
    `Most constructor surprises are about order. For a class without a parent, JavaScript first runs the field initialisers from top to bottom and then the constructor body. The fields therefore already have their starting values when your first line in the body runs.`,
    `TypeScript checks part of this. If an initialiser reads a field declared further down, it reports TS2729, because that field would still be undefined at that moment.`,
    `Initialisers run again for every instance. An array written as an initial value is a new array each time, so instances never share it by accident. Default values on a prototype or in a static field do not have that property.`
  ],
  analogy: `Building a tent follows a fixed sequence: groundsheet, poles, outer layer. You cannot hang the lantern from a pole that is still in the bag, even though you know it will be there in five minutes.`,
  wrongCode: `class RadioShow {
  slots = this.hours * 2;
  hours = 3;
}`,
  compilerError: `index.ts(2,16): error TS2729: Property 'hours' is used before its initialization.`,
  code: `class RadioShow {
  hours = 3;
  slots = this.hours * 2;
  log = [\`fields: \${this.hours}h, \${this.slots} slots\`];

  constructor(hours?: number) {
    this.log.push("body starts");
    if (hours !== undefined) {
      this.hours = hours;
    }
    this.log.push(\`end: \${this.hours}h, \${this.slots} slots\`);
  }
}

console.log(new RadioShow(5).log);`,
  compilerResult: `No errors.`,
  output: `[ 'fields: 3h, 6 slots', 'body starts', 'end: 5h, 6 slots' ]`,
  note: `After new RadioShow(5) the object has five hours and six slots. An initialiser is evaluated once and does not follow later changes. A getter would.`,
  mistakes: [
    `Expecting an initialiser to recompute when the field it was built from changes.`,
    `Ordering fields alphabetically without looking. Moving a line can change the behaviour.`
  ],
  edgeCases: [
    `Arrow functions in initialisers are fine even when they mention later fields, because their body runs only when called.`
  ],
  subsections: [
    {
      heading: `3.1 Initialisers that need constructor arguments`,
      level: `intermediate`,
      paragraphs: [
        `Here is a trap that depends on your target. A parameter property is assigned in the constructor body, and with native class fields the initialisers run before that. An initialiser reading such a property finds undefined. In TypeScript 5.0 the compiler stays silent about it with target ES2022 and reports TS2729 only with ESNext, so the first version below compiles and misbehaves.`,
        `With older targets TypeScript itself moved the initialisers into the constructor, after the parameter properties, so the same code worked. Projects run into this bug when they raise their target, and nothing in the build output warns them. The fix is to assign in the body.`
      ],
      analogy: `The cook starts chopping before the delivery van arrives. In the old kitchen the van came first and nobody noticed that the plan depended on it.`,
      wrongCode: `class PodcastFeed {
  slug = \`feed/\${this.title}\`;

  constructor(readonly title: string) {}
}

console.log(new PodcastFeed("Slow Trains Weekly").slug);`,
      compilerError: `No compiler error. At runtime:
feed/undefined`,
      code: `class PodcastFeed {
  readonly slug: string;

  constructor(readonly title: string) {
    this.slug = title.toLowerCase().replaceAll(" ", "-");
  }
}

const feed = new PodcastFeed("Slow Trains Weekly");
console.log(feed.slug);`,
      compilerResult: `No errors.`,
      output: `slow-trains-weekly`,
      note: `Rule of thumb: initialisers for constants, the constructor body for anything built from arguments. Then the target no longer matters.`
    },
    {
      heading: `3.2 Base class first, then the subclass`,
      level: `advanced`,
      paragraphs: [
        `With inheritance the sequence gets one more layer. The base initialisers run, then the base body, then the initialisers of the subclass, then the rest of the subclass body. The parent is completely finished before the child has any fields of its own.`,
        `It follows that a method called from the base constructor, and overridden in the child, runs too early. It sees the child fields as undefined, whatever the types say. The compiler gives no warning.`
      ],
      analogy: `The ground floor is built and dry before the first floor starts. If the ground-floor electrician presses the light switch for upstairs, there is no lamp yet.`,
      wrongCode: `class Screen {
  constructor() {
    console.log(this.heading());
  }
  heading(): string {
    return "Screen";
  }
}

class ProfileScreen extends Screen {
  user = "Noor";
  heading(): string {
    return \`Profile of \${this.user}\`;
  }
}

new ProfileScreen();`,
      compilerError: `No compiler error. At runtime:
Profile of undefined`,
      code: `class Screen {
  heading(): string {
    return "Screen";
  }
  show(): void {
    console.log(this.heading());
  }
}

class ProfileScreen extends Screen {
  user = "Noor";
  heading(): string {
    return \`Profile of \${this.user}\`;
  }
}

const screen = new ProfileScreen();
screen.show();`,
      compilerResult: `No errors.`,
      output: `Profile of Noor`,
      note: `Do not call overridable methods from a constructor. Offer a separate method such as show, or pass the value up through super.`
    }
  ]
};
