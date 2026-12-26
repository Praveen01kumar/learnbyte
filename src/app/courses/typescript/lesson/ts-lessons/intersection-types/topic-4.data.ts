import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `4. Intersections with primitive types`,
  level: `intermediate`,
  paragraphs: [
    `Object types are the usual ingredients, but not the only ones. string & { readonly unit: "km" } is a string that in addition claims to have a property. No normal string has it, so an ordinary string does not fit. That is called a branded type.`,
    `The brand exists only in the compiler. At runtime you hold a normal string or number. You create such values in one place, after a check, with an assertion, and from there on the type system prevents mix-ups.`,
    `Good candidates are ids, units of measurement, and text that must have been cleaned or checked before use. Do not brand everything. Each brand costs a conversion function and an explanation to the next person.`
  ],
  analogy: `Two identical glasses stand on the table, one with drinking water and one with vinegar. A sticker does not change the liquid. It does change what you pour into your tea.`,
  wrongCode: `type Metres = number & { readonly unit: "m" };
type Feet = number & { readonly unit: "ft" };

const stageWidth = 12 as Metres;
const curtain = 40 as Feet;

function fits(curtainWidth: Metres, stage: Metres): boolean {
  return curtainWidth >= stage;
}

console.log(fits(curtain, stageWidth));`,
  compilerError: `index.ts(11,18): error TS2345: Argument of type 'Feet' is not assignable to parameter of type 'Metres'.
  Type 'Feet' is not assignable to type '{ readonly unit: "m"; }'.
    Types of property 'unit' are incompatible.
      Type '"ft"' is not assignable to type '"m"'.`,
  code: `type Metres = number & { readonly unit: "m" };
type Feet = number & { readonly unit: "ft" };

const metres = (value: number) => value as Metres;
const feet = (value: number) => value as Feet;

function toMetres(length: Feet): Metres {
  return metres(length * 0.3048);
}
function fits(curtainWidth: Metres, stage: Metres): boolean {
  return curtainWidth >= stage;
}

const curtain = toMetres(feet(40));
console.log(curtain.toFixed(2), fits(curtain, metres(12)), typeof curtain);`,
  compilerResult: `No errors.`,
  output: `12.19 true number`,
  note: `Arithmetic removes the brand. metres(3) + metres(4) has the type number, and you wrap the result again if it is still a length.`,
  mistakes: [
    `Reading the brand property at runtime. It is undefined, whatever the type says.`,
    `Creating branded values with as in many places. The brand then no longer proves that a check took place.`
  ],
  edgeCases: [
    `A brand on a string type does not get in the way of string methods, comparisons, template strings or JSON.`
  ],
  subsections: [
    {
      heading: `4.1 Filtering out null with & {}`,
      level: `intermediate`,
      paragraphs: [
        `The type {} means "anything except null and undefined". Intersect a type with it, and exactly these two go away: (string | null) & {} is string. Since TypeScript 4.8, NonNullable<T> is defined in this way.`,
        `You will come across T & {} in hover texts of generic functions, when you have checked a value of an unconstrained type T for null. Now you know how to read it: T without null and undefined.`
      ],
      analogy: `A sieve with one mesh size lets the flour through and keeps the stones. It does not matter what kind of flour it is.`,
      wrongCode: `function firstFilled<T>(values: T[]): T & {} {
  for (const value of values) {
    return value;
  }
  throw new Error("nothing filled in");
}`,
      compilerError: `index.ts(3,5): error TS2322: Type 'T' is not assignable to type 'T & {}'.
  Type 'T' is not assignable to type '{}'.`,
      code: `function firstFilled<T>(values: T[]): T & {} {
  for (const value of values) {
    if (value !== null && value !== undefined) {
      return value;
    }
  }
  throw new Error("nothing filled in");
}

const director: string = firstFilled([null, undefined, "R. Castellano"]);
const guests: number = firstFilled([undefined, 0, 12]);
console.log(director, guests);`,
      compilerResult: `No errors.`,
      output: `R. Castellano 0`,
      note: `In your own signatures NonNullable<T> is easier to understand. Both mean the same.`
    },
    {
      heading: `4.2 Picking the string keys`,
      level: `advanced`,
      paragraphs: [
        `keyof T can contain strings, numbers and symbols. If you need the string keys only, for instance to build text from them, intersect: keyof T & string. The other kinds collide with string and vanish.`,
        `You see this pattern in mapped types with template literals, because a template cannot contain a symbol. The alternative Extract<keyof T, string> means the same and is a matter of taste.`
      ],
      analogy: `The cloakroom hands out numbered tags and coloured ribbons. The machine that prints labels only copes with numbers, so the ribbons are set aside before it starts.`,
      wrongCode: `type Listeners<T> = {
  [K in keyof T as \`on_\${K}\`]: (value: T[K]) => void;
};`,
      compilerError: `index.ts(2,26): error TS2322: Type 'K' is not assignable to type 'string | number | bigint | boolean | null | undefined'.
  Type 'keyof T' is not assignable to type 'string | number | bigint | boolean | null | undefined'.
    Type 'string | number | symbol' is not assignable to type 'string | number | bigint | boolean | null | undefined'.
      Type 'symbol' is not assignable to type 'string | number | bigint | boolean | null | undefined'.`,
      code: `type Listeners<T> = {
  [K in keyof T & string as \`on_\${K}\`]: (value: T[K]) => string;
};

interface Desk {
  volume: number;
  scene: string;
}

const listeners: Listeners<Desk> = {
  on_volume: (value) => \`volume \${value.toFixed(1)}\`,
  on_scene: (value) => \`scene \${value.toUpperCase()}\`,
};

console.log(listeners.on_volume(7));
console.log(listeners.on_scene("storm"));`,
      compilerResult: `No errors.`,
      output: `volume 7.0
scene STORM`,
      note: `Without & string you get TS2322 with a message about symbol. It is one of those errors that make sense only after you have seen it explained once.`
    }
  ]
};
