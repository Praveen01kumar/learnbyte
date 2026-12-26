import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `5. When containers are assignable to each other`,
  level: `advanced`,
  paragraphs: [
    `One question comes up with every generic container: if every Manual is a Document, is a Box<Manual> also a Box<Document>? It depends on what the class does with its parameter. The compiler compares the members and derives the answer. This property is called variance.`,
    `If the class only hands values out, the answer is yes. Whoever expects documents can live with manuals. If the class only takes values in through a function-typed property, the direction reverses: something that accepts all documents can be used where manuals are delivered. A class that does both as function properties fits only itself.`,
    `There is an exception that makes daily life easier and a little unsafe. Parameters of methods written in method syntax are compared leniently, in both directions. That is why Waitlist<Manual> can be passed as Waitlist<Document>, even though the receiver might then add a document that is no manual.`
  ],
  analogy: `A machine that dispenses apples can stand in for one that dispenses fruit. A juicer for any fruit can stand in for an apple juicer. Swap the two sentences around and somebody gets a pineapple in the wrong machine.`,
  wrongCode: `interface Paper {
  pages: number;
}
interface Manual extends Paper {
  product: string;
}

class Handler<Item> {
  constructor(readonly handle: (item: Item) => string) {}
}

const manuals = new Handler<Manual>((manual) => manual.product.toUpperCase());
const papers: Handler<Paper> = manuals;`,
  compilerError: `index.ts(13,7): error TS2322: Type 'Handler<Manual>' is not assignable to type 'Handler<Paper>'.
  Property 'product' is missing in type 'Paper' but required in type 'Manual'.`,
  code: `interface Paper {
  pages: number;
}
interface Manual extends Paper {
  product: string;
}

class Handler<Item> {
  constructor(readonly handle: (item: Item) => string) {}
}

const papers = new Handler<Paper>((paper) => \`\${paper.pages} pages\`);
const manuals: Handler<Manual> = papers;

console.log(manuals.handle({ pages: 48, product: "Kettle" }));`,
  compilerResult: `No errors.`,
  output: `48 pages`,
  note: `The wrong assignment would let someone pass a paper without a product into code that calls product.toUpperCase().`,
  mistakes: [
    `Fixing such an error with a cast. The compiler has just described a call that would crash.`,
    `Believing a class is safe because it compiles. With method syntax the lenient comparison lets the dangerous direction through.`
  ],
  edgeCases: [
    `Private fields take part in the comparison. Two instantiations of a class with a private Item[] are compared by that field too.`
  ],
  subsections: [
    {
      heading: `5.1 The lenient rule for methods, demonstrated`,
      level: `advanced`,
      paragraphs: [
        `The next pair shows the hole from the main text. In the first program both types line up according to the compiler, and a paper without a product lands in the pile of manuals. It fails when the pile is read.`,
        `Passing a read-only view solves it. If the function receives an interface that only gives values out, it cannot put anything in. As a bonus the signature says what the function is going to do.`
      ],
      analogy: `You let a neighbour into your wine cellar "to look at the bottles". If the door is wide open, he may also put his lemonade there. A window would have been enough for looking.`,
      wrongCode: `class Pile<Item> {
  readonly items: Item[] = [];
  put(item: Item): void {
    this.items.push(item);
  }
}

function addBlankSheet(pile: Pile<{ pages: number }>): void {
  pile.put({ pages: 1 });
}

const manuals = new Pile<{ pages: number; product: string }>();
addBlankSheet(manuals);
console.log(manuals.items[0].product.toUpperCase());`,
      compilerError: `No compiler error. At runtime:
TypeError: Cannot read properties of undefined (reading 'toUpperCase')`,
      code: `interface ReadablePile<Item> {
  readonly items: readonly Item[];
}

class Pile<Item> implements ReadablePile<Item> {
  readonly items: Item[] = [];
  put(item: Item): void {
    this.items.push(item);
  }
}

function countPages(pile: ReadablePile<{ pages: number }>): number {
  return pile.items.reduce((sum, item) => sum + item.pages, 0);
}

const manuals = new Pile<{ pages: number; product: string }>();
manuals.put({ pages: 48, product: "Kettle" });
manuals.put({ pages: 12, product: "Lamp" });
console.log(countPages(manuals));`,
      compilerResult: `No errors.`,
      output: `60`,
      note: `Arrays have the same hole. string[] is assignable to (string | number)[], and the receiver may push a number.`
    },
    {
      heading: `5.2 Taking a class as an argument`,
      level: `advanced`,
      paragraphs: [
        `Sometimes generic code has to create instances. Since type parameters are erased, new T() is impossible. Pass the class itself and describe it with a constructor type: new () => Item, or new (...args: Args) => Item if it needs arguments.`,
        `An object pool is a good example. It creates objects when none are free and reuses returned ones. The type argument follows from the class you pass in.`
      ],
      analogy: `"Bring me a new one" only works if you also say where the shop is.`,
      wrongCode: `class Pool<Item> {
  private readonly free: Item[] = [];
  take(): Item {
    return this.free.pop() ?? new Item();
  }
}`,
      compilerError: `index.ts(4,35): error TS2693: 'Item' only refers to a type, but is being used as a value here.`,
      code: `class Pool<Item> {
  private readonly free: Item[] = [];
  created = 0;

  constructor(private readonly Kind: new () => Item) {}

  take(): Item {
    const recycled = this.free.pop();
    if (recycled !== undefined) return recycled;
    this.created += 1;
    return new this.Kind();
  }

  giveBack(item: Item): void {
    this.free.push(item);
  }
}

class Trolley {
  parcels = 0;
}

const trolleys = new Pool(Trolley);
const first = trolleys.take();
first.parcels = 3;
trolleys.giveBack(first);

console.log(trolleys.take().parcels, trolleys.created);`,
      compilerResult: `No errors.`,
      output: `3 1`,
      note: `The recycled trolley still carries its three parcels. A real pool needs a reset step, which is a good reason for a function parameter reset: (item: Item) => void.`
    }
  ]
};
