import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `6. Fields that shadow methods`,
  level: `advanced`,
  paragraphs: [
    `The second trap concerns arrow functions stored in class fields. They are popular because they keep this. Such a field, however, is not a method. It is created anew for each object and sits on the object itself, not on the prototype.`,
    `For overriding this has consequences. Whatever sits on the object wins over everything on the prototypes. A base class field therefore beats a method of the subclass, and TypeScript rejects that combination with TS2425. In the other direction, a field in the subclass may replace a method, and that compiles.`,
    `super looks only at prototypes. Calling super.handler() when handler is a field in the base class finds nothing. TypeScript 5.0 accepts the call, and it fails at runtime. Later versions report it as an error.`
  ],
  analogy: `A note on the fridge door beats the house rules in the hallway, because everybody sees the fridge first. If you ask for the rule "one floor up", nobody there has heard of the note.`,
  wrongCode: `class Button {
  onPress = (): string => "pressed";
}

class LoggingButton extends Button {
  override onPress = (): string => \`log: \${super.onPress()}\`;
}

console.log(new LoggingButton().onPress());`,
  compilerError: `No compiler error. At runtime:
TypeError: (intermediate value).onPress is not a function`,
  code: `class Button {
  onPress(): string {
    return "pressed";
  }
}

class LoggingButton extends Button {
  override onPress(): string {
    return \`log: \${super.onPress()}\`;
  }
}

const button = new LoggingButton();
const listener = (): string => button.onPress();
console.log(listener());
console.log(Object.hasOwn(button, "onPress"));`,
  compilerResult: `No errors.`,
  output: `log: pressed
false`,
  note: `Write overridable behaviour as methods, and solve the this problem at the place where the callback is registered.`,
  mistakes: [
    `Mixing methods and arrow fields of the same name in one hierarchy.`,
    `Choosing arrow fields for all methods out of habit. Each object then carries its own copy of every function.`
  ],
  edgeCases: [
    `With a thousand objects and ten arrow fields you create ten thousand functions. Methods on the prototype exist once.`
  ],
  subsections: [
    {
      heading: `6.1 Redeclaring fields: overwrite or declare`,
      level: `advanced`,
      paragraphs: [
        `A subclass sometimes wants to give an inherited field a narrower type. Writing the field again looks right, but with target ES2022 a class field is defined on the object, even without an initialiser. The value set by the base constructor would be replaced by undefined. TypeScript recognises the situation and reports TS2612.`,
        `The modifier declare solves it. The line then exists only for the type checker, and no code is emitted.`
      ],
      analogy: `Putting a new label on a full jar tells you more about the contents. Putting a new, empty jar in its place tells you nothing and costs you the jam.`,
      wrongCode: `interface Payload { size: number }
interface ImagePayload extends Payload { width: number }

class Message {
  constructor(public payload: Payload) {}
}

class ImageMessage extends Message {
  payload: ImagePayload;
  constructor(payload: ImagePayload) {
    super(payload);
  }
}`,
      compilerError: `index.ts(9,3): error TS2564: Property 'payload' has no initializer and is not definitely assigned in the constructor.
index.ts(9,3): error TS2612: Property 'payload' will overwrite the base property in 'Message'. If this is intentional, add an initializer. Otherwise, add a 'declare' modifier or remove the redundant declaration.`,
      code: `interface Payload { size: number }
interface ImagePayload extends Payload { width: number }

class Message {
  constructor(public payload: Payload) {}
}

class ImageMessage extends Message {
  declare payload: ImagePayload;
  constructor(payload: ImagePayload) {
    super(payload);
  }
}

console.log(new ImageMessage({ size: 2048, width: 640 }).payload.width);`,
      compilerResult: `No errors.`,
      emittedJs: `class Message {
    payload;
    constructor(payload) {
        this.payload = payload;
    }
}
class ImageMessage extends Message {
    constructor(payload) {
        super(payload);
    }
}
console.log(new ImageMessage({ size: 2048, width: 640 }).payload.width);`,
      output: `640`,
      note: `declare is a promise that the base class really stores such a value. The constructor above keeps it, because it accepts only an ImagePayload.`
    },
    {
      heading: `6.2 Designing a class for overriding`,
      level: `advanced`,
      paragraphs: [
        `A class that anyone may override in any place cannot be changed anymore, since every detail might be relied upon. Separate two roles. One public method controls the sequence and is not meant to be replaced. A few protected methods with clear names are the places for adaptation, each with a sensible default.`,
        `Subclasses then never need to remember a super call, because the fixed part does not live in the methods they replace. Say in a comment when a hook is called and what it may return.`
      ],
      analogy: `A frame shop offers you a choice of wood, glass and colour. It does not let you change the way the corners are joined, and that is why its frames last.`,
      wrongCode: `class Exporter {
  #stamp(): string {
    return "2024-05-01";
  }
  export(rows: string[]): string {
    return \`\${this.#stamp()}\\n\${rows.join("\\n")}\`;
  }
}

class QuietExporter extends Exporter {
  preview(): string {
    return this.#stamp();
  }
}`,
      compilerError: `index.ts(12,17): error TS18013: Property '#stamp' is not accessible outside class 'Exporter' because it has a private identifier.`,
      code: `class Exporter {
  export(rows: readonly string[]): string {
    const body = rows.map((row, index) => this.formatRow(row, index));
    return [this.header(rows.length), ...body, this.#footer()].join("\\n");
  }
  protected header(count: number): string {
    return \`\${count} rows\`;
  }
  protected formatRow(row: string, index: number): string {
    return row;
  }
  #footer(): string {
    return "-- end --";
  }
}

class NumberedExporter extends Exporter {
  protected override formatRow(row: string, index: number): string {
    return \`\${index + 1}. \${row}\`;
  }
}

console.log(new NumberedExporter().export(["basil", "thyme"]));`,
      compilerResult: `No errors.`,
      output: `2 rows
1. basil
2. thyme
-- end --`,
      note: `header and formatRow are invitations, the private footer is a guarantee. Readers can see the difference without documentation.`
    }
  ]
};
