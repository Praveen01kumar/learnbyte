import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `2. What only a type alias can name`,
  level: `beginner`,
  paragraphs: [
    `An interface always describes an object-like type with members. As soon as the thing you want to name is something else, you need an alias. That covers primitives, unions, tuples, function types in arrow notation and everything computed from other types.`,
    `In real programs this is not an exotic category. The status of an order is a union of strings. The result of a request is a union of two shapes. A coordinate or a table row may be a tuple. A codebase that uses interfaces for its objects will still contain plenty of aliases for these.`,
    `The syntax tells you which side you are on. If the right-hand side is not a single pair of braces, it has to be an alias.`
  ],
  analogy: `A form for registering vehicles has fields for wheels and an engine. For a declaration such as "either cash or card" no amount of vehicle form will help; you need a blank sheet.`,
  wrongCode: `interface DeliveryState = "packed" | "on the road" | "delivered";`,
  compilerError: `index.ts(1,25): error TS1005: '{' expected.
index.ts(1,27): error TS2362: The left-hand side of an arithmetic operation must be of type 'any', 'number', 'bigint' or an enum type.
index.ts(1,38): error TS2363: The right-hand side of an arithmetic operation must be of type 'any', 'number', 'bigint' or an enum type.
index.ts(1,54): error TS2363: The right-hand side of an arithmetic operation must be of type 'any', 'number', 'bigint' or an enum type.`,
  code: `type DeliveryState = "packed" | "on the road" | "delivered";
type Leg = [from: string, to: string, km: number];
type Pricing = (km: number) => number;

const states: DeliveryState[] = ["packed", "on the road"];
const route: Leg[] = [["Lyon", "Turin", 310], ["Turin", "Milan", 145]];
const perKm: Pricing = (km) => km * 0.8;

const km = route.reduce((sum, [, , distance]) => sum + distance, 0);
console.log(states.at(-1), km, perKm(km));`,
  compilerResult: `No errors.`,
  output: `on the road 455 364`,
  note: `A parse error such as TS1005 on an interface line means the grammar itself has no room for what you wrote. No option will change that; switch the keyword.`,
  mistakes: [
    `Wrapping a union into an interface with one property, just to be able to use the interface keyword. Every reader now has to unwrap it.`,
    `Listing the values in a comment next to status: string. A literal union says the same thing and is checked.`
  ],
  edgeCases: [
    `Function types can be written as an interface with a call signature. Legal, but for a function without extra properties the arrow alias is shorter and more familiar.`
  ],
  subsections: [
    {
      heading: `2.1 Unions of object shapes`,
      level: `intermediate`,
      paragraphs: [
        `The strongest reason for aliases in daily work is the union of objects. A search either found something or it did not. A payment is by card or by invoice. Each alternative can be an interface; the choice between them needs an alias.`,
        `This division of labour is worth adopting as a habit. Interfaces describe the variants, one alias names the set. Error messages then mention the variant by name, and adding one means a new interface and one more line in the union.`
      ],
      analogy: `The menu says "soup or salad". The soup has its own recipe card and so has the salad. The word "or" stands on the menu and on neither card.`,
      wrongCode: `interface Found {
  outcome: "found";
  shelf: string;
}
interface Missing {
  outcome: "missing";
  lastSeen: string;
}
interface SearchResult extends Found, Missing {}`,
      compilerError: `index.ts(9,11): error TS2320: Interface 'SearchResult' cannot simultaneously extend types 'Found' and 'Missing'.
  Named property 'outcome' of types 'Found' and 'Missing' are not identical.`,
      code: `interface Found {
  outcome: "found";
  shelf: string;
}
interface Missing {
  outcome: "missing";
  lastSeen: string;
}
type SearchResult = Found | Missing;

function tellVisitor(result: SearchResult): string {
  return result.outcome === "found"
    ? \`Look on shelf \${result.shelf}\`
    : \`Not here, last seen in \${result.lastSeen}\`;
}

console.log(tellVisitor({ outcome: "found", shelf: "K3" }));
console.log(tellVisitor({ outcome: "missing", lastSeen: "2019" }));`,
      compilerResult: `No errors.`,
      output: `Look on shelf K3
Not here, last seen in 2019`,
      note: `Extending both variants means "is both at once", which is the opposite of a choice. The compiler notices here because the outcome literals collide.`
    },
    {
      heading: `2.2 Types computed from other types`,
      level: `advanced`,
      paragraphs: [
        `Mapped types, conditional types, keyof, typeof and indexed access all produce a type as the result of an expression. An alias can name the result. An interface has no place to put an expression, because its body is a fixed list of members.`,
        `You can sometimes sneak a computed type in through the extends clause, as long as the result has statically known members. That works for Pick<Song, "title">. It fails for a type that is still waiting for its parameter.`
      ],
      analogy: `A photograph can go into an album as it is. "Whatever the photograph would look like in black and white" has to be printed before you can glue it in.`,
      wrongCode: `interface Song {
  title: string;
  bpm: number;
}

interface SongLabels {
  [Key in keyof Song]: string;
}`,
      compilerError: `index.ts(7,3): error TS7008: Member '[Key in keyof' implicitly has an 'any' type.
index.ts(7,17): error TS1005: ']' expected.
index.ts(7,17): error TS2693: 'Song' only refers to a type, but is being used as a value here.
index.ts(7,21): error TS1128: Declaration or statement expected.
index.ts(7,22): error TS1128: Declaration or statement expected.
index.ts(7,24): error TS2693: 'string' only refers to a type, but is being used as a value here.
index.ts(8,1): error TS1128: Declaration or statement expected.`,
      code: `interface Song {
  title: string;
  bpm: number;
}

type SongLabels = { [Key in keyof Song]: string };
type SongField = keyof Song;

const labels: SongLabels = { title: "Title", bpm: "Tempo" };

function row(song: Song, field: SongField): string {
  return \`\${labels[field]}: \${song[field]}\`;
}

const waltz: Song = { title: "Snow Waltz", bpm: 90 };
console.log(row(waltz, "title"));
console.log(row(waltz, "bpm"));`,
      compilerResult: `No errors.`,
      output: `Title: Snow Waltz
Tempo: 90`,
      note: `Notice that the source type is an interface and the derived types are aliases. The two are meant to be combined, and nobody has to pick a side for the whole project.`
    }
  ]
};
