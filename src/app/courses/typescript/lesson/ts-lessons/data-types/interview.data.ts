import { TypeScriptReviewQuestion } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptReviewQuestion[] = [
  {
    question: `Which data types does TypeScript add to those of JavaScript?`,
    answer: `At runtime none, apart from the object that an enum creates. At compile time it adds literal types, tuples, unions, intersections, enums, and the special types any, unknown, never and void. All of them describe values JavaScript already had.`
  },
  {
    question: `When do you choose a tuple over an array or an object?`,
    answer: `When the number of items is fixed, the order is obvious and each position has its own type, for example a key and value pair or a minimum and maximum. For open-ended lists use an array. When the positions need explaining, use an object with names.`
  },
  {
    question: `Union of string literals or enum, and why?`,
    answer: `A literal union has no runtime cost, works directly with JSON values and is easy to derive from an array. An enum gives a named object with members that can be listed, and it refuses plain strings. Both are type-safe. Most new code uses unions, while existing Angular or NestJs code often has enums, and consistency within the project matters more.`
  },
  {
    question: `What is the difference between unknown and {}?`,
    answer: `unknown accepts every value and lets you do nothing before a check. {} accepts everything except null and undefined. It does not mean an empty object, so the number 5 fits.`
  }
];
