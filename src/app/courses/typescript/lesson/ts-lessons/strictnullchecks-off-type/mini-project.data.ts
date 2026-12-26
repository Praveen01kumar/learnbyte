import { TypeScriptMiniProject } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptMiniProject = {
  title: `Marina rental after the switch`,
  description: [
    `Below is a small rental module from a loose code base, after its migration. The original had a boats.find(...).name, a price table that was read without a check, a returnedAt field typed as string though it was null for every open rental, and a state object with an empty array in it. All of that compiled, and two of the four had caused support calls.`,
    `Look for the repairs while you read. The interfaces came first: returnedAt admits null, and state has a named type. The lookups are done once and tested. An unknown boat is reported as a data error, while an open rental is a normal case with its own output.`,
    `Then do the experiment the other way round. Change returnedAt back to string and set strictNullChecks to false in a scratch project, delete one check, and see how quiet the compiler becomes.`
  ],
  code: `interface Boat {
  id: string;
  name: string;
  kind: string;
}

interface Rental {
  boatId: string;
  hours: number;
  returnedAt: string | null;
}

interface Ledger {
  income: number;
  open: string[];
  errors: string[];
}

const boats: Boat[] = [
  { id: "b1", name: "Petrel", kind: "kayak" },
  { id: "b2", name: "Gannet", kind: "dinghy" },
  { id: "b3", name: "Heron", kind: "raft" },
];

const hourly = new Map<string, number>([
  ["kayak", 12],
  ["dinghy", 30],
]);

function boatById(id: string): Boat | undefined {
  return boats.find((boat) => boat.id === id);
}

function priceOf(boat: Boat, hours: number): number | undefined {
  const rate = hourly.get(boat.kind);
  return rate === undefined ? undefined : rate * hours;
}

function book(ledger: Ledger, rental: Rental): void {
  const boat = boatById(rental.boatId);
  if (boat === undefined) {
    ledger.errors.push(\`unknown boat \${rental.boatId}\`);
    return;
  }
  if (rental.returnedAt === null) {
    ledger.open.push(boat.name);
    return;
  }
  const price = priceOf(boat, rental.hours);
  if (price === undefined) {
    ledger.errors.push(\`no rate for \${boat.kind}\`);
    return;
  }
  ledger.income += price;
  console.log(\`\${rental.returnedAt} \${boat.name}: \${price}\`);
}

const ledger: Ledger = { income: 0, open: [], errors: [] };
const rentals: Rental[] = [
  { boatId: "b1", hours: 3, returnedAt: "14:20" },
  { boatId: "b2", hours: 2, returnedAt: null },
  { boatId: "b2", hours: 1, returnedAt: "15:05" },
  { boatId: "b3", hours: 4, returnedAt: "16:40" },
  { boatId: "b8", hours: 1, returnedAt: "17:00" },
];

for (const rental of rentals) {
  book(ledger, rental);
}
console.log(\`income \${ledger.income}\`);
console.log(\`still out: \${ledger.open.join(", ")}\`);
console.log(\`errors: \${ledger.errors.join("; ")}\`);`,
  compilerResult: `No errors.`,
  output: `14:20 Petrel: 36
15:05 Gannet: 30
income 66
still out: Gannet
errors: no rate for raft; unknown boat b8`
};
