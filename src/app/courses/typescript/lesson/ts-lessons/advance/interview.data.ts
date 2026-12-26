import { TypeScriptReviewQuestion } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptReviewQuestion[] = [
  {
    question: `What is the difference between a call signature and a method in an interface?`,
    answer: `A call signature has no name and makes the object itself callable: (amount: number): number. A method has a name and is called through the object. Use a call signature when the value is a function that may also have properties. Use methods for ordinary objects.`
  },
  {
    question: `How does an exhaustiveness check with never work?`,
    answer: `Each handled case removes a member from the union through narrowing. Once all are handled the variable has type never, and only never is assignable to never. Assigning the variable to a never typed constant therefore compiles only while every member is covered, so adding a member produces an error in each incomplete switch.`
  },
  {
    question: `When do you choose unknown, a generic, or overloads for a parameter that accepts many types?`,
    answer: `Choose unknown when the function has to inspect the value and callers do not need its type back. Choose a generic when the output type depends on the input type in one uniform way. Overloads fit when there are a few separate call forms whose results differ and no simple generic expresses the link.`
  },
  {
    question: `Why can a .d.ts file cause runtime errors?`,
    answer: `It is a claim about JavaScript that lives elsewhere, and nothing verifies the claim. If the description lists a function that was removed or gives a wrong return type, your code compiles against the description and fails against the real module.`
  }
];
