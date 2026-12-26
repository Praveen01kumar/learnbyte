import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `5. Choosing between default and named`,
  level: `advanced`,
  paragraphs: [
    `Both work, and codebases of every size exist with either. The arguments are practical ones.`,
    `Named exports keep one name across the project. A rename in the editor reaches every file, search finds every use, a typo is an error, and an automatic import offers the right name. They also pass through CommonJS interop without questions.`,
    `Default exports suit files that hold exactly one thing by convention: a page component, a configuration file, a migration. Some tools demand them, because the tool loads your file and needs a fixed place to look. In that case there is nothing to discuss.`,
    `What hurts is a mixture without a rule. Then every import line begins with a small decision, braces or not, and the compiler error is what tells you.`
  ],
  analogy: `Some families put the car key on the hook, others in the drawer. Either is fine. Looking in both places every morning is not.`,
  wrongCode: `// file: loan.ts
export function monthlyRate(cents: number, months: number): number {
  return Math.ceil(cents / months);
}
// file: index.ts
import { monthlyRates } from "./loan.js";
console.log(monthlyRates(120000, 24));`,
  compilerError: `index.ts(1,10): error TS2724: '"./loan.js"' has no exported member named 'monthlyRates'. Did you mean 'monthlyRate'?`,
  code: `// file: loan.ts
export function monthlyRate(cents: number, months: number): number {
  return Math.ceil(cents / months);
}
// file: insurance.ts
export default function yearlyPremium(cents: number): number {
  return Math.round(cents * 0.013);
}
// file: index.ts
import { monthlyRate } from "./loan.js";
import monthlyPremium from "./insurance.js";

console.log("rate", monthlyRate(120000, 24));
console.log("premium", monthlyPremium(120000));`,
  compilerResult: `No errors.`,
  output: `rate 5000
premium 1560`,
  note: `The second import calls a yearly premium a monthly one, and nothing complains. The misspelled named import above is caught at once. That difference is the best argument in this debate.`,
  mistakes: [
    `Switching a whole codebase from one style to the other in a single large change. The benefit is small on each line and the merge conflicts are large.`,
    `Exporting a default object with ten functions in it. The importer loses the ability to pick single names, and bundlers have a harder time removing what is unused.`
  ],
  edgeCases: [
    `Lint rules can hold the line. eslint-plugin-import offers rules for either preference, no-default-export and prefer-default-export.`
  ],
  subsections: [
    {
      heading: `5.1 Default exports and lazy loading`,
      level: `intermediate`,
      paragraphs: [
        `A dynamic import gives you the module object, and the default export is found under default. Forgetting that step is common, since the static import never makes you write it.`,
        `Router and component libraries that accept a function returning import() often look for that property themselves. Angular's router, for example, accepts a lazy route whose module has a default export since version 15.`
      ],
      analogy: `The courier hands you the whole package, not the ring. With static imports somebody had unpacked it for you.`,
      wrongCode: `// file: invoice-page.ts
export default function renderInvoice(id: string): string {
  return \`<h1>Invoice \${id}</h1>\`;
}
// file: index.ts
const page = await import("./invoice-page.js");
const html: string = page.default;
console.log(html);`,
      compilerError: `index.ts(2,22): error TS2322: Type '(id: string) => string' is not assignable to type 'string'.`,
      code: `// file: invoice-page.ts
export default function renderInvoice(id: string): string {
  return \`<h1>Invoice \${id}</h1>\`;
}
// file: basket-page.ts
export default function renderBasket(id: string): string {
  return \`<h1>Basket of \${id}</h1>\`;
}
// file: index.ts
type Page = { default: (id: string) => string };

const routes: Record<string, () => Promise<Page>> = {
  invoice: () => import("./invoice-page.js"),
  basket: () => import("./basket-page.js"),
};

for (const [name, load] of Object.entries(routes)) {
  const { default: render } = await load();
  console.log(name, render("A-17"));
}`,
      compilerResult: `No errors.`,
      output: `invoice <h1>Invoice A-17</h1>
basket <h1>Basket of A-17</h1>`,
      note: `A type like Page turns a convention into a check. A page file without a default export no longer fits into the record.`
    },
    {
      heading: `5.2 Moving from default to named without breaking callers`,
      level: `advanced`,
      paragraphs: [
        `You do not have to change every file at once. Give the declaration a named export and keep the default as a second entry for the same value. Both kinds of import work, callers move over when they are touched, and the default goes away at the end.`,
        `Because both entries point to the same class, instanceof and identity checks keep working through the transition.`
      ],
      analogy: `When a street gets a new name, both signs hang on the corner for a year. The post arrives either way, and the old sign comes down when nobody writes it any more.`,
      wrongCode: `// file: depot.ts
export class Depot {
  constructor(readonly city: string) {}
}
// file: old-screen.ts
import { default as Depot } from "./depot.js";
export const north = new Depot("Tromso");
// file: index.ts
import { north } from "./old-screen.js";
console.log(north.city);`,
      compilerError: `old-screen.ts(1,10): error TS2305: Module '"./depot.js"' has no exported member 'default'.`,
      code: `// file: depot.ts
export class Depot {
  constructor(readonly city: string) {}
}

/** @deprecated import { Depot } */
export default Depot;
// file: old-screen.ts
import Depot from "./depot.js";
export const north = new Depot("Tromso");
// file: index.ts
import { Depot } from "./depot.js";
import { north } from "./old-screen.js";

const south = new Depot("Bari");
console.log(north.city, south.city);
console.log(north instanceof Depot);`,
      compilerResult: `No errors.`,
      output: `Tromso Bari
true`,
      note: `Finish the job. Two ways to import the same class, kept forever, is worse than either style alone.`
    }
  ]
};
