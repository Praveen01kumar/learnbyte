import { TypeScriptReviewQuestion } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptReviewQuestion[] = [
  {
    question: `Why is get<Plot>(url) not type-safe?`,
    answer: `The caller names the type, and nothing compares it with the data. response.json() returns any, so the compiler accepts every claim. The type argument acts as an assertion. A decoder that takes unknown and returns Plot ties the type to a check that runs.`
  },
  {
    question: `What do as const and satisfies each do for the endpoint table?`,
    answer: `as const keeps the literal types of names, methods and paths, which later types take apart. satisfies checks each entry against a general shape and reports typos on the spot. An annotation with the general type would check as well but widen everything to string.`
  },
  {
    question: `In which cases does fetch reject?`,
    answer: `When no complete answer arrives: the connection is refused or broken, the host is not found, the request is aborted or invalid. Status codes such as 404 and 500 fulfil the promise. You have to look at response.ok yourself.`
  },
  {
    question: `How can one function demand arguments for some endpoints and not for others?`,
    answer: `With a rest parameter whose type is a conditional tuple. If {} is assignable to the needed input, the tuple contains one optional element, otherwise a required one. The key of the endpoint selects the case at each call.`
  },
  {
    question: `Why should a POST not be retried automatically?`,
    answer: `A missing reply does not mean that the request had no effect. The server may have stored the data before the connection broke, and a repeated POST would store it twice. Repeat it only if the server offers protection, for example a key by which it recognises duplicates.`
  }
];
