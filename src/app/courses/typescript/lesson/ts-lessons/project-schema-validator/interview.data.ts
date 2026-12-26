import { TypeScriptReviewQuestion } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptReviewQuestion[] = [
  {
    question: `Why does a validation library derive the type from the schema and not the other way round?`,
    answer: `Types are erased, so at runtime there is no interface to read a schema from. A schema is a value, and a value has a static type that typeof can pick up. The derivation therefore only works in one direction without a code generator. Generators that read .ts files and write validators exist, and they add a build step.`
  },
  {
    question: `How does Infer<typeof schema> work?`,
    answer: `typeof gives the static type of the constant, for example Schema<number>. The conditional type matches it against Schema<infer T> and returns the part found at T. For objects the T was computed by a mapped type when the schema was created, so a single step is enough. T should occur in a member of Schema, because otherwise schemas of different types are interchangeable and an object without an annotation yields unknown.`
  },
  {
    question: `Where does such a library need type assertions, and why is that acceptable?`,
    answer: `In the generic places: after comparing typeof with a kind that is only known to the caller, and after filling an object in a loop over its keys. The compiler cannot follow either argument. Each assertion sits right behind the runtime check that justifies it, there are only a few, and they are covered by tests. User code needs none.`
  },
  {
    question: `What is the advantage of a tagged variant over a plain union?`,
    answer: `A plain union tries its members in turn, and when all fail it has several contradicting lists of errors. A variant reads the tag first, runs one schema, and reports only the issues of that branch. It is also faster, and the constraint on the table can guarantee that key and tag agree.`
  }
];
