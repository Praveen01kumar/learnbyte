import { TypeScriptExercise } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptExercise[] = [
  {
    title: `Remove the unnecessary let`,
    task: `The function below was written with three let variables. Rewrite it so that only the values that really change use let: it receives a list of page counts and prints how many pages there are and which count is the largest.`,
    hint: `The sum changes in the loop. The largest value can come from Math.max with the list spread into it.`,
    solution: `function summarisePages(pageCounts: readonly number[]): string {
  let total = 0;
  for (const pages of pageCounts) {
    total += pages;
  }
  const longest = Math.max(...pageCounts);
  return \`\${total} pages, longest \${longest}\`;
}

console.log(summarisePages([120, 340, 95]));`,
    expectedOutput: `555 pages, longest 340`
  },
  {
    title: `Destructure a delivery note`,
    task: `Given an object with recipient, an optional floor and an address object holding street and city, print one line. Use a single destructuring statement with a default of 0 for the floor and a different name for city.`,
    hint: `Nested patterns mirror the object: address: { street, city: town }.`,
    solution: `interface DeliveryNote {
  recipient: string;
  floor?: number;
  address: { street: string; city: string };
}

function labelLine(delivery: DeliveryNote): string {
  const {
    recipient,
    floor = 0,
    address: { street, city: town },
  } = delivery;
  return \`\${recipient}, \${street}, \${town}, floor \${floor}\`;
}

console.log(labelLine({ recipient: "R. Okafor", address: { street: "Mill Lane 4", city: "Leeds" } }));
console.log(labelLine({ recipient: "P. Lindh", floor: 3, address: { street: "Quay 9", city: "Gävle" } }));`,
    expectedOutput: `R. Okafor, Mill Lane 4, Leeds, floor 0
P. Lindh, Quay 9, Gävle, floor 3`
  },
  {
    title: `A counter nobody else can touch`,
    task: `Write createTurnstile(limit) that returns an object with the functions enter and inside. The current number of visitors must live in a variable that code outside cannot reach. enter returns false when the limit is reached.`,
    hint: `Declare a let inside createTurnstile. The two returned arrow functions keep access to it.`,
    solution: `function createTurnstile(limit: number) {
  let visitors = 0;
  return {
    enter: (): boolean => {
      if (visitors >= limit) return false;
      visitors += 1;
      return true;
    },
    inside: (): number => visitors,
  };
}

const gate = createTurnstile(2);
console.log(gate.enter(), gate.enter(), gate.enter());
console.log("inside:", gate.inside());`,
    expectedOutput: `true true false
inside: 2`
  }
];
