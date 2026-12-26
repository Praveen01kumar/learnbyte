import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `3. The object still has the property`,
  level: `beginner`,
  paragraphs: [
    `This one causes real incidents. Omit works on types, and types are gone at runtime. A function that returns Omit<Account, "pinHash"> and simply returns the account compiles, because an object with more properties is assignable to a type with fewer. The pinHash is not visible to TypeScript and fully visible to JSON.stringify.`,
    `The check for unknown properties does not save you. It only looks at object literals written in place, not at variables.`,
    `To remove data you need code. Destructure the unwanted property away and return the rest, or build a new object with the fields you want. The type of the rest object is computed by the compiler, and it matches the Omit.`
  ],
  analogy: `Covering a line on a form with your thumb while you show it to somebody does not erase the line. Hand over the form and they read it all.`,
  wrongCode: `interface Account {
  owner: string;
  balance: number;
  pinHash: string;
}

type PublicAccount = Omit<Account, "pinHash">;

function toPublic(account: Account): PublicAccount {
  return account;
}

console.log(JSON.stringify(toPublic({ owner: "Ravi", balance: 90, pinHash: "77ab" })));`,
  compilerError: `No compiler error. At runtime:
{"owner":"Ravi","balance":90,"pinHash":"77ab"}`,
  code: `interface Account {
  owner: string;
  balance: number;
  pinHash: string;
}

type PublicAccount = Omit<Account, "pinHash">;

function toPublic(account: Account): PublicAccount {
  const { pinHash, ...visible } = account;
  return visible;
}

console.log(JSON.stringify(toPublic({ owner: "Ravi", balance: 90, pinHash: "77ab" })));`,
  compilerResult: `No errors.`,
  output: `{"owner":"Ravi","balance":90}`,
  note: `For secrets a deny list is the weaker choice. A new secret column would pass straight through toPublic. List the public fields instead, with Pick and an explicit object.`,
  mistakes: [
    `Reviewing the types of an endpoint and calling it safe. Look at the JSON that leaves the server.`,
    `Removing the property with delete on the original object. Everybody else holding that object loses it too.`
  ],
  edgeCases: [
    `The rest pattern makes a shallow copy. Nested objects are shared with the original.`
  ],
  subsections: [
    {
      heading: `3.1 A typed omit function`,
      level: `intermediate`,
      paragraphs: [
        `A reusable function ties both worlds together. It takes an object and some keys, returns a copy without them, and its return type is Omit<T, K>. The keys are constrained with K extends keyof T, so a typo is an error here, in contrast to the bare utility type.`,
        `Because K is inferred from the arguments, the result knows exactly which properties are missing.`
      ],
      analogy: `A paper shredder with a slot per page: you say which pages, it destroys those pages, and you get back a folder that really is thinner.`,
      wrongCode: `function without<T extends object, K extends keyof T>(source: T, ...keys: K[]): Omit<T, K> {
  const copy = { ...source };
  for (const key of keys) delete copy[key];
  return copy;
}

const drone = { model: "Kite", serial: "K-77", firmware: "1.4" };
without(drone, "serialNo");`,
      compilerError: `index.ts(8,16): error TS2345: Argument of type '"serialNo"' is not assignable to parameter of type '"model" | "serial" | "firmware"'.`,
      code: `function without<T extends object, K extends keyof T>(source: T, ...keys: K[]): Omit<T, K> {
  const copy = { ...source };
  for (const key of keys) delete copy[key];
  return copy;
}

const drone = { model: "Kite", serial: "K-77", firmware: "1.4" };
const listing = without(drone, "serial", "firmware");

console.log(listing);
console.log(drone.serial);`,
      compilerResult: `No errors.`,
      output: `{ model: 'Kite' }
K-77`,
      note: `delete acts on the copy, so the original drone keeps its serial. Libraries such as lodash offer a similar function under the name omit.`
    },
    {
      heading: `3.2 What the rest pattern infers`,
      level: `intermediate`,
      paragraphs: [
        `Destructuring with a rest element is Omit in the language itself. For a concrete type the compiler lists the remaining properties one by one. For a type parameter it cannot do that yet, so the inferred type is written as Omit<T, "key">, and it is resolved when the function is called.`,
        `You will therefore meet Omit in tooltips although nobody typed it.`
      ],
      analogy: `Take the milk out of the shopping bag and look at the rest. You do not need a list of the rest, you can see it.`,
      wrongCode: `const flight = { code: "TP 1352", gate: "B7", crewNotes: "late catering" };

const { crewNotes, ...board } = flight;
console.log(board.crewNotes);`,
      compilerError: `index.ts(4,19): error TS2339: Property 'crewNotes' does not exist on type '{ code: string; gate: string; }'.`,
      code: `interface HasNotes {
  crewNotes: string;
}

function stripNotes<T extends HasNotes>(item: T) {
  const { crewNotes, ...rest } = item;
  return rest;
}

const flight = { code: "TP 1352", gate: "B7", crewNotes: "late catering" };
const board = stripNotes(flight);
console.log(board.code, board.gate);
console.log("crewNotes" in board);`,
      compilerResult: `No errors. stripNotes returns Omit<T, "crewNotes">, which for flight has the properties code and gate.`,
      output: `TP 1352 B7
false`,
      note: `The unused variable crewNotes may bother your linter. In typescript-eslint, the rule no-unused-vars has the option ignoreRestSiblings for this case.`
    }
  ]
};
