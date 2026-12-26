import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `1. A mixin is a function from class to class`,
  level: `beginner`,
  paragraphs: [
    `Start from two facts. A class is a value: you can store it, pass it to a function, return it. And a class may be written as an expression, without standing in a statement of its own. Put these together and you can write a function whose parameter is a class and whose result is a subclass of it.`,
    `That function is the mixin. The subclass it returns has the new members, and everything else comes from whatever base you passed. Call it with Invoice and you get an invoice with tags. Call it with FloorPlan and you get a floor plan with tags. The tagging code exists once.`,
    `At runtime every application creates a real class with its own prototype, linked to the base. So a mixin does not cheat single inheritance. It inserts a link into the chain. An instance still has exactly one line of ancestors, only that line was put together by function calls.`
  ],
  analogy: `A laminating machine does not care what you feed it. A menu goes in, a waterproof menu comes out. A map goes in, a waterproof map comes out. Nobody had to print a special waterproof menu from scratch.`,
  diagram: `TaggedInvoice instance
   |
TaggedInvoice.prototype
   |
(class made by Taggable).prototype     addTag, tagList
   |
Invoice.prototype                      total`,
  wrongCode: `class Invoice {
  total = 120;
}
class Tags {
  tags: string[] = [];
}

class TaggedInvoice extends Invoice, Tags {}`,
  compilerError: `index.ts(8,38): error TS1174: Classes can only extend a single class.`,
  code: `type Constructor<T = object> = new (...args: any[]) => T;

function Taggable<Base extends Constructor>(BaseClass: Base) {
  return class Tagged extends BaseClass {
    private readonly tags = new Set<string>();
    addTag(tag: string): this {
      this.tags.add(tag.toLowerCase());
      return this;
    }
    tagList(): string {
      return [...this.tags].join(", ");
    }
  };
}

class Invoice {
  constructor(readonly number: string, readonly total: number) {}
}
class FloorPlan {
  constructor(readonly building: string) {}
}

const TaggedInvoice = Taggable(Invoice);
const TaggedPlan = Taggable(FloorPlan);

const invoice = new TaggedInvoice("2041", 120).addTag("Urgent").addTag("export");
console.log(invoice.number, invoice.tagList());
console.log(new TaggedPlan("Mill 3").addTag("fire exits").building);`,
  compilerResult: `No errors. The constructor parameters of Invoice and FloorPlan are still checked on the new classes.`,
  emittedJs: `function Taggable(BaseClass) {
    return class Tagged extends BaseClass {
        tags = new Set();
        addTag(tag) {
            this.tags.add(tag.toLowerCase());
            return this;
        }
        tagList() {
            return [...this.tags].join(", ");
        }
    };
}
class Invoice {
    number;
    total;
    constructor(number, total) {
        this.number = number;
        this.total = total;
    }
}
class FloorPlan {
    building;
    constructor(building) {
        this.building = building;
    }
}
const TaggedInvoice = Taggable(Invoice);
const TaggedPlan = Taggable(FloorPlan);
const invoice = new TaggedInvoice("2041", 120).addTag("Urgent").addTag("export");
console.log(invoice.number, invoice.tagList());
console.log(new TaggedPlan("Mill 3").addTag("fire exits").building);`,
  output: `2041 urgent, export
Mill 3`,
  note: `Look at the emitted code: the type Constructor vanished and the function stayed. A mixin is runtime code, only its typing is TypeScript.`,
  mistakes: [
    `Calling the mixin inside a loop or a constructor. Each call creates a new class. Apply it once at the top level and reuse the result.`,
    `Reaching for a mixin when only one class needs the behaviour. A method on that class is shorter.`
  ],
  edgeCases: [
    `Two calls with the same base give two different classes. An instance of one is not an instanceof the other.`
  ],
  subsections: [
    {
      heading: `1.1 Extending the result with your own class`,
      level: `beginner`,
      paragraphs: [
        `You can use the class that comes out directly, as above, or put a class declaration on top of it. The second form is more common in real projects. It gives you a proper name for types, a place for a constructor, and room for additional members.`,
        `After extends you may write the call itself. The parent is evaluated once, when the class declaration runs.`
      ],
      analogy: `You buy a plain jacket, have pockets sewn in, and then put your own name badge on it. In the staff room people call it by the name on the badge, not "jacket with pockets number two".`,
      code: `type ClassOf<T = object> = new (...args: any[]) => T;

function Bookmarkable<Base extends ClassOf>(BaseClass: Base) {
  return class Bookmarked extends BaseClass {
    private place = 0;
    bookmark(page: number): void {
      this.place = page;
    }
    resume(): string {
      return this.place === 0 ? "from the start" : \`from page \${this.place}\`;
    }
  };
}

class Manual {
  constructor(readonly device: string) {}
}

class ServiceManual extends Bookmarkable(Manual) {
  open(): string {
    return \`\${this.device} manual, \${this.resume()}\`;
  }
}

const manual: ServiceManual = new ServiceManual("Dishwasher");
console.log(manual.open());
manual.bookmark(31);
console.log(manual.open());`,
      compilerResult: `No errors.`,
      output: `Dishwasher manual, from the start
Dishwasher manual, from page 31`,
      note: `ServiceManual works as a type because it is a class declaration. A const holding a class, like TaggedInvoice before, is only a value, and using it as a type gives TS2749.`
    },
    {
      heading: `1.2 Getting a type from a class held in a const`,
      level: `intermediate`,
      paragraphs: [
        `If you do keep the class in a const, ask for its instance type. InstanceType takes a constructor type and returns what new would produce. Since the const is a value, you first turn it into a type with typeof.`,
        `The same trick describes "anything this mixin has been applied to": take the return type of the mixin function and then its instance type. That is how other functions can require the capability without knowing the base.`
      ],
      analogy: `The mould is not the cake. When somebody orders "one of what this mould makes", they mean the thing that comes out, and you have to say so.`,
      wrongCode: `type ClassOf<T = object> = new (...args: any[]) => T;

function Rated<Base extends ClassOf>(BaseClass: Base) {
  return class extends BaseClass {
    stars = 0;
  };
}

const RatedHotel = Rated(class Hotel {});
function best(hotel: RatedHotel): boolean {
  return hotel.stars === 5;
}`,
      compilerError: `index.ts(10,22): error TS2749: 'RatedHotel' refers to a value, but is being used as a type here. Did you mean 'typeof RatedHotel'?`,
      code: `type ClassOf<T = object> = new (...args: any[]) => T;

function Rated<Base extends ClassOf>(BaseClass: Base) {
  return class extends BaseClass {
    stars = 0;
  };
}

class Hostel {
  constructor(readonly town: string) {}
}
const RatedHostel = Rated(Hostel);

type RatedHostelInstance = InstanceType<typeof RatedHostel>;
type AnythingRated = InstanceType<ReturnType<typeof Rated>>;

function showStars(place: AnythingRated): string {
  return "*".repeat(place.stars) || "not rated";
}

const hostel: RatedHostelInstance = new RatedHostel("Bergen");
console.log(hostel.town, showStars(hostel));
hostel.stars = 4;
console.log(hostel.town, showStars(hostel));`,
      compilerResult: `No errors.`,
      output: `Bergen not rated
Bergen ****`,
      note: `For a mixin with a longer public surface, write an interface by hand and use that in signatures. Error messages become much easier to read.`
    }
  ]
};
