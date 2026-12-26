import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `4. Strictness and gradual adoption`,
  level: `intermediate`,
  paragraphs: [
    `TypeScript was designed to be added to existing JavaScript a file at a time. That only works if the compiler can be lenient, so it has a special type, any, which switches checking off for a value, and a family of options that decide how picky it is overall.`,
    `New projects should set strict to true. It turns on a group of checks at once, the two most noticeable being noImplicitAny, which complains when a parameter has no type, and strictNullChecks, which stops you from using a value that may be null or undefined. Without the second one, the most common crash in JavaScript goes unnoticed by the compiler.`
  ],
  analogy: `New drivers get a car with an instructor who can brake. You could switch that off to make the first lesson feel smoother, but the wall does not become softer.`,
  tsconfig: `{
  "compilerOptions": {
    "target": "ES2022",
    "module": "NodeNext",
    "strict": true
  }
}`,
  wrongCode: `const shelves = new Map([["A1", "Atlases"]]);
const label = shelves.get("B7");
console.log(label.toUpperCase());`,
  compilerError: `index.ts(3,13): error TS18048: 'label' is possibly 'undefined'.`,
  code: `const shelves = new Map([["A1", "Atlases"], ["A2", "Poetry"]]);

function shelfLabel(code: string): string {
  const label = shelves.get(code);
  return label === undefined ? \`\${code}: empty\` : \`\${code}: \${label.toUpperCase()}\`;
}

console.log(shelfLabel("A2"));
console.log(shelfLabel("B7"));`,
  compilerResult: `No errors.`,
  output: `A2: POETRY
B7: empty`,
  note: `Map.get returns the value or undefined, and strictNullChecks makes you deal with the second case. Turn strict off and the wrong version compiles, then dies with a TypeError.`,
  mistakes: [
    `Starting with strict off and planning to enable it later. Later arrives with four hundred errors.`,
    `Fixing errors by writing any. The red line goes away and so does every check downstream of that value.`
  ],
  edgeCases: [
    `strict is a bundle, and new TypeScript versions may add checks to it. An upgrade can therefore reveal errors in code that has not changed.`
  ],
  subsections: [
    {
      heading: `4.1 any switches the checker off`,
      level: `beginner`,
      paragraphs: [
        `A value of type any can be used in every way: call it, read any property, assign it to anything. The checker believes you. That makes it handy in the first hour of a migration and expensive afterwards, because it spreads. Read a property from an any and you get another any.`,
        `Its safer sibling is unknown. It also accepts every value, but it lets you do nothing with the value until you have tested what it is.`
      ],
      analogy: `any is telling airport security "trust me, the bag is fine". unknown is putting the bag on the scanner belt first.`,
      wrongCode: `const reply: any = { items: 3 };
const names: string = reply.names;
console.log(names.length);`,
      compilerError: `No compiler error. At runtime:
TypeError: Cannot read properties of undefined (reading 'length')`,
      code: `const incoming: unknown = JSON.parse('{"items":3}');

function itemCount(value: unknown): number {
  if (typeof value === "object" && value !== null && "items" in value && typeof value.items === "number") {
    return value.items;
  }
  return 0;
}

console.log(itemCount(incoming));
console.log(itemCount("nothing here"));`,
      compilerResult: `No errors.`,
      output: `3
0`,
      note: `Narrowing an unlisted property with the in operator like this needs TypeScript 4.9 or newer.`
    },
    {
      heading: `4.2 Checking JavaScript before converting it`,
      level: `intermediate`,
      paragraphs: [
        `You do not have to rename anything to get value from the checker. With allowJs and checkJs, tsc reads .js files and takes type information from JSDoc comments. Large codebases often live in this state for months: new files in .ts, old files checked where they are.`,
        `In the example a TypeScript entry file imports a plain JavaScript module. The JSDoc comment is what gives the function its types on the TypeScript side.`
      ],
      analogy: `Renovating an occupied house goes room by room. The kitchen stays in use while the bathroom is done, and the wiring in both has to work together the whole time.`,
      tsconfig: `{
  "compilerOptions": {
    "allowJs": true,
    "checkJs": true,
    "strict": true,
    "module": "NodeNext"
  }
}`,
      code: `// file: discount.js
/**
 * @param {number} total
 * @param {number} percent
 * @returns {number}
 */
export function applyDiscount(total, percent) {
  return total - (total * percent) / 100;
}
// file: index.ts
import { applyDiscount } from "./discount.js";

const total: number = applyDiscount(80, 25);
console.log(total.toFixed(2));`,
      compilerResult: `No errors.`,
      output: `60.00`,
      note: `Start with the files that everything else imports. Types flow outward from there, so each converted helper improves many callers at once.`
    }
  ]
};
