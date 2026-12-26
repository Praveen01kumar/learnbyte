import { TypeScriptExercise } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptExercise[] = [
  {
    title: `Seat or standing`,
    task: `Write seatText(seat) for a parameter of type number | "standing". Numbers give "seat 14", the word gives "standing room".`,
    hint: `Compare with the literal or test with typeof. Either check covers both cases.`,
    solution: `function seatText(seat: number | "standing"): string {
  return seat === "standing" ? "standing room" : \`seat \${seat}\`;
}

console.log(seatText(14));
console.log(seatText("standing"));`,
    expectedOutput: `seat 14
standing room`
  },
  {
    title: `A complete table`,
    task: `Define a union for four seasons. Create a table with the opening hours as text, and a function that accepts any string and returns the hours or "unknown season". Derive the union from an array.`,
    hint: `as const on the array, Record for the table, find for the check.`,
    solution: `const seasons = ["spring", "summer", "autumn", "winter"] as const;
type Season = (typeof seasons)[number];

const hours: Record<Season, string> = {
  spring: "9-18",
  summer: "8-21",
  autumn: "9-18",
  winter: "10-16",
};

function openingHours(text: string): string {
  const season = seasons.find((entry) => entry === text);
  return season === undefined ? "unknown season" : hours[season];
}

console.log(openingHours("summer"));
console.log(openingHours("monsoon"));`,
    expectedOutput: `8-21
unknown season`
  },
  {
    title: `Exactly one contact`,
    task: `Create a type Reachable that has either an email or a phone, never both. Write contactLine(person) that returns the one that is present, and check in the editor that supplying both is an error.`,
    hint: `Use ?: never for the other property in each member.`,
    solution: `type Reachable =
  | { name: string; email: string; phone?: never }
  | { name: string; phone: string; email?: never };

function contactLine(person: Reachable): string {
  return \`\${person.name}: \${person.email ?? person.phone}\`;
}

console.log(contactLine({ name: "Hana", email: "hana@example.org" }));
console.log(contactLine({ name: "Nils", phone: "555-0133" }));`,
    expectedOutput: `Hana: hana@example.org
Nils: 555-0133`
  },
  {
    title: `Matching name and value`,
    task: `Given type Fields = { title: string; pages: number; signed: boolean }, derive a union Change whose members connect each field name with a value of the correct type. Write applyChange(book, change) that returns a new object, and print the result of two changes.`,
    hint: `Build a mapped type and index it with keyof Fields. A spread with a computed key creates the new object.`,
    solution: `type Fields = { title: string; pages: number; signed: boolean };
type Change = { [K in keyof Fields]: { field: K; value: Fields[K] } }[keyof Fields];

function applyChange(book: Fields, change: Change): Fields {
  return { ...book, [change.field]: change.value };
}

const original: Fields = { title: "Peat", pages: 180, signed: false };
const changes: Change[] = [
  { field: "pages", value: 192 },
  { field: "signed", value: true },
];
console.log(changes.reduce(applyChange, original));`,
    expectedOutput: `{ title: 'Peat', pages: 192, signed: true }`
  }
];
