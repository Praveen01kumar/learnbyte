import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `3. Utilities that choose or build properties`,
  level: `beginner`,
  paragraphs: [
    `The second family changes which properties exist. Pick keeps the ones you name. Omit keeps everything else. Record does not start from an object at all: you hand it a set of keys and a value type, and it builds an object type with one property per key.`,
    `The choice between Pick and Omit is less about typing effort than about the future. When someone adds a field to the base type next year, a Pick will not include it and an Omit will. For anything that leaves your server, that difference decides whether a new secret column leaks by default.`,
    `Record answers a different question, "I have a fixed list of names and need a value for every one". With a union of literals as the key type the compiler insists that none is missing.`
  ],
  analogy: `Packing for a trip, Pick is a list of what goes into the bag. Omit is "everything in the wardrobe except the winter coat". Buy a new jumper tomorrow and only one of those two lists puts it in your luggage.`,
  wrongCode: `interface Member {
  id: number;
  nickname: string;
  passwordHash: string;
}

type PublicMember = Pick<Member, "id" | "nickname">;

const shown: PublicMember = { id: 7, nickname: "Ola", passwordHash: "x91" };`,
  compilerError: `index.ts(9,55): error TS2322: Type '{ id: number; nickname: string; passwordHash: string; }' is not assignable to type 'PublicMember'.
  Object literal may only specify known properties, and 'passwordHash' does not exist in type 'PublicMember'.`,
  code: `interface Member {
  id: number;
  nickname: string;
  passwordHash: string;
}

type PublicMember = Pick<Member, "id" | "nickname">;
type NewMember = Omit<Member, "id">;

let nextId = 1;
function register(input: NewMember): Member {
  return { id: nextId++, ...input };
}

function toPublic({ id, nickname }: Member): PublicMember {
  return { id, nickname };
}

const ola = register({ nickname: "Ola", passwordHash: "x91" });
console.log(toPublic(ola));`,
  compilerResult: `No errors.`,
  output: `{ id: 1, nickname: 'Ola' }`,
  note: `toPublic builds a new object on purpose. Returning the member directly would compile and would send the hash along.`,
  mistakes: [
    `Relying on Omit to strip data. The type says the property is not there, the object may still carry it into JSON.stringify.`,
    `Declaring Record<string, Price> and assuming that every lookup finds something. With string as the key type, a missing entry is still typed as Price.`
  ],
  edgeCases: [
    `Pick rejects a key the type does not have. Omit accepts any string, number or symbol, so a typo in Omit removes nothing and says nothing.`
  ],
  subsections: [
    {
      heading: `3.1 Record for a complete table`,
      level: `beginner`,
      paragraphs: [
        `Combine Record with a union and you have a lookup table that cannot have holes. Forget an entry and the compiler names it. Extend the union next month and every table in the project that needs a new row lights up.`,
        `That second effect is the one that saves you. The union becomes a to-do list for the change.`
      ],
      analogy: `An advent calendar has a door for each day. You notice an empty one before December, because the doors were printed first and filled afterwards.`,
      wrongCode: `type Weather = "sun" | "rain" | "snow";

const advice: Record<Weather, string> = {
  sun: "Take water",
  rain: "Take a coat",
};`,
      compilerError: `index.ts(3,7): error TS2741: Property 'snow' is missing in type '{ sun: string; rain: string; }' but required in type 'Record<Weather, string>'.`,
      code: `type Weather = "sun" | "rain" | "snow";

const advice: Record<Weather, string> = {
  sun: "Take water",
  rain: "Take a coat",
  snow: "Take the bus",
};

const week: Weather[] = ["rain", "snow", "sun"];
for (const day of week) {
  console.log(\`\${day}: \${advice[day]}\`);
}`,
      compilerResult: `No errors.`,
      output: `rain: Take a coat
snow: Take the bus
sun: Take water`,
      note: `There is no ! or ?? in the loop. Because every member of Weather has a row, advice[day] is always a string.`
    },
    {
      heading: `3.2 Unions of objects need care with Pick and Omit`,
      level: `intermediate`,
      paragraphs: [
        `Pick and Omit look at keyof of the type you give them. For a union of object types, keyof returns only the keys all members share. So Omit on a union does not process each member separately. It merges them into one object with the shared keys and throws the rest away.`,
        `This surprises people who have a union of events and want to drop the timestamp from each. The repair is a small conditional type that visits the members one at a time.`
      ],
      analogy: `Ask three clubs for "the facilities you all have" and you get "a door and a toilet". The pool and the climbing wall vanish from the answer, although no one closed them.`,
      wrongCode: `type Payment =
  | { kind: "card"; at: number; last4: string }
  | { kind: "cash"; at: number; drawer: number };

const p: Omit<Payment, "at"> = { kind: "card", last4: "1881" };`,
      compilerError: `index.ts(5,48): error TS2322: Type '{ kind: "card"; last4: string; }' is not assignable to type 'Omit<Payment, "at">'.
  Object literal may only specify known properties, and 'last4' does not exist in type 'Omit<Payment, "at">'.`,
      code: `type Payment =
  | { kind: "card"; at: number; last4: string }
  | { kind: "cash"; at: number; drawer: number };

type OmitEach<T, K extends PropertyKey> = T extends unknown ? Omit<T, K> : never;
type UntimedPayment = OmitEach<Payment, "at">;

function label(payment: UntimedPayment): string {
  return payment.kind === "card" ? \`card *\${payment.last4}\` : \`drawer \${payment.drawer}\`;
}

console.log(label({ kind: "card", last4: "1881" }));
console.log(label({ kind: "cash", drawer: 2 }));`,
      compilerResult: `No errors.`,
      output: `card *1881
drawer 2`,
      note: `T extends unknown looks pointless because it is always true. Its job is to make the compiler handle the union one member at a time.`
    }
  ]
};
