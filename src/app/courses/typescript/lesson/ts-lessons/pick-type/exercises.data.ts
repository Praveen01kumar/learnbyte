import { TypeScriptExercise } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptExercise[] = [
  {
    title: `A smaller parameter`,
    task: `A type Flat has address, rent, squareMetres, landlord and floor. Write rentPerMetre(flat) so that it can be called with a full Flat and with an object that contains only what it reads.`,
    hint: `Look at the function body, list the properties it touches, and pick those.`,
    solution: `interface Flat {
  address: string;
  rent: number;
  squareMetres: number;
  landlord: string;
  floor: number;
}

function rentPerMetre({ rent, squareMetres }: Pick<Flat, "rent" | "squareMetres">): number {
  return Number((rent / squareMetres).toFixed(2));
}

const attic: Flat = { address: "Mill Ln 2", rent: 910, squareMetres: 48, landlord: "Osei", floor: 4 };
console.log(rentPerMetre(attic), rentPerMetre({ rent: 700, squareMetres: 35 }));`,
    expectedOutput: `18.96 20`
  },
  {
    title: `A response with a guard against leaks`,
    task: `A Donor has id, displayName, amount, iban and email. Write toWall(donors) that returns only displayName and amount for every donor, sorted by amount in descending order. The JSON must not contain any other field.`,
    hint: `Use a Pick as the element type of the result, and build a new object for each donor.`,
    solution: `interface Donor {
  id: number;
  displayName: string;
  amount: number;
  iban: string;
  email: string;
}

type WallEntry = Pick<Donor, "displayName" | "amount">;

function toWall(donors: readonly Donor[]): WallEntry[] {
  return donors
    .map(({ displayName, amount }): WallEntry => ({ displayName, amount }))
    .sort((a, b) => b.amount - a.amount);
}

console.log(JSON.stringify(toWall([
  { id: 1, displayName: "Anon", amount: 20, iban: "test-1", email: "a@example.com" },
  { id: 2, displayName: "Kai", amount: 75, iban: "test-2", email: "k@example.com" },
])));`,
    expectedOutput: `[{"displayName":"Kai","amount":75},{"displayName":"Anon","amount":20}]`
  },
  {
    title: `Compare selected fields`,
    task: `Write changed(before, after, ...keys) that returns those of the given keys whose values differ. Only real property names may be passed, and the result must be typed as an array of exactly the keys that were passed.`,
    hint: `K extends keyof T, parameters of type Pick<T, K>, result K[]. filter does the rest.`,
    solution: `function changed<T extends object, K extends keyof T>(before: T, after: Pick<T, K>, ...keys: K[]): K[] {
  return keys.filter((key) => before[key] !== after[key]);
}

const monday = { price: 12, stock: 4, title: "Teapot" };
const friday = { price: 14, stock: 4, title: "Teapot" };

const keys = changed(monday, friday, "price", "stock");
console.log(keys);`,
    expectedOutput: `[ 'price' ]`
  }
];
