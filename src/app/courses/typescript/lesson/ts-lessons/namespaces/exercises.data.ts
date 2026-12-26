import { TypeScriptExercise } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptExercise[] = [
  {
    title: `Build a container with a secret`,
    task: `Create a namespace Piggybank with a private balance in cents, an exported deposit function that ignores negative amounts, and an exported total function that returns the amount as text with two decimals. Print the total after depositing 250, -100 and 75.`,
    hint: `Only two declarations carry export. The balance is a let without it.`,
    solution: `namespace Piggybank {
  let cents = 0;

  export function deposit(amount: number): void {
    if (amount > 0) cents += amount;
  }

  export function total(): string {
    return (cents / 100).toFixed(2);
  }
}

Piggybank.deposit(250);
Piggybank.deposit(-100);
Piggybank.deposit(75);
console.log(Piggybank.total());`,
    expectedOutput: `3.25`
  },
  {
    title: `Write the output by hand`,
    task: `Without using the namespace keyword, write the equivalent of a namespace Lantern that has a private constant watts of 5 and an exported function describe returning "lantern, 5 W". Use an immediately invoked function. Then show that watts cannot be reached.`,
    hint: `Let the function return an object holding only the public part.`,
    solution: `const Lantern = (function () {
  const watts = 5;

  function describe(): string {
    return \`lantern, \${watts} W\`;
  }

  return { describe };
})();

console.log(Lantern.describe());
console.log("watts" in Lantern);`,
    expectedOutput: `lantern, 5 W
false`
  },
  {
    title: `Shorten a class and a type`,
    task: `Given a namespace Pottery with an exported interface Glaze (name, celsius) and an exported class Shelf that stores glazes and returns the hottest one, use import aliases so that the calling code contains no dotted names after the alias lines.`,
    hint: `One alias for the class, one for the interface. The class alias works in type positions too.`,
    solution: `namespace Pottery {
  export interface Glaze {
    name: string;
    celsius: number;
  }
  export class Shelf {
    constructor(private readonly glazes: Glaze[]) {}
    hottest(): Glaze {
      return this.glazes.reduce((top, glaze) => (glaze.celsius > top.celsius ? glaze : top));
    }
  }
}

import Glaze = Pottery.Glaze;
import Shelf = Pottery.Shelf;

const celadon: Glaze = { name: "Celadon", celsius: 1280 };
const shelf: Shelf = new Shelf([{ name: "Majolica", celsius: 1050 }, celadon]);
console.log(shelf.hottest().name);`,
    expectedOutput: `Celadon`
  },
  {
    title: `Migrate to a module and keep the callers`,
    task: `Take a namespace Mileage with an exported constant ratePerKm of 0.3 and an exported function refund(km). Turn it into a file mileage.ts and call it from index.ts twice: once in the old dotted style, once with a named import.`,
    hint: `import * as Mileage keeps the dots. The same file may be imported in both ways.`,
    solution: `// file: mileage.ts
export const ratePerKm = 0.3;

export function refund(km: number): string {
  return (km * ratePerKm).toFixed(2);
}
// file: index.ts
import * as Mileage from "./mileage.js";
import { refund } from "./mileage.js";

console.log(Mileage.refund(120));
console.log(refund(45), "at", Mileage.ratePerKm);`,
    expectedOutput: `36.00
13.50 at 0.3`
  }
];
