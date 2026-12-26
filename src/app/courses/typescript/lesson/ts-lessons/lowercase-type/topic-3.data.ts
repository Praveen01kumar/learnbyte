import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `3. Runtime helpers with exact return types`,
  level: `intermediate`,
  paragraphs: [
    `Declaring a helper that returns Lowercase<string> is enough for open-ended text. For a fixed set of names you want more: pass "EUR" and get the type "eur" back, so the result can index an object with those keys. As with every string helper, that calls for a type parameter that captures the literal.`,
    `The signature is lower<T extends string>(text: T): Lowercase<T>. For each call T is the literal in the argument, and the compiler evaluates the return type. The body contains the only assertion.`,
    `Unlike a hand-written overload for each currency, this signature keeps working when the list grows. It is also honest about unknown input, because a plain string gives you Lowercase<string> and no false precision.`
  ],
  analogy: `A coat check that writes your name on the ticket can hand back your coat. One that writes "a person" on every ticket can only offer you some coat.`,
  wrongCode: `const rates = { eur: 1, sek: 11.4, chf: 0.95 };

function rateFor(code: "EUR" | "SEK" | "CHF"): number {
  return rates[code.toLowerCase()];
}`,
  compilerError: `index.ts(4,10): error TS7053: Element implicitly has an 'any' type because expression of type 'string' can't be used to index type '{ eur: number; sek: number; chf: number; }'.
  No index signature with a parameter of type 'string' was found on type '{ eur: number; sek: number; chf: number; }'.`,
  code: `const rates = { eur: 1, sek: 11.4, chf: 0.95 };

function lower<T extends string>(text: T): Lowercase<T> {
  return text.toLowerCase() as Lowercase<T>;
}

function rateFor(code: Uppercase<keyof typeof rates>): number {
  return rates[lower(code)];
}

console.log(rateFor("SEK"));
console.log(rateFor("CHF") * 200);`,
  compilerResult: `No errors.`,
  output: `11.4
190`,
  note: `The parameter type is derived from the object, Uppercase<keyof typeof rates>. Add nok to the rates and rateFor("NOK") compiles without another edit.`,
  mistakes: [
    `Writing the helper without a type parameter for a fixed set of names. You get string back and the lookup fails with TS7053.`,
    `Asserting to the final union, as "eur" | "sek", inside the helper. It works for today's list and lies after the next change.`
  ],
  edgeCases: [
    `Calling toLowerCase on a string that is already lower case is cheap, so do not add a check in front of it to save time.`
  ],
  subsections: [
    {
      heading: `3.1 Converting the keys of a whole object`,
      level: `intermediate`,
      paragraphs: [
        `Rows from an old database may arrive with keys in capitals. A mapped type with an as clause describes the converted object: [K in keyof T as Lowercase<string & K>]: T[K]. The names change, the value types stay.`,
        `The runtime part goes through the entries and rebuilds the object. Object.fromEntries has a loose return type, so again one assertion ties the ends together.`
      ],
      analogy: `Relabelling the spice jars in your grandmother's handwriting to your own does not require emptying a single jar.`,
      wrongCode: `type LowerKeys<T> = { [K in keyof T as Lowercase<string & K>]: T[K] };

interface WarehouseRow {
  SKU: string;
  QTY: number;
}

const row: LowerKeys<WarehouseRow> = { sku: "NL-40", QTY: 12 };`,
      compilerError: `index.ts(8,54): error TS2322: Type '{ sku: string; QTY: number; }' is not assignable to type 'LowerKeys<WarehouseRow>'.
  Object literal may only specify known properties, but 'QTY' does not exist in type 'LowerKeys<WarehouseRow>'. Did you mean to write 'qty'?`,
      code: `type LowerKeys<T> = { [K in keyof T as Lowercase<string & K>]: T[K] };

function lowerKeys<T extends object>(source: T): LowerKeys<T> {
  const pairs = Object.entries(source).map(([key, value]) => [key.toLowerCase(), value]);
  return Object.fromEntries(pairs) as LowerKeys<T>;
}

const row = lowerKeys({ SKU: "NL-40", QTY: 12, BIN: "C7" });
console.log(row.sku, row.qty + 3, row.bin);
console.log(row);`,
      compilerResult: `No errors.`,
      output: `NL-40 15 C7
{ sku: 'NL-40', qty: 12, bin: 'C7' }`,
      note: `Object.entries only sees string keys, and string & K drops everything else in the type too. Both halves ignore symbols, so they still agree.`
    },
    {
      heading: `3.2 One-to-one pairs with a mapped type`,
      level: `intermediate`,
      paragraphs: [
        `The first topic mentioned a weakness: Record<Level, Uppercase<Level>> lets you pair any level with any tag. A mapped type closes that gap, since each property gets a type computed from its own key.`,
        `You can go one step further and let the compiler verify a table without losing its literal types. That is what satisfies does, available since 4.9: it checks the object against the mapped type and leaves the inferred type alone.`
      ],
      analogy: `A seating plan that says "eight guests, eight chairs" allows any arrangement. Name cards on the chairs do not.`,
      wrongCode: `type Airport = "osl" | "lis" | "ath";
type CodeTable = { [A in Airport]: Uppercase<A> };

const codes: CodeTable = { osl: "OSL", lis: "ATH", ath: "ATH" };`,
      compilerError: `index.ts(4,40): error TS2322: Type '"ATH"' is not assignable to type '"LIS"'.`,
      code: `type Airport = "osl" | "lis" | "ath";
type CodeTable = { [A in Airport]: Uppercase<A> };

const codes = { osl: "OSL", lis: "LIS", ath: "ATH" } satisfies CodeTable;

function route(from: Airport, to: Airport): string {
  return \`\${codes[from]}-\${codes[to]}\`;
}

console.log(route("osl", "ath"));
console.log(route("lis", "osl"));`,
      compilerResult: `No errors.`,
      output: `OSL-ATH
LIS-OSL`,
      note: `Tables like this look redundant next to toUpperCase. They earn their place when a few names break the rule and you want the exceptions spelled out.`
    }
  ]
};
