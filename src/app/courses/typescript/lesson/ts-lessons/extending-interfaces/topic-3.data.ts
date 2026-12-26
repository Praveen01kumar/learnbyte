import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `3. Extending several interfaces at once`,
  level: `intermediate`,
  paragraphs: [
    `An interface may list any number of parents after extends, separated by commas. The result has all their members. Unlike with classes, where multiple inheritance is not available, there is no question of whose code runs, because there is no code.`,
    `This is the feature that makes small interfaces practical. You define a handful of traits, such as having an id, having timestamps or being archivable, and assemble your entities from them. Each trait can also be used alone as a parameter type, so a helper that sorts by date asks for the timestamps and nothing else.`,
    `The order of the parents makes no difference to the resulting members. If two of them disagree about a member, the compiler does not pick a winner. You have to.`
  ],
  analogy: `Ordering a sandwich by ticking boxes: rye bread, cheese, pickles. The kitchen combines them, and the order of your ticks does not change what lands on the plate.`,
  wrongCode: `interface HasId {
  id: string;
}
interface Archivable {
  archived: boolean;
}
interface Blueprint extends HasId, Archivable {
  scale: number;
}

const bridge: Blueprint = { id: "BR-1", scale: 200 };`,
  compilerError: `index.ts(11,7): error TS2741: Property 'archived' is missing in type '{ id: string; scale: number; }' but required in type 'Blueprint'.`,
  code: `interface HasId {
  id: string;
}
interface Archivable {
  archived: boolean;
}
interface Blueprint extends HasId, Archivable {
  scale: number;
}

function activeIds(items: (HasId & Archivable)[]): string[] {
  return items.filter((item) => !item.archived).map((item) => item.id);
}

const drawings: Blueprint[] = [
  { id: "BR-1", scale: 200, archived: false },
  { id: "TN-4", scale: 50, archived: true },
  { id: "DM-2", scale: 1000, archived: false },
];
console.log(activeIds(drawings));`,
  compilerResult: `No errors.`,
  output: `[ 'BR-1', 'DM-2' ]`,
  note: `activeIds never mentions Blueprint, so it works for invoices, photos or anything else built from the same two traits.`,
  mistakes: [
    `Bundling unrelated traits into one BaseEntity with ten members. Types then carry properties that make no sense for them.`,
    `Listing a parent that is already covered by another one. It is legal and adds noise.`
  ],
  edgeCases: [
    `The same interface reached by two paths is harmless. If two parents both extend HasId, the child has one id.`
  ],
  subsections: [
    {
      heading: `3.1 When two parents disagree`,
      level: `intermediate`,
      paragraphs: [
        `Two parents may both declare a member called size. If the types are identical, everything is fine. If they differ, you get TS2320, which says the interface cannot simultaneously extend both types.`,
        `You can settle it by declaring the member yourself with a type that satisfies both. For string | number on one side and number | boolean on the other, number works. When no such type exists, as with string against number, the two parents do not belong in one object and one of the members needs a different name.`
      ],
      analogy: `Your landlord says rent is due on the first, your bank says transfers leave on the fifth. You cannot follow both quietly; someone has to write down which date counts.`,
      wrongCode: `interface Garment {
  size: "S" | "M" | "L";
}
interface Boxed {
  size: number;
}
interface BoxedShirt extends Garment, Boxed {
  colour: string;
}`,
      compilerError: `index.ts(7,11): error TS2320: Interface 'BoxedShirt' cannot simultaneously extend types 'Garment' and 'Boxed'.
  Named property 'size' of types 'Garment' and 'Boxed' are not identical.`,
      code: `interface FromForm {
  quantity: string | number;
}
interface FromScanner {
  quantity: number | null;
}
interface StockLine extends FromForm, FromScanner {
  quantity: number;
  article: string;
}

function total(lines: StockLine[]): number {
  return lines.reduce((sum, line) => sum + line.quantity, 0);
}

console.log(total([
  { article: "rope", quantity: 12 },
  { article: "hooks", quantity: 30 },
]));`,
      compilerResult: `No errors.`,
      output: `42`,
      note: `An intersection type behaves differently here. A member that is a string on one side and a number on the other quietly becomes never, and you hear nothing until you try to create a value.`
    },
    {
      heading: `3.2 Traits as parameter types`,
      level: `intermediate`,
      paragraphs: [
        `Once entities are made of traits, look again at the functions you already have. Many ask for a complete entity out of habit and read two of its members. Asking for the trait makes the function usable in more places and tells the reader what it touches.`,
        `Combine that with a type parameter when the function returns what it received. If the parameter is only the trait, the return type is the trait as well, and the caller loses the other members.`
      ],
      analogy: `A cloakroom needs a coat with a loop. It does not ask for your ticket to the opera, and at the end it hands back your coat, not "a coat".`,
      wrongCode: `interface Dated {
  createdOn: string;
}
interface Memo extends Dated {
  text: string;
}

function newest(items: Dated[]): Dated {
  return items.reduce((a, b) => (a.createdOn > b.createdOn ? a : b));
}

const memos: Memo[] = [{ createdOn: "2027-01-04", text: "call the plumber" }];
console.log(newest(memos).text);`,
      compilerError: `index.ts(13,27): error TS2339: Property 'text' does not exist on type 'Dated'.`,
      code: `interface Dated {
  createdOn: string;
}
interface Memo extends Dated {
  text: string;
}

function newest<T extends Dated>(items: T[]): T {
  return items.reduce((a, b) => (a.createdOn > b.createdOn ? a : b));
}

const memos: Memo[] = [
  { createdOn: "2027-01-04", text: "call the plumber" },
  { createdOn: "2027-02-11", text: "pay the plumber" },
];
console.log(newest(memos).text);`,
      compilerResult: `No errors.`,
      output: `pay the plumber`,
      note: `ISO dates sort correctly as plain strings. That saves a conversion, provided every date really uses the same format.`
    }
  ]
};
