import { TypeScriptReviewQuestion } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptReviewQuestion[] = [
  {
    question: `What is exhaustiveness checking?`,
    answer: `A way of writing code so that the compiler reports an error if a member of a union has not been handled. It is based on the fact that a variable has the type never once all the members have been removed by narrowing.`
  },
  {
    question: `What is the difference between assertNever and satisfies never?`,
    answer: `Both fail to compile when a member is left. assertNever is a function that throws at runtime if it is reached after all. satisfies never leaves no check in the output, so an unexpected value passes without being noticed.`
  },
  {
    question: `Why is an annotated return type enough in some functions?`,
    answer: `If each case returns and one is missing, the end of the function can be reached. With a return type that does not contain undefined, the compiler reports this as TS2366. Functions that return void do not have this protection.`
  },
  {
    question: `When is a default branch correct?`,
    answer: `If its behaviour is right for all present and future members. As soon as a new member would need a decision, the default hides it. For permissions, prices and formats, it is better to do without one.`
  },
  {
    question: `How do you check two unions together?`,
    answer: `Nest complete switches, use a nested Record, or combine both literals into a template literal with as const and switch over the result. Combined conditions with && do not narrow the variables individually.`
  }
];
