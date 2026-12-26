import { TypeScriptReviewQuestion } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptReviewQuestion[] = [
  {
    question: `What are the three arguments of a parameter decorator?`,
    answer: `The target, which is the prototype for instance methods and the class for constructors and static methods. The method name, which is undefined for a constructor. And the zero-based index of the parameter. The parameter name and the argument value are not available.`
  },
  {
    question: `If a parameter decorator cannot change anything, what is it for?`,
    answer: `It records metadata. Another piece of code, such as an injector, a router or a method decorator, reads the record and acts on it. Injection tokens in Angular and request bindings in NestJS both work this way.`
  },
  {
    question: `How does NestJS know what to inject without @Inject?`,
    answer: `With emitDecoratorMetadata the compiler writes the constructor parameter types of a decorated class into the output under design:paramtypes, and reflect-metadata stores them. Classes survive as runtime values and serve as tokens. Interfaces do not, so they need an explicit token.`
  },
  {
    question: `Do standard decorators support parameters?`,
    answer: `No. TypeScript 5.0 reports TS1206 for a decorated parameter unless experimentalDecorators is on. Alternatives are a static list of tokens, a function call such as Angular's inject, or a decorator on the class or method that takes the information as an argument.`
  }
];
