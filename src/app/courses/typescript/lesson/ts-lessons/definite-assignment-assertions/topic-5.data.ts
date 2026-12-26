import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `5. Designs that do not need a promise`,
  level: `intermediate`,
  paragraphs: [
    `Each exclamation mark in a declaration answers the question "who assigns this, and when?" with "trust me". Often a small change lets the code answer by itself.`,
    `Can the value be passed to the constructor? Can the helper return it? Is "not there yet" a real state that callers should know about? Can the object be created later, when everything is available? Go through these four questions before you type the mark. In my experience one of them settles most cases.`,
    `What remains are the cases where the life cycle belongs to someone else.`
  ],
  analogy: `Before you sign a guarantee for a friend's loan, you ask whether the friend could simply pay cash. Frequently that is possible, and nobody had thought of it.`,
  code: `class Greenhouse {
  private heatingSince: string | undefined;

  switchOn(at: string): void {
    this.heatingSince = at;
  }

  status(): string {
    return this.heatingSince === undefined
      ? "heating is off"
      : \`heating since \${this.heatingSince}\`;
  }
}

const house = new Greenhouse();
console.log(house.status());
house.switchOn("05:40");
console.log(house.status());`,
  compilerResult: `No errors. heatingSince can be missing at any time, so the type says so and the compiler demands the test in status.`,
  output: `heating is off
heating since 05:40`,
  note: `With a mark on heatingSince the method could have been written without the test, and would have printed "heating since undefined" on the first call.`,
  mistakes: [
    `Widening to | undefined and then writing ! at every use. You get the noise of the one and the risk of the other.`,
    `Inventing placeholder objects, such as an empty customer with id 0, only to satisfy the check.`
  ],
  edgeCases: [
    `Lazy creation with ??= is a good middle way for expensive values. The field may be undefined, the getter never returns undefined.`
  ],
  subsections: [
    {
      heading: `5.1 An asynchronous factory`,
      level: `intermediate`,
      paragraphs: [
        `Constructors cannot await. The well-known workaround is an async init method plus fields with exclamation marks, along with the unwritten rule "always call init first". Somebody will forget it.`,
        `Turn it around. A static async method fetches everything first and calls the constructor at the end with complete values. Make the constructor private, and nobody can get hold of a half-finished object.`
      ],
      analogy: `A good restaurant does not seat you and then go shopping. The door opens when the kitchen is ready.`,
      wrongCode: `class Dictionary {
  words: Map<string, string>;

  async init(): Promise<void> {
    this.words = new Map([["Hafen", "harbour"]]);
  }
}`,
      compilerError: `index.ts(2,3): error TS2564: Property 'words' has no initializer and is not definitely assigned in the constructor.`,
      code: `async function fetchWords(): Promise<[string, string][]> {
  return [["Hafen", "harbour"], ["Flut", "flood tide"]];
}

class Dictionary {
  private constructor(private readonly words: Map<string, string>) {}

  static async open(): Promise<Dictionary> {
    return new Dictionary(new Map(await fetchWords()));
  }

  lookUp(word: string): string {
    return this.words.get(word) ?? "unknown";
  }
}

const dictionary = await Dictionary.open();
console.log(dictionary.lookUp("Flut"));
console.log(dictionary.lookUp("Ebbe"));`,
      compilerResult: `No errors.`,
      output: `flood tide
unknown`,
      note: `A readonly field is a bonus. With an init method you would have to give that up, because assignments to a readonly field are only allowed during construction.`
    },
    {
      heading: `5.2 Creating the value on first use`,
      level: `intermediate`,
      paragraphs: [
        `If creating something is expensive and not always needed, let a getter do it. The private field admits that it may be undefined. The public getter fills it when necessary, and its return type has no undefined in it.`,
        `Users of the class see a property that is always there, and it is the truth.`
      ],
      analogy: `The spare bed is in the cellar. A guest who asks for a bed gets one, and whether it was carried upstairs a minute ago is of no interest to him.`,
      code: `class Atlas {
  loads = 0;
  private cachedIndex: Map<string, number> | undefined;

  private buildIndex(): Map<string, number> {
    this.loads += 1;
    return new Map([["Oslo", 14], ["Turin", 52]]);
  }

  get index(): Map<string, number> {
    return (this.cachedIndex ??= this.buildIndex());
  }
}

const atlas = new Atlas();
console.log(atlas.loads);
console.log(atlas.index.get("Oslo"), atlas.index.get("Turin"));
console.log(atlas.loads);`,
      compilerResult: `No errors.`,
      output: `0
14 52
1`,
      note: `??= only assigns if the left side is null or undefined, and the expression has the type of the finished value.`
    }
  ]
};
