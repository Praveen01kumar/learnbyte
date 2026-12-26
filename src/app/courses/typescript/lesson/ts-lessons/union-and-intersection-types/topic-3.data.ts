import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `3. Using both operators in one type`,
  level: `intermediate`,
  paragraphs: [
    `Most useful models contain both. A frequent pattern: some properties belong to every variant, others only to one. You write the shared part once and join it with a union in parentheses: Common & (VariantA | VariantB).`,
    `The compiler rewrites this. An intersection with a union is distributed over the members, so the type above becomes (Common & VariantA) | (Common & VariantB). You do not have to do this yourself, but knowing it explains what error messages and hover texts show.`,
    `After distribution it is an ordinary union. Checks narrow it to one of the combinations, and the shared properties are available before any check, since every member has them.`
  ],
  analogy: `Every ticket for the zoo has a date and a gate. In addition it is either for an adult, with a price, or for a school class, with a head count. The clerk prints the date without asking which kind it is.`,
  diagram: `Common & (Adult | School)
        |
        +--> (Common & Adult)     date, gate, price
        |
        +--> (Common & School)    date, gate, pupils`,
  wrongCode: `type Common = { date: string; gate: number };
type Adult = { price: number };
type School = { pupils: number };

const ticket: Common & (Adult | School) = { date: "2025-05-04", gate: 2 };`,
  compilerError: `index.ts(5,7): error TS2322: Type '{ date: string; gate: number; }' is not assignable to type 'Common & (Adult | School)'.
  Type '{ date: string; gate: number; }' is not assignable to type 'Common & School'.
    Property 'pupils' is missing in type '{ date: string; gate: number; }' but required in type 'School'.`,
  code: `type Common = { date: string; gate: number };
type Adult = { price: number };
type School = { pupils: number };
type ZooTicket = Common & (Adult | School);

function print(ticket: ZooTicket): string {
  const line = \`\${ticket.date} gate \${ticket.gate}\`;
  return "pupils" in ticket ? \`\${line}, class of \${ticket.pupils}\` : \`\${line}, paid \${ticket.price}\`;
}

console.log(print({ date: "2025-05-04", gate: 2, price: 18 }));
console.log(print({ date: "2025-05-04", gate: 1, pupils: 24 }));`,
  compilerResult: `No errors.`,
  output: `2025-05-04 gate 2, paid 18
2025-05-04 gate 1, class of 24`,
  note: `A literal property such as kind in each variant would make the check sturdier than in. The lesson on discriminated unions picks up there.`,
  mistakes: [
    `Leaving out the parentheses. Common & Adult | School means something else, see below.`,
    `Copying the shared properties into each variant. It works until one copy is changed and the others are not.`
  ],
  edgeCases: [
    `Distribution multiplies. An intersection of three unions with ten members each has a thousand combinations, and large generated types of this sort slow the checker down.`
  ],
  subsections: [
    {
      heading: `3.1 Precedence and parentheses`,
      level: `beginner`,
      paragraphs: [
        `The ampersand binds more tightly than the bar, just as multiplication comes before addition. A & B | C is read as (A & B) | C. If you wanted the shared part to apply to both, the parentheses are required.`,
        `The mistake is a nasty one, because the type is valid. You find out when a value without the shared properties is accepted.`
      ],
      analogy: `"Tea and cake or coffee" on a voucher leads to discussions at the counter. "Tea or coffee, and cake" would have settled it.`,
      wrongCode: `type Audit = { changedBy: string };
type Draft = { text: string };
type Published = { url: string };

type Page = Audit & (Draft | Published);
const page: Page = { url: "/about" };`,
      compilerError: `index.ts(6,7): error TS2322: Type '{ url: string; }' is not assignable to type 'Page'.
  Type '{ url: string; }' is not assignable to type 'Audit & Published'.
    Property 'changedBy' is missing in type '{ url: string; }' but required in type 'Audit'.`,
      code: `type Audit = { changedBy: string };
type Draft = { text: string };
type Published = { url: string };

type Loose = Audit & Draft | Published;
type Strict = Audit & (Draft | Published);

const accepted: Loose = { url: "/about" };
const complete: Strict = { url: "/about", changedBy: "Ilse" };

console.log("changedBy" in accepted, "changedBy" in complete);`,
      compilerResult: `No errors.`,
      output: `false true`,
      note: `Formatters such as Prettier add the parentheses to mixed expressions, which makes the real meaning visible. Read the formatted version once more.`
    },
    {
      heading: `3.2 Layout for long definitions`,
      level: `intermediate`,
      paragraphs: [
        `A union can start with a bar in front of its first member. The leading bar has no meaning. It allows one member per line, so that a change to the model shows up as a single line in the diff.`,
        `Name the variants when they are used by themselves, for instance as the parameter of a function that handles just one of them. Leave them inline if nobody needs the name.`
      ],
      analogy: `A shopping list with one item per line is easier to correct than a sentence. You cross out a line and the rest remains untouched.`,
      wrongCode: `type Contact = { name: string } & (
  | { phone: string }
  | { email: string }
);

const contact: Contact = { name: "Yusuf", fax: "555-0100" };`,
      compilerError: `index.ts(6,43): error TS2322: Type '{ name: string; fax: string; }' is not assignable to type 'Contact'.
  Object literal may only specify known properties, and 'fax' does not exist in type 'Contact'.`,
      code: `type ByPhone = { phone: string };
type ByEmail = { email: string };
type Contact = { name: string } & (
  | ByPhone
  | ByEmail
  | { address: string; country: string }
);

function dial(target: ByPhone): string {
  return \`calling \${target.phone}\`;
}

const contacts: Contact[] = [
  { name: "Yusuf", phone: "555-0100" },
  { name: "Greta", address: "Kirkegata 3", country: "NO" },
];
for (const contact of contacts) {
  console.log(contact.name, "phone" in contact ? dial(contact) : "no phone");
}`,
      compilerResult: `No errors.`,
      output: `Yusuf calling 555-0100
Greta no phone`,
      note: `dial accepts the narrowed contact because Contact with a phone contains everything ByPhone asks for, plus a name.`
    }
  ]
};
