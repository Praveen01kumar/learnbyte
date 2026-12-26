import { TypeScriptReviewQuestion } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptReviewQuestion[] = [
  {
    question: `What are the parts of a discriminated union?`,
    answer: `Several object types, a property that they all have with a different literal type in each, and a union that joins them. Comparing this property with a literal narrows the union to the matching members.`
  },
  {
    question: `How do they prevent impossible states?`,
    answer: `Each variant declares only the properties that make sense for it. A combination such as "loading with an error" fits none of the variants and is refused by the compiler, whereas an interface full of optional properties would accept it.`
  },
  {
    question: `When does narrowing work after destructuring?`,
    answer: `Since TypeScript 4.6, if the tag and the other property are taken from the same union-typed object in a single pattern, are const or never reassigned parameters, and have no default values. A rest object is not narrowed.`
  },
  {
    question: `Why does handlers[job.type](job.data) not compile?`,
    answer: `For the compiler, the handler and the data are two independent unions. It therefore requires data that suits all handlers. A generic function over the tag, with a union derived from a map, states that both belong to the same tag.`
  },
  {
    question: `How do you treat a tag that you do not know?`,
    answer: `At the boundary, before the value gets the union type. Validate the tag and its properties, and map everything unknown to an explicit variant or an error. An assertion after JSON.parse does not help.`
  }
];
