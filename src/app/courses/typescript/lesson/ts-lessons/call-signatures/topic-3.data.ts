import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `3. Several call signatures in one type`,
  level: `intermediate`,
  paragraphs: [
    `An object type may contain more than one call signature. Together they form an overload set: the callable can be used in each of the listed ways, and each way has its own result type. A function that returns one price for one code and a list for several codes is a typical case.`,
    `When you call it, the compiler goes through the signatures from top to bottom and takes the first that accepts your arguments. Order therefore matters. Put the specific signature above the general one, or the specific one will never be chosen.`,
    `Overloads in a type are different from overloads on a function declaration in one respect: there is no implementation next to them. The type describes only what callers see. Somewhere else a function has to be assigned to it, and that is the moment when the compiler gets strict.`
  ],
  analogy: `An information desk has one clerk and a sign: "Lost property: bring your ticket. Timetables: name your destination." There is one counter, and what you get depends on what you bring.`,
  wrongCode: `interface PriceLookup {
  (code: string): number;
  (codes: string[]): number[];
}

declare const price: PriceLookup;
const total = price(["tea", "scone"]) + 2;`,
  compilerError: `index.ts(7,15): error TS2365: Operator '+' cannot be applied to types 'number[]' and 'number'.`,
  code: `interface PriceLookup {
  (code: string): number;
  (codes: string[]): number[];
}

const list: Record<string, number> = { tea: 2.8, scone: 3.4, jam: 0.9 };

function lookup(code: string): number;
function lookup(codes: string[]): number[];
function lookup(input: string | string[]): number | number[] {
  return Array.isArray(input) ? input.map((code) => list[code] ?? 0) : list[input] ?? 0;
}

const price: PriceLookup = lookup;
console.log(price("tea") + 2);
console.log(price(["scone", "jam"]).length);`,
  compilerResult: `No errors.`,
  output: `4.8
2`,
  note: `An overloaded function declaration matches an overloaded type signature by signature. No assertion is needed, which makes this the cleanest way to implement such a type.`,
  mistakes: [
    `Placing a general signature first. The later ones are then unreachable, and no error tells you.`,
    `Using overloads where a union parameter with a single return type would do. If the result type is the same for all inputs, write one signature.`
  ],
  edgeCases: [
    `ReturnType and Parameters look only at the last signature of an overload set, so derived types cover just that one.`
  ],
  subsections: [
    {
      heading: `3.1 Why an arrow function does not fit an overload set`,
      level: `intermediate`,
      paragraphs: [
        `Assign an arrow function with a union parameter to an overloaded type and you get TS2322. The compiler checks each signature on its own: for a text the type promises a string, but your arrow returns string | number[]. It does not analyse the branches of the body to see that the right one is taken.`,
        `You have two honest ways out. Use a function declaration with overloads, as above. Or write the arrow and assert the type in one place, with a test for each signature. Annotating the parameter as any also silences the error, and the body along with it.`
      ],
      analogy: `The contract says: a window seat for those who book early, an aisle seat for the rest. "Everyone gets some seat" is not the same promise, even if you intend to do it right.`,
      wrongCode: `interface Repeat {
  (text: string, times: number): string;
  (value: number, times: number): number[];
}

const repeat: Repeat = (input: string | number, times: number) =>
  typeof input === "string" ? input.repeat(times) : Array<number>(times).fill(input);`,
      compilerError: `index.ts(6,7): error TS2322: Type '(input: string | number, times: number) => string | number[]' is not assignable to type 'Repeat'.
  Type 'string | number[]' is not assignable to type 'string'.
    Type 'number[]' is not assignable to type 'string'.`,
      code: `interface Repeat {
  (text: string, times: number): string;
  (value: number, times: number): number[];
}

const repeat = ((input: string | number, times: number) =>
  typeof input === "string"
    ? input.repeat(times)
    : Array<number>(times).fill(input)) as Repeat;

const line: string = repeat("-=", 6);
const zeros: number[] = repeat(0, 3);
console.log(line);
console.log(zeros);`,
      compilerResult: `No errors.`,
      output: `-=-=-=-=-=-=
[ 0, 0, 0 ]`,
      note: `The assertion compares the types only loosely. Swap the two branches and it still compiles, so this version deserves a test for each signature.`
    },
    {
      heading: `3.2 Unions do not match two signatures at once`,
      level: `intermediate`,
      paragraphs: [
        `Suppose a variable is string | number and you pass it to the overloaded function. Each overload accepts one half, none accepts the union. The compiler does not split your argument, and you get TS2769, "No overload matches this call", followed by the reason for each candidate.`,
        `If callers are likely to have such a union, add a signature for it at the end. It costs one line and a wider result type.`
      ],
      analogy: `Two ticket machines, one for coins, one for cards. Hold out a purse and say "coins or a card, I'm not sure", and neither machine can start.`,
      wrongCode: `interface Pad {
  (value: number): string;
  (value: string): string[];
}

declare const pad: Pad;
declare const scanned: string | number;
pad(scanned);`,
      compilerError: `index.ts(8,5): error TS2769: No overload matches this call.
  Overload 1 of 2, '(value: number): string', gave the following error.
    Argument of type 'string | number' is not assignable to parameter of type 'number'.
      Type 'string' is not assignable to type 'number'.
  Overload 2 of 2, '(value: string): string[]', gave the following error.
    Argument of type 'string | number' is not assignable to parameter of type 'string'.
      Type 'number' is not assignable to type 'string'.`,
      code: `interface Pad {
  (value: number): string;
  (value: string): string[];
  (value: string | number): string | string[];
}

function padImpl(value: number): string;
function padImpl(value: string): string[];
function padImpl(value: string | number): string | string[];
function padImpl(value: string | number): string | string[] {
  return typeof value === "number" ? String(value).padStart(4, "0") : [...value];
}

const pad: Pad = padImpl;
const scans: (string | number)[] = [42, "A7"];
for (const scan of scans) {
  console.log(pad(scan));
}`,
      compilerResult: `No errors.`,
      output: `0042
[ 'A', '7' ]`,
      note: `The implementation signature is invisible to callers, which is why the union version is listed a second time above it.`
    }
  ]
};
