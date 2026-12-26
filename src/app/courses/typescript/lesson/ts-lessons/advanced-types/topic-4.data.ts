import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `4. Decide and extract with conditional types`,
  level: `advanced`,
  paragraphs: [
    `A conditional type is the if statement of the type level: A extends B ? X : Y. The word extends means "is assignable to" here. If the compiler can answer the question it replaces the whole expression with one of the branches. If A still contains an unresolved type parameter it waits.`,
    `On its own that is useful for picking between two result types. With infer it becomes a tool for taking types apart: you write a pattern with a hole in it, and when the pattern matches, the hole has a name. ReturnType and Awaited in the standard library work this way.`,
    `Watch where these types live. In type aliases they shine. As the return type of a generic function they often need an assertion in the body, because the checker does not connect your runtime if with the type-level question.`
  ],
  analogy: `A parcel sorter looks at the label. Has a customs form? Left belt. Otherwise right belt. Some parcels are also opened so the contents can be put on a shelf without the box.`,
  wrongCode: `type Unboxed<T> = T extends { contents: infer Inner } ? Inner : T;

interface Crate {
  contents: string[];
  sealed: boolean;
}

const shelf: Unboxed<Crate> = { contents: ["lamp"], sealed: true };`,
  compilerError: `index.ts(8,33): error TS2322: Type '{ contents: string[]; sealed: boolean; }' is not assignable to type 'string[]'.
  Object literal may only specify known properties, and 'contents' does not exist in type 'string[]'.`,
  code: `type Unboxed<T> = T extends { contents: infer Inner } ? Inner : T;

interface Crate {
  contents: string[];
  sealed: boolean;
}

const crate: Crate = { contents: ["lamp", "vase"], sealed: true };
const shelf: Unboxed<Crate> = crate.contents;
const untouched: Unboxed<number> = 7;
console.log(shelf.length, untouched);`,
  compilerResult: `No errors.`,
  output: `2 7`,
  note: `Read infer Inner as "whatever is here, call it Inner". It introduces a name, it does not check anything beyond the surrounding pattern.`,
  mistakes: [
    `Reading extends as "is a subclass of". It is the assignability question, so string literals extend string and an object with more properties extends one with fewer.`,
    `Nesting four conditionals to describe an API that two overloads would explain better.`
  ],
  edgeCases: [
    `With a type parameter that is still open, the compiler defers the answer. A value cannot be assigned to an unresolved conditional type without an assertion, even when you can see that it fits.`
  ],
  subsections: [
    {
      heading: `4.1 Unions are processed one member at a time`,
      level: `advanced`,
      paragraphs: [
        `Hand a union to a conditional type with a bare type parameter and the condition runs separately for each member. The results are joined into a new union. This is called distribution, and it is why Exclude and Extract work: members that map to never disappear.`,
        `Most of the time that is what you want. When you want to ask a question about the union as a whole, wrap both sides in square brackets. The parameter is then no longer bare and no distribution takes place.`
      ],
      analogy: `Customs checks a tour group passport by passport, not "the group". If you need the whole party to be over eighteen, you have to phrase the question differently.`,
      wrongCode: `type Sensor = "temp" | "door" | 404 | 500;
type TextOnly<T> = T extends string ? T : never;

const reading: TextOnly<Sensor> = 404;`,
      compilerError: `index.ts(4,7): error TS2322: Type '404' is not assignable to type '"temp" | "door"'.`,
      code: `type Sensor = "temp" | "door" | 404 | 500;
type TextOnly<T> = T extends string ? T : never;
type AllText<T> = [T] extends [string] ? "all text" : "mixed";

const names: TextOnly<Sensor>[] = ["temp", "door"];
const wholeUnion: AllText<Sensor> = "mixed";
const filtered: AllText<TextOnly<Sensor>> = "all text";
console.log(names.join("+"), wholeUnion, filtered);`,
      compilerResult: `No errors.`,
      output: `temp+door mixed all text`,
      note: `If a helper returns a strange union of both branches, you passed it a union and it distributed. The brackets are the usual fix.`
    },
    {
      heading: `4.2 Derive a type from somebody else's function`,
      level: `advanced`,
      paragraphs: [
        `Libraries do not always export the types you need. As long as they export a function, you can still get at the parts: typeof gives its type, Parameters gives a tuple of arguments, an indexed access picks one of them, and ReturnType gives the result.`,
        `In the example, imagine makeInvoice lives in a package you cannot edit. The wrapper takes the same options without anyone repeating their shape.`
      ],
      analogy: `You lost the manual for the coffee machine, but the machine is on the counter. Measuring the filter holder tells you which filters to buy.`,
      wrongCode: `function makeInvoice(customer: string, options: { currency: "EUR" | "SEK"; dueDays: number }) {
  return { customer, ...options, number: "2024-17" };
}

type InvoiceOptions = Parameters<typeof makeInvoice>[1];

const defaults: InvoiceOptions = { currency: "USD", dueDays: 30 };`,
      compilerError: `index.ts(7,36): error TS2322: Type '"USD"' is not assignable to type '"EUR" | "SEK"'.`,
      code: `function makeInvoice(customer: string, options: { currency: "EUR" | "SEK"; dueDays: number }) {
  return { customer, ...options, number: "2024-17" };
}

type InvoiceOptions = Parameters<typeof makeInvoice>[1];
type Invoice = ReturnType<typeof makeInvoice>;

const defaults: InvoiceOptions = { currency: "EUR", dueDays: 30 };

function invoiceFor(customer: string, changes: Partial<InvoiceOptions> = {}): Invoice {
  return makeInvoice(customer, { ...defaults, ...changes });
}

console.log(invoiceFor("Brightside Bakery"));
console.log(invoiceFor("Fjord Cycles", { currency: "SEK" }).currency);`,
      compilerResult: `No errors.`,
      output: `{
  customer: 'Brightside Bakery',
  currency: 'EUR',
  dueDays: 30,
  number: '2024-17'
}
SEK`,
      note: `If you own the function, export a named interface for the options. Digging types out of a signature is for code you cannot change.`
    }
  ]
};
