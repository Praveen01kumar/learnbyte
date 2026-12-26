import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `2. Getting the type out of the schema`,
  level: `intermediate`,
  paragraphs: [
    `The outside world should never have to write the static type by hand. The information is already there, inside Schema<T>. A conditional type with infer takes it out: if S is a schema of something, give me the something.`,
    `typeof connects the two worlds. The schema is a value, so typeof trackSchema is its static type, and Infer<typeof trackSchema> is the type of the data it lets through. Change the schema and the derived type follows on the next compile. Every place that relied on the old form lights up.`,
    `No code is generated and nothing happens at runtime. Infer is erased like every other type.`
  ],
  analogy: `A baker who owns the cake tin does not need a drawing of the cake. Press the tin into the dough and you have the outline.`,
  wrongCode: `interface Schema<T> {
  check: (input: unknown) => T | undefined;
}
type Infer<S> = S extends Schema<infer T> ? T : never;

const passengers: Schema<number> = {
  check: (input) => (typeof input === "number" ? input : undefined),
};

const uphill: Infer<typeof passengers> = "forty";`,
  compilerError: `index.ts(10,7): error TS2322: Type 'string' is not assignable to type 'number'.`,
  code: `interface Schema<T> {
  check: (input: unknown) => T | undefined;
}
type Infer<S> = S extends Schema<infer T> ? T : never;

const passengers: Schema<number> = {
  check: (input) => (typeof input === "number" ? input : undefined),
};
const direction: Schema<"up" | "down"> = {
  check: (input) => (input === "up" || input === "down" ? input : undefined),
};

type Passengers = Infer<typeof passengers>;
type Direction = Infer<typeof direction>;

function log(count: Passengers, way: Direction): string {
  return \`funicular going \${way} with \${count}\`;
}

console.log(log(passengers.check(38) ?? 0, direction.check("up") ?? "down"));`,
  compilerResult: `No errors.`,
  output: `funicular going up with 38`,
  note: `Hover over the alias in your editor to see what was inferred. That is the quickest test of a schema library.`,
  mistakes: [
    `Keeping the old interface next to the schema "for documentation". It is the second description you wanted to get rid of.`,
    `Writing Infer<passengers> without typeof. The schema is a value, and type arguments have to be types.`
  ],
  edgeCases: [
    `A handwritten type can still be useful as a cross-check. Annotate the schema with Schema<Contract> and the compiler reports when the two differ.`
  ],
  subsections: [
    {
      heading: `2.1 The type parameter has to be visible`,
      level: `advanced`,
      paragraphs: [
        `Here is a trap for authors of libraries. TypeScript compares shapes, so a type parameter that appears in no member plays no part in the comparison. Schema<string> and Schema<number> then become interchangeable, and a schema for text can be handed to code that wants numbers. No error, no warning.`,
        `What makes this easy to overlook is that Infer often still gives the right answer. When both sides are the same interface, the compiler reads the type arguments directly. For an object without an annotation it has only the shape to go by, finds no T in it, and infers unknown.`,
        `In our contract T appears in the return type of check, and all is well. If you ever design a schema that answers with a plain boolean, add a member that mentions T, even one that is never filled. Such a member is often called a phantom.`
      ],
      analogy: `Two parcels with identical wrapping and no label are the same parcel to the postman, whatever you know about the contents.`,
      wrongCode: `interface Schema<T> {
  readonly accepts: (input: unknown) => boolean;
}

function read<T>(schema: Schema<T>, input: unknown): T | undefined {
  return schema.accepts(input) ? (input as T) : undefined;
}

const text: Schema<string> = { accepts: (input) => typeof input === "string" };
const waxDegrees: Schema<number> = text;

const degrees = read(waxDegrees, "62");
if (degrees !== undefined) console.log(degrees + 5);`,
      compilerError: `No compiler error. At runtime:
625`,
      code: `interface Schema<T> {
  readonly accepts: (input: unknown) => boolean;
  readonly output?: T;
}

function read<T>(schema: Schema<T>, input: unknown): T | undefined {
  return schema.accepts(input) ? (input as T) : undefined;
}

const text: Schema<string> = { accepts: (input) => typeof input === "string" };
const waxDegrees: Schema<number> = { accepts: (input) => typeof input === "number" };

// @ts-expect-error a text schema is no longer a number schema
const mixedUp: Schema<number> = text;

console.log(read(waxDegrees, "62"), read(waxDegrees, 62));
console.log("output" in waxDegrees, "output" in mixedUp);`,
      compilerResult: `No errors.`,
      output: `undefined 62
false false`,
      note: `The phantom never exists at runtime, as the last line of the output shows. Do not read it.`
    },
    {
      heading: `2.2 One name for the schema and its type`,
      level: `intermediate`,
      paragraphs: [
        `Types and values live in separate namespaces. You may therefore call both by the same name, a const Permit and a type Permit. An import brings both, and code reads naturally: Permit.check(data) at the border, Permit as a parameter type everywhere else.`,
        `Forget the type half and the compiler tells you with TS2749 that a value is being used as a type.`
      ],
      analogy: `"Orange" is a fruit and a colour. Nobody is confused, since the sentence around the word makes clear which one you mean.`,
      wrongCode: `const Permit = {
  check: (input: unknown): { plot: number } | undefined =>
    typeof input === "number" ? { plot: input } : undefined,
};

function stamp(permit: Permit): string {
  return \`plot \${permit.plot}\`;
}`,
      compilerError: `index.ts(6,24): error TS2749: 'Permit' refers to a value, but is being used as a type here. Did you mean 'typeof Permit'?`,
      code: `// file: permit.ts
interface Schema<T> {
  check: (input: unknown) => T | undefined;
}
type Infer<S> = S extends Schema<infer T> ? T : never;

export const Permit = {
  check: (input: unknown): { plot: number } | undefined =>
    typeof input === "number" ? { plot: input } : undefined,
};
export type Permit = Infer<typeof Permit>;
// file: index.ts
import { Permit } from "./permit.js";

function stamp(permit: Permit): string {
  return \`plot \${permit.plot} may be dug\`;
}

const permit = Permit.check(17);
console.log(permit ? stamp(permit) : "refused");`,
      compilerResult: `No errors.`,
      output: `plot 17 may be dug`,
      note: `Permit is not annotated with Schema here, and Infer works anyway. Structural typing looks at the check member only.`
    }
  ]
};
