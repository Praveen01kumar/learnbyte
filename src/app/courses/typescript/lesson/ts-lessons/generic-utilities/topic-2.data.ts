import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `2. Object helpers built on mapped types`,
  level: `intermediate`,
  paragraphs: [
    `Arrays have map, objects have nothing similar. mapValues fills the gap: same keys, new values. The result type is Record<keyof Source, Result>, so the compiler remembers which keys exist and what they now contain.`,
    `In the body you will meet a limitation of the standard library. Object.keys and Object.entries describe keys as plain string. That is no oversight. An object may have more properties at runtime than its type lists, and TypeScript refuses to pretend otherwise.`,
    `For a helper with a clearly defined purpose, a cast at this point is acceptable. It says: I am willing to treat all own keys of this object as known. Put it in one place, comment on it, and everyone else is spared.`
  ],
  analogy: `Turning a price list into another currency changes the right-hand column. The left-hand one, with the names of the dishes, stays as it is, and nobody has to type it again.`,
  wrongCode: `function mapValues<Source extends object, Result>(
  source: Source,
  change: (value: Source[keyof Source]) => Result,
): Record<keyof Source, Result> {
  const result: Record<keyof Source, Result> = {};
  for (const key of Object.keys(source)) result[key] = change(source[key]);
  return result;
}`,
  compilerError: `index.ts(5,9): error TS2322: Type '{}' is not assignable to type 'Record<keyof Source, Result>'.
index.ts(6,42): error TS7053: Element implicitly has an 'any' type because expression of type 'string' can't be used to index type 'Record<keyof Source, Result>'.
  No index signature with a parameter of type 'string' was found on type 'Record<keyof Source, Result>'.
index.ts(6,63): error TS7053: Element implicitly has an 'any' type because expression of type 'string' can't be used to index type '{}'.
  No index signature with a parameter of type 'string' was found on type '{}'.`,
  code: `function mapValues<Source extends object, Result>(
  source: Source,
  change: (value: Source[keyof Source], key: keyof Source) => Result,
): Record<keyof Source, Result> {
  const result = {} as Record<keyof Source, Result>;
  // Own enumerable keys are treated as the known keys of Source.
  for (const key of Object.keys(source) as (keyof Source)[]) {
    result[key] = change(source[key], key);
  }
  return result;
}

const menuInEuro = { soup: 6.5, stew: 12, cake: 4 };
const menuInCents = mapValues(menuInEuro, (euro) => Math.round(euro * 100));
const labels = mapValues(menuInCents, (cents, dish) => \`\${String(dish)}: \${cents}\`);

console.log(menuInCents.stew + menuInCents.cake);
console.log(Object.values(labels).join(" | "));`,
  compilerResult: `No errors.`,
  output: `1600
soup: 650 | stew: 1200 | cake: 400`,
  note: `menuInCents.steak is a compile error although the object was built in a loop. The key type survived.`,
  mistakes: [
    `Typing the helper with Record<string, Value> as input. Then the result has any string as key, and typos go unnoticed.`,
    `Scattering as keyof T over the whole project instead of enclosing it in one helper.`
  ],
  edgeCases: [
    `Object.keys returns integer-like keys first and in ascending order. Do not rely on insertion order for objects with keys such as "10" and "2".`
  ],
  subsections: [
    {
      heading: `2.1 Entries with matching pairs`,
      level: `intermediate`,
      paragraphs: [
        `Object.entries gives you pairs of string and a union of all values. The link between a key and its value is lost. A mapped type indexed by its own keys creates a union of exact pairs instead, and then a check on the key narrows the value as well.`,
        `This works by destructuring the pair in a const and comparing the first part. Narrowing across destructured elements needs version 4.6.`
      ],
      analogy: `Left and right shoes in one box, tied together by the laces. If you pull out the left one in size 39, you know what the right one looks like without searching.`,
      wrongCode: `const parcel = { recipient: "Bakery Oost", grams: 750, fragile: true };

for (const [field, value] of Object.entries(parcel)) {
  if (field === "grams") console.log(value.toFixed(0));
}`,
      compilerError: `index.ts(4,44): error TS2339: Property 'toFixed' does not exist on type 'string | number | boolean'.
  Property 'toFixed' does not exist on type 'string'.`,
      code: `type Entry<Source> = { [Key in keyof Source]-?: [Key, Source[Key]] }[keyof Source];

function entriesOf<Source extends object>(source: Source): Entry<Source>[] {
  return Object.entries(source) as Entry<Source>[];
}

const parcel = { recipient: "Bakery Oost", grams: 750, fragile: true };

for (const [field, value] of entriesOf(parcel)) {
  if (field === "grams") console.log("weight", value.toFixed(0));
  else if (field === "fragile") console.log(value ? "handle with care" : "sturdy");
  else console.log("to", value.toUpperCase());
}`,
      compilerResult: `No errors.`,
      output: `to BAKERY OOST
weight 750
handle with care`,
      note: `Use it for objects you built yourself. For objects from outside, additional properties would show up in the loop that the type denies.`
    },
    {
      heading: `2.2 Defaults that ignore undefined`,
      level: `intermediate`,
      paragraphs: [
        `Spreading defaults and options together has a catch. If options contains a key with the value undefined, that undefined overwrites the default. Partial allows this by default, so the compiler does not warn you, and later a number is missing where the type promises one.`,
        `A withDefaults helper copies only values that are present. The constraint makes sure that the options contain nothing the defaults do not have.`
      ],
      analogy: `If someone returns a questionnaire with "favourite colour:" left blank, you do not enter "blank" as their favourite colour. You keep the one you had on file.`,
      wrongCode: `interface RouteOptions {
  maxStops: number;
  avoidHills: boolean;
}

function plan(options: Partial<RouteOptions>): RouteOptions {
  return { maxStops: 8, avoidHills: false, ...options };
}

const settings = plan({ maxStops: undefined, avoidHills: true });
console.log(settings.maxStops.toFixed(0));`,
      compilerError: `No compiler error. At runtime:
TypeError: Cannot read properties of undefined (reading 'toFixed')`,
      code: `function withDefaults<Settings extends object>(defaults: Settings, options: Partial<Settings>): Settings {
  const merged = { ...defaults };
  for (const key of Object.keys(options) as (keyof Settings)[]) {
    const value = options[key];
    if (value !== undefined) merged[key] = value as Settings[keyof Settings];
  }
  return merged;
}

const routeDefaults = { maxStops: 8, avoidHills: false };
const route = withDefaults(routeDefaults, { maxStops: undefined, avoidHills: true });

console.log(route.maxStops.toFixed(0), route.avoidHills);
console.log(routeDefaults.avoidHills);`,
      compilerResult: `No errors.`,
      output: `8 true
false`,
      note: `The compiler option exactOptionalPropertyTypes forbids the explicit undefined at the call. It is not part of strict, so many projects need the helper.`
    }
  ]
};
