import { TypeScriptReviewQuestion } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptReviewQuestion[] = [
  {
    question: `What does TypeScript do with null and undefined when strictNullChecks is off?`,
    answer: `It treats both as members of every type. You can assign them to anything and use values that may be missing without a check. Annotations such as string | undefined are allowed and have no effect on checking. The emitted JavaScript is not affected, so the failures happen at runtime.`
  },
  {
    question: `Why can !result.ok fail to narrow a discriminated union in a loose project?`,
    answer: `Because true also includes null and undefined in that mode, and those are falsy. The checker cannot exclude the success variant from the falsy branch. Comparing explicitly with result.ok === false narrows in both modes.`
  },
  {
    question: `How would you introduce strictNullChecks in a large code base?`,
    answer: `Measure the errors first. If there are too many for one change, add a second tsconfig with the flag on and a list of converted files, run it in CI, and grow the list starting from modules without imports. Fix declarations before uses, mark temporary assertions in a searchable way, and flip the main config when the list covers everything.`
  },
  {
    question: `Can a library compiled without the flag harm users who have it on?`,
    answer: `Yes. Inferred return types lose undefined, and the published .d.ts file then promises a value that may be missing. Strict consumers get no warning. Explicit return types with | undefined avoid it, because they are written to the declaration file as they stand.`
  }
];
