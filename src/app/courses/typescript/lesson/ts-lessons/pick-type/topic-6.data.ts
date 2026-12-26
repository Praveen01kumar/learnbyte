import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `6. Pick in generic signatures`,
  level: `advanced`,
  paragraphs: [
    `So far you wrote the keys yourself. In a generic function the caller supplies them, and Pick turns them into a result type. Database clients use it for their select option: you ask for name and price, and the type of the row has exactly name and price.`,
    `The pattern has two type parameters, or one if the row type is fixed. K extends keyof Row is inferred from the argument, and the return type is Pick<Row, K>. Access a field you did not select and the compiler tells you, before the undefined shows up on a page.`,
    `It costs one assertion or a helper inside the implementation, and gives precise types at each of a hundred call sites.`
  ],
  analogy: `At a print shop you tick the pages you want copied. The stack you get back holds those pages, and the invoice says so.`,
  wrongCode: `interface Product {
  sku: string;
  name: string;
  priceCents: number;
}

declare function select<K extends keyof Product>(...fields: K[]): Pick<Product, K>[];

const rows = select("sku", "name");
console.log(rows[0].priceCents);`,
  compilerError: `index.ts(10,21): error TS2339: Property 'priceCents' does not exist on type 'Pick<Product, "sku" | "name">'.`,
  code: `interface Product {
  sku: string;
  name: string;
  priceCents: number;
}

const table: Product[] = [
  { sku: "K-1", name: "Kite", priceCents: 2900 },
  { sku: "S-4", name: "Spool", priceCents: 650 },
];

function select<K extends keyof Product>(...fields: K[]): Pick<Product, K>[] {
  return table.map((product) => {
    const row = {} as Pick<Product, K>;
    for (const field of fields) row[field] = product[field];
    return row;
  });
}

const priceList = select("name", "priceCents");
console.log(priceList);
console.log(priceList.map((row) => row.priceCents / 100));`,
  compilerResult: `No errors.`,
  output: `[
  { name: 'Kite', priceCents: 2900 },
  { name: 'Spool', priceCents: 650 }
]
[ 29, 6.5 ]`,
  note: `Returning the unfiltered products would also satisfy the return type. The types make sure callers do not read too much, and the loop makes sure they do not get too much.`,
  mistakes: [
    `Declaring the parameter as (keyof Product)[] without a type parameter. The selection is then forgotten, and the result type cannot depend on it.`,
    `Storing the keys in a variable of type string[] first. By then the literals are gone. Use as const.`
  ],
  edgeCases: [
    `When K stays unresolved inside a generic function, Pick<Product, K> is not expanded. Reading a certain field from it is not allowed there, even if every caller asks for it.`
  ],
  subsections: [
    {
      heading: `6.1 Updates that reject undefined`,
      level: `advanced`,
      paragraphs: [
        `Partial<T> is the usual type for an update. In normal strict mode it accepts { name: undefined } too, and the spread then deletes the name. A generic Pick is stricter: update<K extends keyof T>(changes: Pick<T, K>) lets callers leave fields out, but a field that is there must have its proper type.`,
        `React's setState uses this idea in its typings. You choose the fields by writing them, K is inferred from the object, and each value is checked against the original.`
      ],
      analogy: `You may hand in a form with some boxes left out. A box in which you wrote "nothing" for your surname gets sent back.`,
      wrongCode: `interface Profile {
  name: string;
  theme: "light" | "dark";
}

let profile: Profile = { name: "Sanna", theme: "light" };

function update<K extends keyof Profile>(changes: Pick<Profile, K>): void {
  profile = { ...profile, ...changes };
}

update({ name: undefined });`,
      compilerError: `index.ts(12,10): error TS2322: Type 'undefined' is not assignable to type 'string'.`,
      code: `interface Profile {
  name: string;
  theme: "light" | "dark";
  bio?: string;
}

let profile: Profile = { name: "Sanna", theme: "light" };

function update<K extends keyof Profile>(changes: Pick<Profile, K>): void {
  profile = { ...profile, ...changes };
}

update({ theme: "dark" });
update({ name: "Sanna K.", bio: "Collects maps" });
console.log(profile);`,
      compilerResult: `No errors.`,
      output: `{ name: 'Sanna K.', theme: 'dark', bio: 'Collects maps' }`,
      note: `The compiler option exactOptionalPropertyTypes gives Partial the same strictness for the whole project. The Pick version works without touching the configuration.`
    },
    {
      heading: `6.2 Guards that make picked fields present`,
      level: `advanced`,
      paragraphs: [
        `With Pick and Required you can write a type guard that proves "these fields are there". The guard takes an object and some keys, checks them, and afterwards the compiler treats exactly those as present. The other optional fields remain optional.`,
        `That is a good fit for drafts in which different steps need different fields.`
      ],
      analogy: `Before take-off the crew does not check everything on the plane. They check the items on the list for this step, and after that nobody asks about those again.`,
      wrongCode: `interface Draft {
  subject?: string;
  body?: string;
  sendAt?: string;
}

function preview(draft: Draft): string {
  return draft.subject.toUpperCase() + ": " + draft.body;
}`,
      compilerError: `index.ts(8,10): error TS18048: 'draft.subject' is possibly 'undefined'.`,
      code: `interface Draft {
  subject?: string;
  body?: string;
  sendAt?: string;
}

function has<T extends object, K extends keyof T>(value: T, ...keys: K[]): value is T & Required<Pick<T, K>> {
  return keys.every((key) => value[key] !== undefined);
}

function preview(draft: Draft): string {
  if (!has(draft, "subject", "body")) return "incomplete";
  return \`\${draft.subject.toUpperCase()}: \${draft.body.slice(0, 12)}\`;
}

console.log(preview({ subject: "Picnic", body: "Saturday at noon" }));
console.log(preview({ subject: "Picnic" }));`,
      compilerResult: `No errors.`,
      output: `PICNIC: Saturday at 
incomplete`,
      note: `sendAt is still possibly undefined after the check, which is right, since nobody asked for it.`
    }
  ]
};
