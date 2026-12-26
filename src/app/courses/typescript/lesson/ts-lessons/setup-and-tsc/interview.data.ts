import { TypeScriptReviewQuestion } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptReviewQuestion[] = [
  {
    question: `Does TypeScript check types at run time, and does it make the program faster?`,
    answer: `No to both. The compiler checks types while it compiles and then erases them, so the JavaScript that runs has no type information and performs the same as hand-written JavaScript. That is why an interface cannot be used with instanceof and why data from JSON or a network call needs real validation code. Types only help you find mistakes before the program runs; they do not protect it afterwards.`
  },
  {
    question: `What is the difference between target and lib in tsconfig.json?`,
    answer: `target chooses the JavaScript version of the emitted code, so syntax newer than the target is rewritten. lib chooses which built-in declarations the checker knows, such as Map, Promise or the DOM. If you do not set lib it follows target. They are independent: the compiler can emit ES2015 syntax while believing a method from ES2022 exists, and the runtime then fails. Errors such as TS2550 and TS2583 are the checker telling you the two disagree.`
  },
  {
    question: `Why does tsc still produce .js files when there are type errors, and how do you stop that?`,
    answer: `Emitting and type checking are separate jobs, and by default the compiler writes output regardless of diagnostics, returning exit code 2. To stop emission, set noEmitOnError in tsconfig.json, which makes tsc return 1 and write nothing. Many teams instead run a separate tsc --noEmit step in CI and fail the pipeline on any non-zero exit code, which also works when a bundler produces the output.`
  },
  {
    question: `When would you choose @ts-expect-error over @ts-ignore?`,
    answer: `Almost always. Both silence the error on the next line, but @ts-ignore keeps silencing it forever, even after the underlying problem is fixed or a different error appears on that line. @ts-expect-error reports TS2578 once the line no longer has an error, so stale suppressions get found and removed. Writing a short reason next to the comment makes the next developer's life easier.`,
    code: `function toMiles(km: number): number {
  return km * 0.621371;
}

// @ts-expect-error legacy form sends text, see ticket 214
console.log(toMiles("10").toFixed(1));`
  }
];
