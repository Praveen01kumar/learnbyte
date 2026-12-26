import { TypeScriptReviewQuestion } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptReviewQuestion[] = [
  {
    question: `What is the difference between a getter and a method?`,
    answer: `A getter is read like a property, takes no arguments and should be cheap and free of side effects. A method is called with parentheses and signals that work happens. Technically both are functions on the prototype. The difference is what you promise the reader.`
  },
  {
    question: `Can a getter and a setter have different types?`,
    answer: `Yes, since TypeScript 4.3. In 5.0 the getter's type must be assignable to the setter's type, so a setter can accept number | string while the getter returns number. TypeScript 5.1 allows unrelated types if both are annotated.`
  },
  {
    question: `What happens when a subclass overrides only the getter?`,
    answer: `The child's prototype gets an entry without a setter, and it hides the parent's pair. Writing to the property through inherited code throws a TypeError in strict mode, although everything compiles. Define both and forward the unchanged half to super.`
  },
  {
    question: `What does the accessor keyword generate, and what is it for?`,
    answer: `It generates a #private storage field with a getter and a setter. It exists mainly so that standard decorators can intercept reads and writes, and it allows a subclass to override the property with explicit accessors, which TypeScript forbids for ordinary fields.`
  }
];
