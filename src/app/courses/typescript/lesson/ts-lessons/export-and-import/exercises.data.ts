import { TypeScriptExercise } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptExercise[] = [
  {
    title: `Export and rename`,
    task: `Write a module with two functions, area(width, height) and perimeter(width, height), for garden beds. Import both in index.ts, but call them bedArea and edgingLength there, and print both for a bed of 3 by 1.5.`,
    hint: `The word as goes between the exported name and your local name.`,
    solution: `// file: beds.ts
export function area(width: number, height: number): number {
  return width * height;
}

export function perimeter(width: number, height: number): number {
  return 2 * (width + height);
}
// file: index.ts
import { area as bedArea, perimeter as edgingLength } from "./beds.js";

console.log(bedArea(3, 1.5));
console.log(edgingLength(3, 1.5));`,
    expectedOutput: `4.5
9`
  },
  {
    title: `Make it compile under verbatimModuleSyntax`,
    task: `A module exports an interface Patient and a function bmi(patient). Write an index.ts that imports both in one line, creates a patient and prints the result with one decimal. The project uses verbatimModuleSyntax.`,
    hint: `One of the two names does not exist at runtime. Mark that one.`,
    solution: `// file: patient.ts
export interface Patient {
  kilos: number;
  metres: number;
}

export function bmi(patient: Patient): number {
  return patient.kilos / patient.metres ** 2;
}
// file: index.ts
import { bmi, type Patient } from "./patient.js";

const visitor: Patient = { kilos: 70, metres: 1.75 };
console.log(bmi(visitor).toFixed(1));`,
    expectedOutput: `22.9`
  },
  {
    title: `Hide the constructor`,
    task: `Create a module with a class Voucher that checks its amount. Export a function createVoucher and only the type of the class, so that index.ts can annotate a variable as Voucher but cannot write new Voucher. Show a valid voucher and the error message for a negative amount.`,
    hint: `export type works on a class. The function has to throw before it constructs.`,
    solution: `// file: voucher.ts
class Voucher {
  constructor(readonly amount: number) {}
  describe(): string {
    return \`voucher over \${this.amount}\`;
  }
}

export function createVoucher(amount: number): Voucher {
  if (amount <= 0) throw new RangeError(\`amount must be positive, got \${amount}\`);
  return new Voucher(amount);
}

export type { Voucher };
// file: index.ts
import { createVoucher, type Voucher } from "./voucher.js";

const gift: Voucher = createVoucher(25);
console.log(gift.describe());
try {
  createVoucher(-5);
} catch (error) {
  console.log(error instanceof Error ? error.message : "failed");
}`,
    expectedOutput: `voucher over 25
amount must be positive, got -5`
  },
  {
    title: `A typed plugin loader`,
    task: `Write two modules that each export a function apply(price: number): number, one with a ten percent discount, one that rounds to whole units. Build a loader record, derive the union of names from it, and apply a list of names in order to a price of 49.9.`,
    hint: `keyof typeof on the record gives the union. Await inside a for...of loop keeps the order.`,
    solution: `// file: discount.ts
export const apply = (price: number): number => price * 0.9;
// file: rounding.ts
export const apply = (price: number): number => Math.round(price);
// file: index.ts
const steps = {
  discount: () => import("./discount.js"),
  rounding: () => import("./rounding.js"),
};

type Step = keyof typeof steps;

async function applySteps(price: number, names: Step[]): Promise<number> {
  let current = price;
  for (const name of names) {
    const { apply } = await steps[name]();
    current = apply(current);
  }
  return current;
}

console.log(await applySteps(49.9, ["discount", "rounding"]));
console.log(await applySteps(49.9, ["rounding"]));`,
    expectedOutput: `45
50`
  }
];
