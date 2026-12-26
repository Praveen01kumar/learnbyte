import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `2. How Partial is built as a mapped type`,
  level: `intermediate`,
  paragraphs: [
    `Here is the full definition, under a name of our own: type MyPartial<T> = { [K in keyof T]?: T[K] }. The one in the standard library is the same line with P as the loop variable. There is no compiler trick behind it.`,
    `Read it from the inside. keyof T produces the property names as a union. K in keyof T walks through that union one name at a time and creates a property for each. T[K] looks up which type the property had in the original. The question mark after the bracket makes the new property optional.`,
    `A type written this way is a mapped type. It runs inside the checker, as part of working out types, and leaves nothing in the JavaScript output. Object.keys(...).map(...) is a fair mental picture, as long as you remember that no object is involved.`
  ],
  analogy: `A stencil machine takes any door sign and punches the same letters out of lighter material. It does not know what the sign says. It only follows the outline.`,
  diagram: `type MyPartial<T> = { [K in keyof T]?: T[K] }
                       |      |     |   |
                       |      |     |   +-- the type that property had
                       |      |     +------ make it optional
                       |      +------------ all property names of T
                       +------------------- the current name`,
  wrongCode: `type MyPartial<T> = { [K in keyof T]?: T[K] };

interface Seedling {
  species: string;
  heightCm: number;
}

const note: MyPartial<Seedling> = { hieghtCm: 12 };`,
  compilerError: `index.ts(8,37): error TS2322: Type '{ hieghtCm: number; }' is not assignable to type 'MyPartial<Seedling>'.
  Object literal may only specify known properties, but 'hieghtCm' does not exist in type 'MyPartial<Seedling>'. Did you mean to write 'heightCm'?`,
  code: `type MyPartial<T> = { [K in keyof T]?: T[K] };

interface Seedling {
  species: string;
  heightCm: number;
}

const byHand: MyPartial<Seedling> = { heightCm: 12 };
const builtIn: Partial<Seedling> = byHand;
const backAgain: MyPartial<Seedling> = builtIn;

console.log(backAgain);`,
  compilerResult: `No errors. The home-made type and the built-in one accept each other in both directions.`,
  output: `{ heightCm: 12 }`,
  note: `Use the built-in in real code. Everybody recognises it, and a private copy only raises the question of what is different about it.`,
  mistakes: [
    `Writing K in T instead of K in keyof T. The part after in must be a union of names, not the object type itself.`,
    `Trying to put a mapped type between the braces of an interface. Mapped types belong in type aliases.`
  ],
  edgeCases: [
    `The mapping has no runtime cost of any kind. Annotating a value as Partial does not remove properties, copy the object or fill in defaults.`
  ],
  subsections: [
    {
      heading: `2.1 T[K] carries each value type along`,
      level: `intermediate`,
      paragraphs: [
        `The expression T[K] is an indexed access type. For K equal to "ship" it means "the type found under ship in T". Replace it by one fixed type and the result becomes a set of flags or labels instead of a copy.`,
        `Beginners sometimes write T[keyof T] here. That is a union of all the value types, so any property would accept any of them. It compiles, and it is far too loose.`
      ],
      analogy: `Copying a key cabinet means hanging each key on its own hook. Throwing all keys in one bowl also copies them, but now any key might be offered for any door.`,
      wrongCode: `interface Voyage {
  ship: string;
  containers: number;
}

type Loose = { [K in keyof Voyage]?: Voyage[keyof Voyage] };
type Exact = { [K in keyof Voyage]?: Voyage[K] };

const slipsThrough: Loose = { containers: "lots" };
const caught: Exact = { containers: "lots" };`,
      compilerError: `index.ts(10,25): error TS2322: Type 'string' is not assignable to type 'number'.`,
      code: `interface Voyage {
  ship: string;
  containers: number;
}

type Exact = { [K in keyof Voyage]?: Voyage[K] };
type Touched = { [K in keyof Voyage]?: boolean };

const update: Exact = { containers: 1800 };
const touched: Touched = { containers: update.containers !== undefined };

console.log(update.containers?.toFixed(1), touched);`,
      compilerResult: `No errors.`,
      output: `1800.0 { containers: true }`,
      note: `Look at which line the wrong example reports. Only caught is flagged. The Loose version swallowed the text without a word.`
    },
    {
      heading: `2.2 Why readonly survives the mapping`,
      level: `intermediate`,
      paragraphs: [
        `Our definition never mentions readonly, yet a readonly property stays readonly in the partial version. That is because the mapping runs over keyof T. TypeScript then knows which original property each new one came from, and starts from its modifiers. Such a mapping is called homomorphic, which roughly means "same structure".`,
        `Map over a bare union of names and there is no original to look at, so the markers are gone. When a home-made helper drops readonly by surprise, this is usually the reason.`
      ],
      analogy: `Photocopying a contract preserves the stamps and the signature. Typing the same clauses on a blank page gives you the text and nothing else.`,
      wrongCode: `interface Passport {
  readonly documentNumber: string;
  surname: string;
}

const renewal: Partial<Passport> = { documentNumber: "P-204", surname: "Oduya" };
renewal.surname = "Oduya-Berg";
renewal.documentNumber = "P-999";`,
      compilerError: `index.ts(8,9): error TS2540: Cannot assign to 'documentNumber' because it is a read-only property.`,
      code: `interface Passport {
  readonly documentNumber: string;
  surname: string;
}

type Unlinked = { [K in "documentNumber" | "surname"]?: Passport[K] };

const unlinked: Unlinked = { documentNumber: "P-204" };
unlinked.documentNumber = "P-999";

const linked: Partial<Passport> = { documentNumber: "P-204" };
const reissued: Partial<Passport> = { ...linked, documentNumber: "P-205" };
console.log(unlinked.documentNumber, reissued.documentNumber);`,
      compilerResult: `No errors.`,
      output: `P-999 P-205`,
      note: `A readonly property blocks assignment through that type. Building a new object with another value is still allowed, and normally that is what you want.`
    },
    {
      heading: `2.3 Partial of an array or a tuple`,
      level: `advanced`,
      paragraphs: [
        `Give Partial an array and you do not get an object with an optional length and an optional push. TypeScript maps the element type instead, so Partial<number[]> is an array whose elements may be undefined. A tuple becomes a tuple with optional positions. A primitive such as string comes back unchanged.`,
        `These rules look like trivia until you write a recursive helper. Then they are what makes leaf values work without special handling.`
      ],
      analogy: `Asking a bakery for "the same order, any item may be missing" leaves you with an order. You would be puzzled to receive a description of the paper bag.`,
      wrongCode: `const readings: Partial<number[]> = [21, undefined, 19];
const total: number = readings.reduce((sum, value) => sum + value, 0);`,
      compilerError: `index.ts(2,7): error TS2322: Type 'number | undefined' is not assignable to type 'number'.
  Type 'undefined' is not assignable to type 'number'.
index.ts(2,55): error TS18048: 'sum' is possibly 'undefined'.
index.ts(2,61): error TS18048: 'value' is possibly 'undefined'.`,
      code: `type GridRef = [column: string, row: number];

const wholeColumn: Partial<GridRef> = ["C"];
const nothing: Partial<GridRef> = [];
const plainText: Partial<string> = "still a string";
const readings: Partial<number[]> = [21, undefined, 19];

console.log(wholeColumn.length, nothing.length);
console.log(plainText.toUpperCase());
console.log(readings.map((value) => value ?? 0));`,
      compilerResult: `No errors.`,
      output: `1 0
STILL A STRING
[ 21, 0, 19 ]`,
      note: `If a Partial of a list appears in your code, check what you meant. Usually it was a list of partial items, which is Partial<Item>[].`
    }
  ]
};
