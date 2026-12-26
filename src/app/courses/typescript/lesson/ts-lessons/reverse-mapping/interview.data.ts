import { TypeScriptReviewQuestion } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptReviewQuestion[] = [
  {
    question: `How does reverse mapping work in a numeric enum?`,
    answer: `The generated code stores every member twice: the number under the name and the name under the number. It uses the result of the inner assignment as the key of the outer one. Reading the enum with a number in brackets is then an ordinary property access.`
  },
  {
    question: `Why is there no reverse mapping for string enums?`,
    answer: `A value could be identical to the name of another member, and a reverse entry would then overwrite it. The compiler therefore generates only the direction from name to value. You can search the entries or build a Map if you need the other one.`
  },
  {
    question: `What is the type of a reverse lookup, and is it reliable?`,
    answer: `It is string for any number, even though a number that is no member yields undefined at run time. With noUncheckedIndexedAccess the type becomes string | undefined for plain numbers, while a key of the enum type still gives string.`
  },
  {
    question: `How do you list only the members of a numeric enum?`,
    answer: `Take Object.values and keep the entries of type number, or take the keys and drop those that are numeric. Cutting the list in half is unreliable, because duplicates and negative numbers change the layout of the object.`
  }
];
