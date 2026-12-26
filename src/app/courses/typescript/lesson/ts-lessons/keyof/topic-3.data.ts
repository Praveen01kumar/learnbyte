import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `3. keyof as a constraint`,
  level: `intermediate`,
  paragraphs: [
    `Most uses of keyof appear in a type parameter: K extends keyof T. T is inferred from the object, K from the key, and the constraint makes sure that they belong together. The same function then works for books, invoices and sensors, and in each case accepts only names that exist there.`,
    `Do you always need K? No. If the function merely takes a key and the result does not depend on which one, key: keyof T is enough. K becomes necessary when the type of another parameter or the result follows the key.`,
    `In editors you benefit right away. After typing the object as the first argument, the second one is completed with the valid names, so put the object first.`
  ],
  analogy: `A key machine in a hotel cuts keys only for rooms of this hotel. It works in every hotel of the chain, with a different list each time.`,
  wrongCode: `function sortedBy<T>(rows: T[], column: string): T[] {
  return [...rows].sort((a, b) => (a[column] < b[column] ? -1 : 1));
}`,
  compilerError: `index.ts(2,36): error TS7053: Element implicitly has an 'any' type because expression of type 'string' can't be used to index type 'unknown'.
  No index signature with a parameter of type 'string' was found on type 'unknown'.
index.ts(2,48): error TS7053: Element implicitly has an 'any' type because expression of type 'string' can't be used to index type 'unknown'.
  No index signature with a parameter of type 'string' was found on type 'unknown'.`,
  code: `type Direction = "up" | "down";

function sortedBy<T>(rows: readonly T[], column: keyof T, direction: Direction = "up"): T[] {
  const sign = direction === "up" ? 1 : -1;
  return [...rows].sort((a, b) => {
    if (a[column] === b[column]) return 0;
    return a[column] < b[column] ? -sign : sign;
  });
}

const wines = [{ grape: "Riesling", litres: 700 }, { grape: "Gamay", litres: 1200 }];
console.log(sortedBy(wines, "grape").map((wine) => wine.grape));
console.log(sortedBy(wines, "litres", "down")[0].litres);`,
  compilerResult: `No errors.`,
  output: `[ 'Gamay', 'Riesling' ]
1200`,
  note: `Here keyof T without a second parameter is right. The function returns whole rows, so nobody has to know the type of the column.`,
  mistakes: [
    `Adding K to every signature out of habit. An unused link makes the signature harder to read and gains nothing.`,
    `Declaring column: string and suppressing the error inside. The error is pointing at the hole in the signature.`
  ],
  edgeCases: [
    `If the type argument is given explicitly for T only, K cannot be inferred any more, since TypeScript has no partial inference.`
  ],
  subsections: [
    {
      heading: `3.1 Accept several keys and leave them out`,
      level: `intermediate`,
      paragraphs: [
        `An array or a rest parameter of keys is typed with K[]. K is then inferred as the union of all keys you pass, and types such as Omit<T, K> or Pick<T, K> describe the result.`,
        `The example removes fields before an object is logged. The interesting part is the last line: the compiler knows that the pin is no longer there.`
      ],
      analogy: `Black out two lines on a form before you copy it. The copy has those gaps for everyone who gets it.`,
      wrongCode: `function without<T extends object, K extends keyof T>(source: T, ...hidden: K[]): Omit<T, K> {
  const entries = Object.entries(source).filter(([key]) => !(hidden as PropertyKey[]).includes(key));
  return Object.fromEntries(entries) as Omit<T, K>;
}

const badge = without({ holder: "Ama", pin: "4471", floor: 3 }, "pin");
console.log(badge.pin);`,
      compilerError: `index.ts(7,19): error TS2339: Property 'pin' does not exist on type 'Omit<{ holder: string; pin: string; floor: number; }, "pin">'.`,
      code: `function without<T extends object, K extends keyof T>(source: T, ...hidden: K[]): Omit<T, K> {
  const entries = Object.entries(source).filter(([key]) => !(hidden as PropertyKey[]).includes(key));
  return Object.fromEntries(entries) as Omit<T, K>;
}

const badge = without({ holder: "Ama", pin: "4471", floor: 3 }, "pin");
console.log(badge);
console.log(badge.holder, badge.floor + 1);`,
      compilerResult: `No errors.`,
      output: `{ holder: 'Ama', floor: 3 }
Ama 4`,
      note: `PropertyKey[] in the cast is there because includes on a K[] would accept only a K, and key is a string. Widening the array is harmless, narrowing the key would be a claim.`
    },
    {
      heading: `3.2 Keys that two types share`,
      level: `advanced`,
      paragraphs: [
        `An intersection of two key unions contains the names that occur in both. keyof Order & keyof Invoice is therefore exactly what a function needs that copies matching fields from one object to the other.`,
        `A common name does not guarantee a common type. If id is a number in one and a string in the other, you want to notice. The assignment in the example does so, because the compiler compares the property types for the concrete interfaces.`
      ],
      analogy: `Two friends compare their music collections. What both own makes a playlist, but one may have the live version.`,
      wrongCode: `interface Quote { customer: string; amount: number; validDays: number }
interface Invoice { customer: string; amount: number; dueDays: number }

type Shared = keyof Quote & keyof Invoice;

const carriedOver: Shared[] = ["customer", "amount", "validDays"];`,
      compilerError: `index.ts(6,54): error TS2322: Type '"validDays"' is not assignable to type '"customer" | "amount"'.`,
      code: `interface Quote { customer: string; amount: number; validDays: number }
interface Invoice { customer: string; amount: number; dueDays: number }

type Shared = keyof Quote & keyof Invoice;

function toInvoice(quote: Quote, dueDays: number): Invoice {
  const shared: Pick<Quote, Shared> = { customer: quote.customer, amount: quote.amount };
  return { ...shared, dueDays };
}

const carriedOver: Shared[] = ["customer", "amount"];
console.log(toInvoice({ customer: "Tarn Ltd", amount: 940, validDays: 30 }, 14));
console.log(carriedOver.length);`,
      compilerResult: `No errors.`,
      output: `{ customer: 'Tarn Ltd', amount: 940, dueDays: 14 }
2`,
      note: `If somebody adds a currency to both interfaces, Shared grows and the shared object reports the missing field.`
    }
  ]
};
