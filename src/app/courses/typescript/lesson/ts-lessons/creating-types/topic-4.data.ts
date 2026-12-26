import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `4. Stricter versions of built-in types`,
  level: `intermediate`,
  paragraphs: [
    `Some built-ins are lenient on purpose. Omit takes any key. Exclude accepts members that are not in the union. For library code this is sensible, for your business types you usually want the opposite, since an unknown name there is nearly always a mistake.`,
    `A strict version is the original with a tighter constraint. No new logic, just a different question at the entrance. Besides the error you get completion in the editor, as the compiler now knows which values are possible.`,
    `Put these aliases into one file and import them everywhere. If half the project uses Omit and the other half StrictOmit, readers will search for a meaning in the difference.`
  ],
  analogy: `Two nightclubs play the same music. One lets anybody in, the other compares your name with a list. Inside there is no difference.`,
  wrongCode: `type StrictOmit<T, K extends keyof T> = Omit<T, K>;
type StrictExclude<T, U extends T> = Exclude<T, U>;

interface Patient {
  name: string;
  bloodType: string;
}

type Visible = StrictOmit<Patient, "bloodtype">;
type Channel = StrictExclude<"mail" | "sms" | "push", "fax">;`,
  compilerError: `index.ts(9,36): error TS2344: Type '"bloodtype"' does not satisfy the constraint 'keyof Patient'.
index.ts(10,55): error TS2344: Type '"fax"' does not satisfy the constraint '"mail" | "sms" | "push"'.`,
  code: `type StrictOmit<T, K extends keyof T> = Omit<T, K>;
type StrictExclude<T, U extends T> = Exclude<T, U>;

interface Patient {
  name: string;
  bloodType: string;
}

type Channel = "mail" | "sms" | "push";
type Visible = StrictOmit<Patient, "bloodType">;
type QuietChannel = StrictExclude<Channel, "push">;

const visible: Visible = { name: "T. Lindqvist" };
const quiet: QuietChannel[] = ["mail", "sms"];
console.log(visible, quiet);`,
  compilerResult: `No errors.`,
  output: `{ name: 'T. Lindqvist' } [ 'mail', 'sms' ]`,
  note: `Both errors in the wrong version appear on the line with the typo. With the lenient built-ins you would find out at some later assignment, or never.`,
  mistakes: [
    `Naming your own version Omit. It shadows the global type in that file and confuses everybody who reads it.`,
    `Using the strict version inside generic helpers, where the key often cannot be proven to be in T.`
  ],
  edgeCases: [
    `Declaring a helper with export and importing it with import type leaves no trace in the JavaScript.`
  ],
  subsections: [
    {
      heading: `4.1 Keeping unions intact`,
      level: `advanced`,
      paragraphs: [
        `Omit and Pick look at the common keys of a union and merge the members. A distributive version handles each member separately. For the strict variant you need the keys of all members, and a small conditional type collects them.`,
        `KeysOfUnion is useful by itself. It answers "which property names occur anywhere in this union".`
      ],
      analogy: `To list the languages spoken in a team, you ask each person and write everything down. You do not ask which language all of them speak.`,
      wrongCode: `type Booking =
  | { ref: string; kind: "hotel"; nights: number }
  | { ref: string; kind: "train"; seat: string };

type KeysOfUnion<T> = T extends unknown ? keyof T : never;
type StrictOmitEach<T, K extends KeysOfUnion<T>> = T extends unknown ? Omit<T, K> : never;

type NewBooking = StrictOmitEach<Booking, "reference">;`,
      compilerError: `index.ts(8,43): error TS2344: Type '"reference"' does not satisfy the constraint '"ref" | "kind" | "nights" | "seat"'.`,
      code: `type Booking =
  | { ref: string; kind: "hotel"; nights: number }
  | { ref: string; kind: "train"; seat: string };

type KeysOfUnion<T> = T extends unknown ? keyof T : never;
type StrictOmitEach<T, K extends KeysOfUnion<T>> = T extends unknown ? Omit<T, K> : never;

type NewBooking = StrictOmitEach<Booking, "ref">;

const allKeys: KeysOfUnion<Booking>[] = ["ref", "kind", "nights", "seat"];
const wishes: NewBooking[] = [
  { kind: "hotel", nights: 2 },
  { kind: "train", seat: "14A" },
];

for (const wish of wishes) console.log(wish.kind === "hotel" ? wish.nights : wish.seat);
console.log(allKeys.length);`,
      compilerResult: `No errors.`,
      output: `2
14A
4`,
      note: `T extends unknown is always true and is only there to trigger the distribution. Leave a comment next to it, or somebody will tidy it away.`
    },
    {
      heading: `4.2 At least one of these fields`,
      level: `advanced`,
      paragraphs: [
        `"Give me a phone number or an email address, both is fine, neither is not." No built-in can say this. Partial allows neither, Required demands both. The solution is a union with one member per key, in which that key is required and the others are optional.`,
        `The definition builds such a member for each key with a mapped type and then collects the values by indexing with the keys. That last step, [Keys] at the end, is a trick worth remembering. The -? is there because phone and email are optional in the form, and without removing the question mark undefined would slip into the union.`
      ],
      analogy: `The hotel wants "a credit card or a cash deposit". You can offer both. You cannot walk to the room without either.`,
      wrongCode: `type RequireAtLeastOne<T, Keys extends keyof T = keyof T> = Omit<T, Keys> &
  { [K in Keys]-?: Required<Pick<T, K>> & Partial<Pick<T, Exclude<Keys, K>>> }[Keys];

interface ContactForm {
  name: string;
  phone?: string;
  email?: string;
}

type Reachable = RequireAtLeastOne<ContactForm, "phone" | "email">;

const silent: Reachable = { name: "Ivo" };`,
      compilerError: `index.ts(12,7): error TS2322: Type '{ name: string; }' is not assignable to type 'Reachable'.
  Type '{ name: string; }' is not assignable to type 'Omit<ContactForm, "phone" | "email"> & Required<Pick<ContactForm, "email">> & Partial<Pick<ContactForm, "phone">>'.
    Property 'email' is missing in type '{ name: string; }' but required in type 'Required<Pick<ContactForm, "email">>'.`,
      code: `type RequireAtLeastOne<T, Keys extends keyof T = keyof T> = Omit<T, Keys> &
  { [K in Keys]-?: Required<Pick<T, K>> & Partial<Pick<T, Exclude<Keys, K>>> }[Keys];

interface ContactForm {
  name: string;
  phone?: string;
  email?: string;
}

type Reachable = RequireAtLeastOne<ContactForm, "phone" | "email">;

function reach(person: Reachable): string {
  return \`\${person.name}: \${person.email ?? person.phone}\`;
}

console.log(reach({ name: "Ivo", phone: "555-0120" }));
console.log(reach({ name: "Lena", phone: "555-0121", email: "lena@example.com" }));`,
      compilerResult: `No errors.`,
      output: `Ivo: 555-0120
Lena: lena@example.com`,
      note: `For two or three alternatives a hand-written union is often easier to understand and gives better errors. Use the helper once the list gets longer.`
    }
  ]
};
