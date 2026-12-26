import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `5. Going deep: DeepReadonly`,
  level: `advanced`,
  paragraphs: [
    `Readonly protects one level. State that is shared between many parts of an application needs more, since the bug you fear is somebody pushing into an array three levels down.`,
    `DeepReadonly calls itself for each property. Written naively, { readonly [K in keyof T]: DeepReadonly<T[K]> }, it already handles strings, numbers and arrays correctly: a mapped type over a primitive gives back the primitive, and over an array it gives a readonly array. Functions are the problem. Mapped over a function type you get {}, and the method can no longer be called.`,
    `So a usable version asks first. Is it a function, return it untouched. Is it an object, go on. Otherwise, return it. Remember that this protection is a compile-time rule. Nothing is frozen.`
  ],
  analogy: `A museum puts a glass case over the model village. Not only the houses are protected, but also the furniture inside the houses. The clock on the tower may keep on ticking.`,
  wrongCode: `type DeepReadonly<T> = T extends (...args: never[]) => unknown
  ? T
  : T extends object
    ? { readonly [K in keyof T]: DeepReadonly<T[K]> }
    : T;

interface Game {
  round: number;
  players: { name: string; cards: string[] }[];
}

const game: DeepReadonly<Game> = { round: 1, players: [{ name: "Ada", cards: ["7H"] }] };
game.players[0].cards.push("KS");`,
  compilerError: `index.ts(13,23): error TS2339: Property 'push' does not exist on type 'readonly string[]'.`,
  code: `type DeepReadonly<T> = T extends (...args: never[]) => unknown
  ? T
  : T extends object
    ? { readonly [K in keyof T]: DeepReadonly<T[K]> }
    : T;

interface Game {
  round: number;
  players: { name: string; cards: string[] }[];
}

function deal(game: DeepReadonly<Game>, card: string): DeepReadonly<Game> {
  const [first, ...others] = game.players;
  return { ...game, players: [{ ...first, cards: [...first.cards, card] }, ...others] };
}

const start: DeepReadonly<Game> = { round: 1, players: [{ name: "Ada", cards: ["7H"] }] };
const next = deal(start, "KS");
console.log(next.players[0].cards, start.players[0].cards);`,
  compilerResult: `No errors. The arrays inside are readonly string[], so only copying remains as a way to change something.`,
  output: `[ '7H', 'KS' ] [ '7H' ]`,
  note: `Use it on the parameters of functions that must not modify their input. The caller can pass a normal, mutable Game.`,
  mistakes: [
    `Leaving out the function branch and being surprised that methods are no longer callable.`,
    `Believing that deeply readonly data cannot change. Someone else may hold a mutable reference to the same object.`
  ],
  edgeCases: [
    `Recursive types over big generated schemas slow the checker down. If your editor becomes sluggish, look for deep helpers over large types first.`
  ],
  subsections: [
    {
      heading: `5.1 Special cases: Date, Map and Set`,
      level: `advanced`,
      paragraphs: [
        `A Date is an object, so the recursion walks through its methods and rebuilds them as readonly properties. The result can be used, yet setFullYear is still there, and the type is printed as a long list. Maps and Sets have the same issue: set and add stay available.`,
        `For the collections there are readonly partners in the library, ReadonlyMap and ReadonlySet. Add a branch for each type your state really contains, and put those branches before the general one for objects.`
      ],
      analogy: `The conservator has a general rule for objects in the glass case and a separate note for the live plant. General rules do badly with living things.`,
      wrongCode: `type DeepReadonly<T> = T extends (...args: never[]) => unknown ? T
  : T extends Map<infer K, infer V> ? ReadonlyMap<K, DeepReadonly<V>>
  : T extends Set<infer V> ? ReadonlySet<DeepReadonly<V>>
  : T extends object ? { readonly [K in keyof T]: DeepReadonly<T[K]> }
  : T;

const rota: DeepReadonly<{ staff: Set<string> }> = { staff: new Set(["Jo"]) };
rota.staff.add("Kim");`,
      compilerError: `index.ts(8,12): error TS2339: Property 'add' does not exist on type 'ReadonlySet<string>'.`,
      code: `type DeepReadonly<T> = T extends (...args: never[]) => unknown ? T
  : T extends Date ? Omit<Date, \`set\${string}\`>
  : T extends Map<infer K, infer V> ? ReadonlyMap<K, DeepReadonly<V>>
  : T extends Set<infer V> ? ReadonlySet<DeepReadonly<V>>
  : T extends object ? { readonly [K in keyof T]: DeepReadonly<T[K]> }
  : T;

interface Rota {
  week: Date;
  shifts: Map<string, { names: string[] }>;
}

function summary(rota: DeepReadonly<Rota>): string[] {
  const lines = [\`week of \${rota.week.toISOString().slice(0, 10)}\`];
  rota.shifts.forEach(({ names }, day) => lines.push(\`\${day}: \${names.join(", ")}\`));
  return lines;
}

console.log(summary({
  week: new Date("2024-07-01T00:00:00Z"),
  shifts: new Map([["mon", { names: ["Jo", "Kim"] }]]),
}));`,
      compilerResult: `No errors. summary may read everything and has no setter, no set and no push at its disposal.`,
      output: `[ 'week of 2024-07-01', 'mon: Jo, Kim' ]`,
      note: `If your state can be plain JSON, keep it that way. Strings for dates and arrays for lists need none of these branches.`
    },
    {
      heading: `5.2 DeepPartial for overrides in tests`,
      level: `advanced`,
      paragraphs: [
        `The same recursion with a question mark gives DeepPartial. It suits test data and theme overrides, where you want to mention one value deep inside a configuration. Arrays need a decision. Partial elements in an array are rarely useful, so this version leaves arrays alone.`,
        `The type is the easy half. You also need a function that merges deeply, because a spread would replace the whole nested object.`
      ],
      analogy: `"Like the standard kitchen, but with a gas hob." You name the one thing in the one corner, and the fitter leaves all other cupboards as planned.`,
      wrongCode: `interface Theme {
  font: { family: string; size: number };
  border: { width: number };
}

const compact: Partial<Theme> = { font: { size: 11 } };`,
      compilerError: `index.ts(6,35): error TS2741: Property 'family' is missing in type '{ size: number; }' but required in type '{ family: string; size: number; }'.`,
      code: `type DeepPartial<T> = T extends readonly unknown[] ? T
  : T extends object ? { [K in keyof T]?: DeepPartial<T[K]> }
  : T;

interface Theme {
  font: { family: string; size: number };
  border: { width: number };
}

const base: Theme = { font: { family: "Inter", size: 14 }, border: { width: 1 } };

function withOverrides(changes: DeepPartial<Theme>): Theme {
  return {
    font: { ...base.font, ...changes.font },
    border: { ...base.border, ...changes.border },
  };
}

console.log(withOverrides({ font: { size: 11 } }));`,
      compilerResult: `No errors.`,
      output: `{ font: { family: 'Inter', size: 11 }, border: { width: 1 } }`,
      note: `Two levels merged by hand are easier to trust than a generic deep merge full of assertions. Go generic only when the shape really varies.`
    }
  ]
};
