import { TypeScriptReviewQuestion } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptReviewQuestion[] = [
  {
    question: `How is Record implemented?`,
    answer: `As a mapped type with two parameters: for each P in K it creates a property of type T, where K must be assignable to string, number or symbol. With a union of literals that gives one required property per member. With string it gives an index signature.`
  },
  {
    question: `What is the difference between Record<string, T> and Map<string, T>?`,
    answer: `A Record is a plain object described by a type, a Map is a runtime class. Map.get returns T | undefined, while a Record lookup claims to return T unless noUncheckedIndexedAccess is on. Maps accept any key type, know their size and have no inherited keys. Records can be written as literals and serialised to JSON directly.`
  },
  {
    question: `Why does Object.keys not return the key union of a Record?`,
    answer: `Because an object may have more properties than its type mentions. Structural typing allows assigning a wider object to the Record, so a promise that only those keys come back would be false. The declared result is therefore string[].`
  },
  {
    question: `How do you get a compile error when a new union member has no entry?`,
    answer: `Type the table as Record<TheUnion, Value> or check it with satisfies Record<TheUnion, Value>. Each member becomes a required property, so the new one is reported as missing with TS2741 when it is the only gap.`
  }
];
