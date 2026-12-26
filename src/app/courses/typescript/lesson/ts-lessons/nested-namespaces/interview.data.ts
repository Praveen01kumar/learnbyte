import { TypeScriptReviewQuestion } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptReviewQuestion[] = [
  {
    question: `Does a nested namespace need the export keyword?`,
    answer: `In the long form it does if code outside the parent should reach it. Without export the child is a private grouping for the parent, no matter what it exports itself. In the dotted shorthand every segment after the first is exported automatically.`
  },
  {
    question: `In what order does TypeScript search for a bare name in a nested namespace?`,
    answer: `From the inside out: the current block, the exported members of other blocks of that namespace, then each enclosing level in the same way, then the file and the globals. The first match ends the search, so an inner declaration hides an outer one with the same name.`
  },
  {
    question: `How is a nested namespace represented at runtime?`,
    answer: `As a function inside the parent's function. It fills an object stored as a property of the parent object if the child is exported, or only in a local variable if it is not. A child that contains only types does not appear at all.`
  },
  {
    question: `How would you bring a deeply nested namespace into a modern code base?`,
    answer: `Move the leaves into modules first, let folders replace the levels that carry meaning, and drop those that do not. If callers depend on the dotted path, offer it through export * as from an entry module until they have moved to named imports.`
  }
];
