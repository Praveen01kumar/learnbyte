import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `6. Variance: when frames are interchangeable`,
  level: `advanced`,
  paragraphs: [
    `Suppose a Cabin with a sauna is a special Cabin. Is a frame around sauna cabins also acceptable as a frame around cabins? This depends on how the frame uses its parameter. If it delivers the content, yes. If it consumes it, the relation is reversed. If it does both, the two are not interchangeable.`,
    `The technical terms are covariant, contravariant and invariant. TypeScript determines them itself from the members, and usually you never think about it. Since 4.7 you can write them down: out for a parameter that only comes out, in for one that only goes in, and in out for both.`,
    `The annotations do not change what a type can do. They document an intention, and the compiler checks that the structure is consistent with it. For large recursive types they can also save the compiler work, because it does not have to calculate the variance.`
  ],
  analogy: `Whoever needs a source of drinking water is happy with a source of mineral water. Whoever needs a drain for waste water is not helped by a drain for mineral water only. Source and drain point in opposite directions.`,
  wrongCode: `interface Cabin {
  beds: number;
}
interface SaunaCabin extends Cabin {
  maxCelsius: number;
}

interface Inspector<in Subject> {
  inspect(subject: Subject): string;
}

const saunaExpert: Inspector<SaunaCabin> = { inspect: (cabin) => \`heats to \${cabin.maxCelsius.toFixed(0)}\` };
const allRound: Inspector<Cabin> = saunaExpert;`,
  compilerError: `index.ts(13,7): error TS2322: Type 'Inspector<SaunaCabin>' is not assignable to type 'Inspector<Cabin>'.
  Property 'maxCelsius' is missing in type 'Cabin' but required in type 'SaunaCabin'.`,
  code: `interface Cabin {
  beds: number;
}
interface SaunaCabin extends Cabin {
  maxCelsius: number;
}

interface Source<out Item> {
  next(): Item;
}
interface Inspector<in Subject> {
  inspect(subject: Subject): string;
}

const saunas: Source<SaunaCabin> = { next: () => ({ beds: 2, maxCelsius: 90 }) };
const cabins: Source<Cabin> = saunas;
const bedCounter: Inspector<Cabin> = { inspect: (cabin) => \`\${cabin.beds} beds\` };
const saunaCheck: Inspector<SaunaCabin> = bedCounter;

console.log(cabins.next().beds);
console.log(saunaCheck.inspect(saunas.next()));`,
  compilerResult: `No errors.`,
  output: `2
2 beds`,
  note: `Without the word in, the wrong assignment would compile, since inspect is written as a method and methods are compared leniently. Here the annotation makes the check stricter.`,
  mistakes: [
    `Placing out on every type parameter because it looks tidy. Without a reason it is only noise.`,
    `Regarding variance as an academic topic and then casting when an assignment is refused. The refusal describes a real call that would fail.`
  ],
  edgeCases: [
    `Mutable properties are treated as covariant, for practical reasons. Frame<SaunaCabin> is assignable to Frame<Cabin>, even though one could then write an ordinary cabin into it.`
  ],
  subsections: [
    {
      heading: `6.1 When the annotation contradicts the shape`,
      level: `advanced`,
      paragraphs: [
        `The compiler does not believe you blindly. If you write out and the parameter occurs in the argument of a function property, you get TS2636 at the declaration. That is the actual value of the annotation: whoever later adds a member that changes the direction finds out at once, and not three modules away.`,
        `It does accept a stricter annotation than necessary. in out on a type that only delivers is allowed and prevents assignments that would have been possible.`
      ],
      analogy: `On the door it says "exit only". If someone installs a doorbell on the outside, the inspector will ask which of the two is meant.`,
      wrongCode: `interface Feed<out Item> {
  latest: Item;
  subscribe: (listener: (item: Item) => void) => void;
  publish: (item: Item) => void;
}`,
      compilerError: `index.ts(1,16): error TS2636: Type 'Feed<sub-Item>' is not assignable to type 'Feed<super-Item>' as implied by variance annotation.
  Types of property 'publish' are incompatible.
    Type '(item: sub-Item) => void' is not assignable to type '(item: super-Item) => void'.
      Types of parameters 'item' and 'item' are incompatible.
        Type 'super-Item' is not assignable to type 'sub-Item'.`,
      code: `interface Feed<out Item> {
  latest: Item;
  subscribe: (listener: (item: Item) => void) => void;
}
interface Publisher<in Item> {
  publish: (item: Item) => void;
}

function createChannel<Item>(first: Item): Feed<Item> & Publisher<Item> {
  const listeners: ((item: Item) => void)[] = [];
  const channel = {
    latest: first,
    subscribe: (listener: (item: Item) => void) => void listeners.push(listener),
    publish: (item: Item) => {
      channel.latest = item;
      listeners.forEach((listener) => listener(item));
    },
  };
  return channel;
}

const news = createChannel("gate opens at 8");
const readers: Feed<string | number> = news;
readers.subscribe((item) => console.log("new:", item));
news.publish("storm warning");
console.log(readers.latest);`,
      compilerResult: `No errors.`,
      output: `new: storm warning
storm warning`,
      note: `subscribe is allowed in Feed, although Item is in a parameter there. It is in the parameter of a parameter, and reversing twice leads back to the original direction.`
    },
    {
      heading: `6.2 Invariant frames for editable data`,
      level: `advanced`,
      paragraphs: [
        `For a cell that is read and written, only the exact type is safe. The structure alone does not enforce this, because properties are compared covariantly. With in out you get the strict comparison.`,
        `This is a good choice for state containers handed around between modules. The price is that callers with a narrower type have to convert explicitly.`
      ],
      analogy: `A shared notebook for "bird sightings" should not be handed to somebody who believes it is for "animal sightings". Reading would be fine. After the first entry about a hedgehog it no longer is.`,
      wrongCode: `interface Editable<in out Value> {
  current: Value;
}

function clear(cell: Editable<string | null>): void {
  cell.current = null;
}

const siteName: Editable<string> = { current: "Lakeside" };
clear(siteName);`,
      compilerError: `index.ts(10,7): error TS2345: Argument of type 'Editable<string>' is not assignable to parameter of type 'Editable<string | null>'.
  Type 'string | null' is not assignable to type 'string'.
    Type 'null' is not assignable to type 'string'.`,
      code: `interface Editable<in out Value> {
  current: Value;
}
interface Viewable<out Value> {
  readonly current: Value;
}

function describeCell(cell: Viewable<string | null>): string {
  return cell.current ?? "(empty)";
}
function clear(cell: Editable<string | null>): void {
  cell.current = null;
}

const siteName: Editable<string> = { current: "Lakeside" };
const notice: Editable<string | null> = { current: "Pool closed" };
clear(notice);

console.log(describeCell(siteName), describeCell(notice));`,
      compilerResult: `No errors.`,
      output: `Lakeside (empty)`,
      note: `For functions that only read, offer a second, read-only frame. Then invariance hurts only those who really want to write.`
    }
  ]
};
