import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `6. Unions, nesting and index signatures`,
  level: `advanced`,
  paragraphs: [
    `Three situations separate helpers that work in a demo from helpers that survive in a codebase. The input may be a union, it may be nested, or it may have an index signature.`,
    `For unions, a homomorphic mapped type distributes: each member is mapped by itself and the variants stay apart. Types that first compute a set of keys, Omit being the famous case, do not. They work with the keys that all members share and flatten the union into one object with whatever is common.`,
    `The remedy is a conditional type that forces distribution before applying the helper. It looks like a trick, and it is one, but it is a well-known one.`
  ],
  analogy: `Ask for a description of "the residents" of a house with a cat and a pianist. If you only list what they have in common, you end up with "breathes, likes to sleep".`,
  wrongCode: `type Booking =
  | { id: number; kind: "tent"; pitch: string }
  | { id: number; kind: "cabin"; beds: number };

type NewBooking = Omit<Booking, "id">;

const request: NewBooking = { kind: "cabin", beds: 4 };`,
  compilerError: `index.ts(7,46): error TS2322: Type '{ kind: "cabin"; beds: number; }' is not assignable to type 'NewBooking'.
  Object literal may only specify known properties, and 'beds' does not exist in type 'NewBooking'.`,
  code: `type Booking =
  | { id: number; kind: "tent"; pitch: string }
  | { id: number; kind: "cabin"; beds: number };

type WithoutId<T> = T extends unknown ? Omit<T, "id"> : never;
type NewBooking = WithoutId<Booking>;

let nextId = 700;
function save(request: NewBooking): Booking {
  return { id: nextId++, ...request };
}

console.log(save({ kind: "cabin", beds: 4 }));
console.log(save({ kind: "tent", pitch: "B9" }));`,
  compilerResult: `No errors.`,
  output: `{ id: 700, kind: 'cabin', beds: 4 }
{ id: 701, kind: 'tent', pitch: 'B9' }`,
  note: `T extends unknown is always true. It is there only because a conditional type with a bare parameter handles union members one at a time.`,
  mistakes: [
    `Applying Omit or Pick to a discriminated union and wondering where the variant properties went.`,
    `Mapping over class instances and expecting private members to come along. keyof lists only public ones, so the mapped copy has no private part either.`
  ],
  edgeCases: [
    `Mapped types are computed lazily, property by property, so even large ones are cheap until you compare them with each other. Intersections of many mapped types are what tends to slow an editor down.`
  ],
  subsections: [
    {
      heading: `6.1 Map nested objects`,
      level: `advanced`,
      paragraphs: [
        `A mapped type can refer to itself on the right-hand side. For each property, ask whether the value is an object you want to go into. If so apply the type again, otherwise produce the leaf.`,
        `Decide consciously what counts as a leaf. Arrays, dates and functions are objects too, and most of the time you do not want to walk through them.`
      ],
      analogy: `An inventory of a house goes room by room, and in each room cupboard by cupboard. At some point you decide that a box of screws is one item.`,
      wrongCode: `type Changed<T> = {
  [K in keyof T]: T[K] extends Record<string, unknown> ? Changed<T[K]> : boolean;
};

type EditorSettings = {
  theme: string;
  font: { family: string; size: number };
};

const changed: Changed<EditorSettings> = { theme: false, font: true };`,
      compilerError: `index.ts(10,58): error TS2322: Type 'boolean' is not assignable to type 'Changed<{ family: string; size: number; }>'.`,
      code: `type Changed<T> = {
  [K in keyof T]: T[K] extends Record<string, unknown> ? Changed<T[K]> : boolean;
};

type EditorSettings = {
  theme: string;
  font: { family: string; size: number };
  rulers: number[];
};

const changed: Changed<EditorSettings> = {
  theme: false,
  font: { family: false, size: true },
  rulers: false,
};

console.log(changed.font.size, changed.rulers);`,
      compilerResult: `No errors.`,
      output: `true false`,
      note: `The check against Record<string, unknown> accepts type aliases of object literals but not interfaces, which have no implicit index signature. Test with the kind of types you really use, or check against object and treat arrays first.`
    },
    {
      heading: `6.2 Separate known keys from an index signature`,
      level: `advanced`,
      paragraphs: [
        `Some types combine named properties with an index signature. keyof of such a type is just string | number, because the index signature covers every name, so the named keys seem to be lost.`,
        `They are still there while a mapped type loops over the members. An as clause can ask of each key whether string extends K. For the index signature K is string and the answer is yes, for a literal such as "title" it is no. Drop the first kind and you have the known keys back.`
      ],
      analogy: `A menu lists five dishes and adds "or anything else you like". For the shopping list you want the five, not the sentence.`,
      wrongCode: `interface PageMeta {
  title: string;
  author: string;
  [extra: string]: string;
}

const fields: Record<"title" | "author", keyof PageMeta> = { title: "title", author: "author" };
const column: "title" | "author" = fields.title;`,
      compilerError: `index.ts(8,7): error TS2322: Type 'keyof PageMeta' is not assignable to type '"title" | "author"'.
  Type 'string' is not assignable to type '"title" | "author"'.`,
      code: `interface PageMeta {
  title: string;
  author: string;
  [extra: string]: string;
}

type Known<T> = {
  [K in keyof T as string extends K ? never : number extends K ? never : K]: T[K];
};

const required: (keyof Known<PageMeta>)[] = ["title", "author"];
const page: PageMeta = { title: "Tides", author: "R. Voss", language: "en" };

console.log(required.map((key) => page[key]).join(" by "));
console.log(Object.keys(page).length - required.length, "extra field");`,
      compilerResult: `No errors.`,
      output: `Tides by R. Voss
1 extra field`,
      note: `The order of the question matters. K extends string would be true for every key, string extends K is true only for the wide one.`
    }
  ]
};
