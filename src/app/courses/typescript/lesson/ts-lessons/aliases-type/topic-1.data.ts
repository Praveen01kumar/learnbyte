import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `1. An alias is a name, not a new type`,
  level: `beginner`,
  paragraphs: [
    `The syntax is the keyword type, a name, an equals sign and any type. From then on the name can be used wherever a type is allowed. People write alias names in PascalCase, so they are easy to tell from variables.`,
    `What does the checker do with it? It resolves the name to the type behind it and continues with that. The alias is a label on a shelf and not a second copy of the item. Assignability is decided on the content, which means aliases with different names and the same content accept each other's values without complaint.`,
    `After compilation nothing remains. The whole line is erased, so there is no runtime object with that name to inspect or to loop over.`
  ],
  analogy: `A house called "The Old Mill" is also 12 River Road. The postman delivers to the same door whichever you write, and naming the house did not build another one.`,
  wrongCode: `type TableStatus = "free" | "reserved" | "occupied";

const windowTable: TableStatus = "taken";`,
  compilerError: `index.ts(3,7): error TS2322: Type '"taken"' is not assignable to type 'TableStatus'.`,
  code: `type TableStatus = "free" | "reserved" | "occupied";

function seat(guests: number, status: TableStatus): string {
  return status === "free" ? \`seating \${guests}\` : \`sorry, \${status}\`;
}

const byTheWindow: TableStatus = "reserved";
console.log(seat(2, byTheWindow));
console.log(seat(4, "free"));`,
  compilerResult: `No errors.`,
  emittedJs: `function seat(guests, status) {
    return status === "free" ? \`seating \${guests}\` : \`sorry, \${status}\`;
}
const byTheWindow = "reserved";
console.log(seat(2, byTheWindow));
console.log(seat(4, "free"));`,
  output: `sorry, reserved
seating 4`,
  note: `The emitted file has no trace of TableStatus. If you need the list of statuses at runtime, start from an array and derive the type, as shown near the end of this lesson.`,
  mistakes: [
    `Using an alias as a value, as in Object.values(TableStatus). It fails with TS2693, because the name exists only for the checker.`,
    `Declaring the same alias twice to add something to it. Aliases do not merge, so you get a duplicate identifier error.`
  ],
  edgeCases: [
    `Names of built-in types such as number or string are not available for aliases.`
  ],
  subsections: [
    {
      heading: `1.1 Two aliases for one type are interchangeable`,
      level: `beginner`,
      paragraphs: [
        `This is the point where intuition from other languages misleads. Euros and Dollars, both defined as number, look like two currencies in the signature. For the compiler both are number. You can pass either anywhere, and no warning appears.`,
        `The names still help readers. They just do not protect you. If mixing them up would be expensive, wrap the value in an object with a unit, or use a branded type.`
      ],
      analogy: `You put the sticker "salt" on one jar and "sugar" on another, but both are the same kind of jar. The stickers will not stop you from filling them the wrong way round.`,
      wrongCode: `type Euros = number;
type Dollars = number;

const convert = (amount: Euros): Dollars => amount * 1.1;

const alreadyDollars: Dollars = 110;
console.log("converted twice:", convert(alreadyDollars).toFixed(2));`,
      compilerError: `No compiler error. At runtime:
converted twice: 121.00`,
      code: `type Euros = { readonly unit: "EUR"; readonly amount: number };
type Dollars = { readonly unit: "USD"; readonly amount: number };

const euros = (amount: number): Euros => ({ unit: "EUR", amount });

function convert(price: Euros): Dollars {
  return { unit: "USD", amount: price.amount * 1.1 };
}

const ticket = convert(euros(100));
console.log(ticket.amount.toFixed(2), ticket.unit);`,
      compilerResult: `No errors.`,
      output: `110.00 USD`,
      note: `With the unit inside the value, convert(ticket) no longer compiles. The difference is now part of the structure, and structure is what TypeScript compares.`
    },
    {
      heading: `1.2 Scope and sharing between files`,
      level: `beginner`,
      paragraphs: [
        `An alias follows the scoping rules of let. It is visible in the block where you declare it, and an inner block may declare another alias of the same name that hides the outer one. A local alias is a nice way to shorten a clumsy type inside a single function.`,
        `To use an alias in other files, export it like any other declaration. On the importing side, write import type or put type in front of the name. It tells readers and build tools that the import vanishes at compile time.`
      ],
      analogy: `Nicknames work inside the family. If you want the office to use one too, you have to introduce it there.`,
      code: `// file: menu.ts
export type Allergen = "nuts" | "milk" | "gluten";
export type Dish = { name: string; contains: Allergen[] };

// file: index.ts
import type { Allergen, Dish } from "./menu.js";

function safeFor(guest: Allergen[], dishes: Dish[]): string[] {
  type Check = (dish: Dish) => boolean;
  const isSafe: Check = (dish) => !dish.contains.some((item) => guest.includes(item));
  return dishes.filter(isSafe).map((dish) => dish.name);
}

const dishes: Dish[] = [
  { name: "Satay", contains: ["nuts"] },
  { name: "Lentil soup", contains: [] },
  { name: "Flan", contains: ["milk"] },
];
console.log(safeFor(["nuts"], dishes));`,
      compilerResult: `No errors.`,
      output: `[ 'Lentil soup', 'Flan' ]`,
      note: `Since types are hoisted, an alias may be used above its declaration in the same scope. Put them on top anyway, readers do not hoist.`
    }
  ]
};
