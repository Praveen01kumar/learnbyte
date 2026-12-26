import { TypeScriptReviewQuestion } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptReviewQuestion[] = [
  {
    question: `What does a class decorator receive in each system?`,
    answer: `The standard one receives the class and a ClassDecoratorContext with kind, name and addInitializer. The legacy one receives only the constructor. Both may return a class that replaces the original, or nothing to leave it alone.`
  },
  {
    question: `Why must a replacing decorator use any[] for constructor arguments?`,
    answer: `The returned class extends a type parameter, which makes it a mixin, and TypeScript demands a constructor with a single rest parameter of type any[] for those. The decorator cannot know the arguments of every class it will be used on. Callers are not affected, because the decorated class keeps its declared constructor signature.`
  },
  {
    question: `When are static fields available to a class decorator?`,
    answer: `In the standard system not in the decorator body, since the decorator is applied before static fields are initialised. A callback passed to context.addInitializer runs after them. In the legacy system the decorator runs after the class definition has finished, so static fields can be read directly.`
  },
  {
    question: `How would you attach configuration to a class without polluting it?`,
    answer: `Store it in a WeakMap keyed by the class and offer a function that reads it. The class gets no extra properties, nothing can collide, and you decide in the reader whether subclasses inherit the entry.`
  }
];
