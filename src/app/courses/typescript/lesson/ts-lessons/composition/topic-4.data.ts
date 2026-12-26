import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `4. Assembling plain objects and closures`,
  level: `intermediate`,
  paragraphs: [
    `Classes are one way to compose, and often not the shortest. An object literal can be assembled from several others with spread, and the type follows: the compiler works out the combined shape property by property.`,
    `Consider how a type and a value go together here. On the type side you join shapes with an intersection, written A & B. On the value side you copy properties with spread or Object.assign. The intersection promises that both sets of members exist. The spread has to deliver them, and the compiler compares the two.`,
    `Spread copies own enumerable properties, one level deep. Nested objects are shared between the copies, and methods that live on a class prototype are not copied at all. Most surprises with this style come from those two facts.`
  ],
  analogy: `Two colleagues empty their folders into one binder. Loose sheets move over nicely. A note saying "see the poster on my wall" is still only a note, and the poster stays where it hangs.`,
  wrongCode: `interface Identified {
  id: string;
}
interface Priced {
  cents: number;
}
type CatalogueEntry = Identified & Priced & { title: string };

const base: Identified = { id: "bk-77" };
const entry: CatalogueEntry = { ...base, title: "Field Guide to Moss" };`,
  compilerError: `index.ts(10,7): error TS2322: Type '{ title: string; id: string; }' is not assignable to type 'CatalogueEntry'.
  Property 'cents' is missing in type '{ title: string; id: string; }' but required in type 'Priced'.`,
  code: `interface Identified {
  id: string;
}
interface Priced {
  cents: number;
}
type CatalogueEntry = Identified & Priced & { title: string };

function withPrice<T extends object>(item: T, cents: number): T & Priced {
  return { ...item, cents };
}

const base: Identified = { id: "bk-77" };
const titled = { ...base, title: "Field Guide to Moss" };
const entry: CatalogueEntry = withPrice(titled, 1850);

console.log(entry);
console.log(Object.keys(base));`,
  compilerResult: `No errors. The generic withPrice keeps every property of its argument, so title is still known on the result.`,
  output: `{ id: 'bk-77', title: 'Field Guide to Moss', cents: 1850 }
[ 'id' ]`,
  note: `The original base object is unchanged. Each step makes a new object, which makes these helpers safe to reuse.`,
  mistakes: [
    `Spreading a class instance and expecting its methods to come along. Only its own fields are copied.`,
    `Assuming that spread clones deeply. Changing copy.address.city changes the original, too.`
  ],
  edgeCases: [
    `Repeated spreading in a loop copies everything each time. Building an object of n properties that way takes time in proportion to n squared, so mutate a local object there.`
  ],
  subsections: [
    {
      heading: `4.1 When two parts share a property name`,
      level: `intermediate`,
      paragraphs: [
        `With spread, the last one wins. The compiler knows this and gives the result the type of the later property. If both have the same type, nothing warns you and a value is quietly replaced.`,
        `An intersection behaves differently. If the two sides disagree about a property type, the property becomes an impossible combination, never in the case of string & number, and no value fits.`
      ],
      analogy: `Two people write "Room 4" in the same diary slot. The later ink covers the earlier. A strict secretary would refuse the page instead.`,
      wrongCode: `interface ShelfPart {
  code: string;
}
interface BinPart {
  code: number;
}

const label: ShelfPart & BinPart = { code: "A-4" };`,
      compilerError: `index.ts(8,38): error TS2322: Type 'string' is not assignable to type 'never'.`,
      code: `const siteDefaults = { theme: "light", pageSize: 20 };
const savedChoice = { pageSize: 50 };

const merged = { ...siteDefaults, ...savedChoice };
const reversed = { ...savedChoice, ...siteDefaults };

console.log(merged.pageSize, reversed.pageSize);

const shelf = { code: "A-4" };
const bin = { code: 17 };
const combined = { shelf, bin };
console.log(combined.shelf.code, combined.bin.code);`,
      compilerResult: `No errors.`,
      output: `50 20
A-4 17`,
      note: `When names collide, nest instead of merging. combined.shelf.code says where the value came from and cannot be overwritten.`
    },
    {
      heading: `4.2 Capabilities as closures`,
      level: `advanced`,
      paragraphs: [
        `A capability is a small factory function that returns an object with a few related methods. Its state sits in local variables that the methods close over. To build an object you call several of these and spread the results together.`,
        `Closures avoid two well-known traps. There is no this, so the methods survive spreading and being passed around as callbacks. And the state is private in the strictest sense, because no property holds it.`
      ],
      analogy: `A tool belt starts empty. You clip on a torch and a tape measure. Each tool keeps its own battery or spring, and the belt does not need to know about either.`,
      code: `function countable(start = 0) {
  let count = start;
  return {
    increase: (by = 1): number => (count += by),
    current: (): number => count,
  };
}

function nameable(initial: string) {
  let label = initial;
  return {
    rename: (next: string): void => {
      label = next;
    },
    label: (): string => label,
  };
}

function createTally(name: string) {
  return { ...nameable(name), ...countable() };
}

type Tally = ReturnType<typeof createTally>;

const votes: Tally = createTally("Venue vote");
const { increase } = votes;
increase();
increase(4);
votes.rename("Venue vote, round 2");
console.log(votes.label(), votes.current());`,
      compilerResult: `No errors.`,
      output: `Venue vote, round 2 5`,
      note: `Every call creates new function objects. For a handful of long-lived objects that is irrelevant. For a hundred thousand small records, a class that shares methods on its prototype uses less memory.`
    }
  ]
};
