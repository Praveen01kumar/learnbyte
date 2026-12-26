import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `4. Defaults, drafts and test builders`,
  level: `intermediate`,
  paragraphs: [
    `Outside of updates, three jobs account for most Partial types in a code base. They share one shape: an incomplete value goes in, something fills the gaps, a complete value comes out.`,
    `Options with defaults are the first. The function owns a complete object of defaults, callers mention what they want to be different, and after the merge the rest of the function works with a type that has no holes.`,
    `Name the merged value and give it the complete type. If you keep reading from the raw options, you end up scattering fallbacks over the whole function, and sooner or later two of them disagree.`
  ],
  analogy: `A coffee machine makes a medium cup at medium strength unless you press something. Pressing "strong" does not oblige you to state the cup size as well.`,
  wrongCode: `interface ExportOptions {
  separator: string;
  header: boolean;
  decimals: number;
}

function formatPrice(price: number, options: Partial<ExportOptions> = {}): string {
  return price.toFixed(options.decimals) + options.separator.trim();
}`,
  compilerError: `index.ts(8,44): error TS18048: 'options.separator' is possibly 'undefined'.`,
  code: `interface ExportOptions {
  separator: string;
  header: boolean;
  decimals: number;
}

const exportDefaults: ExportOptions = { separator: ";", header: true, decimals: 2 };

function exportPrices(prices: number[], options: Partial<ExportOptions> = {}): string {
  const settings: ExportOptions = { ...exportDefaults, ...options };
  const row = prices.map((price) => price.toFixed(settings.decimals)).join(settings.separator);
  return settings.header ? \`prices\${settings.separator}\${row}\` : row;
}

console.log(exportPrices([4, 12.5]));
console.log(exportPrices([4, 12.5], { header: false, decimals: 0 }));`,
  compilerResult: `No errors.`,
  output: `prices;4.00;12.50
4;13`,
  note: `The = {} on the parameter lets callers omit the argument completely, and the spread then simply adds nothing.`,
  mistakes: [
    `Reading from the partial options after you have already merged them into a complete settings object.`,
    `Typing the defaults as Partial as well. Then the merge can no longer produce the complete type.`
  ],
  edgeCases: [
    `Defaults that are arrays or objects are shared between calls when you spread them. Copy them if the function modifies them.`
  ],
  subsections: [
    {
      heading: `4.1 Drafts that grow into complete values`,
      level: `intermediate`,
      paragraphs: [
        `A form or a wizard collects fields over time. Partial describes the state in between. At some point you need the complete type, and an assertion would be a guess, so test the fields instead.`,
        `Pull them out with destructuring, check each for undefined, and build the final object from the narrowed variables. The compiler follows the checks and accepts the result without as.`
      ],
      analogy: `A passport application sits in a folder until photo, signature and fee are there. The clerk looks through the folder before sending it on. She does not stamp "complete" because the applicant seemed trustworthy.`,
      wrongCode: `interface Booking {
  guest: string;
  nights: number;
}

function submit(draft: Partial<Booking>): Booking {
  return draft;
}`,
      compilerError: `index.ts(7,3): error TS2322: Type 'Partial<Booking>' is not assignable to type 'Booking'.
  Types of property 'guest' are incompatible.
    Type 'string | undefined' is not assignable to type 'string'.
      Type 'undefined' is not assignable to type 'string'.`,
      code: `interface Booking {
  guest: string;
  nights: number;
}

function finish(draft: Partial<Booking>): Booking | string {
  const { guest, nights } = draft;
  if (guest === undefined) return "guest is missing";
  if (nights === undefined) return "nights is missing";
  return { guest, nights };
}

let draft: Partial<Booking> = {};
console.log(finish(draft));
draft = { ...draft, guest: "Yusuf" };
console.log(finish(draft));
draft = { ...draft, nights: 3 };
console.log(finish(draft));`,
      compilerResult: `No errors.`,
      output: `guest is missing
nights is missing
{ guest: 'Yusuf', nights: 3 }`,
      note: `When you add a field to Booking, the return line stops compiling until you check the new field. That is a reminder no assertion would give you.`
    },
    {
      heading: `4.2 Test builders with overrides`,
      level: `intermediate`,
      paragraphs: [
        `Tests drown in setup when each one spells out a dozen fields of which only one matters. A builder function supplies sensible values and accepts a Partial with overrides. The test then shows the relevant difference and hides the noise.`,
        `The type keeps the builder honest. When the model gains a property, the builder is the one place that fails to compile, rather than eighty tests.`
      ],
      analogy: `A driving school keeps a standard car ready. For the parking lesson they add a trailer. They do not assemble a new car from parts for each pupil.`,
      wrongCode: `interface Invoice {
  number: string;
  total: number;
  paid: boolean;
}

function anInvoice(overrides: Partial<Invoice> = {}): Invoice {
  return { number: "INV-1", total: 100, ...overrides };
}`,
      compilerError: `index.ts(8,3): error TS2322: Type '{ number: string; total: number; paid?: boolean | undefined; }' is not assignable to type 'Invoice'.
  Types of property 'paid' are incompatible.
    Type 'boolean | undefined' is not assignable to type 'boolean'.
      Type 'undefined' is not assignable to type 'boolean'.`,
      code: `interface Invoice {
  number: string;
  total: number;
  paid: boolean;
}

function anInvoice(overrides: Partial<Invoice> = {}): Invoice {
  return { number: "INV-1", total: 100, paid: false, ...overrides };
}

function needsReminder(invoice: Invoice): boolean {
  return !invoice.paid && invoice.total > 0;
}

console.log(needsReminder(anInvoice()));
console.log(needsReminder(anInvoice({ paid: true })));
console.log(needsReminder(anInvoice({ total: 0 })));`,
      compilerResult: `No errors.`,
      output: `true
false
false`,
      note: `Keep builder values boring. If a test depends on the default total of 100, pass it explicitly so that the reader can see it.`
    }
  ]
};
