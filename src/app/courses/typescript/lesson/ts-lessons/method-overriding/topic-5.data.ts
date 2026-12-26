import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `5. Overridden methods called from a constructor`,
  level: `advanced`,
  paragraphs: [
    `Here is the first trap that the compiler leaves to you. The constructor of the base class runs before the fields of the subclass are initialised. If it calls a method that the subclass has overridden, the override runs on an object that is only half built. Fields with an initialiser in the subclass still are undefined.`,
    `The order is fixed by the language. super() runs the base constructor completely, then the field initialisers of the subclass run, then the rest of its constructor. TypeScript types the field as string or string[], as if it were always there, and accepts the code.`,
    `The rule is simple: do not call overridable methods from a constructor. If something has to happen after construction, let a separate step do it.`
  ],
  analogy: `The moving company calls the new tenant to ask where the sofa should go. She has a floor plan, only it is in one of the boxes still on the lorry.`,
  diagram: `new ThemedWidget()
  1. ThemedWidget constructor starts, calls super()
  2. Widget constructor runs ---> this.render() ---> override, theme is undefined
  3. field initialisers of ThemedWidget run (theme = "dark")
  4. rest of the ThemedWidget constructor`,
  wrongCode: `class Widget {
  constructor() {
    console.log(this.render());
  }
  render(): string {
    return "plain widget";
  }
}

class ThemedWidget extends Widget {
  private readonly theme: string = "dark";
  override render(): string {
    return \`widget in \${this.theme.toUpperCase()}\`;
  }
}

new ThemedWidget();`,
  compilerError: `No compiler error. At runtime:
TypeError: Cannot read properties of undefined (reading 'toUpperCase')`,
  code: `class Widget {
  render(): string {
    return "plain widget";
  }
  mount(): this {
    console.log(this.render());
    return this;
  }
}

class ThemedWidget extends Widget {
  private readonly theme: string = "dark";
  override render(): string {
    return \`widget in \${this.theme.toUpperCase()}\`;
  }
}

new ThemedWidget().mount();`,
  compilerResult: `No errors.`,
  output: `widget in DARK`,
  note: `Returning this from mount lets callers write creation and start in one line, and they still get the finished object.`,
  mistakes: [
    `Repairing the crash with this.theme?.toUpperCase(). It hides the wrong order and prints undefined instead.`,
    `Assuming that parameter properties are safe. In a subclass they are assigned after super() as well.`
  ],
  edgeCases: [
    `Calling private or #private methods from the constructor is safe, because a subclass cannot get in between.`
  ],
  subsections: [
    {
      heading: `5.1 Lost values: initialisers run late`,
      level: `advanced`,
      paragraphs: [
        `A variant of the trap does not crash. The override called from the base constructor stores something in a field. After super() returns, the initialiser of that field runs and overwrites the value. The data were there and are gone.`,
        `The compiler sees two legal assignments. You see an empty list and doubt your sanity for half an hour.`
      ],
      analogy: `You put the milk into the fridge while the kitchen is still being fitted. In the evening the fitters bring a new, empty fridge and take the old one away.`,
      wrongCode: `class Importer {
  constructor(lines: string[]) {
    lines.forEach((line) => this.handle(line));
  }
  protected handle(line: string): void {}
}

class NameImporter extends Importer {
  names: string[] = [];
  protected override handle(line: string): void {
    this.names = [...(this.names ?? []), line.trim()];
  }
}

console.log(new NameImporter([" Ada ", " Lin "]).names.length);`,
      compilerError: `No compiler error. At runtime:
0`,
      code: `class Importer {
  protected handle(line: string): void {}
  run(lines: readonly string[]): this {
    lines.forEach((line) => this.handle(line));
    return this;
  }
}

class NameImporter extends Importer {
  readonly names: string[] = [];
  protected override handle(line: string): void {
    this.names.push(line.trim());
  }
}

console.log(new NameImporter().run([" Ada ", " Lin "]).names.join(", "));`,
      compilerResult: `No errors.`,
      output: `Ada, Lin`,
      note: `If you ever feel the need to write ?? [] for a field that has an initialiser, the method is being called too early.`
    },
    {
      heading: `5.2 Passing data up instead of calling down`,
      level: `intermediate`,
      paragraphs: [
        `Frequently the base constructor calls a method only to get a value from the subclass, such as a name or a limit. Turn it round: the subclass hands the value to super(). At this moment nothing has to be looked up on a half-built object.`,
        `If several values are needed, pass an options object. The type of the parameter then documents what subclasses must provide.`
      ],
      analogy: `Instead of phoning each guest during cooking to ask about allergies, you ask in the invitation.`,
      wrongCode: `class Channel {
  constructor(readonly label: string) {}
}

class SmsChannel extends Channel {
  private readonly country = "NO";
  constructor() {
    super(\`sms-\${this.country}\`);
  }
}`,
      compilerError: `index.ts(8,18): error TS17009: 'super' must be called before accessing 'this' in the constructor of a derived class.`,
      code: `interface ChannelOptions {
  readonly label: string;
  readonly maxLength: number;
}

class Channel {
  constructor(private readonly options: ChannelOptions) {}
  send(text: string): string {
    return \`[\${this.options.label}] \${text.slice(0, this.options.maxLength)}\`;
  }
}

class SmsChannel extends Channel {
  constructor(country: string) {
    super({ label: \`sms-\${country}\`, maxLength: 12 });
  }
}

console.log(new SmsChannel("NO").send("Your table is ready now"));`,
      compilerResult: `No errors.`,
      output: `[sms-NO] Your table i`,
      note: `The wrong version is one of the cases the compiler does catch: this may not be used before super() has returned.`
    }
  ]
};
