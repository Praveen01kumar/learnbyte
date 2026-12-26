import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `1. The contract that every schema fulfils`,
  level: `intermediate`,
  paragraphs: [
    `Start with the smallest useful definition. A schema for T is an object with one function, check. It takes an unknown input and answers with an outcome: either a value of type T or a list of problems. Everything else in this lesson is a way to produce such objects.`,
    `Why an object and not a bare function? A function would do for now. An object can carry more information later, for example a list of fields or a flag for optional ones, without changing the code that uses it.`,
    `Notice the direction of the types. unknown goes in, T comes out, and the body has to earn the T by testing. If the test in the body does not justify the type, the compiler complains, because typeof narrows and nothing else does. The honest part of the library is therefore checked by TypeScript itself.`
  ],
  analogy: `A coin tester in a ticket machine accepts whatever you throw in. What drops into the cash box is a real coin, and everything else falls back into the tray with a click.`,
  diagram: `unknown --> check --> { ok: true,  value: T }
                 \\--> { ok: false, problems: string[] }`,
  wrongCode: `type Outcome<T> = { ok: true; value: T } | { ok: false; problems: string[] };
interface Schema<T> {
  check: (input: unknown) => Outcome<T>;
}

const stageWidth: Schema<number> = {
  check: (input) =>
    typeof input === "string" ? { ok: true, value: input } : { ok: false, problems: ["width expected"] },
};`,
  compilerError: `index.ts(8,5): error TS2322: Type '{ ok: true; value: string; problems?: undefined; } | { ok: false; problems: string[]; value?: undefined; }' is not assignable to type 'Outcome<number>'.
  Type '{ ok: true; value: string; problems?: undefined; }' is not assignable to type 'Outcome<number>'.
    Type '{ ok: true; value: string; problems?: undefined; }' is not assignable to type '{ ok: true; value: number; }'.
      Types of property 'value' are incompatible.
        Type 'string' is not assignable to type 'number'.`,
  code: `type Outcome<T> = { ok: true; value: T } | { ok: false; problems: string[] };
interface Schema<T> {
  check: (input: unknown) => Outcome<T>;
}

const puppetName: Schema<string> = {
  check: (input) =>
    typeof input === "string"
      ? { ok: true, value: input }
      : { ok: false, problems: [\`expected string, got \${typeof input}\`] },
};

for (const candidate of ["Kasperl", 12]) {
  const outcome = puppetName.check(candidate);
  console.log(outcome.ok ? outcome.value.toUpperCase() : outcome.problems.join("; "));
}`,
  compilerResult: `No errors.`,
  output: `KASPERL
expected string, got number`,
  note: `check is declared as a property with a function type, not as a method. With strictFunctionTypes, function properties are compared more strictly than methods, and a library should ask for the strict version.`,
  mistakes: [
    `Returning a boolean from check. The caller learns that something is wrong and not what, and the narrowed type is lost at the function border.`,
    `Throwing for bad input inside check. A list of problems cannot be collected if the first one leaves the building.`
  ],
  edgeCases: [
    `typeof null is "object" and typeof [] is too. Both matter as soon as you check objects.`
  ],
  subsections: [
    {
      heading: `1.1 One factory for the simple values`,
      level: `intermediate`,
      paragraphs: [
        `string, number and boolean differ in a single word, the result of typeof. So write one factory. A small interface maps each word to its static type, and the generic parameter picks from it.`,
        `Inside the factory TypeScript cannot narrow, since it does not know which kind you will ask for. One assertion is needed. That is normal for a library: a few audited lines with as, so that all the code outside does without.`,
        `Numbers need special treatment. NaN is of type number and useless in every calculation. JSON cannot contain it, but a form that went through Number() can. Reject it in the factory, once.`
      ],
      analogy: `A turnstile for adults, children and seniors is the same machine with a different sticker. Nobody builds three.`,
      wrongCode: `const isNumber = (input: unknown): input is number => typeof input === "number";

const forgeTemperature: unknown = Number("very hot");
if (isNumber(forgeTemperature)) {
  console.log("accepted:", forgeTemperature, "next step:", forgeTemperature + 50);
}`,
      compilerError: `No compiler error. At runtime:
accepted: NaN next step: NaN`,
      code: `type Outcome<T> = { ok: true; value: T } | { ok: false; problems: string[] };
interface Schema<T> {
  check: (input: unknown) => Outcome<T>;
}
interface Kinds {
  string: string;
  number: number;
  boolean: boolean;
}

function simple<K extends keyof Kinds>(kind: K): Schema<Kinds[K]> {
  return {
    check: (input) =>
      typeof input === kind && !Number.isNaN(input)
        ? { ok: true, value: input as Kinds[K] }
        : { ok: false, problems: [\`expected \${kind}\`] },
  };
}

const degrees = simple("number");
const bellowsOn = simple("boolean");
console.log(degrees.check(1150));
console.log(degrees.check(NaN));
console.log(bellowsOn.check("yes"));`,
      compilerResult: `No errors.`,
      output: `{ ok: true, value: 1150 }
{ ok: false, problems: [ 'expected number' ] }
{ ok: false, problems: [ 'expected boolean' ] }`,
      note: `Infinity still passes. If your numbers go back into JSON, where Infinity becomes null, use Number.isFinite for the number case.`
    },
    {
      heading: `1.2 Fixed words and the types they keep`,
      level: `intermediate`,
      paragraphs: [
        `Many fields allow a handful of words: a status, a size, a language. The schema receives the allowed values and the static type should be their union, not string.`,
        `Whether that works is decided by the constraint. With T extends string the compiler keeps the literals it sees in the call. Leave the constraint out, and an array of words is inferred as string[], so the schema forgets exactly what you told it.`
      ],
      analogy: `Ask a child to choose "one of these three ice creams" and you get a usable answer. "Choose an ice cream" ends with a flavour that nobody sells.`,
      wrongCode: `function oneOf<T>(allowed: readonly T[]): (input: unknown) => T | undefined {
  return (input) => allowed.find((word) => word === input);
}

const readMount = oneOf(["horse", "swan", "coach"]);
const mount: "horse" | "swan" | "coach" | undefined = readMount("swan");`,
      compilerError: `index.ts(6,7): error TS2322: Type 'string | undefined' is not assignable to type '"horse" | "swan" | "coach" | undefined'.
  Type 'string' is not assignable to type '"horse" | "swan" | "coach" | undefined'.`,
      code: `type Outcome<T> = { ok: true; value: T } | { ok: false; problems: string[] };
interface Schema<T> {
  check: (input: unknown) => Outcome<T>;
}

function oneOf<T extends string>(...allowed: readonly T[]): Schema<T> {
  return {
    check(input) {
      const match = allowed.find((word) => word === input);
      return match === undefined
        ? { ok: false, problems: [\`expected one of: \${allowed.join(", ")}\`] }
        : { ok: true, value: match };
    },
  };
}

const mount = oneOf("horse", "swan", "coach");
const chosen = mount.check("swan");
if (chosen.ok) {
  const animal: "horse" | "swan" | "coach" = chosen.value;
  console.log("next ride on the", animal);
}
console.log(mount.check("dragon"));`,
      compilerResult: `No errors.`,
      output: `next ride on the swan
{ ok: false, problems: [ 'expected one of: horse, swan, coach' ] }`,
      note: `Returning the element found in allowed avoids an assertion. The match already has the type T.`
    },
    {
      heading: `1.3 An outcome or an exception`,
      level: `intermediate`,
      paragraphs: [
        `Callers want two styles. At a form you expect mistakes, and an outcome you have to look at is right. When you read a configuration at start-up, a mistake is the end, and an exception saves you an if.`,
        `Keep check as the base and build the throwing version on top. The other direction would mean catching exceptions to turn them back into data. Give the error class a list of problems, because the caller may want to show them one per line.`
      ],
      analogy: `The swimming pool attendant writes small things on a list for the evening. A child in the deep end is not something for the list.`,
      wrongCode: `type Outcome<T> = { ok: true; value: T } | { ok: false; problems: string[] };

const iceDepth: Outcome<number> = JSON.parse('{"ok":false,"problems":["too thin"]}');
console.log(iceDepth.value.toFixed(1));`,
      compilerError: `index.ts(4,22): error TS2339: Property 'value' does not exist on type 'Outcome<number>'.
  Property 'value' does not exist on type '{ ok: false; problems: string[]; }'.`,
      code: `type Outcome<T> = { ok: true; value: T } | { ok: false; problems: string[] };
interface Schema<T> {
  check: (input: unknown) => Outcome<T>;
}

class ValidationError extends Error {
  constructor(readonly problems: readonly string[]) {
    super(\`\${problems.length} problem(s): \${problems.join("; ")}\`);
    this.name = "ValidationError";
  }
}

function parse<T>(schema: Schema<T>, input: unknown): T {
  const outcome = schema.check(input);
  if (outcome.ok) return outcome.value;
  throw new ValidationError(outcome.problems);
}

const iceDepth: Schema<number> = {
  check: (input) =>
    typeof input === "number" && input >= 5 ? { ok: true, value: input } : { ok: false, problems: ["ice needs 5 cm"] },
};

console.log(parse(iceDepth, 7.5).toFixed(1));
try {
  parse(iceDepth, 3);
} catch (error) {
  console.log(error instanceof ValidationError ? \`\${error.name}, \${error.message}\` : error);
}`,
      compilerResult: `No errors.`,
      output: `7.5
ValidationError, 1 problem(s): ice needs 5 cm`,
      note: `In Zod the two styles are called safeParse and parse. Now you know which one is built on the other here.`
    }
  ]
};
