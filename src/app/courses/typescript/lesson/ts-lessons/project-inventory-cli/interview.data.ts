import { TypeScriptReviewQuestion } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptReviewQuestion[] = [
  {
    question: `How would you structure a command line tool so that it can be tested?`,
    answer: `Rules in pure functions, a function main that receives the arguments, the storage and the output as parameters, and a tiny entry file that connects them with process. main returns the exit code. Most tests call functions, some use a temporary folder, and one or two start the real process.`
  },
  {
    question: `What do you gain from satisfies on the command table?`,
    answer: `Each entry is checked against the Command interface and its parameters are typed from it, while the inferred type of the table keeps the exact keys. You can derive the union of command names with keyof typeof. An annotation as Record<string, Command> would allow any string as a key and hide missing commands.`
  },
  {
    question: `How can commands with different option types live in one table?`,
    answer: `By hiding the type parameter. A generic function takes the options and a run function typed from them, parses inside, and returns a function with a uniform signature. The caller no longer sees the options type. TypeScript has no direct way to write "a command for some options type", and a closure expresses it.`
  },
  {
    question: `Why write to a temporary file and rename it?`,
    answer: `Because writeFile truncates the target before it writes, and an interruption leaves an incomplete file. A rename on the same file system swaps the whole file at once. It protects against half-written data, not against two processes that overwrite each other's changes.`
  }
];
