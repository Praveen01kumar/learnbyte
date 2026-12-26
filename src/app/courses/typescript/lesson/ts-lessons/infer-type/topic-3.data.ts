import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `3. Take tuples and containers apart`,
  level: `advanced`,
  paragraphs: [
    `Tuples have positions, and a pattern can address them. [infer Head, ...unknown[]] captures the first element, [...unknown[], infer Last] the last. Using infer with the rest element as well captures the remaining tuple. In contrast to an indexed access, this works from the end too and gives you the remainder in one piece.`,
    `Containers such as Promise, Map, Set or your own generic classes are matched by writing their type arguments as holes: T extends Map<infer Key, infer Value>. The compiler compares type arguments directly if both sides are the same generic type, otherwise it compares the structure.`,
    `Both kinds can be combined and nested. A list of promises of pairs is still only one pattern.`
  ],
  analogy: `Pull the tablecloth and look what is under it: a round table, four legs. You did not need the receipt from the furniture shop.`,
  wrongCode: `type LastOf<List> = List extends readonly [...unknown[], infer Last] ? Last : never;

type FerryRoute = [from: string, via: string, minutes: number];

const duration: LastOf<FerryRoute> = "95";`,
  compilerError: `index.ts(5,7): error TS2322: Type 'string' is not assignable to type 'number'.`,
  code: `type LastOf<List> = List extends readonly [...unknown[], infer Last] ? Last : never;
type EntryOf<T> = T extends Map<infer Key, infer Value> ? [key: Key, value: Value] : never;

type FerryRoute = [from: string, via: string, minutes: number];
const route: FerryRoute = ["Oban", "Craignure", 95];
const duration: LastOf<FerryRoute> = route[2];

const cabins = new Map([["upper", 14], ["lower", 22]]);
const entries: EntryOf<typeof cabins>[] = [...cabins];
const free = entries.reduce((sum, [, count]) => sum + count, 0);
console.log(duration + 5, free);`,
  compilerResult: `No errors.`,
  output: `100 36`,
  note: `readonly in the pattern costs you nothing and accepts both kinds of tuples. Leave it out, and each as const value takes the false branch.`,
  mistakes: [
    `Testing (infer Item)[] against a readonly array. It does not match.`,
    `Expecting a match for an empty tuple when the pattern demands a head.`
  ],
  edgeCases: [
    `For an ordinary array, string[], the head pattern does not match either, because the compiler cannot promise a first element.`
  ],
  subsections: [
    {
      heading: `3.1 Split head and tail, then repeat`,
      level: `advanced`,
      paragraphs: [
        `Head and tail together make recursion possible. Process the head, call the same alias with the tail, and stop at the empty tuple. This is how you transform a tuple in ways that a mapped type cannot, for instance by leaving out elements.`,
        `The example drops everything that is not a string. The runtime function needs the same condition, plus one assertion.`
      ],
      analogy: `Go through a stack of letters: take the top one, decide, continue with the rest. You are finished when your hand is empty.`,
      wrongCode: `type OnlyText<List extends readonly unknown[]> =
  List extends readonly [infer Head, ...infer Tail]
    ? Head extends string ? [Head, ...OnlyText<Tail>] : OnlyText<Tail>
    : [];

const words: OnlyText<["salt", 3, "flour", true]> = ["salt", "flour", "3"];`,
      compilerError: `index.ts(6,7): error TS2322: Type '["salt", "flour", "3"]' is not assignable to type '["salt", "flour"]'.
  Source has 3 element(s) but target allows only 2.`,
      code: `type OnlyText<List extends readonly unknown[]> =
  List extends readonly [infer Head, ...infer Tail]
    ? Head extends string ? [Head, ...OnlyText<Tail>] : OnlyText<Tail>
    : [];

function onlyText<const List extends readonly unknown[]>(list: List): OnlyText<List> {
  return list.filter((item) => typeof item === "string") as OnlyText<List>;
}

const words = onlyText(["salt", 3, "flour", true]);
const second: "flour" = words[1];
console.log(words, second, words.length);`,
      compilerResult: `No errors.`,
      output: `[ 'salt', 'flour' ] flour 2`,
      note: `The const type parameter (5.0) keeps the literals. Without it the argument would be a plain array, the pattern would not match, and the result would be the empty tuple.`
    },
    {
      heading: `3.2 Unwrap your own generic classes`,
      level: `intermediate`,
      paragraphs: [
        `For your own generic class the same pattern applies: T extends Box<infer Content>. It is convenient if functions accept many different boxes and you need the content without passing it as an additional type parameter.`,
        `Because TypeScript compares structures, the type parameter must actually occur in the class. If it is not used in any member, there is nothing to infer it from.`
      ],
      analogy: `The parcel says "contents: glass". If the sender leaves the line blank, shaking the box does not produce a type.`,
      wrongCode: `class Sealed<Content> {
  constructor(private readonly content: Content, readonly weightKg: number) {}
  open(): Content {
    return this.content;
  }
}

type ContentOf<Box> = Box extends Sealed<infer Content> ? Content : never;

const parcel = new Sealed({ item: "vase", fragile: true }, 2);
const inside: ContentOf<typeof parcel> = { item: "vase" };`,
      compilerError: `index.ts(11,7): error TS2741: Property 'fragile' is missing in type '{ item: string; }' but required in type '{ item: string; fragile: boolean; }'.`,
      code: `class Sealed<Content> {
  constructor(private readonly content: Content, readonly weightKg: number) {}
  open(): Content {
    return this.content;
  }
}

type ContentOf<Box> = Box extends Sealed<infer Content> ? Content : never;

function openAll<Box extends Sealed<unknown>>(boxes: Box[]): ContentOf<Box>[] {
  return boxes.map((box) => box.open() as ContentOf<Box>);
}

const parcels = [new Sealed({ item: "vase" }, 2), new Sealed({ item: "mug" }, 1)];
console.log(openAll(parcels).map((content) => content.item.toUpperCase()));`,
      compilerResult: `No errors.`,
      output: `[ 'VASE', 'MUG' ]`,
      note: `If you control the function, openAll<Content>(boxes: Sealed<Content>[]): Content[] is simpler and needs no assertion. Reach for infer when the box type itself has to stay generic.`
    }
  ]
};
