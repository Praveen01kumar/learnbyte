import { TypeScriptReviewQuestion } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptReviewQuestion[] = [
  {
    question: `What does ReturnType do and how is it implemented?`,
    answer: `It extracts the type a function returns. The implementation is a conditional type that matches the given type against (...args: any) => infer R and answers with R. The type parameter is constrained to functions, so passing anything else is an error at the place of use.`
  },
  {
    question: `How do you get the resolved type of an async function?`,
    answer: `Combine two helpers: Awaited<ReturnType<typeof load>>. ReturnType yields the promise, Awaited yields what it resolves to, including nested promises.`,
    code: `async function loadTide() {
  return { harbour: "Husum", highAt: "14:20" };
}

type Tide = Awaited<ReturnType<typeof loadTide>>;

const tide: Tide = await loadTide();
console.log(tide.harbour, tide.highAt);`
  },
  {
    question: `What is the ReturnType of an overloaded function?`,
    answer: `The return type of its last overload signature. Inference from several signatures picks the last one, and no union is built. For a generic function the type parameters are replaced by their constraints, or by unknown.`
  },
  {
    question: `Why does returning a value from a function typed as ReturnType<F> fail inside a generic wrapper?`,
    answer: `F is not known in the body, so the conditional type stays unresolved and no concrete value can be proven assignable to it. Use separate type parameters for the arguments and the result, or assert at one place if F itself has to be kept.`
  },
  {
    question: `When would you prefer an interface to ReturnType?`,
    answer: `When the type is part of a contract, such as a module's public API or a stored format. An annotation with a named type makes the compiler check the implementation. A derived type follows the implementation wherever it goes, including changes nobody intended.`
  }
];
