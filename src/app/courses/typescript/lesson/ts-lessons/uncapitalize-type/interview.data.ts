import { TypeScriptReviewQuestion } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptReviewQuestion[] = [
  {
    question: `Why does Uncapitalize<"URL"> give "uRL"?`,
    answer: `The helper changes the first character and nothing else. It has no notion of acronyms or words. Either name things in a style where acronyms are written as words, such as Url, or add a conditional type that lowers the whole text when it consists of capitals only.`
  },
  {
    question: `How do you derive a record type from getter methods?`,
    answer: `Use a mapped type whose as clause matches the key against get followed by infer Rest and returns Uncapitalize<Rest>, with never for everything else. The property type comes from the return type of the method. The result has one property per getter and follows the interface when it changes.`,
    code: `interface Weather {
  getWindSpeed(): number;
  getSummary(): string;
}

type Data<T> = {
  [K in keyof T as K extends \`get\${infer Rest}\` ? Uncapitalize<Rest> : never]:
    T[K] extends () => infer Value ? Value : never;
};

const today: Data<Weather> = { windSpeed: 21, summary: "gusty" };
console.log(today);`
  },
  {
    question: `Is Uncapitalize the inverse of Capitalize?`,
    answer: `Only for text that started with a small letter. Capitalize sends both "url" and "Url" to "Url", so the information about the first letter is gone, and Uncapitalize always answers with the small version.`
  },
  {
    question: `How does infer behave in a template literal pattern with two placeholders?`,
    answer: `If they are separated by fixed text, the first takes the shortest text up to that separator and the second takes the rest. If they touch, the first gets a single character. That second behaviour is what makes it possible to walk through a name one character at a time.`
  }
];
