import { TypeScriptReviewQuestion } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptReviewQuestion[] = [
  {
    question: `Why does TypeScript widen "GET" to string in an object literal?`,
    answer: `Because the property can be assigned later. The inferred type has to allow reasonable changes, so the compiler takes the primitive type. An expected type, as const, or satisfies with a literal union keeps the exact one.`
  },
  {
    question: `What does as const do, and what does it not do?`,
    answer: `It keeps all literals within the expression, makes properties readonly and turns arrays into readonly tuples. It does not check against any type, does not affect variables mentioned inside, and does not freeze anything at run time.`
  },
  {
    question: `How does a const type parameter differ from as const?`,
    answer: `The effect on the inferred type is the same, but the function decides and not the caller. It works only for literals written directly in the call, and only if the constraint accepts readonly types.`
  },
  {
    question: `When does a generic function keep a literal type without const?`,
    answer: `When the constraint of the type parameter contains a primitive such as string or number. The compiler takes this as a sign that the literal is of interest. Without it, the type is widened if the parameter appears nested in the return type.`
  },
  {
    question: `Why combine as const with satisfies?`,
    answer: `as const keeps the exact values but accepts typos, satisfies checks the shape but may widen the values. Together you get a constant table that is verified and from which exact unions can be derived.`
  }
];
