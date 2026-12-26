import { TypeScriptReviewQuestion } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptReviewQuestion[] = [
  {
    question: `A file is listed in exclude but tsc still reports errors in it. Why?`,
    answer: `Because exclude only filters the matches of include. If a loaded file imports the excluded one, it becomes part of the program and is checked like any other. Run tsc --explainFiles to find the import, then remove it or move the code into its own project.`
  },
  {
    question: `How are options combined when a tsconfig extends several others?`,
    answer: `The bases are applied from left to right and the config itself comes last. Each compiler option is replaced as a whole, so a lib or paths entry in a child hides the one of the base completely. The same goes for files, include and exclude. References are not inherited. Relative paths keep pointing to the folder of the file that contains them.`
  },
  {
    question: `What does composite do, and what do you get in return?`,
    answer: `It turns on declaration and incremental output and demands that every source file is matched by the config. Other projects may then list this one in references and read its .d.ts files instead of its sources. Together with tsc -b this gives builds that skip unchanged projects and stop at unchanged declarations.`
  },
  {
    question: `Why can tsc exit with 0 and produce no output?`,
    answer: `Three common reasons. The config has noEmit. It is a solution file with an empty files list and references, and it was started without -b. Or a .tsbuildinfo file is left over from an earlier build, so that the compiler thinks the deleted output is still there.`
  }
];
