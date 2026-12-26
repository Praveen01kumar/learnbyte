import { TypeScriptReviewQuestion } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptReviewQuestion[] = [
  {
    question: `Why should groupBy return a Map instead of a plain object?`,
    answer: `A Map keeps the type and identity of keys, so numbers, booleans or literal unions remain what they were, and reading an absent group is typed as possibly undefined. A plain object converts keys to strings, may collide with inherited names such as constructor, and Record<string, Item[]> claims that each key exists.`
  },
  {
    question: `How do you type an event emitter so that names and payloads match?`,
    answer: `Describe all events in an interface with names as keys and payloads as values. The emitter takes this map as type parameter. on and emit each get a parameter Name extends keyof Events and type the payload as Events[Name], which ties the two arguments together.`
  },
  {
    question: `Why does Object.keys return string[] and not (keyof T)[]?`,
    answer: `Because types are open. A variable of type { km: number } may refer to an object with more properties at runtime. If keys were typed as keyof T, code relying on it could meet names the type knows nothing about. In a helper that only handles known objects you can cast once and document it.`
  },
  {
    question: `How can you test types without a library?`,
    answer: `Write a type Equal that yields true or false and a type Expect that only accepts true, and apply them to the results of your helpers. For calls that must be refused, use // @ts-expect-error, which itself becomes an error if the line compiles. tsc --noEmit is the test runner.`
  }
];
