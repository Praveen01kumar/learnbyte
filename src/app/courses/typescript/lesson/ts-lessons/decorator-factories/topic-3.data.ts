import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `3. Factories in the legacy system`,
  level: `intermediate`,
  paragraphs: [
    `With experimentalDecorators the outer function stays the same. The inner one gets the legacy arguments: constructor for classes, target and key for properties, a descriptor in addition for methods, an index for parameters. This is the form of every factory in Angular 16 and NestJS.`,
    `Because legacy decorators mostly write metadata, their factories are often short: take the options, return a function that stores them. The value is in the type of the options, which guides the person who fills them in.`,
    `One factory can serve several kinds by accepting optional arguments, and the built-in types ClassDecorator, MethodDecorator and PropertyDecorator help to declare it. The example works on classes and on methods and keeps both in the same list.`
  ],
  analogy: `A bakery that changes its ovens can keep its order forms. The customer still ticks size and filling. Only the people in the back work differently.`,
  tsconfig: `{
  "compilerOptions": {
    "target": "ES2022",
    "strict": true,
    "experimentalDecorators": true
  }
}`,
  code: `// legacy system
const permissions = new Map<string, string[]>();

function Allow(...groups: string[]) {
  return (target: object, propertyKey?: string | symbol): void => {
    const place =
      typeof target === "function"
        ? target.name
        : \`\${target.constructor.name}.\${String(propertyKey)}\`;
    permissions.set(place, groups);
  };
}

@Allow("staff")
class ArchiveRoom {
  @Allow("staff", "researcher")
  read(document: string): string {
    return \`reading \${document}\`;
  }

  burn(document: string): string {
    return \`\${document} is gone\`;
  }
}

function groupsFor(type: Function, method: string): string[] {
  return permissions.get(\`\${type.name}.\${method}\`) ?? permissions.get(type.name) ?? [];
}

console.log(groupsFor(ArchiveRoom, "read"));
console.log(groupsFor(ArchiveRoom, "burn"));`,
  compilerResult: `No errors.`,
  output: `[ 'staff', 'researcher' ]
[ 'staff' ]`,
  note: `The lookup asks the method first and the class second. NestJS guards use the same rule when they read roles, with a helper called getAllAndOverride.`,
  mistakes: [
    `Mixing the systems inside a factory: legacy arguments in the inner function and a returned replacement function as in the standard system. For a legacy method decorator, a returned function is not a valid descriptor.`,
    `Annotating the inner function with MethodDecorator and wondering why descriptor.value is loosely typed. The built-in type is very general.`
  ],
  edgeCases: [
    `Legacy decorators are evaluated member by member. A factory with a global counter gives other numbers than the same factory in the standard system.`
  ],
  subsections: [
    {
      heading: `3.1 Options in the style of a component`,
      level: `intermediate`,
      paragraphs: [
        `Large frameworks take an options object with required and optional parts. In TypeScript you can go further than optional properties. A union describes options that exclude each other, for example inline text or a file, but not both.`,
        `Declaring the other property as optional never makes the combination impossible to write. The reader of the metadata then knows that exactly one of them is set, and an in check narrows the type.`
      ],
      analogy: `On the form for a parcel you choose pick-up or delivery. The form with both boxes ticked is sent back at the counter, not from the depot three days later.`,
      wrongCode: `// legacy system
type PanelOptions = { selector: string } & (
  | { text: string; textFile?: never }
  | { textFile: string; text?: never }
);

function Panel(options: PanelOptions) {
  return (constructor: Function): void => {
    console.log(constructor.name, options.selector);
  };
}

@Panel({ selector: "app-help", text: "Ask us", textFile: "help.txt" })
class HelpPanel {}`,
      compilerError: `index.ts(13,8): error TS2345: Argument of type '{ selector: string; text: string; textFile: string; }' is not assignable to parameter of type 'PanelOptions'.
  Type '{ selector: string; text: string; textFile: string; }' is not assignable to type '{ selector: string; } & { textFile: string; text?: undefined; }'.
    Type '{ selector: string; text: string; textFile: string; }' is not assignable to type '{ textFile: string; text?: undefined; }'.
      Types of property 'text' are incompatible.
        Type 'string' is not assignable to type 'undefined'.`,
      code: `// legacy system
type PanelOptions = { selector: string } & (
  | { text: string; textFile?: never }
  | { textFile: string; text?: never }
);

const panels = new Map<Function, PanelOptions>();

function Panel(options: PanelOptions) {
  return (constructor: Function): void => {
    panels.set(constructor, options);
  };
}

@Panel({ selector: "app-help", text: "Ask us" })
class HelpPanel {}

@Panel({ selector: "app-terms", textFile: "terms.txt" })
class TermsPanel {}

function preview(type: Function): string {
  const options = panels.get(type);
  if (options === undefined) {
    return "not a panel";
  }
  const content = options.text ?? \`(loaded from \${options.textFile})\`;
  return \`<\${options.selector}>\${content}</\${options.selector}>\`;
}

console.log(preview(HelpPanel));
console.log(preview(TermsPanel));`,
      compilerResult: `No errors.`,
      output: `<app-help>Ask us</app-help>
<app-terms>(loaded from terms.txt)</app-terms>`,
      note: `never as the type of an optional property means "this must not be here". It is the shortest way to describe an either-or in an options object.`
    },
    {
      heading: `3.2 A registry behind the factory`,
      level: `advanced`,
      paragraphs: [
        `Settings such as ids or paths should often be unique. The factory is the place where two lines can be compared, because all of them come through it. Keep the entries outside the factory and check in the decoration layer, where the name of the class or method is available for the message.`,
        `A duplicate then stops the program at startup, with both places named. That is unfriendly for one minute and spares you a search for a day.`
      ],
      analogy: `When two guests are booked into the same room, you want the hotel to notice it at the booking and not when the second one opens the door.`,
      code: `// legacy system
const shortcuts = new Map<string, string>();

function Shortcut(keys: string) {
  const normal = keys.toLowerCase().split("+").sort().join("+");
  return (target: object, propertyKey: string, _descriptor: PropertyDescriptor): void => {
    const place = \`\${target.constructor.name}.\${propertyKey}\`;
    const taken = shortcuts.get(normal);
    if (taken !== undefined) {
      throw new Error(\`\${keys} on \${place} is already used by \${taken}\`);
    }
    shortcuts.set(normal, place);
  };
}

class Editor {
  @Shortcut("Ctrl+S")
  save(): string {
    return "saved";
  }
}

try {
  class Search {
    @Shortcut("s+ctrl")
    open(): string {
      return "searching";
    }
  }
  console.log(new Search().open());
} catch (error) {
  console.log(error instanceof Error ? error.message : error);
}
console.log(shortcuts.size, new Editor().save());`,
      compilerResult: `No errors.`,
      output: `s+ctrl on Search.open is already used by Editor.save
1 saved`,
      note: `Normalising the keys in the settings layer happens once per line and makes Ctrl+S and s+ctrl equal. Do such preparations there and not on every lookup.`
    }
  ]
};
