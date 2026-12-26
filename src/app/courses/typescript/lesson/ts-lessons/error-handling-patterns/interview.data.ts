import { TypeScriptReviewQuestion } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptReviewQuestion[] = [
  {
    question: `When do you throw and when do you return a failure?`,
    answer: `Return it when the direct caller is expected to deal with it: invalid input, sold out, not found. The type then makes the case visible. Throw when an assumption of the program is broken and no nearby code can help, such as a bug or a missing configuration. Those errors are handled at the top, by reporting and stopping.`
  },
  {
    question: `Why can TypeScript not type the variable of a catch clause?`,
    answer: `JavaScript can throw any value from any function in the block, including ones without type information, and signatures do not state what is thrown. The compiler therefore has no basis for a narrower type. Only any and unknown are allowed as an annotation, and under strict the default is unknown.`
  },
  {
    question: `What is the cause property for?`,
    answer: `It keeps the original error when you throw a new one with more context. You pass it in the options of the Error constructor, the type is unknown, and log tools can print the entire chain. It is part of ES2022.`
  },
  {
    question: `What is the difference between return promise and return await promise inside a try block?`,
    answer: `Without await the function leaves the block at once and a later rejection goes to the caller, past the catch and with finally already run. With await the function stays inside until the promise is settled, so catch and finally work as expected.`
  },
  {
    question: `Which conditions should be met before you retry an operation?`,
    answer: `The failure is likely to pass, the operation can be repeated without a second effect, there is a limit for attempts, and the pauses grow. Only one layer of the system should do it. Everything else is reported straight away.`
  }
];
