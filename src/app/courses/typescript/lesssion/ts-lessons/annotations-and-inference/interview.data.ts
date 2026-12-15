import { TypeScriptReviewQuestion } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptReviewQuestion[] = [
  {
    question: `When should you write a type annotation, and when is it better to rely on inference?`,
    answer: `Annotate at the boundaries: function parameters, return types of exported functions, class fields, exported constants and any declaration that starts empty, because the compiler has nothing to infer from or the type is a contract. Rely on inference for local variables with an obvious initialiser. The deciding question is whether the annotation adds information or just repeats the code. Annotating the definition site also moves errors to where the mistake is made rather than to a distant caller.`
  },
  {
    question: `Why is const label = 'north' typed as a literal, but let label = 'north' typed as string?`,
    answer: `A literal expression starts with a fresh literal type. A const binding can never be reassigned, so the checker keeps the precise literal. A let can be reassigned later, so the checker widens the literal to its base type, string, to allow other strings. The same widening applies to object properties and array elements. If a let must stay within a few specific strings, annotate it with the union, for example let label: 'north' | 'south'.`,
    code: `const fixed = 'north';
let flexible = 'north';
flexible = 'south';

export { fixed, flexible };`
  },
  {
    question: `What is the difference between a type annotation, a type assertion and the satisfies operator?`,
    answer: `An annotation declares the variable's type and checks the initialiser against it, replacing the initialiser's own, more precise type. An assertion with as overrides the compiler's opinion without checking much at all, so it can hide missing properties. The satisfies operator, from TypeScript 4.9, checks that an expression is compatible with a type but leaves the expression's inferred type in place. Use annotation for contracts, satisfies for checked configuration, and assertions only when you know something the compiler cannot.`
  },
  {
    question: `What does error TS7006 mean, and why does it appear after you extract an arrow function into a constant?`,
    answer: `TS7006 says a parameter implicitly has an any type, which noImplicitAny forbids. An arrow function passed to map or filter gets its parameter types from contextual typing, because the call tells the checker what shape the callback must have. When you move it into a standalone constant, that context is gone and there is nothing to infer from. Fix it by annotating the parameter, or by giving the constant a function type so the arrow is contextually typed again.`
  },
  {
    question: `What does NoInfer do, and in which TypeScript version did it arrive?`,
    answer: `NoInfer<T> was added in TypeScript 5.4. It marks a position as not contributing candidates to the inference of T, so other arguments decide what T is and the marked parameter is only checked against it. This is useful for a default or fallback argument, which would otherwise widen T to include whatever you passed. It is course material only here, because this site's compiler is older than 5.4.`,
    code: `// verify: skip newer than repo compiler (TS 5.x)
function pickZone<T extends string>(zones: T[], fallback: NoInfer<T>): T {
  return zones.includes(fallback) ? fallback : zones[0];
}

pickZone(['north', 'south'], 'north');
// pickZone(['north', 'south'], 'east');  // error: "east" is not assignable to "north" | "south"`
  }
];
