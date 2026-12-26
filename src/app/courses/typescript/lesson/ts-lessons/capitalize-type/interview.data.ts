import { TypeScriptReviewQuestion } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptReviewQuestion[] = [
  {
    question: `Why is Capitalize declared as intrinsic?`,
    answer: `Because the type language has no operation that changes the case of a character. Before 4.1 people simulated it with a table that listed all 26 letters. The intrinsic keyword tells the compiler to use its own implementation, which calls the JavaScript string functions on the literal text. You cannot declare intrinsic types yourself.`
  },
  {
    question: `What is the difference between Capitalize<string> and string?`,
    answer: `From TypeScript 4.8 on, Capitalize<string> is a pattern that accepts only strings whose first character is unchanged by upper-casing. "Report" fits, "report" does not, and a variable of type string is rejected because nothing is known about its content. The other direction always works: a Capitalize<string> can be used as a string.`
  },
  {
    question: `Why do mapped types use string & K with Capitalize?`,
    answer: `keyof T may contain number and symbol keys, and Capitalize is constrained to string. The intersection leaves string keys as they are and reduces symbols to never, which removes those properties from the result. With a concrete interface whose keys are all strings, plain K works.`,
    code: `const secret = Symbol("secret");

interface Locker {
  owner: string;
  [secret]: number;
}

type Titles = { [K in keyof Locker as Capitalize<string & K>]: Locker[K] };

const titles: Titles = { Owner: "Milo" };
console.log(Object.keys(titles));`
  },
  {
    question: `Does Capitalize affect the emitted JavaScript?`,
    answer: `No. It is erased like every other type. If the program needs the capitalised text, you write a function for it and give that function the return type Capitalize<T>, with an assertion inside, since charAt and slice are typed as returning string.`
  }
];
