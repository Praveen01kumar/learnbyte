import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `6. Rules and conversions on top`,
  level: `advanced`,
  paragraphs: [
    `So far a schema answers whether a value has the right type. Real rules go further: a duration is positive, the end lies after the start. And real data often comes in a form you do not want to keep, such as a date as text.`,
    `Both are functions that take a schema and return a new one. refine runs a test on the value after the inner schema has accepted it. transform converts the accepted value, and the result has another type: Schema<string> goes in, Schema<Date> comes out. Infer follows, since it always reads the type of the final schema.`,
    `The test function receives T and not unknown. It can rely on the type and concentrate on the rule.`
  ],
  analogy: `Dough first has to be dough. Then somebody checks whether it has risen enough. Then it goes into the oven, and what comes out is no longer called dough.`,
  wrongCode: `interface Schema<T> {
  check: (input: unknown) => T | undefined;
}
declare function transform<A, B>(schema: Schema<A>, convert: (value: A) => B): Schema<B>;
declare const text: Schema<string>;

const words: Schema<string[]> = transform(text, (line) => line.split(" ").length);`,
  compilerError: `index.ts(7,7): error TS2322: Type 'Schema<number>' is not assignable to type 'Schema<string[]>'.
  Type 'number' is not assignable to type 'string[]'.`,
  code: `type Outcome<T> = { ok: true; value: T } | { ok: false; problem: string };
interface Schema<T> {
  check: (input: unknown) => Outcome<T>;
}

function refine<T>(schema: Schema<T>, test: (value: T) => boolean, problem: string): Schema<T> {
  return {
    check(input) {
      const outcome = schema.check(input);
      return outcome.ok && !test(outcome.value) ? { ok: false, problem } : outcome;
    },
  };
}
function transform<A, B>(schema: Schema<A>, convert: (value: A) => B): Schema<B> {
  return {
    check(input) {
      const outcome = schema.check(input);
      return outcome.ok ? { ok: true, value: convert(outcome.value) } : outcome;
    },
  };
}

const text: Schema<string> = {
  check: (input) => (typeof input === "string" ? { ok: true, value: input } : { ok: false, problem: "expected text" }),
};

const isoDay = refine(text, (day) => /^\\d{4}-\\d{2}-\\d{2}$/.test(day), "expected YYYY-MM-DD");
const premiere = transform(isoDay, (day) => new Date(\`\${day}T00:00:00Z\`));

const outcome = premiere.check("2027-03-14");
if (outcome.ok) console.log("weekday number", outcome.value.getUTCDay());
console.log(premiere.check("14 March"));
console.log(premiere.check(20270314));`,
  compilerResult: `No errors.`,
  output: `weekday number 0
{ ok: false, problem: 'expected YYYY-MM-DD' }
{ ok: false, problem: 'expected text' }`,
  note: `The pattern accepts 2027-02-31, which Date silently moves into March. A strict version compares the ISO text of the resulting date with the input.`,
  mistakes: [
    `Doing the conversion inside a refine test. The result is thrown away, as a test only answers yes or no.`,
    `Writing a test that depends on another field into the schema of a single field. Such rules belong on the surrounding object, where both values are present.`
  ],
  edgeCases: [
    `convert may throw, for example BigInt("x"). Validate first so that it cannot, or catch the error and turn it into a problem.`
  ],
  subsections: [
    {
      heading: `6.1 A rule that leaves a mark in the type`,
      level: `advanced`,
      paragraphs: [
        `After refine the value has been checked, but its type does not show it. A checked seat code and an arbitrary string look the same. If a function must only receive checked ones, let the refinement narrow.`,
        `The second overload of filter in the standard library does the same: pass a type predicate instead of a plain boolean function and the result type changes. Combine it with a brand, and only the schema can produce the branded type. How brands work is covered in User Defined Type Guards. Here the point is that a schema is the natural place to hand them out.`
      ],
      analogy: `A museum puts a sticker on your jacket when you have paid. The guards inside do not ask for the receipt again, they look for the sticker.`,
      wrongCode: `type SeatCode = string & { readonly checked: "seat" };

function reserve(seat: SeatCode): string {
  return \`reserved \${seat}\`;
}

reserve("B12");`,
      compilerError: `index.ts(7,9): error TS2345: Argument of type 'string' is not assignable to parameter of type 'SeatCode'.
  Type 'string' is not assignable to type '{ readonly checked: "seat"; }'.`,
      code: `interface Schema<T> {
  check: (input: unknown) => T | undefined;
}
type SeatCode = string & { readonly checked: "seat" };

function refineTo<T, Narrow extends T>(schema: Schema<T>, test: (value: T) => value is Narrow): Schema<Narrow> {
  return {
    check(input) {
      const value = schema.check(input);
      return value !== undefined && test(value) ? value : undefined;
    },
  };
}

const text: Schema<string> = { check: (input) => (typeof input === "string" ? input : undefined) };
const seatCode = refineTo(text, (value): value is SeatCode => /^[A-F]\\d{1,2}$/.test(value));

function reserve(seat: SeatCode): string {
  return \`reserved \${seat}\`;
}

for (const input of ["B12", "Z99"]) {
  const seat = seatCode.check(input);
  console.log(seat === undefined ? \`\${input} does not exist\` : reserve(seat));
}`,
      compilerResult: `No errors.`,
      output: `reserved B12
Z99 does not exist`,
      note: `A property named checked does not exist on the string. It is only there for the compiler, so never read it.`
    },
    {
      heading: `6.2 Remembering the input type as well`,
      level: `advanced`,
      paragraphs: [
        `With transforms a schema has two types: what it accepts and what it returns. The code that sends data, a form or a client, needs the first one. Our contract only knows the second.`,
        `Add a second type parameter for the input side. check still takes unknown, as nobody can promise anything about foreign data, so In has to appear in a phantom member to be visible. transform then keeps In and replaces Out.`,
        `This is the reason why Zod offers z.input beside z.infer. For schemas without transforms the two are the same.`
      ],
      analogy: `A laundry takes in dirty shirts and hands back clean ones. The sign at the entrance and the sign at the exit describe different things, although each customer has only one bag.`,
      wrongCode: `interface Schema<Out, In = Out> {
  check: (input: unknown) => Out | undefined;
  readonly accepts?: In;
}
type InputOf<S> = S extends Schema<unknown, infer In> ? In : never;

declare const showLength: Schema<number, \`\${number} min\`>;
const sent: InputOf<typeof showLength> = 45;`,
      compilerError: `index.ts(8,7): error TS2322: Type '45' is not assignable to type '\`\${number} min\`'.`,
      code: `interface Schema<Out, In = Out> {
  check: (input: unknown) => Out | undefined;
  readonly accepts?: In;
}
type InputOf<S> = S extends Schema<unknown, infer In> ? In : never;
type OutputOf<S> = S extends Schema<infer Out, unknown> ? Out : never;
type Minutes = \`\${number} min\`;

function transform<A, In, B>(schema: Schema<A, In>, convert: (value: A) => B): Schema<B, In> {
  return {
    check(input) {
      const value = schema.check(input);
      return value === undefined ? undefined : convert(value);
    },
  };
}

const isMinutes = (input: unknown): input is Minutes => typeof input === "string" && /^\\d+ min$/.test(input);
const minutes: Schema<Minutes> = { check: (input) => (isMinutes(input) ? input : undefined) };
const showLength = transform(minutes, (value) => parseInt(value, 10));

const sent: InputOf<typeof showLength> = "45 min";
const received: OutputOf<typeof showLength> = showLength.check(sent) ?? 0;
console.log(sent, "->", received + 5);`,
      compilerResult: `No errors.`,
      output: `45 min -> 50`,
      note: `Name the two helpers clearly. Mixing up input and output types is the most frequent source of confusing errors once transforms are in play.`
    }
  ]
};
