import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `2. Making the result readable with Prettify`,
  level: `intermediate`,
  paragraphs: [
    `Chains of Omit, Pick and intersections are correct and ugly. Hover over such a type and you see the construction, Omit<Room, "code"> & Partial<Pick<Room, "code">>, and not the properties. Error messages do the same.`,
    `A tiny mapped type fixes that. It walks over all the keys and writes each property down again, which forces the compiler to produce one flat object type. Adding & {} at the end persuades it to show the result instead of the alias. The name Prettify has become common for it, but it is not built in.`,
    `Prettify changes nothing about what is assignable. It is only for people. That is a good reason to use it at the end of a chain, on the types others will hover over, and nowhere else.`
  ],
  analogy: `A cook reads "take the base from page 4, minus the salt, plus half of page 9". The guest wants to read "potatoes, leeks, cream".`,
  wrongCode: `interface Room {
  code: string;
  players: number;
  minutes: number;
}

type Prettify<T> = { [K in keyof T]: T[K] } & {};
type RoomDraft = Prettify<Omit<Room, "code"> & Partial<Pick<Room, "code">>>;

const label: string = { players: 4, minutes: 60 } as RoomDraft;`,
  compilerError: `index.ts(10,7): error TS2322: Type '{ players: number; minutes: number; code?: string | undefined; }' is not assignable to type 'string'.`,
  code: `interface Room {
  code: string;
  players: number;
  minutes: number;
}

type Prettify<T> = { [K in keyof T]: T[K] } & {};

type Raw = Omit<Room, "code"> & Partial<Pick<Room, "code">>;
type RoomDraft = Prettify<Raw>;

const raw: Raw = { players: 4, minutes: 60 };
const draft: RoomDraft = raw;
const back: Raw = draft;
console.log(back);`,
  compilerResult: `No errors. Raw and RoomDraft are assignable in both directions. Only their display differs.`,
  output: `{ players: 4, minutes: 60 }`,
  note: `Look at the error of the wrong version: it lists the properties with their types. Without Prettify it would have printed the Omit expression.`,
  mistakes: [
    `Wrapping every intermediate step. The compiler creates a new mapped type each time, and the reader gets nothing.`,
    `Expecting nested objects to be flattened too. Prettify works on one level.`
  ],
  edgeCases: [
    `Interfaces have a name in messages already. A simple interface does not become clearer through Prettify, only longer.`
  ],
  subsections: [
    {
      heading: `2.1 Prettify and unions`,
      level: `intermediate`,
      paragraphs: [
        `Prettify maps over a bare type parameter, and such mapped types are distributed over unions. Each member is flattened on its own, and the union survives. That is different from Omit and Pick, which merge the members.`,
        `So you can apply it to tagged unions with shared fields, a common result of writing Shared & (A | B).`
      ],
      analogy: `You iron three shirts one after the other. You do not get one big shirt.`,
      wrongCode: `type Prettify<T> = { [K in keyof T]: T[K] } & {};
type Shipment = Prettify<{ code: string } & ({ mode: "sea"; vessel: string } | { mode: "air"; flight: string })>;

const cargo: Shipment = { code: "C-7", mode: "air", vessel: "Aurora" };`,
      compilerError: `index.ts(4,53): error TS2322: Type '{ code: string; mode: "air"; vessel: string; }' is not assignable to type 'Shipment'.
  Object literal may only specify known properties, and 'vessel' does not exist in type '{ code: string; mode: "air"; flight: string; }'.`,
      code: `type Prettify<T> = { [K in keyof T]: T[K] } & {};
type Shipment = Prettify<{ code: string } & ({ mode: "sea"; vessel: string } | { mode: "air"; flight: string })>;

function route(shipment: Shipment): string {
  switch (shipment.mode) {
    case "sea":
      return \`\${shipment.code} on \${shipment.vessel}\`;
    case "air":
      return \`\${shipment.code} with flight \${shipment.flight}\`;
  }
}

console.log(route({ code: "C-7", mode: "sea", vessel: "Aurora" }));
console.log(route({ code: "C-8", mode: "air", flight: "LX 18" }));`,
      compilerResult: `No errors.`,
      output: `C-7 on Aurora
C-8 with flight LX 18`,
      note: `Narrowing by mode still works, which proves that the members were kept apart.`
    },
    {
      heading: `2.2 Merging two types like a spread`,
      level: `intermediate`,
      paragraphs: [
        `An intersection demands both versions of a shared property. The object spread { ...a, ...b } lets the second one win. If you want a type for the second behaviour, remove the shared keys from the first type and intersect the rest with the second one. Prettify makes the outcome presentable.`,
        `The type is accurate for required properties. If a property of the second type is optional, the spread may keep the value from the first, and the simple version does not describe that.`
      ],
      analogy: `When two colleagues edit the same line in a shared document, the later save wins. It does not say both things at once afterwards.`,
      wrongCode: `interface Defaults {
  retries: number;
  log: boolean;
}
interface Overrides {
  log: "file" | "console";
}

const merged: Defaults & Overrides = { retries: 2, log: "file" };`,
      compilerError: `index.ts(9,40): error TS2322: Type 'number' is not assignable to type 'never'.
index.ts(9,52): error TS2322: Type 'string' is not assignable to type 'never'.`,
      code: `type Prettify<T> = { [K in keyof T]: T[K] } & {};
type Merge<A, B> = Prettify<Omit<A, keyof B> & B>;

interface Defaults {
  retries: number;
  log: boolean;
}
interface Overrides {
  log: "file" | "console";
}

const defaults: Defaults = { retries: 2, log: false };
const overrides: Overrides = { log: "file" };

const merged: Merge<Defaults, Overrides> = { ...defaults, ...overrides };
console.log(merged.log.toUpperCase(), merged.retries);`,
      compilerResult: `No errors.`,
      output: `FILE 2`,
      note: `The wrong version even rejects retries: no value can be a boolean and a text at once, so the whole intersection collapses to never. In plain code you do not need Merge, since the compiler infers the type of a spread by itself. It earns its place when the merged type has to appear in a signature.`
    }
  ]
};
