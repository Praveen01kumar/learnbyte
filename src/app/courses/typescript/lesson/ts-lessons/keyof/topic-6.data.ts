import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `6. From an arbitrary string to a key`,
  level: `advanced`,
  paragraphs: [
    `keyof protects the names you write in code. A name from a URL, a file or a select box is a string, and no type can tell whether it is valid. You need a check that runs, and a type predicate to pass on its result.`,
    `The obvious test is name in object. It has a trap: in also finds inherited properties, so "toString" and "constructor" pass for every ordinary object. Object.hasOwn, available since ES2022, looks only at the object itself.`,
    `Put the check into one function and use it at the border. Behind it the whole program works with keyof and has no need for further tests.`
  ],
  analogy: `At the club door it is not enough that somebody shares a surname with a member. The name has to be on this list.`,
  wrongCode: `const rates = { economy: 49, sleeper: 92 };

function rateFor(input: string): number {
  return rates[input];
}`,
  compilerError: `index.ts(4,10): error TS7053: Element implicitly has an 'any' type because expression of type 'string' can't be used to index type '{ economy: number; sleeper: number; }'.
  No index signature with a parameter of type 'string' was found on type '{ economy: number; sleeper: number; }'.`,
  code: `const rates = { economy: 49, sleeper: 92 };

function isKeyOf<T extends object>(source: T, name: PropertyKey): name is keyof T {
  return Object.hasOwn(source, name);
}

function rateFor(input: string): string {
  return isKeyOf(rates, input) ? \`\${input}: \${rates[input]}\` : \`no rate called \${input}\`;
}

console.log(rateFor("sleeper"));
console.log(rateFor("toString"));
console.log("toString" in rates);`,
  compilerResult: `No errors.`,
  output: `sleeper: 92
no rate called toString
true`,
  note: `The last line of the output is the reason for hasOwn. With the in operator, the second call would have printed a function.`,
  mistakes: [
    `Asserting with input as keyof typeof rates. The assertion silences the compiler and accepts any text.`,
    `Checking the name in one place and using the unchecked variable in another.`
  ],
  edgeCases: [
    `isKeyOf claims more than it knows if the object has additional properties that its type does not mention. For objects you define yourself, that is not a concern.`
  ],
  subsections: [
    {
      heading: `6.1 Parse a list of keys`,
      level: `intermediate`,
      paragraphs: [
        `Users select columns, query strings contain a comma-separated list. With a predicate you can hand the whole list to filter, and the result has the type of the valid names.`,
        `Think about what happens to the rest. Dropping unknown names silently is pleasant for users and annoying for developers looking for a typo. Return both lists if you are unsure.`
      ],
      analogy: `Sort the coins from the jar: valid ones into the machine, foreign ones on the table. Throwing them away unseen would be a waste.`,
      wrongCode: `interface Expense { date: string; amount: number; note: string }

function parseColumns(text: string): (keyof Expense)[] {
  return text.split(",").map((part) => part.trim());
}`,
      compilerError: `index.ts(4,3): error TS2322: Type 'string[]' is not assignable to type '(keyof Expense)[]'.
  Type 'string' is not assignable to type 'keyof Expense'.`,
      code: `interface Expense { date: string; amount: number; note: string }

const expenseColumns: Record<keyof Expense, true> = { date: true, amount: true, note: true };

function isColumn(name: string): name is keyof Expense {
  return Object.hasOwn(expenseColumns, name);
}

function parseColumns(text: string): { known: (keyof Expense)[]; unknown: string[] } {
  const names = text.split(",").map((part) => part.trim());
  return {
    known: names.filter(isColumn),
    unknown: names.filter((name) => !isColumn(name)),
  };
}

console.log(parseColumns("amount, date, colour"));`,
      compilerResult: `No errors.`,
      output: `{ known: [ 'amount', 'date' ], unknown: [ 'colour' ] }`,
      note: `The Record with true as its values is a set that the compiler checks for completeness. An array typed as (keyof Expense)[] would not complain if note were missing.`
    },
    {
      heading: `6.2 Compare two objects key by key`,
      level: `advanced`,
      paragraphs: [
        `A diff function shows how the pieces work together. It loops over the keys of an object it can trust, compares the values, and reports the names as keyof T, so that callers can use them for highlighting or saving.`,
        `Note where the assertion sits. Object.keys gives strings, and the claim that these are keys of T holds for objects created with exactly this shape. A list passed by the caller would avoid even this claim.`
      ],
      analogy: `Two versions of a contract on the desk. You go through the clauses one by one and put a sticker beside each that differs.`,
      wrongCode: `function changedKeys<T extends object>(before: T, after: T): (keyof T)[] {
  return Object.keys(before).filter((key) => before[key] !== after[key]);
}`,
      compilerError: `index.ts(2,3): error TS2322: Type 'string[]' is not assignable to type '(keyof T)[]'.
  Type 'string' is not assignable to type 'keyof T'.
    Type 'string' is not assignable to type 'never'.
index.ts(2,46): error TS7053: Element implicitly has an 'any' type because expression of type 'string' can't be used to index type '{}'.
  No index signature with a parameter of type 'string' was found on type '{}'.
index.ts(2,62): error TS7053: Element implicitly has an 'any' type because expression of type 'string' can't be used to index type '{}'.
  No index signature with a parameter of type 'string' was found on type '{}'.`,
      code: `function changedKeys<T extends object>(before: T, after: T): (keyof T)[] {
  const keys = Object.keys(before) as (keyof T)[];
  return keys.filter((key) => before[key] !== after[key]);
}

const saved = { street: "Quay 4", zip: "1012", doorbell: true };
const edited = { ...saved, zip: "1013" };

const changed = changedKeys(saved, edited);
console.log(changed);
console.log(changed.includes("zip") ? "recalculate the delivery fee" : "nothing to do");`,
      compilerResult: `No errors.`,
      output: `[ 'zip' ]
recalculate the delivery fee`,
      note: `includes accepts only the three property names here. A typo in "zip" would be an error, although the list is computed at runtime.`
    }
  ]
};
