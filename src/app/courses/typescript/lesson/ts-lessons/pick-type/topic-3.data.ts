import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `3. Public shapes that stay closed`,
  level: `intermediate`,
  paragraphs: [
    `Whatever leaves your system should be a list you wrote on purpose. Pick is such a list. If the database type gets a column internalScore tomorrow, a type made with Omit would include it, and one made with Pick does not know about it.`,
    `But remember what a type can do. Returning the full object from a function that promises a Pick compiles, because the full object has all the promised properties. What ends up in the JSON is decided by the value. So the type and the code have to work together: a Pick for the return type and an object literal that lists the fields.`,
    `The two check each other. If you forget a field in the literal, it is missing. If you add one that is not in the Pick, the excess property check objects. Both mistakes are found on the line that makes them.`
  ],
  analogy: `A press release contains what the press office wrote into it. Nobody sends the whole filing cabinet with a request to read only the top sheet.`,
  wrongCode: `interface Listener {
  id: number;
  nickname: string;
  city: string;
  email: string;
}

type ShoutOut = Pick<Listener, "nickname" | "city">;

function shoutOut(listener: Listener): ShoutOut {
  return { nickname: listener.nickname, city: listener.city, email: listener.email };
}`,
  compilerError: `index.ts(11,62): error TS2322: Type '{ nickname: string; city: string; email: string; }' is not assignable to type 'ShoutOut'.
  Object literal may only specify known properties, and 'email' does not exist in type 'ShoutOut'.`,
  code: `interface Listener {
  id: number;
  nickname: string;
  city: string;
  email: string;
}

type ShoutOut = Pick<Listener, "nickname" | "city">;

function shoutOut({ nickname, city }: Listener): ShoutOut {
  return { nickname, city };
}

const caller: Listener = { id: 4, nickname: "Moth", city: "Leeds", email: "m@example.com" };
console.log(JSON.stringify(shoutOut(caller)));`,
  compilerResult: `No errors.`,
  output: `{"nickname":"Moth","city":"Leeds"}`,
  note: `return listener would have compiled as well, with the email in the response. Always build the literal.`,
  mistakes: [
    `Believing the return type filters the object. It is a description, not a filter.`,
    `Using the same Pick for a public response and for an internal function, and then extending it because the internal function needs one more field.`
  ],
  edgeCases: [
    `Spreading the full object into the literal bypasses the excess property check. { ...listener } brings all the fields without a complaint.`
  ],
  subsections: [
    {
      heading: `3.1 A pick function for values`,
      level: `intermediate`,
      paragraphs: [
        `You can write the runtime counterpart in a few lines. It takes an object and a list of keys and returns a new object with only those. The return type is Pick<T, K>, where K is inferred from the keys you pass in.`,
        `One assertion is necessary inside, because the object starts out empty. The signature is what protects the callers.`
      ],
      analogy: `You hand a shopping list to a friend with a basket. The list goes in, exactly those things come out, and the shop itself stays as it was.`,
      wrongCode: `function pick<T extends object, K extends keyof T>(source: T, keys: readonly K[]): Pick<T, K> {
  const result = {} as Pick<T, K>;
  for (const key of keys) result[key] = source[key];
  return result;
}

const roast = { origin: "Huila", notes: "plum", costPerKg: 9.8 };
const card = pick(roast, ["origin", "notes"]);
console.log(card.costPerKg);`,
      compilerError: `index.ts(9,18): error TS2339: Property 'costPerKg' does not exist on type 'Pick<{ origin: string; notes: string; costPerKg: number; }, "origin" | "notes">'.`,
      code: `function pick<T extends object, K extends keyof T>(source: T, keys: readonly K[]): Pick<T, K> {
  const result = {} as Pick<T, K>;
  for (const key of keys) result[key] = source[key];
  return result;
}

const roast = { origin: "Huila", notes: "plum", costPerKg: 9.8 };
const card = pick(roast, ["origin", "notes"]);

console.log(card);
console.log(card.notes.length);`,
      compilerResult: `No errors. card has type Pick with the keys origin and notes, inferred from the array literal.`,
      output: `{ origin: 'Huila', notes: 'plum' }
4`,
      note: `If a listed key is optional and absent, this version creates it with the value undefined. Add an in check if that matters, for example when the result is compared key by key.`
    },
    {
      heading: `3.2 One field list for type and runtime`,
      level: `intermediate`,
      paragraphs: [
        `The list of public fields is often needed twice, in the type and in the code or a database query. Write it once as a constant array and derive the union from it. satisfies makes sure that each entry is a key of the base type.`
      ],
      analogy: `The packing list taped to the box is the same sheet the packer worked from. Two lists would disagree sooner or later.`,
      wrongCode: `interface Boat {
  name: string;
  berths: number;
  ownerPhone: string;
}

const publicFields = ["name", "births"] as const satisfies readonly (keyof Boat)[];`,
      compilerError: `index.ts(7,60): error TS1360: Type 'readonly ["name", "births"]' does not satisfy the expected type 'readonly (keyof Boat)[]'.
  Type '"name" | "births"' is not assignable to type 'keyof Boat'.
    Type '"births"' is not assignable to type 'keyof Boat'. Did you mean '"berths"'?`,
      code: `interface Boat {
  name: string;
  berths: number;
  ownerPhone: string;
}

const publicFields = ["name", "berths"] as const satisfies readonly (keyof Boat)[];
type PublicBoat = Pick<Boat, (typeof publicFields)[number]>;

const query = \`SELECT \${publicFields.join(", ")} FROM boats\`;

function advert(boat: PublicBoat): string {
  return \`\${boat.name}, sleeps \${boat.berths}\`;
}

console.log(query);
console.log(advert({ name: "Petrel", berths: 6 }));`,
      compilerResult: `No errors.`,
      output: `SELECT name, berths FROM boats
Petrel, sleeps 6`,
      note: `satisfies needs TypeScript 4.9. Before that, a small identity function with a constrained generic parameter did the same job.`
    }
  ]
};
