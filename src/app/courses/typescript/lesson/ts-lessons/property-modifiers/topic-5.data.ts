import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `5. declare and accessor: changing what is emitted`,
  level: `advanced`,
  paragraphs: [
    `Most modifiers leave the output alone. These two are about nothing else. declare tells the compiler that a property exists and has a certain type, and that no field must be created for it. accessor, new in TypeScript 4.9, does the opposite: from one line it generates private storage plus a getter and a setter.`,
    `You need declare because of how modern class fields work. With target ES2022 or newer, a field written without an initialiser is still emitted, and it sets the property to undefined on every new instance. If the parent constructor had already filled that property, the value is lost. TypeScript recognises the situation and reports TS2612.`,
    `The older behaviour, where a field without an initialiser left no trace, is still what you get with useDefineForClassFields set to false. Older targets default to it, and so do Angular projects, whose configuration switches it off.`
  ],
  analogy: `A form at the doctor's has a line "blood type: see file". That is a pointer to something that already exists. Handing over a fresh sheet with an empty "blood type" line would make the known answer disappear.`,
  wrongCode: `class Exhibit {
  details: { year: number };
  constructor(details: { year: number }) {
    this.details = details;
  }
}

class Painting extends Exhibit {
  details: { year: number; canvas: string };
}`,
  compilerError: `index.ts(9,3): error TS2564: Property 'details' has no initializer and is not definitely assigned in the constructor.
index.ts(9,3): error TS2612: Property 'details' will overwrite the base property in 'Exhibit'. If this is intentional, add an initializer. Otherwise, add a 'declare' modifier or remove the redundant declaration.`,
  code: `class Exhibit {
  details: { year: number };
  constructor(details: { year: number }) {
    this.details = details;
  }
}

class Painting extends Exhibit {
  declare details: { year: number; canvas: string };

  constructor(details: { year: number; canvas: string }) {
    super(details);
  }

  plate(): string {
    return \`\${this.details.year}, oil on \${this.details.canvas}\`;
  }
}

console.log(new Painting({ year: 1911, canvas: "linen" }).plate());`,
  compilerResult: `No errors.`,
  emittedJs: `class Exhibit {
    details;
    constructor(details) {
        this.details = details;
    }
}
class Painting extends Exhibit {
    constructor(details) {
        super(details);
    }
    plate() {
        return \`\${this.details.year}, oil on \${this.details.canvas}\`;
    }
}
console.log(new Painting({ year: 1911, canvas: "linen" }).plate());`,
  output: `1911, oil on linen`,
  note: `Compare the two classes in the emitted JavaScript. Exhibit has a details field, Painting has none, so the value set by the parent stays.`,
  mistakes: [
    `Using declare to silence an uninitialised field. It hides the error and leaves you with undefined. A real initialiser or an optional type is honest.`,
    `Copying a field declaration into the child only to give it a better type, without declare. That is exactly the TS2612 case.`
  ],
  edgeCases: [
    `A declare field cannot have an initialiser, because there is no emitted line that could carry it.`
  ],
  subsections: [
    {
      heading: `5.1 declare for properties created by someone else`,
      level: `advanced`,
      paragraphs: [
        `Sometimes a library adds properties to your object at runtime: an ORM that defines column getters, or a base class that copies values in with Object.assign. Your class needs types for them, but must not emit fields that would hide them.`,
        `Sequelize v6 models are the well-known case. Its documentation asks for declare on every column property, since public class fields would shadow the getters the library sets up. The example imitates that with a tiny base class.`
      ],
      analogy: `Name tags on a shared fridge shelf describe food that other people put there. Writing the tag does not produce a yoghurt, and it should not throw one out either.`,
      wrongCode: `class FilledRecord {
  constructor(values: object) {
    Object.assign(this, values);
  }
}

class Orchard extends FilledRecord {
  declare trees: number = 0;
}`,
      compilerError: `index.ts(8,27): error TS1039: Initializers are not allowed in ambient contexts.`,
      code: `class FilledRecord {
  constructor(values: object) {
    Object.assign(this, values);
  }
}

class Orchard extends FilledRecord {
  declare readonly village: string;
  declare trees: number;

  summary(): string {
    return \`\${this.trees} trees in \${this.village}\`;
  }
}

class EmptiedOrchard extends FilledRecord {
  trees?: number;
}

const values = { village: "Lofthus", trees: 340 };
console.log(new Orchard(values).summary());
console.log(new EmptiedOrchard(values).trees);`,
      compilerResult: `No errors.`,
      output: `340 trees in Lofthus
undefined`,
      note: `The second class prints undefined. Its field was emitted, ran after the base constructor and erased the 340.`
    },
    {
      heading: `5.2 accessor in one line`,
      level: `advanced`,
      paragraphs: [
        `Writing accessor before a field gives you a property that behaves like a normal one but is implemented as a getter and setter pair over a hidden field. By itself this buys little. It becomes interesting with standard decorators, which can wrap the generated pair, and with subclasses that want to replace a value by a computed one.`,
        `The getters and setters lesson goes through it properly. For this lesson the points to remember are that it can be combined with access modifiers, static and override, but not with readonly or declare.`
      ],
      analogy: `A shop window and a counter with a clerk can offer the same goods. With the clerk there is someone in between who could later start asking questions.`,
      wrongCode: `class Dimmer {
  readonly accessor level = 3;
}`,
      compilerError: `index.ts(2,12): error TS1243: 'accessor' modifier cannot be used with 'readonly' modifier.`,
      code: `class Dimmer {
  accessor level = 3;
  protected static accessor count = 0;

  static made(): number {
    Dimmer.count += 1;
    return Dimmer.count;
  }
}

const dimmer = new Dimmer();
dimmer.level = 7;
console.log(dimmer.level, Object.keys(dimmer).length);
console.log(Dimmer.made());`,
      compilerResult: `No errors.`,
      emittedJs: `class Dimmer {
    #level_accessor_storage = 3;
    get level() { return this.#level_accessor_storage; }
    set level(value) { this.#level_accessor_storage = value; }
    static #count_accessor_storage = 0;
    static get count() { return this.#count_accessor_storage; }
    static set count(value) { this.#count_accessor_storage = value; }
    static made() {
        Dimmer.count += 1;
        return Dimmer.count;
    }
}
const dimmer = new Dimmer();
dimmer.level = 7;
console.log(dimmer.level, Object.keys(dimmer).length);
console.log(Dimmer.made());`,
      output: `7 0
1`,
      note: `Object.keys finds nothing, because the property sits on the prototype and the storage is a #private field. That also means JSON.stringify skips it.`
    }
  ]
};
