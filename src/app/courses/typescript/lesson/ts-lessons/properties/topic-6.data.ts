import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `6. Reading fields from outside the class`,
  level: `advanced`,
  paragraphs: [
    `Other code rarely stops at calling methods. Loggers print objects, APIs serialise them, forms loop over their fields. It helps to know which declarations show up where.`,
    `TypeScript's view and JavaScript's view differ here. The type system lists public fields, getters and methods as members. JavaScript's Object.keys and JSON.stringify list the own enumerable properties: all ordinary fields, including those marked private, but neither prototype getters nor methods nor # fields.`,
    `A field marked private therefore ends up in your API response without complaint. If an object leaves the program, decide deliberately what goes with it.`
  ],
  analogy: `Curtains keep neighbours from seeing the living room. They do not keep the moving company from carrying out everything that stands behind them.`,
  wrongCode: `class Subscriber {
  private passwordHash = "x9f";
  constructor(readonly email: string) {}
}

const subscriber = new Subscriber("li@example.com");
console.log(subscriber.passwordHash);`,
  compilerError: `index.ts(7,24): error TS2341: Property 'passwordHash' is private and only accessible within class 'Subscriber'.`,
  code: `class Subscriber {
  private passwordHash = "x9f";
  #lastIp = "10.0.0.7";
  constructor(readonly email: string) {}

  get domain(): string {
    return this.email.split("@")[1];
  }

  audit(): string {
    return \`\${this.passwordHash.length}/\${this.#lastIp.length}\`;
  }
}

const subscriber = new Subscriber("li@example.com");
console.log(JSON.stringify(subscriber));
console.log(subscriber.domain, subscriber.audit());`,
  compilerResult: `No errors.`,
  output: `{"email":"li@example.com","passwordHash":"x9f"}
example.com 3/8`,
  note: `The hash is in the output although it is private, the domain is missing although it is public. The next section shows the usual remedy.`,
  mistakes: [
    `Returning a class instance from an HTTP handler without checking what it serialises to.`,
    `Expecting getters to survive JSON.stringify or a spread. Getters written in a class live on the prototype, and both operations skip it.`
  ],
  edgeCases: [
    `Object.keys is typed as string[], not as a list of the class's keys, because an object may have more properties at runtime than its type mentions.`
  ],
  subsections: [
    {
      heading: `6.1 Controlling the JSON form with toJSON`,
      level: `intermediate`,
      paragraphs: [
        `If an object has a method called toJSON, JSON.stringify uses its return value instead of the object. That gives you one place that decides which fields leave the program, with a return type the compiler checks.`,
        `Describe the result with its own interface. If the public format changes by accident, the compiler points at toJSON and not at some client.`
      ],
      analogy: `For customs you fill in a declaration with three lines. You do not tip the suitcase out on the counter.`,
      wrongCode: `interface ReviewJson {
  stars: number;
  text: string;
}

class Review {
  constructor(private authorId: number, readonly stars: number, readonly text: string) {}

  toJSON(): ReviewJson {
    return { stars: this.stars, comment: this.text };
  }
}`,
      compilerError: `index.ts(10,33): error TS2322: Type '{ stars: number; comment: string; }' is not assignable to type 'ReviewJson'.
  Object literal may only specify known properties, and 'comment' does not exist in type 'ReviewJson'.`,
      code: `interface ReviewJson {
  stars: number;
  text: string;
}

class Review {
  constructor(private authorId: number, readonly stars: number, readonly text: string) {}

  isBy(id: number): boolean {
    return this.authorId === id;
  }

  toJSON(): ReviewJson {
    return { stars: this.stars, text: this.text };
  }
}

const review = new Review(5012, 4, "Quiet rooms");
console.log(JSON.stringify([review]));
console.log(review.isBy(5012));`,
      compilerResult: `No errors.`,
      output: `[{"stars":4,"text":"Quiet rooms"}]
true`,
      note: `JSON.stringify returns text, so this check covers only toJSON itself. When reading the text back you still have to validate.`
    },
    {
      heading: `6.2 Updating fields through typed keys`,
      level: `advanced`,
      paragraphs: [
        `Now and then you want to set a field whose name is held in a variable, for instance in a form. With K extends keyof T and T[K] the compiler knows which value type belongs to which key. A volume cannot receive text that way.`,
        `keyof on a class yields all public members, methods included. For a form it is better to name the editable fields with Pick, so nobody replaces a method by accident.`
      ],
      analogy: `On a mixing desk each slider moves one thing. The label under the slider tells you which, and no slider accepts a colour.`,
      wrongCode: `class PlayerSettings {
  volume = 40;
  subtitles = "off";
}

function update<K extends keyof PlayerSettings>(target: PlayerSettings, key: K, value: PlayerSettings[K]): void {
  target[key] = value;
}

update(new PlayerSettings(), "volume", "loud");`,
      compilerError: `index.ts(10,40): error TS2345: Argument of type 'string' is not assignable to parameter of type 'number'.`,
      code: `class PlayerSettings {
  volume = 40;
  subtitles = "off";

  describe(): string {
    return \`volume \${this.volume}, subtitles \${this.subtitles}\`;
  }
}

type Editable = Pick<PlayerSettings, "volume" | "subtitles">;

function update<K extends keyof Editable>(target: Editable, key: K, value: Editable[K]): void {
  target[key] = value;
}

const settings = new PlayerSettings();
update(settings, "volume", 65);
update(settings, "subtitles", "sv");
console.log(settings.describe());`,
      compilerResult: `No errors.`,
      output: `volume 65, subtitles sv`,
      note: `Because of Pick, calling update with "describe" does not compile. The function can touch only the two fields you listed.`
    }
  ]
};
