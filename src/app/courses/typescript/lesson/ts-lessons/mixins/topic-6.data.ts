import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `6. Limits, detection and choosing a tool`,
  level: `advanced`,
  paragraphs: [
    `Mixins push the type system into a corner it was not mainly built for. You will notice in three places: exporting them from a library, asking at runtime whether an object has a capability, and reading error messages, which mention anonymous classes and long intersections.`,
    `Compile time grows with stacking as well. Each application produces an intersection that contains the previous one. A handful is unnoticeable. If every class of a big project goes through ten layers, the editor feels it.`,
    `Weigh the alternative before you add another layer. If the capability has its own state and the host merely calls it, a field holding an object does the same job with simpler types. Mixins earn their complexity when the methods have to be on the object itself, when they override something through super, or when a library, such as one for web components, expects a class.`
  ],
  analogy: `A multi-tool is great in a rucksack. In the workshop, where the drawers are full of proper screwdrivers, you only take it out for the odd case.`,
  code: `class TagCollection {
  private readonly tags = new Set<string>();
  add(tag: string): void {
    this.tags.add(tag);
  }
  toString(): string {
    return [...this.tags].join("+");
  }
}

class Recipe {
  readonly tags = new TagCollection();
  constructor(readonly dish: string) {}
}

class Playlist {
  readonly tags = new TagCollection();
  readonly songs: string[] = [];
}

const recipe = new Recipe("Dal");
recipe.tags.add("vegan");
recipe.tags.add("quick");
const playlist = new Playlist();
playlist.tags.add("morning");
console.log(\`\${recipe.dish}: \${recipe.tags}\`);
console.log(\`playlist: \${playlist.tags}\`);`,
  compilerResult: `No errors.`,
  output: `Dal: vegan+quick
playlist: morning`,
  note: `One extra word at the call site, recipe.tags.add instead of recipe.addTag, and no constructor types at all. Try this version first.`,
  mistakes: [
    `Building a stack of mixins to avoid one duplicated three-line method.`,
    `Expecting a class decorator to do the same job. A decorator can add members at runtime, but the class type does not change, so TypeScript does not see them.`
  ],
  edgeCases: [
    `Circular constraints between two mixins, where each needs the other, cannot be ordered. Merge them into one.`
  ],
  subsections: [
    {
      heading: `6.1 Exporting mixins with declaration files`,
      level: `advanced`,
      paragraphs: [
        `Libraries publish .d.ts files, created with the declaration option. A mixin returns a class expression, and its type has to be written into that file as an object type. Such a type cannot contain private or protected members, so the compiler stops with TS4094.`,
        `Hash fields are not affected, which is another argument for them. If you need protected members, an explicit return type made from an interface is the common way out.`
      ],
      analogy: `You may describe a machine in the public catalogue only by what is visible from the outside. If the text must mention the wiring, the printer sends it back.`,
      tsconfig: `{
  "compilerOptions": {
    "target": "ES2022",
    "module": "NodeNext",
    "strict": true,
    "declaration": true
  }
}`,
      wrongCode: `type Constructor<T = object> = new (...args: any[]) => T;

export function Lockable<Base extends Constructor>(BaseClass: Base) {
  return class extends BaseClass {
    private locked = false;
    lock(): void {
      this.locked = true;
    }
  };
}`,
      compilerError: `index.ts(3,17): error TS4094: Property 'locked' of exported class expression may not be private or protected.`,
      code: `export type Constructor<T = object> = new (...args: any[]) => T;

export interface Lockable {
  lock(): void;
  isLocked(): boolean;
}

export function WithLock<Base extends Constructor>(BaseClass: Base): Base & Constructor<Lockable> {
  return class extends BaseClass implements Lockable {
    #locked = false;
    lock(): void {
      this.#locked = true;
    }
    isLocked(): boolean {
      return this.#locked;
    }
  };
}

class Diary {
  constructor(readonly owner: string) {}
}
const LockableDiary = WithLock(Diary);
const diary = new LockableDiary("Sanne");
diary.lock();
console.log(diary.owner, diary.isLocked());`,
      compilerResult: `No errors.`,
      output: `Sanne true`,
      note: `The explicit return type also makes hover texts readable: Base & Constructor<Lockable> instead of a page of anonymous class.`
    },
    {
      heading: `6.2 Asking whether an object has a capability`,
      level: `advanced`,
      paragraphs: [
        `Since each application makes a new class, there is no single class to test with instanceof. Three ways work. Check for a method with the in operator, which is simple but fooled by coincidence. Mark instances with a unique symbol. Or record them in a WeakSet inside the module.`,
        `Wrap whichever you pick in a type predicate, so that the check and the narrowing are in one place.`
      ],
      analogy: `Members of a club come from different towns and have different surnames. The doorman does not compare faces. He looks for the pin on the collar.`,
      code: `type Constructor<T = object> = new (...args: any[]) => T;
const refundableMark: unique symbol = Symbol("refundable");

interface Refundable {
  readonly [refundableMark]: true;
  refund(): string;
}

function WithRefund<Base extends Constructor>(BaseClass: Base) {
  return class extends BaseClass implements Refundable {
    readonly [refundableMark] = true;
    refund(): string {
      return "money returned";
    }
  };
}

function isRefundable(value: object): value is Refundable {
  return refundableMark in value;
}

class ConcertTicket extends WithRefund(class Ticket {}) {}
class GiftVoucher extends WithRefund(class Voucher {}) {}
class Leaflet {}

for (const item of [new ConcertTicket(), new GiftVoucher(), new Leaflet()]) {
  console.log(item.constructor.name, isRefundable(item) ? item.refund() : "final sale");
}`,
      compilerResult: `No errors.`,
      output: `ConcertTicket money returned
GiftVoucher money returned
Leaflet final sale`,
      note: `A symbol cannot collide with a property somebody else invented, which a string such as "refund" can.`
    }
  ]
};
