import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `5. The applyMixins recipe with interface merging`,
  level: `advanced`,
  paragraphs: [
    `Before class factories became common, mixins in TypeScript were written differently, and you will still find this style in older code. You write ordinary classes for the traits, copy their methods onto the prototype of the target, and tell the compiler with an interface that has the same name as the target class.`,
    `It relies on declaration merging. A class and an interface with one name in one file are merged into one type, so interface Kiosk extends Searchable, Printable adds the members of both to every Kiosk. The compiler does not ask where the implementations are. It believes you.`,
    `A helper function delivers them. It walks through the property names of each trait's prototype and defines them on the target. The usual name is applyMixins. TypeScript does not include it, everyone writes their own.`
  ],
  analogy: `You add three names to the duty roster, then phone the three people. The roster looks complete after the first step. If you forget the calls, nobody turns up on Monday.`,
  wrongCode: `class Searchable {
  search(term: string): string {
    return \`results for \${term}\`;
  }
}

class Kiosk {
  constructor(readonly hall: string) {}
}
interface Kiosk extends Searchable {}

const kiosk = new Kiosk("North");
console.log(kiosk.search("exits"));`,
  compilerError: `No compiler error. At runtime:
TypeError: kiosk.search is not a function`,
  code: `type AnyClass = abstract new (...args: any[]) => object;

function applyMixins(target: AnyClass, traits: AnyClass[]): void {
  for (const trait of traits) {
    for (const name of Object.getOwnPropertyNames(trait.prototype)) {
      const descriptor = Object.getOwnPropertyDescriptor(trait.prototype, name);
      if (name !== "constructor" && descriptor !== undefined) {
        Object.defineProperty(target.prototype, name, descriptor);
      }
    }
  }
}

class Searchable {
  search(term: string): string {
    return \`results for \${term}\`;
  }
}
class Printable {
  print(): string {
    return "printing";
  }
}

class Kiosk {
  constructor(readonly hall: string) {}
}
interface Kiosk extends Searchable, Printable {}
applyMixins(Kiosk, [Searchable, Printable]);

const kiosk = new Kiosk("North");
console.log(kiosk.hall, kiosk.search("exits"), kiosk.print());`,
  compilerResult: `No errors.`,
  output: `North results for exits printing`,
  note: `The wrong version compiled without a word. With this recipe the types and the behaviour are two separate statements, and only you keep them in line.`,
  mistakes: [
    `Calling applyMixins after the first instance was used. Methods are found once they are on the prototype, but any earlier call fails.`,
    `Declaring the interface in one file and the class in another without an augmentation. In modules, merging needs both in the same scope.`
  ],
  edgeCases: [
    `The members you copy replace methods of the same name on the target class itself. There is no super to get the old ones back.`
  ],
  subsections: [
    {
      heading: `5.1 Why getters need property descriptors`,
      level: `advanced`,
      paragraphs: [
        `A shorter helper you may come across assigns target.prototype[name] = trait.prototype[name]. For methods it works. For a getter it reads the value once, at copy time, with this being the trait's prototype, and stores the result as a fixed property.`,
        `Object.defineProperty with the original descriptor copies the getter itself. The same descriptor keeps methods non-enumerable, as they would be in a normal class.`
      ],
      analogy: `Copying a clock by photographing it gives you the right time, once. To have a working clock you need the mechanism.`,
      wrongCode: `class Seating {
  taken = 0;
  get free(): number {
    return 40 - this.taken;
  }
}

class Bus {
  taken = 38;
}
interface Bus extends Seating {}

Object.assign(Bus.prototype, { free: Seating.prototype.free });
console.log("free seats:", new Bus().free);`,
      compilerError: `No compiler error. At runtime:
free seats: NaN`,
      code: `class Capacity {
  taken = 0;
  get free(): number {
    return 40 - this.taken;
  }
}

class Ferry {
  taken = 38;
}
interface Ferry extends Capacity {}

const getter = Object.getOwnPropertyDescriptor(Capacity.prototype, "free");
if (getter !== undefined) Object.defineProperty(Ferry.prototype, "free", getter);

const ferry = new Ferry();
console.log("free places:", ferry.free);
ferry.taken = 12;
console.log("free places:", ferry.free);`,
      compilerResult: `No errors.`,
      output: `free places: 2
free places: 28`,
      note: `NaN on the bus came from 40 - undefined, because the prototype of Seating has no taken field. No exception, only a wrong number on a display.`
    },
    {
      heading: `5.2 What copying leaves behind`,
      level: `advanced`,
      paragraphs: [
        `Copying moves what is on the prototype. Field initialisers run in the constructor of the trait, and that constructor is never called, so a field such as items = [] does not exist on the target. The interface claims it does. You have to declare and initialise it in the target yourself.`,
        `Static members are not copied, and instanceof answers false for each trait. If you need any of these, the class factory is the better tool. The copying style remains an option when you cannot change what a class extends, for example because it already has a parent from a framework and you want to add methods from the outside.`
      ],
      analogy: `Someone gives you a neighbour's recipes, but not the contents of her fridge. "Take the dough from yesterday" is the line where you find out.`,
      wrongCode: `class Queueing {
  waiting: string[] = [];
  join(name: string): number {
    return this.waiting.push(name);
  }
}

class Bakery {}
interface Bakery extends Queueing {}
Object.defineProperty(Bakery.prototype, "join", { value: Queueing.prototype.join });

new Bakery().join("Mira");`,
      compilerError: `No compiler error. At runtime:
TypeError: Cannot read properties of undefined (reading 'push')`,
      code: `class Queueing {
  waiting: string[] = [];
  join(name: string): number {
    return this.waiting.push(name);
  }
}

class PostOffice {
  waiting: string[] = [];
}
interface PostOffice extends Queueing {}
Object.defineProperty(PostOffice.prototype, "join", { value: Queueing.prototype.join });

const office = new PostOffice();
console.log(office.join("Mira"), office.join("Teo"));
console.log("is a Queueing:", office instanceof Queueing);`,
      compilerResult: `No errors.`,
      output: `1 2
is a Queueing: false`,
      note: `Write traits for this recipe without fields, or list the required fields in a comment on top of the trait.`
    }
  ]
};
