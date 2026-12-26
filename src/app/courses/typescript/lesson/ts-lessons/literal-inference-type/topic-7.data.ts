import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `7. Precision has a price`,
  level: `advanced`,
  paragraphs: [
    `More precise is not always better. A type with forty exact values fills the hover box, and error messages become a wall of text. A function that demands a readonly tuple of literals is harder to call with real data.`,
    `Think of where the values come from. Things written in the source code can have literal types. Everything read from a file, a form or the network is string and number, and at the transition you need a check anyway.`,
    `For large data the compiler's work counts as well. A table of several thousand rows with as const gives a type with thousands of members, and every comparison has to deal with them. If only one column matters, for example the ids, keep that one exact and give the rest a normal type.`
  ],
  analogy: `A map at a scale of one to one would be perfectly exact. You could not fold it, and nobody would find the way with it.`,
  wrongCode: `const parcelSizes = { s: 2, m: 5, l: 10 } as const;

let limit = parcelSizes.m;
limit = 7;`,
  compilerError: `index.ts(4,1): error TS2322: Type '7' is not assignable to type '5'.`,
  code: `const parcelSizes = { s: 2, m: 5, l: 10 } as const;
type ParcelSize = keyof typeof parcelSizes;

let limit: number = parcelSizes.m;
limit = 7;

function fits(size: ParcelSize, kilos: number): boolean {
  return kilos <= parcelSizes[size];
}

console.log(limit, fits("s", 3), fits("l", 3));`,
  compilerResult: `No errors.`,
  output: `7 false true`,
  note: `The variable limit inherits the exact type 5. As as const removed the mark that allows widening, you have to widen it yourself with an annotation.`,
  mistakes: [
    `Declaring parameters with literal types derived from data, when any number would be fine.`,
    `Exporting an as const object from a library as the public type. Every change of a value is then a breaking change for the users.`
  ],
  edgeCases: [
    `If only the names matter, satisfies without as const keeps types shorter: names are exact, values are number or string.`
  ],
  subsections: [
    {
      heading: `7.1 readonly meets existing functions`,
      level: `advanced`,
      paragraphs: [
        `Many older functions declare their parameter as string[], although they only read it. A readonly tuple does not fit there, and the error says that a readonly type cannot be assigned to a mutable one. The function might modify the array, and as const has promised that this will not happen.`,
        `If the function belongs to you, change the parameter to readonly string[]. It costs nothing and accepts both kinds. If it belongs to someone else, pass a copy with the spread syntax.`
      ],
      analogy: `The museum lends the original only to people who promise in writing not to touch it. Everybody else gets a cast.`,
      wrongCode: `const regions = ["north", "coast"] as const;

function headline(names: string[]): string {
  return names.join(" and ");
}

console.log(headline(regions));`,
      compilerError: `index.ts(7,22): error TS2345: Argument of type 'readonly ["north", "coast"]' is not assignable to parameter of type 'string[]'.
  The type 'readonly ["north", "coast"]' is 'readonly' and cannot be assigned to the mutable type 'string[]'.`,
      code: `const regions = ["north", "coast"] as const;

function headline(names: readonly string[]): string {
  return names.join(" and ");
}

function legacySort(names: string[]): string[] {
  return names.sort();
}

console.log(headline(regions));
console.log(legacySort([...regions]), regions[0]);`,
      compilerResult: `No errors.`,
      output: `north and coast
[ 'coast', 'north' ] north`,
      note: `Make readonly your default for array parameters that are only read. Your callers will never run into this error.`
    },
    {
      heading: `7.2 Asking a literal list about unknown text`,
      level: `advanced`,
      paragraphs: [
        `A last obstacle awaits with includes. On a list of literal types it accepts only these literals, which makes it useless for finding out whether some text is one of them. The complaint is correct in the logic of the type system and annoying in practice.`,
        `Three solutions are common. Use some with a comparison. View the list as readonly string[] through a second variable. Or build a Set of string for frequent lookups. All of them belong into a type guard, so that the result of the check is remembered in the type.`
      ],
      analogy: `"Is this one of our guests?" is a silly question if the porter may only be asked about people who are already on the list.`,
      wrongCode: `const currencies = ["EUR", "SEK", "CZK"] as const;

function isCurrency(text: string): boolean {
  return currencies.includes(text);
}`,
      compilerError: `index.ts(4,30): error TS2345: Argument of type 'string' is not assignable to parameter of type '"EUR" | "SEK" | "CZK"'.`,
      code: `const currencies = ["EUR", "SEK", "CZK"] as const;
type Currency = (typeof currencies)[number];

const knownCurrencies: ReadonlySet<string> = new Set(currencies);

function isCurrency(text: string): text is Currency {
  return knownCurrencies.has(text);
}

const accepted: Currency[] = ["SEK", "XYZ", "EUR"].filter(isCurrency);
console.log(accepted);`,
      compilerResult: `No errors.`,
      output: `[ 'SEK', 'EUR' ]`,
      note: `The annotation as ReadonlySet<string> is a safe widening. No assertion is involved.`
    }
  ]
};
