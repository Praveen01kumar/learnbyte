import { TypeScriptReviewQuestion } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptReviewQuestion[] = [
  {
    question: `What is the difference between toFixed and toLocaleString?`,
    answer: `toFixed always writes a dot, never groups digits and takes only the number of decimals. toLocaleString follows the conventions of a locale and supports currency, percent, units and compact notation. Use toFixed for files and code, toLocaleString for people.`
  },
  {
    question: `Why should a server always pass a locale and a time zone?`,
    answer: `Without them the runtime uses the settings of the machine. The output then changes with the hosting environment, and a page rendered on the server may differ from the same page rendered in the browser. Explicit arguments make the result reproducible and testable.`
  },
  {
    question: `Which mistakes in the options does TypeScript catch, and which not?`,
    answer: `It catches unknown property names in object literals and wrong values for options declared as literal unions, such as notation. It does not catch invalid combinations, a missing currency code, or bad values of options that are declared as string, such as unit and timeZone. Those throw at runtime.`,
    code: `try {
  console.log((5).toLocaleString("en-US", { style: "currency", currency: "EURO" }));
} catch (error) {
  console.log(error instanceof Error ? \`\${error.name}: \${error.message}\` : "failed");
}`
  },
  {
    question: `When would you use Intl.NumberFormat directly?`,
    answer: `When the same format is applied many times, when you need formatToParts, or when the settings should live in one named object. The text it produces is the same. toLocaleString remains fine for a single value.`
  }
];
