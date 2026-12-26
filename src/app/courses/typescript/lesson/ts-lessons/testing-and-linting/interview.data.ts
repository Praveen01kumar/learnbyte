import { TypeScriptReviewQuestion } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptReviewQuestion[] = [
  {
    question: `Which tests become unnecessary with TypeScript, and which do not?`,
    answer: `Tests that check argument types, missing properties or misspelled names inside typed code are done by the compiler. Tests of behaviour remain: calculations, limits, order, error cases, interaction with other systems. Tests of parsers for outside data remain as well, because there the types are only a claim.`
  },
  {
    question: `How do you write a test that proves that code does not compile?`,
    answer: `Put // @ts-expect-error in front of the line and include the file in a tsc run. If the line compiles one day, the comment is reported as unused with TS2578. Keep the line minimal, since the comment accepts any error. For positive claims about a type, use an exact comparison such as Expect<Equal<A, B>>.`
  },
  {
    question: `Why is as unknown as Service in a test a warning sign?`,
    answer: `It switches off the check that keeps the fake in step with the real service, so tests stay green after an incompatible change. It also shows that the code under test demands more than it uses. Narrow the parameter with an interface or Pick, and an object literal will do.`
  },
  {
    question: `What can typescript-eslint find that tsc cannot?`,
    answer: `Legal code that is probably wrong. The best examples are promises that nobody waits for, async callbacks where the result is ignored, and any values flowing into typed code. These rules use type information from the compiler, but judge the usage, which the compiler leaves to you.`
  }
];
