import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `4. When two stars carry the same name`,
  level: `intermediate`,
  paragraphs: [
    `Two modules export normalize. The barrel has a star for each. Which one do importers get? In JavaScript the answer is neither: the name is ambiguous and is silently left out of the export table. Nothing happens until somebody asks for it.`,
    `TypeScript is stricter and reports TS2308 in the barrel, at the second star, naming the module that was first. The message also proposes the cure, an explicit re-export that settles the matter.`,
    `Types count as well. Two interfaces with the same name in two files give the same error, even though at runtime there would be nothing to fight over.`
  ],
  analogy: `Two people called Kim work at the desk. "Kim will help you" gets nobody moving. "Kim from accounting" does.`,
  wrongCode: `// file: phone.ts
export const normalize = (text: string): string => text.replace(/\\D/g, "");
// file: email.ts
export const normalize = (text: string): string => text.trim().toLowerCase();
// file: contact.ts
export * from "./phone.js";
export * from "./email.js";
// file: index.ts
import { normalize } from "./contact.js";
console.log(normalize(" A@B.EU "));`,
  compilerError: `contact.ts(2,1): error TS2308: Module "./phone.js" has already exported a member named 'normalize'. Consider explicitly re-exporting to resolve the ambiguity.`,
  code: `// file: phone.ts
export const normalize = (text: string): string => text.replace(/\\D/g, "");
export const countryCode = "+31";
// file: email.ts
export const normalize = (text: string): string => text.trim().toLowerCase();
export const maxLength = 254;
// file: contact.ts
export * from "./phone.js";
export * from "./email.js";
export { normalize as normalizePhone } from "./phone.js";
export { normalize } from "./email.js";
// file: index.ts
import { normalize, normalizePhone, countryCode } from "./contact.js";

console.log(normalize(" Mia@Example.org "));
console.log(countryCode + normalizePhone(" (0)6 12-34 "));`,
  compilerResult: `No errors.`,
  output: `mia@example.org
+31061234`,
  note: `An explicit export always beats a star. That is why the two last lines of contact.ts remove the ambiguity.`,
  mistakes: [
    `Deleting one of the stars to get rid of the error. You also lose every other name in that module.`,
    `Ignoring the error because the build tool produces output anyway. The name is missing at runtime.`
  ],
  edgeCases: [
    `The same binding reaching the barrel on two paths is no conflict. If a.ts forwards something from b.ts and the barrel has a star for both, there is only one thing with that name.`
  ],
  subsections: [
    {
      heading: `4.1 A local declaration wins quietly`,
      level: `intermediate`,
      paragraphs: [
        `A name declared in the barrel itself takes precedence over a star. No error is reported, since this is defined behaviour and sometimes wanted. It also means that you can hide an export without noticing it.`,
        `The case to watch: the barrel has a constant called version, and one of the starred files gets one too. Importers go on receiving the barrel's version.`
      ],
      analogy: `The notice on your own door counts more than the general house rules in the hallway. Convenient, unless you have forgotten that you hung one up.`,
      wrongCode: `// file: tariff.ts
export const currency = "NOK";
export const perHour = 38;
// file: parking.ts
export const currency = "EUR";
export * from "./tariff.js";
// file: index.ts
import { currency, perHour } from "./parking.js";
console.log(\`\${perHour} \${currency} per hour\`);`,
      compilerError: `No compiler error. At runtime:
38 EUR per hour`,
      code: `// file: tariff.ts
export const currency = "NOK";
export const perHour = 38;
// file: parking.ts
export { currency, perHour } from "./tariff.js";
export const displayCurrency = "EUR";
// file: index.ts
import { currency, displayCurrency, perHour } from "./parking.js";

console.log(\`\${perHour} \${currency} per hour, shown in \${displayCurrency}\`);`,
      compilerResult: `No errors.`,
      output: `38 NOK per hour, shown in EUR`,
      note: `With listed names the clash would have been a compile error. One more reason to spell out what is public.`
    },
    {
      heading: `4.2 What the engine does with an ambiguous name`,
      level: `advanced`,
      paragraphs: [
        `To see the runtime behaviour, take the compiler out of the picture. Suppose the declaration files of two JavaScript modules are out of date and do not mention that both export limit. TypeScript sees no conflict. The engine does.`,
        `Listing the keys of the barrel shows that the name is gone. A named import of it would be refused with a SyntaxError before any code runs. The error text speaks of conflicting star exports.`
      ],
      analogy: `Two guests booked the same table under the same name. The host seats neither, and tells you so only when you ask where your friend is.`,
      wrongCode: `// file: free-plan.js
export const limit = 3;
// file: free-plan.d.ts
export declare const limit: number;
// file: team-plan.js
export const limit = 50;
export const seats = 10;
// file: team-plan.d.ts
export declare const seats: number;
// file: plans.ts
export * from "./free-plan.js";
export * from "./team-plan.js";
// file: index.ts
import * as plans from "./plans.js";
console.log(Object.keys(plans));
console.log("limit is", plans.limit);`,
      compilerError: `No compiler error. At runtime:
[ 'seats' ]
limit is undefined`,
      code: `// file: free-plan.ts
export const limit = 3;
// file: team-plan.ts
export const limit = 50;
export const seats = 10;
// file: plans.ts
export { limit as freeLimit } from "./free-plan.js";
export { limit as teamLimit, seats } from "./team-plan.js";
// file: index.ts
import * as plans from "./plans.js";

console.log(Object.keys(plans));
console.log(plans.freeLimit, plans.teamLimit);`,
      compilerResult: `No errors.`,
      output: `[ 'freeLimit', 'seats', 'teamLimit' ]
3 50`,
      note: `Compiled to CommonJS, the first star wins and the second is skipped for that name. The same source would behave differently in the two formats, so never leave the question open.`
    }
  ]
};
