import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `3. Structural typing: shape decides`,
  level: `beginner`,
  paragraphs: [
    `In Java or C#, two classes with identical fields are still different types, because the names differ. TypeScript goes the other way. It compares shapes. If a value has every property a type asks for, with compatible types, it is accepted, no matter what the type is called or whether the author had ever heard of it.`,
    `This fits JavaScript, where objects are created on the spot all day and functions care about the properties they read. The checker walks through the target's members one by one and looks for each on the source. Extra members on the source are fine, because having more than was asked for does not break the reader.`
  ],
  analogy: `A job advert asks for a driving licence and two languages. Nobody checks which school you went to. If you have both, you qualify, and also being able to juggle does not count against you.`,
  wrongCode: `interface Playable {
  title: string;
  seconds: number;
}

function play(item: Playable): void {
  console.log(item.title, item.seconds);
}

const poster = { title: "Night Tram", widthCm: 60 };
play(poster);`,
  compilerError: `index.ts(11,6): error TS2345: Argument of type '{ title: string; widthCm: number; }' is not assignable to parameter of type 'Playable'.
  Property 'seconds' is missing in type '{ title: string; widthCm: number; }' but required in type 'Playable'.`,
  code: `interface Playable {
  title: string;
  seconds: number;
}

function play(item: Playable): string {
  return \`\${item.title} (\${item.seconds}s)\`;
}

const podcast = { title: "Harbour Talk", seconds: 1800, host: "Ines" };
class Ringtone {
  constructor(readonly title: string, readonly seconds: number) {}
}

console.log(play(podcast));
console.log(play(new Ringtone("Marimba", 12)));`,
  compilerResult: `No errors. Neither podcast nor Ringtone mentions Playable, and both are accepted.`,
  output: `Harbour Talk (1800s)
Marimba (12s)`,
  note: `The error for poster names the missing property. When you see "Property 'x' is missing", compare the shapes and ignore the type names.`,
  mistakes: [
    `Adding implements everywhere because "otherwise it will not match". It is optional documentation that gives you an earlier error, not a requirement for matching.`,
    `Assuming two types with different names cannot be swapped by accident. If both are { id: string }, they can.`
  ],
  edgeCases: [
    `Classes with private members are the exception: they only match values created from the same declaration.`
  ],
  subsections: [
    {
      heading: `3.1 The extra check on object literals`,
      level: `beginner`,
      paragraphs: [
        `There is one twist. When you write an object literal directly where a type is expected, TypeScript also rejects properties the type does not know. That contradicts the rule about extras, and it is deliberate: a literal written in place for one purpose with an unknown property is nearly always a typo.`,
        `Put the same object in a variable first and the extra check no longer applies, since the variable might be used elsewhere for those other properties.`
      ],
      analogy: `A clerk who watches you fill in a form will point at a line you invented yourself. The same clerk accepts a folder with additional papers in it, because those may be for another office.`,
      wrongCode: `interface AlarmSettings {
  hour: number;
  snoozeMinutes?: number;
}

const alarm: AlarmSettings = { hour: 7, snoozeMinuts: 5 };`,
      compilerError: `index.ts(6,41): error TS2322: Type '{ hour: number; snoozeMinuts: number; }' is not assignable to type 'AlarmSettings'.
  Object literal may only specify known properties, but 'snoozeMinuts' does not exist in type 'AlarmSettings'. Did you mean to write 'snoozeMinutes'?`,
      code: `interface AlarmSettings {
  hour: number;
  snoozeMinutes?: number;
}

function nextRing(settings: AlarmSettings): string {
  return \`\${settings.hour}:00, snooze \${settings.snoozeMinutes ?? 10}\`;
}

const phoneState = { hour: 6, snoozeMinutes: 5, wallpaper: "forest" };
console.log(nextRing(phoneState));
console.log(nextRing({ hour: 8 }));`,
      compilerResult: `No errors.`,
      output: `6:00, snooze 5
8:00, snooze 10`,
      note: `Without this check the typo would compile, the optional property would stay undefined, and you would snooze for ten minutes wondering why.`
    },
    {
      heading: `3.2 When equal shapes are a problem`,
      level: `intermediate`,
      paragraphs: [
        `Shape matching has a cost. A customer id and an invoice id are both strings, so nothing stops you passing one where the other belongs. For most code that is acceptable. For money, identifiers and units it can hurt.`,
        `A common trick is a brand: an intersection with a property that exists only in the type. You create branded values in one function and the rest of the program can no longer mix them up. At runtime the value is still a plain string.`
      ],
      analogy: `Two identical keys on your ring open different doors. Hotels solve it by putting a coloured tag on each: the metal is the same, the tag stops you trying the wrong one.`,
      wrongCode: `type CustomerId = string & { readonly kind: "customer" };
type InvoiceId = string & { readonly kind: "invoice" };

function openInvoice(id: InvoiceId): string {
  return "opening " + id;
}

const customer = "C-88" as CustomerId;
openInvoice(customer);`,
      compilerError: `index.ts(9,13): error TS2345: Argument of type 'CustomerId' is not assignable to parameter of type 'InvoiceId'.
  Type 'CustomerId' is not assignable to type '{ readonly kind: "invoice"; }'.
    Types of property 'kind' are incompatible.
      Type '"customer"' is not assignable to type '"invoice"'.`,
      code: `type InvoiceNumber = string & { readonly kind: "invoice" };

function toInvoiceNumber(raw: string): InvoiceNumber {
  if (!raw.startsWith("INV-")) {
    throw new Error(\`Not an invoice number: \${raw}\`);
  }
  return raw as InvoiceNumber;
}

function archive(id: InvoiceNumber): string {
  return \`\${id} archived, typeof \${typeof id}\`;
}

console.log(archive(toInvoiceNumber("INV-2041")));`,
      compilerResult: `No errors.`,
      output: `INV-2041 archived, typeof string`,
      note: `The kind property does not exist at runtime. Never read it. It is there only to make the two shapes differ.`
    }
  ]
};
