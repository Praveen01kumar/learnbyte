import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `4. Inheritance: a promise to stand in for the parent`,
  level: `intermediate`,
  paragraphs: [
    `With extends a class takes over the members of another and may add or replace some. Most tutorials sell it as a way to reuse code. The more useful view is that it is a promise: every piece of code written for the parent will work with the child.`,
    `At runtime extends links two prototypes. The engine looks for a method on the object, then on its class, then on the parent, so a replacement in the subclass is found first. The checker guards the visible half of the promise. If an overriding method has an incompatible signature, you get TS2416.`,
    `The other half, behaviour, is yours. No compiler knows that callers rely on a list growing after add.`
  ],
  analogy: `A substitute teacher takes over a class for a week. The timetable, the room and the bell stay the same, and pupils know what to do. A substitute who only speaks to left-handed pupils has the right badge and is no substitute.`,
  wrongCode: `class Ticket {
  constructor(readonly route: string) {}

  price(distanceKm: number): number {
    return 2 + distanceKm * 0.1;
  }
}

class SeasonTicket extends Ticket {
  price(month: string): number {
    return month === "July" ? 40 : 60;
  }
}`,
  compilerError: `index.ts(10,3): error TS2416: Property 'price' in type 'SeasonTicket' is not assignable to the same property in base type 'Ticket'.
  Type '(month: string) => number' is not assignable to type '(distanceKm: number) => number'.
    Types of parameters 'month' and 'distanceKm' are incompatible.
      Type 'number' is not assignable to type 'string'.`,
  code: `class Ticket {
  constructor(readonly route: string) {}

  price(distanceKm: number): number {
    return 2 + distanceKm * 0.1;
  }
}

class SeniorTicket extends Ticket {
  override price(distanceKm: number): number {
    return super.price(distanceKm) / 2;
  }
}

function quote(ticket: Ticket, distanceKm: number): string {
  return \`\${ticket.route}: \${ticket.price(distanceKm).toFixed(2)}\`;
}

console.log(quote(new Ticket("Bergen-Voss"), 100));
console.log(quote(new SeniorTicket("Bergen-Voss"), 100));`,
  compilerResult: `No errors.`,
  output: `Bergen-Voss: 12.00
Bergen-Voss: 6.00`,
  note: `quote was written for Ticket and never mentions SeniorTicket. If you cannot write such a function, you probably do not need the parent class.`,
  mistakes: [
    `Extending a class to borrow one helper method. The subclass also inherits everything else and promises to be a kind of the parent.`,
    `Building the tree first and looking for uses later. Trees designed on a whiteboard rarely match the second requirement.`
  ],
  edgeCases: [
    `A class can extend only one class. A second dimension of variation needs another technique.`
  ],
  subsections: [
    {
      heading: `4.1 A subclass that breaks the promise`,
      level: `intermediate`,
      paragraphs: [
        `The classic warning sign is a subclass that must disable something, usually with a method that throws. The signature fits, so the compiler accepts it. Callers who trusted the parent type get an exception in production.`,
        `The repair is to look at what the callers need. Here some only read titles and others add songs. Splitting those two needs apart removes the lie, and passing a locked playlist to code that adds songs becomes a compile error.`
      ],
      analogy: `A vending machine with a taped-over coin slot still looks like a vending machine from across the hall. People keep walking up to it with coins.`,
      wrongCode: `class Playlist {
  protected songs: string[] = [];
  add(song: string): void {
    this.songs.push(song);
  }
}

class LockedPlaylist extends Playlist {
  override add(song: string): void {
    throw new Error(\`cannot add \${song}: playlist is locked\`);
  }
}

function addFavourite(target: Playlist): void {
  target.add("Northern Lights");
}

addFavourite(new LockedPlaylist());`,
      compilerError: `No compiler error. At runtime:
Error: cannot add Northern Lights: playlist is locked`,
      code: `interface SongSource {
  titles(): readonly string[];
}

class EditablePlaylist implements SongSource {
  private songs: string[] = [];
  add(song: string): this {
    this.songs.push(song);
    return this;
  }
  titles(): readonly string[] {
    return this.songs;
  }
}

class PublishedPlaylist implements SongSource {
  constructor(private readonly tracks: readonly string[]) {}
  titles(): readonly string[] {
    return this.tracks;
  }
}

const draft = new EditablePlaylist().add("Northern Lights").add("Fjord");
const published = new PublishedPlaylist([...draft.titles()]);
const sources: SongSource[] = [draft, published];
console.log(sources.map((source) => source.titles().length));`,
      compilerResult: `No errors.`,
      output: `[ 2, 2 ]`,
      note: `Whenever you type throw new Error("not supported") inside an override, stop and reconsider the parent.`
    },
    {
      heading: `4.2 Two dimensions call for parts, not subclasses`,
      level: `advanced`,
      paragraphs: [
        `You have reports as CSV and as lines of text, then somebody wants each with and without masked digits. With inheritance that is four classes for two decisions, and a third decision makes eight. A subclass freezes the combination at the moment you write it.`,
        `Composition keeps the decisions apart. The report has a format and has a protection, both passed in when the object is created. The composition lessons work this out in detail, but the rule of thumb fits here: use extends for "is a", a field for "has a", and when both sound right take the field.`
      ],
      analogy: `A camera body accepts different lenses. Nobody buys a second camera to photograph birds, they change the front part and keep the rest.`,
      wrongCode: `type Formatter = (rows: string[]) => string;

class Report {
  constructor(private readonly format: Formatter) {}
  build(rows: string[]): string {
    return this.format(rows);
  }
}

const report = new Report((rows: string[]) => rows.length);`,
      compilerError: `index.ts(10,27): error TS2345: Argument of type '(rows: string[]) => number' is not assignable to parameter of type 'Formatter'.
  Type 'number' is not assignable to type 'string'.`,
      code: `type Formatter = (rows: readonly string[]) => string;
type Protector = (text: string) => string;

const asCsv: Formatter = (rows) => rows.join(",");
const asLines: Formatter = (rows) => rows.join(" | ");
const plain: Protector = (text) => text;
const masked: Protector = (text) => text.replace(/\\d/g, "#");

class Report {
  constructor(
    private readonly format: Formatter,
    private readonly protect: Protector,
  ) {}

  build(rows: readonly string[]): string {
    return this.protect(this.format(rows));
  }
}

const rows = ["Ada 1200", "Bo 950"];
console.log(new Report(asCsv, plain).build(rows));
console.log(new Report(asLines, masked).build(rows));`,
      compilerResult: `No errors.`,
      output: `Ada 1200,Bo 950
Ada #### | Bo ###`,
      note: `Four combinations came from four small functions and one class. A third format adds one function, not two more classes.`
    }
  ]
};
