import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `6. Decide which side is the source`,
  level: `advanced`,
  paragraphs: [
    `With typeof the value is the source and the type follows. With an annotation it is the other way round. Both are good, and in a codebase you need both. The question is which side people should change first.`,
    `Let the value lead when it has to exist at runtime and is written by hand: lists of options, message texts, handler tables, parsers. Let the type lead when it is a contract: function parameters of a module, data from an API, anything several people implement.`,
    `A derived type changes silently. Delete a property from the constant and the type shrinks without asking you. For internal tables that is exactly right. For a published package it is a breaking change that nobody noticed.`
  ],
  analogy: `In a small kitchen the menu follows what the cook has bought. In a chain of restaurants the cook buys what the menu says.`,
  wrongCode: `const paymentLabels = { card: "Card", cash: "Cash", voucher: "Voucher" };
type PaymentMethod = keyof typeof paymentLabels;

function fee(method: PaymentMethod): number {
  switch (method) {
    case "card":
      return 0.3;
    case "cash":
      return 0;
  }
}`,
  compilerError: `index.ts(4,38): error TS2366: Function lacks ending return statement and return type does not include 'undefined'.`,
  code: `const paymentLabels = { card: "Card", cash: "Cash", voucher: "Voucher" };
type PaymentMethod = keyof typeof paymentLabels;

function fee(method: PaymentMethod): number {
  switch (method) {
    case "card":
      return 0.3;
    case "cash":
    case "voucher":
      return 0;
  }
}

const methods = Object.keys(paymentLabels) as PaymentMethod[];
console.log(methods.map((method) => \`\${paymentLabels[method]} +\${fee(method).toFixed(2)}\`));`,
  compilerResult: `No errors.`,
  output: `[ 'Card +0.30', 'Cash +0.00', 'Voucher +0.00' ]`,
  note: `The voucher was added to the table only. The function without a matching case is reported because its return type is number and one path returns nothing.`,
  mistakes: [
    `Deriving the types of a public package from internal constants.`,
    `Keeping both an interface and a derived type for the same thing, and converting between them.`
  ],
  edgeCases: [
    `Very large constants, such as translation files with thousands of entries and as const, noticeably increase checking time. An annotation with Record is cheaper if you do not need the exact values.`
  ],
  subsections: [
    {
      heading: `6.1 A handler table as the only source`,
      level: `advanced`,
      paragraphs: [
        `A table of functions contains names, parameters and results. From typeof handlers you get all of them: the names with keyof, the function with an indexed access, the arguments with Parameters. A new command is a new entry in the table and nothing else.`,
        `The generic call inside run needs an assertion, because the compiler does not connect the function chosen by a type parameter with the argument list for the same parameter. It is one line in one place.`
      ],
      analogy: `The switchboard in an old hotel: plug in a line and the room is reachable. No separate list of reachable rooms is kept.`,
      wrongCode: `const handlers = {
  dim: (percent: number) => \`lights at \${percent}%\`,
  play: (title: string, loud: boolean) => \`\${title}\${loud ? "!" : ""}\`,
};

type Command = keyof typeof handlers;

function run<Name extends Command>(name: Name, ...args: Parameters<(typeof handlers)[Name]>): string {
  const handler = handlers[name] as (...args: Parameters<(typeof handlers)[Name]>) => string;
  return handler(...args);
}

run("play", "Overture");`,
      compilerError: `index.ts(13,1): error TS2554: Expected 3 arguments, but got 2.`,
      code: `const handlers = {
  dim: (percent: number) => \`lights at \${percent}%\`,
  play: (title: string, loud: boolean) => \`\${title}\${loud ? "!" : ""}\`,
};

type Command = keyof typeof handlers;

function run<Name extends Command>(name: Name, ...args: Parameters<(typeof handlers)[Name]>): string {
  const handler = handlers[name] as (...args: Parameters<(typeof handlers)[Name]>) => string;
  return handler(...args);
}

console.log(run("dim", 30));
console.log(run("play", "Overture", true));`,
      compilerResult: `No errors.`,
      output: `lights at 30%
Overture!`,
      note: `Annotating the table with Record<string, Function> would throw away exactly the information that run uses.`
    },
    {
      heading: `6.2 A schema value that yields its type`,
      level: `advanced`,
      paragraphs: [
        `Validation libraries turn the relation around: you write a schema that exists at runtime, and the type falls out of it. The principle fits into a few lines. Each field has a parser function, and a mapped type over typeof the schema collects their results.`,
        `Now the check at runtime and the type in the program cannot diverge, as both come from the same object.`
      ],
      analogy: `Fill a mould with plaster and you have the figure. Whoever owns the mould does not need to store a drawing too.`,
      wrongCode: `const text = (value: unknown): string => String(value);
const amount = (value: unknown): number => Number(value);

const donationSchema = { donor: text, euros: amount };
type Donation = { [Field in keyof typeof donationSchema]: ReturnType<(typeof donationSchema)[Field]> };

const gift: Donation = { donor: "Anonymous", euros: "50" };`,
      compilerError: `index.ts(7,46): error TS2322: Type 'string' is not assignable to type 'number'.`,
      code: `const text = (value: unknown): string => {
  if (typeof value !== "string") throw new Error("text expected");
  return value;
};
const amount = (value: unknown): number => {
  if (typeof value !== "number" || value < 0) throw new Error("amount expected");
  return value;
};

const donationSchema = { donor: text, euros: amount };
type Donation = { [Field in keyof typeof donationSchema]: ReturnType<(typeof donationSchema)[Field]> };

function readDonation(input: Record<string, unknown>): Donation {
  return { donor: donationSchema.donor(input.donor), euros: donationSchema.euros(input.euros) };
}

console.log(readDonation({ donor: "Rowing Club", euros: 50 }));
try {
  readDonation({ donor: "Anonymous", euros: "50" });
} catch (error) {
  console.log(error instanceof Error ? error.message : "invalid");
}`,
      compilerResult: `No errors.`,
      output: `{ donor: 'Rowing Club', euros: 50 }
amount expected`,
      note: `Runtime typeof does the checking in the parsers, and the type query does the deriving. Both operators from the first topic, working side by side.`
    }
  ]
};
