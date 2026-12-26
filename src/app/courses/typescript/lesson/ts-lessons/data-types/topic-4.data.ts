import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `4. Combining types with unions and intersections`,
  level: `intermediate`,
  paragraphs: [
    `Two operators build new types from existing ones. The vertical bar means "one of these", the ampersand means "all of these at once". Together with optional properties they let you describe data that comes in variants without writing one large object full of question marks.`,
    `A union gives you less to work with at first. You may only use what all members share, until a check tells the compiler which member you have. An intersection gives you more, since the value must satisfy each part. That feels upside down for a minute. Think of sets again: more possible values means fewer guarantees.`
  ],
  analogy: `"Bring a pen or a pencil" means the examiner can only count on something that writes. "Bring a pen and your passport" lets her ask for either.`,
  wrongCode: `type ContactInfo = string | { email: string };

function mailTo(contact: ContactInfo): string {
  return \`mailto:\${contact.email}\`;
}`,
  compilerError: `index.ts(4,28): error TS2339: Property 'email' does not exist on type 'ContactInfo'.
  Property 'email' does not exist on type 'string'.`,
  code: `type ContactInfo = string | { email: string };
type Audited = { updatedBy: string };

function mailTo(contact: ContactInfo): string {
  return typeof contact === "string" ? \`mailto:\${contact}\` : \`mailto:\${contact.email}\`;
}

const press: { email: string } & Audited = { email: "press@example.com", updatedBy: "dana" };

console.log(mailTo("hello@example.com"));
console.log(mailTo(press), "by", press.updatedBy);`,
  compilerResult: `No errors.`,
  output: `mailto:hello@example.com
mailto:press@example.com by dana`,
  note: `Read A | B aloud as "or" and A & B as "and". It sounds childish and prevents most mix-ups.`,
  mistakes: [
    `Accepting a union in a function's parameter and returning the same union. The caller then has to check again. Convert to one form at the entrance.`,
    `Combining two object types with & although they share a property name with different types. That property becomes impossible to fill.`
  ],
  edgeCases: [
    `Very large unions, with thousands of members, slow the checker down noticeably. Generated string unions are the usual suspect.`
  ],
  subsections: [
    {
      heading: `4.1 Missing, null or empty`,
      level: `beginner`,
      paragraphs: [
        `Absence needs a type too, and you have three options. An optional property may be left out. A union with null says that somebody decided there is no value. An empty string or 0 is a real value which happens to be small.`,
        `Pick by meaning. No middle name was given: optional. The end date is deliberately open: null. And please don't use -1 or "" as a secret sign for "nothing". The compiler cannot see secrets, so nobody is reminded to check.`
      ],
      analogy: `An empty line on a form, a line with "none" written on it, and a line with a zero on it are three different answers. A careful clerk treats them differently.`,
      wrongCode: `interface Exhibit {
  title: string;
  closesOn: string | null;
}

function banner(exhibit: Exhibit): string {
  return \`until \${exhibit.closesOn.slice(0, 10)}\`;
}`,
      compilerError: `index.ts(7,19): error TS18047: 'exhibit.closesOn' is possibly 'null'.`,
      code: `interface Exhibit {
  title: string;
  curator?: string;
  closesOn: string | null;
}

function banner({ title, curator, closesOn }: Exhibit): string {
  const until = closesOn === null ? "permanent" : \`until \${closesOn}\`;
  const by = curator === undefined ? "" : \`, curated by \${curator}\`;
  return \`\${title} (\${until}\${by})\`;
}

console.log(banner({ title: "Salt Roads", closesOn: "2031-03-01" }));
console.log(banner({ title: "Tools", curator: "M. Ferro", closesOn: null }));`,
      compilerResult: `No errors.`,
      output: `Salt Roads (until 2031-03-01)
Tools (permanent, curated by M. Ferro)`,
      note: `Agree on one of null and undefined per project for "no value" and stick to it. Checking for both everywhere is a tax you pay forever.`
    },
    {
      heading: `4.2 Variants of one thing`,
      level: `intermediate`,
      paragraphs: [
        `Payment by card needs a last-four number, payment by invoice needs a due date. A single object with both as optional properties allows a payment with neither, and one with both. A union of two object types allows exactly the two real cases.`,
        `Give each variant a common property with a different literal value. After checking that property, the compiler knows the rest of the shape.`
      ],
      analogy: `A ticket for the train has a seat number. A ticket for the ferry has a deck. Printing one form with both boxes invites people to fill in the wrong one.`,
      wrongCode: `type Payment =
  | { method: "card"; lastFour: string }
  | { method: "invoice"; dueInDays: number };

const payment: Payment = { method: "invoice", lastFour: "4242" };`,
      compilerError: `index.ts(5,47): error TS2322: Type '{ method: "invoice"; lastFour: string; }' is not assignable to type 'Payment'.
  Object literal may only specify known properties, and 'lastFour' does not exist in type '{ method: "invoice"; dueInDays: number; }'.`,
      code: `type Payment =
  | { method: "card"; lastFour: string }
  | { method: "invoice"; dueInDays: number };

function receiptLine(payment: Payment): string {
  if (payment.method === "card") {
    return \`paid with card ending \${payment.lastFour}\`;
  }
  return \`payable within \${payment.dueInDays} days\`;
}

console.log(receiptLine({ method: "card", lastFour: "4242" }));
console.log(receiptLine({ method: "invoice", dueInDays: 30 }));`,
      compilerResult: `No errors.`,
      output: `paid with card ending 4242
payable within 30 days`,
      note: `Whenever you write "only set if" in a comment above an optional property, you have found a union that wants to exist.`
    }
  ]
};
