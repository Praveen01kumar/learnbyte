import { TypeScriptReviewQuestion } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptReviewQuestion[] = [
  {
    question: `What does a template literal type with two union holes evaluate to?`,
    answer: `To the union of all combinations. Three members in one hole and four in the other give twelve string literals. The product has an upper limit: at 100,000 members the compiler reports TS2590 and gives up. Holes of type string, number or bigint are not expanded, they stay in the type as a pattern that literals are tested against.`
  },
  {
    question: `Why is a template string in a const usually typed as string?`,
    answer: `Because widening is the sensible default for text. Most template strings are messages, and a precise type for them would only make hovers and errors longer. The compiler keeps the template type if the target expects one, for example a parameter with a pattern type, or if you add as const after the expression.`
  },
  {
    question: `Which strings does a number hole accept?`,
    answer: `Any non-empty text that JavaScript converts to a finite number. That includes "-1", "1e3", "0x1F" and even a single space. It excludes "Infinity", "1_000" and "1,5". For whole numbers use bigint, and for anything stricter use a runtime check.`,
    code: `type Percent = \`\${number}%\`;

const accepted: Percent[] = ["50%", "-1%", "1e2%", "0x1F%"];
console.log(accepted.map((text) => Number(text.slice(0, -1))));`
  },
  {
    question: `How do you keep a pattern type and its validation in step?`,
    answer: `Derive both from the same data where that is possible: a constant array gives the union through typeof and the runtime list for the check. If the type has open holes, write a predicate whose test is at least as strict as the pattern, keep it next to the type, and cover it with a few tests, because the compiler does not verify the body.`
  }
];
