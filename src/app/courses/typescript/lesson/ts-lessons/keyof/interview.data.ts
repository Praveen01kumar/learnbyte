import { TypeScriptReviewQuestion } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptReviewQuestion[] = [
  {
    question: `What does keyof return for an interface, and what for a dictionary?`,
    answer: `For an interface it returns the union of the property names as literal types. For a type with a string index signature it returns string | number, since numeric keys are converted to strings in JavaScript and are therefore allowed too.`
  },
  {
    question: `What is keyof (A | B), and why?`,
    answer: `Only the keys that A and B have in common. With a value of the union type you do not know which shape you have, so only shared properties can be accessed safely. For A & B you get the keys of both.`
  },
  {
    question: `How do you restrict a key parameter to properties of a particular type?`,
    answer: `Compute the names with a mapped type that yields the key if T[K] matches and never otherwise, then index it with keyof T. In a generic function a constraint such as T extends Record<K, number> is often better, because the function body can be checked as well.`
  },
  {
    question: `How can you check safely that a string is a key of an object?`,
    answer: `Use a type predicate, name is keyof T, that tests with Object.hasOwn. The in operator also finds inherited names such as toString, and an assertion checks nothing.`
  }
];
