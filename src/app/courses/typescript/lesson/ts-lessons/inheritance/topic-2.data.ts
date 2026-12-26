import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `2. Changing inherited behaviour with super`,
  level: `beginner`,
  paragraphs: [
    `A subclass replaces an inherited method by defining one with the same name. This is called overriding. Calls on the subclass object then reach the new version, even when they come from code in the parent class.`,
    `Often you want to add something rather than start over. super.method() runs the parent's version from inside yours. You can do your part before or after, or work with the result.`,
    `The compiler compares both versions. The new method must be callable wherever the old one was. It may return something more specific and accept more, but it cannot demand additional arguments. The Method Overriding lesson goes through these rules one at a time.`,
    `From here on you will see the word override in front of replaced members. It asks the compiler to confirm that the parent really has a member of that name. Its rules, and the option that makes it mandatory, are the subject of the Method Overriding lesson.`
  ],
  analogy: `A pianist plays the piece as written and adds her own ending. Another ignores the score and improvises. Both are allowed, provided the audience still gets the piece on the programme.`,
  wrongCode: `class Notification {
  constructor(readonly text: string) {}
  render(): string {
    return this.text;
  }
}

class UrgentNotification extends Notification {
  render(colour: string): string {
    return \`\${colour}: \${this.text}\`;
  }
}`,
  compilerError: `index.ts(9,3): error TS2416: Property 'render' in type 'UrgentNotification' is not assignable to the same property in base type 'Notification'.
  Type '(colour: string) => string' is not assignable to type '() => string'.`,
  code: `class Message {
  constructor(readonly text: string) {}
  render(): string {
    return this.text;
  }
}

class UrgentMessage extends Message {
  render(mark = "!"): string {
    return \`\${mark} \${super.render().toUpperCase()} \${mark}\`;
  }
}

const messages: Message[] = [new Message("Lift repaired"), new UrgentMessage("Water off at noon")];
for (const message of messages) {
  console.log(message.render());
}`,
  compilerResult: `No errors.`,
  output: `Lift repaired
! WATER OFF AT NOON !`,
  note: `An extra parameter is fine if it is optional or has a default. Code that knows only the parent can still call render() without arguments.`,
  mistakes: [
    `Calling this.render() instead of super.render() inside the override. It calls itself until the stack is full.`,
    `Forgetting super.close() or a similar clean-up call in an override. The parent then never releases what it opened.`
  ],
  edgeCases: [
    `super in a method refers to the parent of the class in which the method is written, not to the parent of the current object. That is why it works at every level of a chain.`
  ],
  subsections: [
    {
      heading: `2.1 Extending a result step by step`,
      level: `beginner`,
      paragraphs: [
        `A frequent pattern is a parent that returns a list or an object, and children that each append their part. Each class knows only its own additions. New fields in the parent appear in all children without any change.`,
        `With an object as the result, a spread of super.toRecord() does it. The return type in the child can be more precise than in the parent.`
      ],
      analogy: `The basic packing list has toothbrush and passport. The ski list says "everything on the basic list, plus gloves", and so nobody has to copy the toothbrush.`,
      wrongCode: `class PackingList {
  items(): string[] {
    return ["passport", "toothbrush"];
  }
}

class SkiPackingList extends PackingList {
  items(): string {
    return "gloves";
  }
}`,
      compilerError: `index.ts(8,3): error TS2416: Property 'items' in type 'SkiPackingList' is not assignable to the same property in base type 'PackingList'.
  Type '() => string' is not assignable to type '() => string[]'.
    Type 'string' is not assignable to type 'string[]'.`,
      code: `class PackingList {
  items(): string[] {
    return ["passport", "toothbrush"];
  }
}

class SkiPackingList extends PackingList {
  items(): string[] {
    return [...super.items(), "gloves", "goggles"];
  }
}

class FamilySkiList extends SkiPackingList {
  items(): string[] {
    return super.items().concat("board game");
  }
}

console.log(new FamilySkiList().items().join(", "));`,
      compilerResult: `No errors.`,
      output: `passport, toothbrush, gloves, goggles, board game`,
      note: `Build a new array or object instead of changing the one you received. The parent might hand out a list that it still uses itself.`
    },
    {
      heading: `2.2 Super and arrow function members`,
      level: `intermediate`,
      paragraphs: [
        `super works for methods on the prototype. A function stored in a field is not there, so super.onOpen() finds nothing if the parent wrote onOpen as an arrow function. TypeScript 5.0 does not warn about it.`,
        `If you design a class for extension, use real methods for everything a subclass might want to build on.`
      ],
      analogy: `You can ask your mother for her recipe if it is in the family cookbook. If she only ever carried it on a note in her own pocket, the cookbook will not help you.`,
      wrongCode: `class Dialog {
  close = (): string => "closed";
}
class ConfirmDialog extends Dialog {
  confirm(): string {
    return super.close();
  }
}

console.log(new ConfirmDialog().confirm());`,
      compilerError: `No compiler error. At runtime:
TypeError: (intermediate value).close is not a function`,
      code: `class Dialog {
  close(): string {
    return "closed";
  }
}
class ConfirmDialog extends Dialog {
  confirm(): string {
    return \`confirmed and \${super.close()}\`;
  }
}

const dialog = new ConfirmDialog();
console.log(dialog.confirm());
const onClick = (): string => dialog.confirm();
console.log(onClick());`,
      compilerResult: `No errors.`,
      output: `confirmed and closed
confirmed and closed`,
      note: `The arrow function now sits at the place where the callback is needed, and the class stays open for extension.`
    }
  ]
};
