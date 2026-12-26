import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `3. Exclude is the engine inside Omit`,
  level: `intermediate`,
  paragraphs: [
    `Open the declaration of Omit and you find Exclude at work: type Omit<T, K extends keyof any> = Pick<T, Exclude<keyof T, K>>. In words: take all property names, cross out the ones in K, pick what is left.`,
    `Knowing this explains several habits of Omit. It accepts names the type does not have, because Exclude accepts them. It copies readonly and optional markers, because Pick does. And it treats a union of object types in a disappointing way, because keyof a union yields only the names common to all members.`,
    `You can use the same three building blocks for your own variations. Everything that says "all fields but" begins with Exclude on keyof.`
  ],
  analogy: `Making copies of a patient file for an insurer, the clerk first notes which sheets must stay in the house and then copies the remaining ones. The noting is Exclude, the copying is Pick.`,
  wrongCode: `type MyOmit<T, K extends PropertyKey> = Pick<T, Exclude<keyof T, K>>;

interface Auction {
  lot: number;
  title: string;
  reservePrice: number;
}

const listing: MyOmit<Auction, "reservePrice"> = { lot: 7, title: "Brass lamp", reservePrice: 90 };`,
  compilerError: `index.ts(9,81): error TS2322: Type '{ lot: number; title: string; reservePrice: number; }' is not assignable to type 'MyOmit<Auction, "reservePrice">'.
  Object literal may only specify known properties, and 'reservePrice' does not exist in type 'MyOmit<Auction, "reservePrice">'.`,
  code: `type MyOmit<T, K extends PropertyKey> = Pick<T, Exclude<keyof T, K>>;

interface Auction {
  lot: number;
  title: string;
  reservePrice: number;
}

function toListing(auction: Auction): MyOmit<Auction, "reservePrice"> {
  const { reservePrice, ...listing } = auction;
  console.log(\`(hidden: \${reservePrice})\`);
  return listing;
}

console.log(toListing({ lot: 7, title: "Brass lamp", reservePrice: 90 }));`,
  compilerResult: `No errors.`,
  output: `(hidden: 90)
{ lot: 7, title: 'Brass lamp' }`,
  note: `The destructuring does at runtime what the type does at compile time. Without it the reserve price would still be inside the object, whatever its type says.`,
  mistakes: [
    `Returning the full object from a function typed with Omit and believing the extra property is gone. It will be in the JSON.`,
    `Applying Omit to a discriminated union and losing the fields that only some variants have.`
  ],
  edgeCases: [
    `PropertyKey is a built-in alias for string | number | symbol, the same union that keyof any gives you.`
  ],
  subsections: [
    {
      heading: `3.1 Tables for all remaining fields`,
      level: `intermediate`,
      paragraphs: [
        `Exclude on keyof is useful without Pick as well. Combined with Record it gives you a table that must cover each remaining field: column headings, sort functions, validation messages.`,
        `The compiler then watches both directions. A new property in the model means a missing entry, and an excluded one may not appear.`
      ],
      analogy: `The seating plan has a card for each guest, except the host, who has no fixed seat. Invite one more person and the plan is visibly one card short.`,
      wrongCode: `interface Flight {
  uid: string;
  from: string;
  to: string;
  gate: number;
}

const headings: Record<Exclude<keyof Flight, "uid">, string> = {
  from: "Departure",
  to: "Destination",
};`,
      compilerError: `index.ts(8,7): error TS2741: Property 'gate' is missing in type '{ from: string; to: string; }' but required in type 'Record<"from" | "to" | "gate", string>'.`,
      code: `interface Flight {
  uid: string;
  from: string;
  to: string;
  gate: number;
}

type FlightColumn = Exclude<keyof Flight, "uid">;

const headings: Record<FlightColumn, string> = {
  from: "Departure",
  to: "Destination",
  gate: "Gate",
};

const columns = Object.keys(headings) as FlightColumn[];
const flight: Flight = { uid: "f-1", from: "OSL", to: "LIS", gate: 12 };

console.log(columns.map((column) => headings[column]).join(" | "));
console.log(columns.map((column) => flight[column]).join(" | "));`,
      compilerResult: `No errors.`,
      output: `Departure | Destination | Gate
OSL | LIS | 12`,
      note: `Object.keys returns string[], which is why the assertion is there. It is sound as long as headings is a constant written in this file.`
    },
    {
      heading: `3.2 An index signature swallows the known names`,
      level: `advanced`,
      paragraphs: [
        `A type with both an index signature and named properties holds a trap. For { [player: string]: number; total: number } the keys are string | number, not a list containing "total". The literal has been absorbed by string.`,
        `Exclude cannot remove "total" from string, since string as a whole is not assignable to "total". So Omit on such a type removes nothing and in addition forgets that total was required. The result has just the index signature.`
      ],
      analogy: `A guest list that ends with "and anybody else who turns up" cannot be used to keep one person out. Crossing out a name changes nothing.`,
      wrongCode: `interface ScoreSheet {
  [player: string]: number;
  total: number;
  bonus: number;
}

type WithoutBonus = Omit<ScoreSheet, "bonus">;

const sheet: WithoutBonus = { anna: 12, bonus: 5 };
console.log(sheet.bonus);
console.log(sheet.total.toFixed(0));`,
      compilerError: `No compiler error. At runtime:
5
TypeError: Cannot read properties of undefined (reading 'toFixed')`,
      code: `interface ScoreSheet {
  players: Record<string, number>;
  total: number;
  bonus: number;
}

type WithoutBonus = Omit<ScoreSheet, "bonus">;

function summary(sheet: WithoutBonus): string {
  return \`\${Object.keys(sheet.players).join(", ")}: \${sheet.total.toFixed(0)}\`;
}

console.log(summary({ players: { anna: 12, bo: 9 }, total: 21 }));`,
      compilerResult: `No errors.`,
      output: `anna, bo: 21`,
      note: `The repair is to separate the open part from the fixed part. Named properties next to an index signature cause trouble in other places too.`
    }
  ]
};
