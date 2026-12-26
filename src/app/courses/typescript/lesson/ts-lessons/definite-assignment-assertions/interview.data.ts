import { TypeScriptReviewQuestion } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptReviewQuestion[] = [
  {
    question: `What does let user!: User mean?`,
    answer: `It declares a variable of type User and asserts that it will have been assigned before each read. The compiler skips the "used before being assigned" check for it. The type is unchanged, nothing is emitted for the mark, and if the assertion is wrong the variable is undefined at runtime.`
  },
  {
    question: `Which compiler option leads to TS2564, and what are the ways to resolve it?`,
    answer: `strictPropertyInitialization, which is part of strict and needs strictNullChecks. You can give the field an initial value, assign it in the constructor, take it as a constructor parameter, include undefined in the type or make it optional, or assert with an exclamation mark. The mark is the last choice, for fields that something else fills.`
  },
  {
    question: `Why can name!: string in a subclass lose data that the base constructor set?`,
    answer: `With standard class fields the declaration creates the property in the subclass after the base constructor has finished, and sets it to undefined. Data copied by the base constructor is overwritten. declare name: string describes the type without emitting a field and avoids the problem.`
  },
  {
    question: `How does a definite assignment assertion differ from a non-null assertion?`,
    answer: `The first stands in a declaration, name!: string, and is about whether a variable has been assigned. The second stands behind an expression, user.name!, and removes null and undefined from the type of that one expression. Both are erased and neither performs a check.`
  }
];
