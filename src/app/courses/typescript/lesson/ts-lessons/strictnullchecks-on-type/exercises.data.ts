import { TypeScriptExercise } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptExercise[] = [
  {
    title: `Initials for a badge`,
    task: `Write initials(first, middle) where middle may be undefined or null. Return the first letters in capitals, and leave the middle one out when there is none or when it is an empty string. Print the result for Ada with Lovelace, and for Ada alone.`,
    hint: `Optional chaining combined with ?? "" gives you a string in every case.`,
    solution: `function initials(first: string, middle?: string | null): string {
  return (first.charAt(0) + (middle?.charAt(0) ?? "")).toUpperCase();
}

console.log(initials("ada", "lovelace"));
console.log(initials("ada", null));
console.log(initials("ada", ""));`,
    expectedOutput: `AL
A
A`
  },
  {
    title: `Cheapest offer`,
    task: `Write cheapest(offers) for a list of objects with a shop name and a price that may be undefined. Ignore offers without a price, keep offers that cost 0, and return undefined when nothing is left. Print the winning shop or "no offers".`,
    hint: `Filter with a type predicate that narrows the whole object, for example offer is Offer & { price: number }.`,
    solution: `interface Offer {
  shop: string;
  price?: number;
}

type PricedOffer = Offer & { price: number };

function hasPrice(offer: Offer): offer is PricedOffer {
  return offer.price !== undefined;
}

function cheapest(offers: Offer[]): PricedOffer | undefined {
  return offers.filter(hasPrice).sort((a, b) => a.price - b.price)[0];
}

console.log(cheapest([{ shop: "North", price: 12 }, { shop: "East" }, { shop: "Swap shelf", price: 0 }])?.shop ?? "no offers");
console.log(cheapest([{ shop: "East" }])?.shop ?? "no offers");`,
    expectedOutput: `Swap shelf
no offers`
  },
  {
    title: `Follow the chain of managers`,
    task: `Each employee has a name and a managerId that is null for the head of the company. Write chain(id) which returns the names from the employee to the top. Throw an error naming the id if any id is unknown.`,
    hint: `Use a let variable of type string | null for the current id and loop while it is not null. Look up each employee once and store it in a const.`,
    solution: `interface Employee {
  name: string;
  managerId: string | null;
}

const staff = new Map<string, Employee>([
  ["e1", { name: "Rosa", managerId: null }],
  ["e2", { name: "Piet", managerId: "e1" }],
  ["e3", { name: "Sanne", managerId: "e2" }],
  ["e4", { name: "Tariq", managerId: "e77" }],
]);

function chain(id: string): string[] {
  const names: string[] = [];
  let current: string | null = id;
  while (current !== null) {
    const employee: Employee | undefined = staff.get(current);
    if (employee === undefined) {
      throw new Error(\`No employee with id \${current}\`);
    }
    names.push(employee.name);
    current = employee.managerId;
  }
  return names;
}

console.log(chain("e3").join(" -> "));
try {
  chain("e4");
} catch (error) {
  console.log(error instanceof Error ? error.message : "failed");
}`,
    expectedOutput: `Sanne -> Piet -> Rosa
No employee with id e77`
  }
];
