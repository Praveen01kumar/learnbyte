import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `6. Larger assemblies: slots, trees and ownership`,
  level: `advanced`,
  paragraphs: [
    `Once parts contain parts, three new questions come up. Can a whole keep precise knowledge of the part it was given? How do you treat a group like a single item? And who cleans up when the whole is done?`,
    `The first is answered by generics. Give the whole a type parameter for the slot, and the exact type of the part survives. Without it, the slot's type is the interface and everything beyond it is forgotten.`,
    `Do not reach for the parameter by default. If the whole only ever uses the interface, a plain interface-typed field is easier to read, and lists of such wholes are easier to type. It earns its place when callers need the specific part back.`
  ],
  analogy: `A coat check that hands out numbered tags returns your own coat. One that only records "a coat" gives you something with sleeves.`,
  wrongCode: `interface Gauge {
  read(): number;
}
class WindGauge implements Gauge {
  read(): number {
    return 14;
  }
  direction(): string {
    return "NW";
  }
}

class Mast {
  constructor(readonly gauge: Gauge) {}
}

console.log(new Mast(new WindGauge()).gauge.direction());`,
  compilerError: `index.ts(17,45): error TS2339: Property 'direction' does not exist on type 'Gauge'.`,
  code: `interface Gauge {
  read(): number;
}
class WindGauge implements Gauge {
  read(): number {
    return 14;
  }
  direction(): string {
    return "NW";
  }
}

class Mast<Instrument extends Gauge> {
  constructor(readonly name: string, readonly gauge: Instrument) {}
  report(): string {
    return \`\${this.name}: \${this.gauge.read()}\`;
  }
}

const harbour = new Mast("harbour", new WindGauge());
const cellar = new Mast("cellar", { read: () => 3 });

console.log(harbour.report(), harbour.gauge.direction());
const masts: Mast<Gauge>[] = [harbour, cellar];
console.log(masts.map((mast) => mast.report()));`,
  compilerResult: `No errors.`,
  output: `harbour: 14 NW
[ 'harbour: 14', 'cellar: 3' ]`,
  note: `Mast<WindGauge> is assignable to Mast<Gauge> because the slot is only read. You keep precision where you need it and can still mix them in one list.`,
  mistakes: [
    `Adding a type parameter for every slot. Three parameters on a class turn each signature that mentions it into a puzzle.`,
    `Forgetting that parts can be shared. If two wholes hold the same part and one of them closes it, the other fails later.`
  ],
  edgeCases: [
    `Two parts that hold each other are fine for the garbage collector, but JSON.stringify throws on the cycle.`
  ],
  subsections: [
    {
      heading: `6.1 Treating a group like one item`,
      level: `advanced`,
      paragraphs: [
        `If a group of parts implements the same interface as a single part, groups can be nested without limit, and callers never ask which they have. The pattern is known as composite. It suits menus, folders, price bundles and nested rules.`,
        `The interface refers to itself through the group's list. TypeScript handles such recursive types without help.`
      ],
      analogy: `A parcel may contain items or smaller parcels. To know the weight you put it on the scale. You do not have to unpack it first.`,
      code: `interface Weighable {
  readonly label: string;
  grams(): number;
}

class Item implements Weighable {
  constructor(readonly label: string, private readonly weight: number) {}
  grams(): number {
    return this.weight;
  }
}

class Bundle implements Weighable {
  private readonly contents: Weighable[];
  constructor(readonly label: string, ...contents: Weighable[]) {
    this.contents = contents;
  }
  grams(): number {
    return this.contents.reduce((sum, part) => sum + part.grams(), 50);
  }
}

const picnic = new Bundle(
  "picnic",
  new Item("blanket", 900),
  new Bundle("cutlery", new Item("forks", 120), new Item("knives", 160)),
);
for (const thing of [picnic, new Item("apple", 180)]) console.log(thing.label, thing.grams());`,
      compilerResult: `No errors.`,
      output: `picnic 1280
apple 180`,
      note: `Each bundle adds 50 grams for its own box, at every level. Rules that belong to the group sit in the group class only.`
    },
    {
      heading: `6.2 Who closes the parts`,
      level: `advanced`,
      paragraphs: [
        `Timers, connections and files need to be released. A simple rule prevents most trouble: whoever creates a part disposes of it. If a whole builds its own connection, it closes it. If the connection came in through the constructor, the caller does.`,
        `Write the cleanup in the reverse order of creation, because later parts may depend on earlier ones. TypeScript 5.2 added a using declaration for this purpose. It is newer than this site's compiler, so treat it as course only, not usable in this site's code.`
      ],
      analogy: `The last one to arrive at the campsite leaves first, because the tent is standing on top of the groundsheet and not the other way round.`,
      wrongCode: `interface Closable {
  close(): void;
}

class ExportSession {
  private readonly parts: Closable[] = [];
  own(part: Closable): void {
    this.parts.push(part);
  }
}

new ExportSession().own({ stop: () => console.log("stopped") });`,
      compilerError: `index.ts(12,27): error TS2345: Argument of type '{ stop: () => void; }' is not assignable to parameter of type 'Closable'.
  Object literal may only specify known properties, and 'stop' does not exist in type 'Closable'.`,
      code: `interface Closable {
  close(): void;
}

class ExportSession implements Closable {
  private readonly owned: Closable[] = [];
  own<Part extends Closable>(part: Part): Part {
    this.owned.push(part);
    return part;
  }
  close(): void {
    for (const part of this.owned.reverse()) part.close();
    this.owned.length = 0;
  }
}

const openPart = (name: string) => ({
  name,
  close: () => console.log(\`closed \${name}\`),
});

const session = new ExportSession();
const file = session.own(openPart("file"));
session.own(openPart("compressor"));
console.log(\`writing through \${file.name}\`);
session.close();
session.close();`,
      compilerResult: `No errors.`,
      output: `writing through file
closed compressor
closed file`,
      note: `The second close prints nothing. Making cleanup safe to call twice saves you from tracking whether somebody already did it.`
    }
  ]
};
