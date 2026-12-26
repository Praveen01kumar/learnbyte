import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `1. Which files the compiler loads`,
  level: `beginner`,
  paragraphs: [
    `A compile starts with root files. The files option lists them by exact path. The include option finds them with patterns, and exclude takes some of the matches away again. If you give neither files nor include, everything below the folder of the config is matched. After that, tsc follows the imports of each root file and loads whatever they lead to, whether a pattern matched it or not.`,
    `Patterns have a few habits that are easy to miss. A bare folder name such as src means the folder and everything beneath it. While expanding such a pattern, tsc passes over node_modules and folders that begin with a dot. Only TypeScript files count (.ts, .tsx, .mts, .cts and declaration files), and .js files join when allowJs is on. If pair.ts and pair.d.ts sit next to each other, the .ts file is taken and the declaration file is dropped without a word.`,
    `The files list is stronger than exclude. A path that you name there is loaded even if exclude covers its folder.`
  ],
  analogy: `A school trip has a sign-up list. The list decides who is invited, but a child who brings a little brother brings him along, invited or not. Crossing the brother off the invitation list changes nothing.`,
  tsconfig: `{
  "compilerOptions": { "strict": true, "noEmit": true },
  "include": ["src"],
  "exclude": ["src/drafts"]
}`,
  code: `interface FileRules {
  include: string[];
  exclude: string[];
}

function selectRoots(paths: string[], rules: FileRules): string[] {
  const under = (path: string, folder: string) => path.startsWith(folder + "/");
  return paths.filter((path) => {
    const hidden = path.split("/").some((part) => part === "node_modules" || part.startsWith("."));
    return /\\.tsx?$/.test(path) && !hidden
      && rules.include.some((folder) => under(path, folder))
      && !rules.exclude.some((folder) => under(path, folder));
  });
}

const onDisk = [
  "src/sluice.ts",
  "src/gauge.js",
  "src/drafts/overflow.ts",
  "src/.cache/old.ts",
  "tools/report.ts",
];
console.log(selectRoots(onDisk, { include: ["src"], exclude: ["src/drafts"] }));`,
  compilerResult: `No errors.`,
  output: `[ 'src/sluice.ts' ]`,
  note: `Run tsc --listFilesOnly to see the true list without compiling. If a file surprises you, tsc --explainFiles tells you which pattern or which import brought it in.`,
  mistakes: [
    `Putting a pattern for spec files into exclude and believing that no spec file can be compiled any more. A spec that a source file imports is still loaded.`,
    `Listing dist in include by accident, for example with "include": ["."] and a custom exclude. The compiler then reads its own output as input. The default exclude covers outDir, but writing your own exclude replaces that default.`
  ],
  edgeCases: [
    `If the patterns match nothing at all, tsc stops with TS18003 and prints the include and exclude values it used. An empty files list gives TS18002, unless the config also has references.`
  ],
  subsections: [
    {
      heading: `1.1 Why exclude does not keep a file out`,
      level: `beginner`,
      paragraphs: [
        `The name exclude promises more than it delivers. It filters what include found, and that is all. In a test project I excluded src/old, and the build still failed with a type error in src/old/rates.ts. The reason was one import in main.ts.`,
        `So exclude answers the question "where should tsc start?", never "what may tsc read?". If you want a folder to be out of bounds, the import has to go. A lint rule against imports from that folder does this job, and so does splitting the code into two projects, which comes later in this lesson.`
      ],
      analogy: `You tell the postman to skip the garden shed. If a letter in the house says "see the note in the shed", someone will walk to the shed anyway.`,
      code: `const importsOf: Record<string, string[]> = {
  "src/main.ts": ["src/tide.ts", "src/old/rates.ts"],
  "src/tide.ts": [],
  "src/old/rates.ts": ["src/old/table.ts"],
  "src/old/table.ts": [],
  "src/old/unused.ts": [],
};

function loadProgram(roots: string[]): string[] {
  const loaded = new Set<string>();
  const queue = [...roots];
  for (const file of queue) {
    if (loaded.has(file)) continue;
    loaded.add(file);
    queue.push(...(importsOf[file] ?? []));
  }
  return [...loaded];
}

const roots = Object.keys(importsOf).filter((file) => !file.startsWith("src/old/"));
console.log("roots: ", roots.join(", "));
console.log("loaded:", loadProgram(roots).join(", "));`,
      compilerResult: `No errors.`,
      output: `roots:  src/main.ts, src/tide.ts
loaded: src/main.ts, src/tide.ts, src/old/rates.ts, src/old/table.ts`,
      note: `unused.ts is the only file in the old folder that really stays out, because no import leads to it.`
    },
    {
      heading: `1.2 Type packages that arrive uninvited`,
      level: `intermediate`,
      paragraphs: [
        `Imports are not the only way in. By default, every package under node_modules/@types is part of your program, even if no file mentions it. That is why describe and it exist in your production code as soon as a test framework's types are installed, and why nobody notices when somebody uses them there.`,
        `The types option turns this around. With "types": ["node"] only that package adds its globals, and with an empty array none does. Packages you import by name are still typed, since an import finds its own declarations. A related option, typeRoots, changes the folders that are searched. Setting it replaces the default, so @types disappears unless you list it too.`,
        `I counted this in one project with 26 folders in @types: 161 files loaded for a source file of one line. With types set to node it was 135, and with an empty list 8.`
      ],
      analogy: `A shared kitchen where every tenant leaves their spices on the counter. You reach for salt and get somebody's chilli powder. The types option is a shelf with only your own jars.`,
      tsconfig: `{
  "compilerOptions": {
    "types": []
  }
}`,
      wrongCode: `setImmediate(() => {
  console.log("sluice gate checked");
});`,
      compilerError: `index.ts(1,1): error TS2304: Cannot find name 'setImmediate'.`,
      code: `import { setImmediate as soon } from "node:timers";

const log: string[] = ["open gate"];
soon(() => {
  log.push("check level");
  console.log(log.join(" > "));
});
log.push("close gate");`,
      compilerResult: `No errors. The import names its source, so the reader sees that this file needs Node.`,
      output: `open gate > close gate > check level`,
      note: `A name that types asks for and nobody installed is an error, TS2688. That is useful in CI, where a missing package otherwise shows up as fifty unknown names.`
    }
  ]
};
