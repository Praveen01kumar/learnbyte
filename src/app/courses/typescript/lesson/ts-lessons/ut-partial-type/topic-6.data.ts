import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `6. Deep partial and generic code`,
  level: `advanced`,
  paragraphs: [
    `Partial stops after one level. If a settings object contains a nested audio object, audio becomes optional, but once you supply it you must supply all of it. Changing the volume should not require repeating the balance.`,
    `A deep partial calls itself on each property type. Primitives need no special case, because the homomorphic form returns them unchanged. TypeScript has no built-in version, mainly because sensible people disagree about lists and class instances, so you define one that suits your data.`,
    `Recursion in object types is evaluated lazily. The checker expands a level when somebody looks at it, and a type that refers to itself, such as a tree node, does not send it into an endless loop.`
  ],
  analogy: `Editing a house plan, you want to say "in the kitchen, move the sink". A builder who answers "then please redraw the entire kitchen" has understood only the first level.`,
  wrongCode: `interface PlayerSettings {
  audio: { volume: number; balance: number };
  subtitles: { language: string; size: number };
}

const quieter: Partial<PlayerSettings> = { audio: { volume: 20 } };`,
  compilerError: `index.ts(6,44): error TS2741: Property 'balance' is missing in type '{ volume: number; }' but required in type '{ volume: number; balance: number; }'.`,
  code: `type DeepPartial<T> = { [K in keyof T]?: DeepPartial<T[K]> };

interface PlayerSettings {
  audio: { volume: number; balance: number };
  subtitles: { language: string; size: number };
}

const quieter: DeepPartial<PlayerSettings> = { audio: { volume: 20 } };

console.log(quieter.audio?.volume, quieter.audio?.balance);
console.log(quieter.subtitles?.size ?? "size unchanged");`,
  compilerResult: `No errors.`,
  output: `20 undefined
size unchanged`,
  note: `Every read through a deep partial needs optional chaining at each level. Use the type for input and convert to the complete type early.`,
  mistakes: [
    `Using a deep partial as the type of application state. Every component then defends itself against holes that cannot occur.`,
    `Writing as T on a generic partial before asking whether the caller could have chosen a narrower type.`
  ],
  edgeCases: [
    `Recursion over very large generated types can slow the editor down. Apply deep helpers to the part you need, not to the entire schema.`
  ],
  subsections: [
    {
      heading: `6.1 Stopping a deep partial at dates and functions`,
      level: `advanced`,
      paragraphs: [
        `The short version walks into everything that is an object. For a Date that means a type with an optional getTime, an optional toISOString and so on, so an empty object passes as a date. A callback loses its call signature.`,
        `Put a conditional type in front that returns such types untouched. List the classes your data really contains. A short list you understand beats a long one you copied.`
      ],
      analogy: `When you pack for a move, you empty the cupboards into boxes. You do not take the clock apart and wrap its gears one by one.`,
      wrongCode: `type NaiveDeep<T> = { [K in keyof T]?: NaiveDeep<T[K]> };

interface Reminder {
  due: Date;
  notify: (text: string) => void;
}

const oddlyAccepted: NaiveDeep<Reminder> = { due: {} };

function ring(reminder: NaiveDeep<Reminder>): void {
  reminder.notify?.("call the plumber");
}`,
      compilerError: `index.ts(11,12): error TS2349: This expression is not callable.
  Type 'NaiveDeep<(text: string) => void>' has no call signatures.`,
      code: `type Leaf = Date | ((...args: never[]) => unknown);
type DeepPartial<T> = T extends Leaf ? T : { [K in keyof T]?: DeepPartial<T[K]> };

interface Reminder {
  due: Date;
  notify: (text: string) => void;
}

const reminder: DeepPartial<Reminder> = {
  due: new Date("2025-03-01T08:00:00Z"),
  notify: (text) => console.log("ping:", text),
};

reminder.notify?.("call the plumber");
console.log(reminder.due?.toISOString());`,
      compilerResult: `No errors.`,
      output: `ping: call the plumber
2025-03-01T08:00:00.000Z`,
      note: `The function pattern uses never[] for its parameters so that it matches any callback. The unknown return type says that the result does not matter here.`
    },
    {
      heading: `6.2 Merging nested changes level by level`,
      level: `advanced`,
      paragraphs: [
        `A type describes what may be missing. Filling the gaps is your job, and here the compiler helps more than people expect. Spread a deep partial over the defaults and it notices that a complete nested object might be replaced by a half-empty one. It refuses the result.`,
        `For two or three known sections, merge each section explicitly. The direct version is easy to read and checked throughout, while a generic deep merge needs assertions inside.`
      ],
      analogy: `Laying tracing paper over a map hides nothing that you did not draw on. Replacing a whole page of the atlas to correct one street name loses all the others.`,
      wrongCode: `type DeepPartial<T> = { [K in keyof T]?: DeepPartial<T[K]> };

interface Kiln {
  firing: { celsius: number; hours: number };
  vent: { open: boolean };
}

const standard: Kiln = { firing: { celsius: 1000, hours: 8 }, vent: { open: false } };

function configure(change: DeepPartial<Kiln>): Kiln {
  return { ...standard, ...change };
}`,
      compilerError: `index.ts(11,3): error TS2322: Type '{ firing: DeepPartial<{ celsius: number; hours: number; }>; vent: DeepPartial<{ open: boolean; }>; }' is not assignable to type 'Kiln'.
  The types of 'firing.celsius' are incompatible between these types.
    Type 'number | undefined' is not assignable to type 'number'.
      Type 'undefined' is not assignable to type 'number'.`,
      code: `type DeepPartial<T> = { [K in keyof T]?: DeepPartial<T[K]> };

interface Kiln {
  firing: { celsius: number; hours: number };
  vent: { open: boolean };
}

const standard: Kiln = { firing: { celsius: 1000, hours: 8 }, vent: { open: false } };

function configure(change: DeepPartial<Kiln>): Kiln {
  return {
    firing: { ...standard.firing, ...change.firing },
    vent: { ...standard.vent, ...change.vent },
  };
}

console.log(configure({ firing: { hours: 10 } }));`,
      compilerResult: `No errors.`,
      output: `{ firing: { celsius: 1000, hours: 10 }, vent: { open: false } }`,
      note: `Spreading undefined adds nothing and throws no error, so change.vent may safely be missing.`
    },
    {
      heading: `6.3 Partial<T> when T is still unknown`,
      level: `advanced`,
      paragraphs: [
        `Inside a generic function the checker has to reason about Partial<T> for every T a caller might choose. Two operations stay easy. An empty object literal is accepted, and spreading a complete T together with its partial gives something usable as T.`,
        `What you cannot do is write down a specific property. You know that T has a label, but the caller may have picked a type whose label is narrower than your constraint says.`
      ],
      analogy: `A tailor can offer to shorten any coat. He cannot promise that a blue button from his drawer will match a coat he has not seen.`,
      wrongCode: `function resetLabel<T extends { label: string }>(item: T): Partial<T> {
  return { label: item.label + " (reset)" };
}`,
      compilerError: `index.ts(2,3): error TS2322: Type '{ label: string; }' is not assignable to type 'Partial<T>'.`,
      code: `function patch<T extends object>(original: T, change: Partial<T>): T {
  return { ...original, ...change };
}

const beehive = { frames: 10, queen: "marked", honeyKg: 14 };
const glacier = { name: "Aletsch", lengthKm: 23 };

console.log(patch(beehive, { honeyKg: 2 }));
console.log(patch(glacier, { lengthKm: 20 }).lengthKm);`,
      compilerResult: `No errors.`,
      output: `{ frames: 10, queen: 'marked', honeyKg: 2 }
20`,
      note: `The rejected label is not pedantry. If a caller used a label typed as "open" | "closed", the concatenated string would break that promise.`
    }
  ]
};
