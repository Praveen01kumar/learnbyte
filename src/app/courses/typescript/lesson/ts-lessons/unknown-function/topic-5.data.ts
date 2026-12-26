import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `5. Safe parse wrappers`,
  level: `advanced`,
  paragraphs: [
    `Now the parts fit together. A safe parser is a function that takes unknown and returns either a typed value or a description of what is wrong. It does not throw, so the failure is visible in its return type and the caller has to deal with it.`,
    `The result is a union with a flag, for example ok. Test the flag, and the compiler gives you either value or problem. Exceptions remain for real surprises, and bad input is not one: users type nonsense every day.`,
    `Catching the exception from JSON.parse belongs in there too. One wrapper then turns "broken text", "wrong shape" and "all fine" into one kind of answer.`
  ],
  analogy: `A coin machine that swallows bad coins silently annoys people. One that returns the coin and shows "foreign currency" gets fed the right coin next time.`,
  wrongCode: `type Parsed<T> = { ok: true; value: T } | { ok: false; problem: string };

function parseAge(input: unknown): Parsed<number> {
  return typeof input === "number"
    ? { ok: true, value: input }
    : { ok: false, problem: "age must be a number" };
}

const age = parseAge("31");
console.log(age.value + 1);`,
  compilerError: `index.ts(10,17): error TS2339: Property 'value' does not exist on type 'Parsed<number>'.
  Property 'value' does not exist on type '{ ok: false; problem: string; }'.`,
  code: `type Parsed<T> = { ok: true; value: T } | { ok: false; problem: string };

function parseText<T>(text: string, parse: (input: unknown) => Parsed<T>): Parsed<T> {
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    return { ok: false, problem: "not valid JSON" };
  }
  return parse(data);
}

function parseAge(input: unknown): Parsed<number> {
  if (typeof input !== "number") return { ok: false, problem: "age must be a number" };
  if (input < 0) return { ok: false, problem: "age cannot be negative" };
  return { ok: true, value: input };
}

for (const text of ["31", '"31"', "-2", "{"]) {
  const age = parseText(text, parseAge);
  console.log(age.ok ? age.value + 1 : age.problem);
}`,
  compilerResult: `No errors.`,
  output: `32
age must be a number
age cannot be negative
not valid JSON`,
  note: `The try block contains nothing but JSON.parse. If the parser had an error of its own, it would not be mistaken for broken text.`,
  mistakes: [
    `Returning undefined for each kind of failure. The caller knows that something went wrong, but not what to tell the user.`,
    `Returning the original object after checking it. Build a new one from the fields you tested, and unexpected extras stay outside.`
  ],
  edgeCases: [
    `Checking large inputs costs time in proportion to their size. Do it once at the boundary and pass the typed result on.`
  ],
  subsections: [
    {
      heading: `5.1 Parsers built from parsers`,
      level: `advanced`,
      paragraphs: [
        `As every parser has the same form, they can be combined. A function takes a parser for one element and returns a parser for a list. Another takes a parser for each field and returns a parser for the object. With two or three such building blocks you describe most data.`,
        `That is the principle of validation libraries like Zod. If your project may use one, do so. Building a small version yourself once shows you that there is no magic in it.`
      ],
      analogy: `From one stencil for a letter and one for a digit you can check whole number plates. You do not cut a new stencil for each car.`,
      wrongCode: `type Parser<T> = (input: unknown) => T;

const text: Parser<string> = (input) => input;`,
      compilerError: `index.ts(3,41): error TS2322: Type 'unknown' is not assignable to type 'string'.`,
      code: `type Parser<T> = (input: unknown) => T;

const text: Parser<string> = (input) => {
  if (typeof input !== "string") throw new Error("expected text");
  return input;
};

function listOf<T>(item: Parser<T>): Parser<T[]> {
  return (input) => {
    if (!Array.isArray(input)) throw new Error("expected a list");
    const entries: unknown[] = input;
    return entries.map((entry) => item(entry));
  };
}

function optional<T>(inner: Parser<T>): Parser<T | undefined> {
  return (input) => (input === undefined ? undefined : inner(input));
}

const tags = optional(listOf(text));
console.log(tags(["oak", "ash"])?.join("+"));
console.log(tags(undefined));
try {
  tags(["oak", 5]);
} catch (error) {
  console.log(error instanceof Error ? error.message : "failed");
}`,
      compilerResult: `No errors.`,
      output: `oak+ash
undefined
expected text`,
      note: `These parsers throw because that keeps the combinators short. Catch the error once at the outside and turn it into a result.`
    },
    {
      heading: `5.2 Messages that say where`,
      level: `advanced`,
      paragraphs: [
        `"expected text" is of little help for a file with four hundred entries. Pass a path along, and extend it at every level: the list adds the index, the object adds the field name. The message then points at the exact place.`,
        `It costs one additional parameter. Whoever has to correct the file will thank you.`
      ],
      analogy: `"Something in the building is leaking" keeps the plumber busy all day. "Third floor, kitchen, under the sink" takes him ten minutes.`,
      code: `type PathParser<T> = (input: unknown, path: string) => T;

const amount: PathParser<number> = (input, path) => {
  if (typeof input !== "number") throw new Error(\`\${path}: expected number, got \${typeof input}\`);
  return input;
};

function each<T>(item: PathParser<T>): PathParser<T[]> {
  return (input, path) => {
    if (!Array.isArray(input)) throw new Error(\`\${path}: expected list\`);
    return (input as unknown[]).map((entry, index) => item(entry, \`\${path}[\${index}]\`));
  };
}

function field<T>(name: string, parser: PathParser<T>): PathParser<T> {
  return (input, path) => {
    if (typeof input !== "object" || input === null) throw new Error(\`\${path}: expected object\`);
    const entry: unknown = Object.entries(input).find(([key]) => key === name)?.[1];
    return parser(entry, \`\${path}.\${name}\`);
  };
}

const rainfall = field("rain", each(amount));
console.log(rainfall({ rain: [4, 0, 11] }, "$"));
try {
  rainfall({ rain: [4, "dry", 11] }, "$");
} catch (error) {
  console.log(error instanceof Error ? error.message : "failed");
}`,
      compilerResult: `No errors.`,
      output: `[ 4, 0, 11 ]
$.rain[1]: expected number, got string`,
      note: `A $ for the root is a common convention from JSONPath. The name of the file works just as well as a start.`
    }
  ]
};
