import { TypeScriptReviewQuestion } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptReviewQuestion[] = [
  {
    question: `What is an interface in TypeScript and what does it compile to?`,
    answer: `It is a named description of an object's members: properties, methods, call, construct and index signatures. The compiler uses it to check values that flow into places typed with it. It compiles to nothing, so there is no runtime cost and no way to inspect it while the program runs.`
  },
  {
    question: `Does a class have to write implements to be used as an interface?`,
    answer: `No. Compatibility is structural, so any instance with the right members is accepted. Writing implements moves the check to the class declaration, which gives an earlier error at a better location. It adds no members and does not supply parameter types.`
  },
  {
    question: `What happens if you declare the same interface twice?`,
    answer: `The declarations merge into one interface that has all members, provided they are in the same scope. Repeated non-method properties must have identical types or the compiler reports TS2717, and repeated methods become overloads. Type aliases do not merge and give a duplicate identifier error.`
  },
  {
    question: `How would you type a function that also has properties?`,
    answer: `With an object type that contains a call signature next to the named members, for example an interface with (input: string): boolean and count: number. To build one, attach the properties with Object.assign, or assign them directly after a function declaration, which TypeScript recognises.`
  }
];
