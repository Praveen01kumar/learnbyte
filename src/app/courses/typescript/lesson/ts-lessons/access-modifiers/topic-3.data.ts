import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `3. protected and the view from a subclass`,
  level: `intermediate`,
  paragraphs: [
    `protected is meant for classes that will be extended. Subclasses can use the member, everybody else is kept out. Typical examples are hooks that a subclass fills in, and tools the base class provides for this purpose.`,
    `A private member is invisible to the subclass, but it is still there. The object has the field, inherited methods work with it, and the name is taken. If a subclass declares its own member of that name, the compiler refuses.`,
    `Before you write protected, ask who the subclasses belong to. If they are all in the same folder, you can change the member at any time. In a published library every protected member is as binding as a public one.`
  ],
  analogy: `In a family business the children know the supplier's phone number. Customers do not. If you change suppliers, though, you have to tell all the children.`,
  wrongCode: `class Elevator {
  private floor = 0;
  move(target: number): void {
    this.floor = target;
  }
}

class FreightElevator extends Elevator {
  report(): string {
    return \`freight at \${this.floor}\`;
  }
}`,
  compilerError: `index.ts(10,31): error TS2341: Property 'floor' is private and only accessible within class 'Elevator'.`,
  code: `class Elevator {
  private floor = 0;

  move(target: number): void {
    if (this.mayStopAt(target)) {
      this.floor = target;
    }
  }
  protected get currentFloor(): number {
    return this.floor;
  }
  protected mayStopAt(target: number): boolean {
    return target >= 0 && target <= 9;
  }
}

class FreightElevator extends Elevator {
  protected override mayStopAt(target: number): boolean {
    return super.mayStopAt(target) && target % 2 === 0;
  }
  report(): string {
    return \`freight at \${this.currentFloor}\`;
  }
}

const freight = new FreightElevator();
freight.move(4);
freight.move(7);
console.log(freight.report());`,
  compilerResult: `No errors.`,
  output: `freight at 4`,
  note: `The subclass can read the floor and influence the rule. It cannot set the floor past the check, because there is no protected way to do so.`,
  mistakes: [
    `Replacing private by protected as soon as a subclass complains. Offer a protected method or getter for exactly what it needs.`,
    `Expecting protected to mean "same folder" or "same package", as in Java. TypeScript has no such level.`
  ],
  edgeCases: [
    `Something you want to share between classes of one module without subclassing cannot be expressed with modifiers. Do not export it, or mark it as internal in a comment.`
  ],
  subsections: [
    {
      heading: `3.1 Name clashes with private members of the base class`,
      level: `intermediate`,
      paragraphs: [
        `Two classes in a chain cannot both have a private member called cache. At runtime there is only one property with that name on the object, and the two would overwrite each other. TypeScript detects this and reports TS2415.`,
        `With hash names the clash does not exist. #cache in the parent and #cache in the child are two different things, since each belongs to its own class.`
      ],
      analogy: `Two flatmates each keep "the blue folder" on the same shelf. Sooner or later one of them files her tax papers in the other's folder.`,
      wrongCode: `class HttpClient {
  private cache = new Map<string, string>();
  size(): number {
    return this.cache.size;
  }
}

class ImageClient extends HttpClient {
  private cache = new Map<string, string>();
}`,
      compilerError: `index.ts(8,7): error TS2415: Class 'ImageClient' incorrectly extends base class 'HttpClient'.
  Types have separate declarations of a private property 'cache'.`,
      code: `class HttpClient {
  #cache = new Map<string, string>();
  remember(url: string, body: string): void {
    this.#cache.set(url, body);
  }
  get cachedPages(): number {
    return this.#cache.size;
  }
}

class ImageClient extends HttpClient {
  #cache: string[] = [];
  keep(image: string): number {
    return this.#cache.push(image);
  }
}

const client = new ImageClient();
client.remember("/home", "<h1>");
console.log(client.keep("logo.png"), client.keep("map.png"));
console.log(client.cachedPages);`,
      compilerResult: `No errors.`,
      output: `1 2
1`,
      note: `For classes that strangers will extend, # names are the safer choice. You can add a private field later without breaking anyone's subclass.`
    },
    {
      heading: `3.2 A protected constructor`,
      level: `intermediate`,
      paragraphs: [
        `An access modifier can also stand in front of the constructor. With protected the class can be extended but not instantiated directly. It is similar to an abstract class, except that static methods of the class itself may still use new.`,
        `private goes one step further and rules out subclasses, too. The Constructors lesson shows factories built on it.`
      ],
      analogy: `A theatre costume pattern is lent to other tailors for alterations. Nobody walks on stage wearing the pattern.`,
      wrongCode: `class Ticket {
  protected constructor(readonly code: string) {}
}

const ticket = new Ticket("A-1");`,
      compilerError: `index.ts(5,16): error TS2674: Constructor of class 'Ticket' is protected and only accessible within the class declaration.`,
      code: `class Ticket {
  protected constructor(readonly code: string) {}

  static standard(number: number): Ticket {
    return new Ticket(\`S-\${number}\`);
  }
}

class PressTicket extends Ticket {
  constructor(readonly paper: string) {
    super(\`P-\${paper.length}\`);
  }
}

console.log(Ticket.standard(7).code);
console.log(new PressTicket("Coast Daily").code);`,
      compilerResult: `No errors.`,
      output: `S-7
P-11`,
      note: `PressTicket has a public constructor of its own. A subclass decides for itself how it is created.`
    }
  ]
};
