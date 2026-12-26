import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `4. How Pick works`,
  level: `intermediate`,
  paragraphs: [
    `The definition fits on one line: type Pick<T, K extends keyof T> = { [P in K]: T[P] }. It is a mapped type, a loop over keys. For each P in K it creates a property P with the type that T has at P.`,
    `The constraint K extends keyof T does two things. It produces the error for unknown keys, and it makes T[P] legal, as you may only look up keys that exist. It also explains why the modifiers survive. The compiler recognises that K comes from the keys of T and copies the question mark and readonly along with the type. Such mapped types are called homomorphic.`,
    `Compare with Record<K, V>, where the keys have no connection to an object type. Nothing can be copied there, so all properties come out required and writable.`
  ],
  analogy: `Tracing a drawing through thin paper, you follow the lines you want and leave the others. Line width and dashes come through as well, because you are copying an original and not drawing freehand.`,
  diagram: `Pick<Kiln, "maxTemp" | "vent">

K = "maxTemp" | "vent"        must be inside keyof Kiln
  P = "maxTemp"  ->  maxTemp: Kiln["maxTemp"]   -> number
  P = "vent"     ->  vent?:   Kiln["vent"]      -> boolean   (? copied from Kiln)`,
  wrongCode: `type LoosePick<T, K extends PropertyKey> = { [P in K]: T[P] };`,
  compilerError: `index.ts(1,56): error TS2536: Type 'P' cannot be used to index type 'T'.`,
  code: `interface Kiln {
  readonly serial: string;
  maxTemp: number;
  vent?: boolean;
}

type MyPick<T, K extends keyof T> = { [P in K]: T[P] };

type Mine = MyPick<Kiln, "maxTemp" | "vent">;
type BuiltIn = Pick<Kiln, "maxTemp" | "vent">;
type Flat = Record<"maxTemp" | "vent", number | boolean>;

const a: Mine = { maxTemp: 1280 };
const b: BuiltIn = a;
const c: Flat = { maxTemp: 1280, vent: true };
console.log(b, c);`,
  compilerResult: `No errors. vent may be left out in Mine and BuiltIn, but not in Flat.`,
  output: `{ maxTemp: 1280 } { maxTemp: 1280, vent: true }`,
  note: `LoosePick fails with TS2536 because the compiler cannot look up an arbitrary P in T. The constraint is not decoration, the body depends on it.`,
  mistakes: [
    `Expecting Pick<T, "a"> to return the type of the property a. It returns an object with one property. The property's type is T["a"].`,
    `Building Pick by hand with Record and losing the optional markers.`
  ],
  edgeCases: [
    `Pick on a union of object types only sees the keys that all members share. Use a distributive helper when you need each member handled separately.`
  ],
  subsections: [
    {
      heading: `4.1 Pick or indexed access`,
      level: `intermediate`,
      paragraphs: [
        `Pick<Ferry, "deck"> is { deck: number }. Ferry["deck"] is number. Both start from the same place and give different results, and confusing them leads to errors with an object where a value should be, or the reverse.`,
        `A quick test: do you want to write a dot after it? Then you want the Pick. Do you want the thing itself? Then use the square brackets.`
      ],
      analogy: `"Bring me the drawer with the spoons" and "bring me the spoons" lead to different sounds in the kitchen.`,
      wrongCode: `interface Ferry {
  name: string;
  deck: number;
}

const deck: Pick<Ferry, "deck"> = 3;`,
      compilerError: `index.ts(6,7): error TS2322: Type 'number' is not assignable to type 'Pick<Ferry, "deck">'.`,
      code: `interface Ferry {
  name: string;
  deck: number;
}

type DeckHolder = Pick<Ferry, "deck">;
type DeckNumber = Ferry["deck"];

function moveUp(position: DeckHolder, by: DeckNumber): DeckHolder {
  return { deck: position.deck + by };
}

console.log(moveUp({ deck: 3 }, 2));`,
      compilerResult: `No errors.`,
      output: `{ deck: 5 }`,
      note: `With a union, Ferry["name" | "deck"] gives string | number, a union of the value types, while Pick keeps each name attached to its own type.`
    },
    {
      heading: `4.2 Picking by value type`,
      level: `advanced`,
      paragraphs: [
        `Sometimes the rule is not a list of names but "all the numeric fields", say for a chart that lets the user choose a column. The as clause of a mapped type, available since 4.1, can drop keys whose type does not match.`,
        `If you need only the names, take keyof of the result.`
      ],
      analogy: `"All the round ones, please." You do not know the names of the pebbles, you know the rule.`,
      wrongCode: `type PickByValue<T, V> = { [K in keyof T as T[K] extends V ? K : never]: T[K] };

interface RoastLog {
  bean: string;
  minutes: number;
  lossPercent: number;
}

const column: keyof PickByValue<RoastLog, number> = "bean";`,
      compilerError: `index.ts(9,7): error TS2322: Type '"bean"' is not assignable to type '"minutes" | "lossPercent"'.`,
      code: `type PickByValue<T, V> = { [K in keyof T as T[K] extends V ? K : never]: T[K] };

interface RoastLog {
  bean: string;
  minutes: number;
  lossPercent: number;
}

function average(rows: RoastLog[], column: keyof PickByValue<RoastLog, number>): number {
  return rows.reduce((sum, row) => sum + row[column], 0) / rows.length;
}

const logs: RoastLog[] = [
  { bean: "Huila", minutes: 11, lossPercent: 14 },
  { bean: "Sidama", minutes: 9, lossPercent: 12 },
];
console.log(average(logs, "minutes"), average(logs, "lossPercent"));`,
      compilerResult: `No errors.`,
      output: `10 13`,
      note: `Here row[column] is a number for certain, so the sum needs no check. With keyof RoastLog as the parameter type it would be string | number.`
    }
  ]
};
