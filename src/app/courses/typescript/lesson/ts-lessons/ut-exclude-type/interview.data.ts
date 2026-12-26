import { TypeScriptReviewQuestion } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptReviewQuestion[] = [
  {
    question: `How is Exclude implemented?`,
    answer: `As the distributive conditional type T extends U ? never : T. For a union the condition runs per member. Members assignable to U turn into never, which has no effect in a union, and the others are returned as they were.`
  },
  {
    question: `What is the difference between Exclude and Omit?`,
    answer: `Exclude removes members from a union, Omit removes properties from an object type. Omit uses Exclude internally: it subtracts the given names from keyof T and picks the remaining properties.`
  },
  {
    question: `What does Exclude<"a" | "b", "c"> give you, and why does it matter?`,
    answer: `It gives "a" | "b" without any error. The second argument is not checked against the first, so misspelled or outdated names are ignored and the restriction has no effect. A variant with U extends T reports them.`
  },
  {
    question: `Why is Exclude<string, "admin"> just string?`,
    answer: `string is a single type and not a union of all possible texts. It is not assignable to the literal "admin", so the condition keeps it. Ruling out particular strings needs a runtime check.`
  },
  {
    question: `How do you stop a conditional type from distributing?`,
    answer: `Wrap the parameter and the type after extends in a one-element tuple: [T] extends [U]. The parameter is no longer bare, and the condition is evaluated once for the whole union. The same form is used to detect never.`
  }
];
