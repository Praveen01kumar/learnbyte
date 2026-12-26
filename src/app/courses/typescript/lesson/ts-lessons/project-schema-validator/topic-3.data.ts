import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `3. Objects built from smaller schemas`,
  level: `intermediate`,
  paragraphs: [
    `A schema for an object is a table: field name to schema. The result type is a mapped type over that table, where each field gets the inferred type of its schema. One line of types does the job that people expect to be magic.`,
    `At runtime the function walks over the entries of the table, checks each field, collects the good values in a new object and the problems in a list. Two decisions hide in there. The function reports every bad field, not only the first. And it builds a fresh object instead of returning the input, so fields the schema does not know are left behind.`,
    `At the end the collected values are a Record<string, unknown>, and only you know that the loop has visited each key. This is the second place for an assertion.`
  ],
  analogy: `An airport checks passport, ticket and bag at three desks. You may board when all three have stamped the card, and if two refuse you want to hear about both before you queue again.`,
  wrongCode: `interface Schema<T> {
  check: (input: unknown) => { ok: true; value: T } | { ok: false; problems: string[] };
}
type Infer<S> = S extends Schema<infer T> ? T : never;
type ObjectOf<Shape> = { [Key in keyof Shape]: Infer<Shape[Key]> };

declare const foraySchema: { species: Schema<string>; grams: Schema<number> };
const find: ObjectOf<typeof foraySchema> = { species: "chanterelle", gram: 240 };`,
  compilerError: `index.ts(8,70): error TS2322: Type '{ species: string; gram: number; }' is not assignable to type 'ObjectOf<{ species: Schema<string>; grams: Schema<number>; }>'.
  Object literal may only specify known properties, but 'gram' does not exist in type 'ObjectOf<{ species: Schema<string>; grams: Schema<number>; }>'. Did you mean to write 'grams'?`,
  code: `type Outcome<T> = { ok: true; value: T } | { ok: false; problems: string[] };
interface Schema<T> {
  check: (input: unknown) => Outcome<T>;
}
type Infer<S> = S extends Schema<infer T> ? T : never;
type Shape = Record<string, Schema<unknown>>;
type ObjectOf<S extends Shape> = { [Key in keyof S]: Infer<S[Key]> };

function object<S extends Shape>(shape: S): Schema<ObjectOf<S>> {
  return {
    check(input) {
      if (typeof input !== "object" || input === null) return { ok: false, problems: ["expected an object"] };
      const source = new Map<string, unknown>(Object.entries(input));
      const value: Record<string, unknown> = {};
      const problems: string[] = [];
      for (const [key, field] of Object.entries(shape)) {
        const outcome = field.check(source.get(key));
        if (outcome.ok) value[key] = outcome.value;
        else problems.push(...outcome.problems.map((problem) => \`\${key}: \${problem}\`));
      }
      return problems.length > 0 ? { ok: false, problems } : { ok: true, value: value as ObjectOf<S> };
    },
  };
}

const text: Schema<string> = {
  check: (input) => (typeof input === "string" ? { ok: true, value: input } : { ok: false, problems: ["not a text"] }),
};
const grams: Schema<number> = {
  check: (input) => (typeof input === "number" ? { ok: true, value: input } : { ok: false, problems: ["not a weight"] }),
};

const find = object({ species: text, grams, place: object({ forest: text }) });
const good = find.check({ species: "chanterelle", grams: 240, place: { forest: "Eibenwald" }, mood: "happy" });
console.log(good);
console.log(find.check({ grams: "a lot", place: {} }));`,
  compilerResult: `No errors.`,
  output: `{
  ok: true,
  value: {
    species: 'chanterelle',
    grams: 240,
    place: { forest: 'Eibenwald' }
  }
}
{
  ok: false,
  problems: [
    'species: not a text',
    'grams: not a weight',
    'place: forest: not a text'
  ]
}`,
  note: `The nested object needed no extra code. object returns a schema, and a schema is what the table expects. That is the whole benefit of having one contract.`,
  mistakes: [
    `Checking with typeof input === "object" and forgetting null. The very next property access throws.`,
    `Returning the input itself after the checks. Unknown fields travel along, and later code may write them to a database.`
  ],
  edgeCases: [
    `The function creates new objects on every level. For a large list that costs time and memory, and is usually still cheap compared with JSON.parse and the network.`
  ],
  subsections: [
    {
      heading: `3.1 Lists of anything that has a schema`,
      level: `intermediate`,
      paragraphs: [
        `array takes the schema of an element and returns the schema of a list. Its static type is Infer's favourite case: Schema<T> in, Schema<T[]> out.`,
        `Array.isArray narrows unknown to any[], and that any is a hole. Assign the result to string[] and the compiler is content without a single element having been looked at. Go through a variable of type unknown[] and the hole is closed.`,
        `Put the index in the message. "expected number" is no help in a list of eight hundred entries.`
      ],
      analogy: `A box labelled "eggs, one dozen" tells you nothing about the eggs. You open it and look at each, and if one is cracked you point at it.`,
      wrongCode: `function readStringNumbers(input: unknown): number[] {
  if (!Array.isArray(input)) return [];
  return input;
}

const lengths = readStringNumbers([90, "85", 60]);
console.log(lengths.reduce((sum, length) => sum + length, 0));`,
      compilerError: `No compiler error. At runtime:
908560`,
      code: `type Outcome<T> = { ok: true; value: T } | { ok: false; problems: string[] };
interface Schema<T> {
  check: (input: unknown) => Outcome<T>;
}

function array<T>(element: Schema<T>): Schema<T[]> {
  return {
    check(input) {
      if (!Array.isArray(input)) return { ok: false, problems: ["expected a list"] };
      const items: unknown[] = input;
      const value: T[] = [];
      const problems: string[] = [];
      items.forEach((item, index) => {
        const outcome = element.check(item);
        if (outcome.ok) value.push(outcome.value);
        else problems.push(...outcome.problems.map((problem) => \`[\${index}] \${problem}\`));
      });
      return problems.length > 0 ? { ok: false, problems } : { ok: true, value };
    },
  };
}

const stringLength: Schema<number> = {
  check: (input) =>
    typeof input === "number" ? { ok: true, value: input } : { ok: false, problems: [\`\${typeof input} is no length\`] },
};

console.log(array(stringLength).check([90, 85, 60]));
console.log(array(stringLength).check([90, "85", null]));
console.log(array(array(stringLength)).check([[90], [true]]));`,
      compilerResult: `No errors.`,
      output: `{ ok: true, value: [ 90, 85, 60 ] }
{
  ok: false,
  problems: [ '[1] string is no length', '[2] object is no length' ]
}
{ ok: false, problems: [ '[1] [0] boolean is no length' ] }`,
      note: `forEach skips holes in a sparse array. JSON cannot produce any, but if your lists come from code, use for...of over items.entries(), which visits holes as undefined.`
    },
    {
      heading: `3.2 Fields that may be absent`,
      level: `advanced`,
      paragraphs: [
        `An optional field has two sides. At runtime undefined must be accepted. In the static type the key should get a question mark, and that is harder than it looks: a field of type string | undefined is still a required key, and callers who build such an object have to write it out.`,
        `The mapped type cannot add a question mark to some keys and leave others alone in one go. So divide the keys in two groups, map each, and join them with an intersection. To tell the groups apart, let the optional schemas carry a marker, which is the extra information an object contract makes possible.`,
        `The intersection looks ugly on hover. Mapping over it once more flattens it into a single object type.`
      ],
      analogy: `On a registration card "middle name" may stay blank. A card that forces you to write "I have no middle name" is formally the same information and annoys everyone.`,
      wrongCode: `interface PuppetShow {
  title: string;
  ageLimit: number | undefined;
}

const show: PuppetShow = { title: "The Clockmaker's Daughter" };`,
      compilerError: `index.ts(6,7): error TS2741: Property 'ageLimit' is missing in type '{ title: string; }' but required in type 'PuppetShow'.`,
      code: `interface Schema<T> {
  check: (input: unknown) => { ok: true; value: T } | { ok: false; problem: string };
}
interface OptionalSchema<T> extends Schema<T | undefined> {
  readonly optional: true;
}
type Infer<S> = S extends Schema<infer T> ? T : never;
type OptionalKeys<S> = { [Key in keyof S]: S[Key] extends OptionalSchema<unknown> ? Key : never }[keyof S];
type Flatten<T> = { [Key in keyof T]: T[Key] };
type ObjectOf<S> = Flatten<
  { [Key in Exclude<keyof S, OptionalKeys<S>>]: Infer<S[Key]> } & { [Key in OptionalKeys<S>]?: Infer<S[Key]> }
>;

function optional<T>(inner: Schema<T>): OptionalSchema<T> {
  return {
    optional: true,
    check: (input) => (input === undefined ? { ok: true, value: undefined } : inner.check(input)),
  };
}

const text: Schema<string> = {
  check: (input) => (typeof input === "string" ? { ok: true, value: input } : { ok: false, problem: "not a text" }),
};
const age: Schema<number> = {
  check: (input) => (typeof input === "number" ? { ok: true, value: input } : { ok: false, problem: "not an age" }),
};

const showShape = { title: text, ageLimit: optional(age) };
type PuppetShow = ObjectOf<typeof showShape>;

const shows: PuppetShow[] = [{ title: "The Clockmaker's Daughter" }, { title: "Night Mail", ageLimit: 8 }];
for (const { title, ageLimit } of shows) console.log(title, ageLimit ?? "for everyone");
console.log(showShape.ageLimit.check(undefined), showShape.ageLimit.check("eight"));`,
      compilerResult: `No errors.`,
      output: `The Clockmaker's Daughter for everyone
Night Mail 8
{ ok: true, value: undefined } { ok: false, problem: 'not an age' }`,
      note: `JSON has no undefined, only absent keys and null. If the other side sends null for "nothing", you need a nullable schema as well, one of the exercises.`
    },
    {
      heading: `3.3 Unknown and inherited keys`,
      level: `advanced`,
      paragraphs: [
        `Data can contain more than you asked for. Dropping the extras silently is a friendly default for responses from a server, which may add fields at any time. For a settings file it is a poor one: a misspelled key disappears and the default value applies. Offer a strict mode that reports extras.`,
        `Another trap is inheritance. Every ordinary object has toString and constructor through its prototype, so the operator in and a plain property read find things that the sender never sent. Object.hasOwn looks at the object itself only. The version above avoided the problem by copying the entries to a Map.`
      ],
      analogy: `A customs form asks for the goods you carry. "My grandfather once owned a shop" is true and does not belong in the box.`,
      wrongCode: `const settings: object = JSON.parse('{"volume":4}');

for (const key of ["volume", "brightness", "constructor"]) {
  console.log(key, key in settings);
}`,
      compilerError: `No compiler error. At runtime:
volume true
brightness false
constructor true`,
      code: `type Mode = "strip" | "strict";

function pickKnown(input: object, known: readonly string[], mode: Mode): { value: Map<string, unknown>; extras: string[] } {
  const value = new Map<string, unknown>();
  for (const [key, entry] of Object.entries(input)) {
    if (known.includes(key)) value.set(key, entry);
  }
  const extras = mode === "strict" ? Object.keys(input).filter((key) => !known.includes(key)) : [];
  return { value, extras };
}

const settings: object = JSON.parse('{"volume":4,"brigthness":9}');
const known = ["volume", "brightness", "constructor"];

console.log(pickKnown(settings, known, "strip"));
console.log(pickKnown(settings, known, "strict").extras);
console.log(Object.hasOwn(settings, "constructor"));`,
      compilerResult: `No errors.`,
      output: `{ value: Map(1) { 'volume' => 4 }, extras: [] }
[ 'brigthness' ]
false`,
      note: `JSON.parse creates a real own property when the text contains the key __proto__. Copying unknown keys into a plain object with value[key] = entry can then change its prototype. Walking over the keys of your schema avoids it.`
    }
  ]
};
