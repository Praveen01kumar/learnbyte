import { TypeScriptReviewQuestion } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptReviewQuestion[] = [
  {
    question: `What is the difference between a script and a module in TypeScript?`,
    answer: `A module has its own top-level scope and shares only what it exports. A script puts its top-level declarations into the global scope that all scripts share. With moduleDetection set to auto, a top-level import or export makes a file a module, and export {} does so without exporting anything. With force, every non-declaration file is a module.`
  },
  {
    question: `Why do relative imports in a .ts file end in .js under NodeNext?`,
    answer: `Because tsc does not rewrite import paths, and at runtime node needs the full name of the emitted file. The compiler maps ./labels.js back to labels.ts to find the types. In bundler mode the extension may be left out, since the bundler resolves the path.`
  },
  {
    question: `What happens at runtime when two ES modules import each other?`,
    answer: `The one that is reached last runs first. If it reads a const, let or class from the other during loading, you get a ReferenceError because that variable has not been initialised. If it only uses the imported names inside functions called later, the program works. Typical repairs are moving the shared piece into a third module or passing a function in.`
  },
  {
    question: `Does the paths option change the emitted JavaScript?`,
    answer: `No. It only affects how the checker finds types. The emitted import still contains the alias, so something else has to resolve it at runtime: a bundler, or the imports field of package.json with names that start with #.`
  }
];
