import { TypeScriptExercise } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptExercise[] = [
  {
    title: `The family of a podcast episode`,
    task: `From an Episode with id, publishedAt, title, seconds and an optional guest, derive EpisodeInput (no id, no publishedAt), EpisodePatch (any part of the input) and EpisodeTeaser (title and guest, where guest is required). Create one value for each.`,
    hint: `Two of the types build on each other. The last one is a Required around a Pick.`,
    solution: `interface Episode {
  id: number;
  publishedAt: string;
  title: string;
  seconds: number;
  guest?: string;
}

type EpisodeInput = Omit<Episode, "id" | "publishedAt">;
type EpisodePatch = Partial<EpisodeInput>;
type EpisodeTeaser = Required<Pick<Episode, "title" | "guest">>;

const input: EpisodeInput = { title: "Clocks", seconds: 1840 };
const patch: EpisodePatch = { guest: "Hiro" };
const teaser: EpisodeTeaser = { title: input.title, guest: patch.guest ?? "nobody" };
console.log({ ...input, ...patch }, teaser);`,
    expectedOutput: `{ title: 'Clocks', seconds: 1840, guest: 'Hiro' } { title: 'Clocks', guest: 'Hiro' }`
  },
  {
    title: `ReadonlyBy`,
    task: `Write ReadonlyBy<T, K> that makes only the keys in K readonly and leaves the others writable. Prove both halves: change a writable property, and mark the forbidden assignment with @ts-expect-error.`,
    hint: `The structure is the same as PartialBy. Wrap the forbidden line in a function that you do not call.`,
    solution: `type ReadonlyBy<T, K extends keyof T> = Omit<T, K> & Readonly<Pick<T, K>>;

interface Ticket {
  code: string;
  seat: string;
}

const ticket: ReadonlyBy<Ticket, "code"> = { code: "XK-20", seat: "4C" };
ticket.seat = "5A";

const forbidden = () => {
  // @ts-expect-error code is readonly
  ticket.code = "XK-21";
};

console.log(ticket, typeof forbidden);`,
    expectedOutput: `{ code: 'XK-20', seat: '5A' } function`
  },
  {
    title: `Exactly one payment method`,
    task: `Write a type ExactlyOne<T> that turns { card: string; iban: string; voucher: string } into a union in which exactly one of the three properties is present. Write pay(method) that returns the name of the method used.`,
    hint: `For each key build an object in which that key is required and the others have the type undefined and are optional. Then index with keyof T.`,
    solution: `type ExactlyOne<T> = {
  [K in keyof T]: Pick<T, K> & { [Other in Exclude<keyof T, K>]?: undefined };
}[keyof T];

type Method = ExactlyOne<{ card: string; iban: string; voucher: string }>;

function pay(method: Method): string {
  if (method.card !== undefined) return "card";
  if (method.iban !== undefined) return "iban";
  return \`voucher \${method.voucher}\`;
}

console.log(pay({ voucher: "SPRING" }));
console.log(pay({ card: "test-card" }));

// @ts-expect-error two methods at once
const both: Method = { card: "test-card", voucher: "SPRING" };
console.log(Object.keys(both).length);`,
    expectedOutput: `voucher SPRING
card
2`
  },
  {
    title: `Getter types for a store`,
    task: `Write Getters<T> that turns { volume: number; muted: boolean } into an object type with the methods getVolume and getMuted. Then write a function toGetters for exactly this state type.`,
    hint: `Rename the keys with as and a template literal: get followed by Capitalize<K>. K has to be limited to strings.`,
    solution: `type Getters<T> = {
  [K in keyof T & string as \`get\${Capitalize<K>}\`]: () => T[K];
};

interface PlayerState {
  volume: number;
  muted: boolean;
}

function toGetters(state: PlayerState): Getters<PlayerState> {
  return { getVolume: () => state.volume, getMuted: () => state.muted };
}

const state: PlayerState = { volume: 30, muted: false };
const getters = toGetters(state);
state.volume = 45;
console.log(getters.getVolume(), getters.getMuted());`,
    expectedOutput: `45 false`
  }
];
