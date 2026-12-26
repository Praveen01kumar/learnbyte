import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `6. Project references and tsc -b`,
  level: `advanced`,
  paragraphs: [
    `One tsconfig means one program. Change a line anywhere and the whole program is a candidate for checking again. Project references cut a repository into several programs with explicit dependencies. Each has its own config, and the ones that others build on are marked composite.`,
    `The composite option switches on declaration and incremental and adds a discipline: all files must be matched by include or files, otherwise you get TS6307. In return, a project that depends on yours reads your .d.ts files instead of your sources. That is where the time is saved.`,
    `Plain tsc does not build references. Run tsc -p app before its dependency has been built, and you get TS6305, "has not been built from source file". The command tsc -b walks the references, builds in the right order and skips everything that is current. At the top there is usually a solution config, with an empty files list and references to all projects.`
  ],
  analogy: `A car factory does not melt steel for each vehicle. The engine plant delivers finished engines with a data sheet, and assembly works from the sheet. Assembly has to wait only when the sheet changes.`,
  diagram: `tsconfig.json (files: [], references to all three)
      |
      v
 units  ------>  tides  ------>  harbour-app
(composite)    (composite)
   writes         reads units/dist/*.d.ts
 .js .d.ts        writes its own .js .d.ts`,
  tsconfig: `{
  "compilerOptions": {
    "composite": true,
    "strict": true,
    "module": "NodeNext",
    "rootDir": "src",
    "outDir": "dist"
  },
  "include": ["src"],
  "references": [{ "path": "../units" }]
}`,
  code: `interface Project {
  name: string;
  references: string[];
}

function buildOrder(projects: Project[]): string[] {
  const byName = new Map(projects.map((project) => [project.name, project]));
  const order: string[] = [];
  const visit = (name: string, trail: string[]): void => {
    if (trail.includes(name)) throw new Error("cycle: " + [...trail, name].join(" -> "));
    if (order.includes(name)) return;
    byName.get(name)?.references.forEach((next) => visit(next, [...trail, name]));
    order.push(name);
  };
  projects.forEach((project) => visit(project.name, []));
  return order;
}

console.log(buildOrder([
  { name: "harbour-app", references: ["tides"] },
  { name: "tides", references: ["units"] },
  { name: "units", references: [] },
]).join(", "));`,
  compilerResult: `No errors.`,
  output: `units, tides, harbour-app`,
  note: `Running plain tsc in a folder whose config is a solution file checks nothing, prints nothing and exits with 0. A CI job that does this is green forever. Use tsc -b there.`,
  mistakes: [
    `Importing across projects by source path, such as ../../units/src/index.js, when each project has its own dist folder. It type-checks, tsc leaves the path as it is, and node then fails with ERR_MODULE_NOT_FOUND. Import by package name through workspaces instead.`,
    `Making a project out of every folder. Each one costs a config, a build step and a set of declaration files. Split where teams or deployments are separate.`
  ],
  edgeCases: [
    `References must not form a circle, tsc -b refuses with TS6202. If two projects need each other, their shared part wants to be a third one.`,
    `In 5.0.4 an error in one project means that the projects depending on it are skipped. From 5.6 on, tsc -b continues past such errors.`
  ],
  subsections: [
    {
      heading: `6.1 A change that stops at the declaration`,
      level: `advanced`,
      paragraphs: [
        `After a build, tsc -b compares what matters to others. I changed the formula inside an exported function and ran tsc -b --verbose. The project itself was rebuilt. For the ones behind it the log said "is up to date with .d.ts files from its dependencies", and only their timestamps were refreshed. Then I added an optional parameter to the same function, and the next project in line was rebuilt too.`,
        `The lesson for your code: the narrower the exported surface of a shared project, the less often others are rebuilt. Explicit return types on exported functions help, because a change in the body can then not leak into the declaration through inference.`
      ],
      analogy: `A restaurant changes its supplier of flour. The menu stays the same, so no guest needs to be told. A new price is a different matter.`,
      code: `interface Build {
  source: string;
  declaration: string;
}

function whatToRebuild(before: Build, after: Build): string {
  if (before.source === after.source) return "nothing";
  if (before.declaration === after.declaration) return "this project only";
  return "this project and those that reference it";
}

const v1: Build = { source: "return c * 1.8 + 32", declaration: "(c: number) => number" };
const v2: Build = { ...v1, source: "return (c * 9) / 5 + 32" };
const v3: Build = { source: "return c + (d ?? 0)", declaration: "(c: number, d?: number) => number" };

console.log(whatToRebuild(v1, v1));
console.log(whatToRebuild(v1, v2));
console.log(whatToRebuild(v2, v3));`,
      compilerResult: `No errors.`,
      output: `nothing
this project only
this project and those that reference it`,
      note: `tsc -b --dry lists what would be built without doing it, and --verbose gives a reason for each project. Both are the first thing to try when a build does more, or less, than you expect.`
    },
    {
      heading: `6.2 The tsbuildinfo file and builds that write nothing`,
      level: `advanced`,
      paragraphs: [
        `With incremental, tsc stores a .tsbuildinfo file with a fingerprint of each source file and its results. The next run compares fingerprints and does only what is necessary. The file is a cache. You can delete it at any time, and it belongs in .gitignore.`,
        `One trap costs people an afternoon. If you set rootDir to src and outDir to dist, the file is placed next to the config, not in dist. Delete the dist folder by hand and run tsc again: no errors, exit code 0, and no dist. The compiler looks at its notes, sees that no source has changed, and considers the work done. In 5.0.4, tsc -b behaves the same way.`,
        `Two ways out: run tsc -b --clean, which removes outputs and the info file together, or set tsBuildInfoFile to a path inside dist, so that both vanish at once.`
      ],
      analogy: `You ticked "bread" on the shopping list yesterday. The list does not know that somebody has eaten the bread since. It still says done.`,
      tsconfig: `{
  "compilerOptions": {
    "incremental": true,
    "rootDir": "src",
    "outDir": "dist",
    "tsBuildInfoFile": "dist/.tsbuildinfo"
  }
}`,
      code: `class IncrementalBuild {
  private notes = new Map<string, string>();
  readonly disk = new Map<string, string>();

  run(sources: Record<string, string>): string {
    let written = 0;
    for (const [file, text] of Object.entries(sources)) {
      if (this.notes.get(file) === text) continue;
      this.notes.set(file, text);
      this.disk.set(file.replace(".ts", ".js"), text);
      written++;
    }
    return \`wrote \${written}, on disk \${this.disk.size}\`;
  }
}

const build = new IncrementalBuild();
const sources = { "tide.ts": "high", "moon.ts": "full" };
console.log(build.run(sources));
build.disk.clear();
console.log(build.run(sources));`,
      compilerResult: `No errors.`,
      output: `wrote 2, on disk 2
wrote 0, on disk 0`,
      note: `If output is missing and tsc claims success, search for a leftover .tsbuildinfo before you suspect anything else.`
    },
    {
      heading: `6.3 Finding out why a check is slow`,
      level: `advanced`,
      paragraphs: [
        `Start with tsc --extendedDiagnostics and look at three numbers. A high count of Files means that you load too much: check include, types and imports from giant index files. A Check time that dwarfs the rest points to expensive types. Large counts for Types and Instantiations confirm it.`,
        `Types can be costly without looking so. A template literal type that spells out every code from 00-00 to 99-99 creates ten thousand strings. In my test it raised the count for the whole program from about 11,000 types to 22,000, compared with a pattern that says number, dash, number.`,
        `If the numbers do not settle it, tsc --generateTrace followed by a folder name writes a trace file, which you can open in the tracing view of a Chromium browser and see which file and which expression took the time. The option skipLibCheck saves time in nearly every application, because it skips the check of all declaration files.`
      ],
      analogy: `When the electricity bill doubles, you read the meter before you replace the fridge. Then you switch things off one at a time.`,
      code: `type CabinCode = \`\${number}-\${number}\`;

function isCabinCode(text: string): text is CabinCode {
  return /^\\d{2}-\\d{2}$/.test(text);
}

function cabinDeck(code: CabinCode): string {
  return \`deck \${Number(code.slice(0, 2))}\`;
}

for (const text of ["07-21", "7-21", "aft"]) {
  console.log(text, "->", isCabinCode(text) ? cabinDeck(text) : "not a cabin code");
}`,
      compilerResult: `No errors.`,
      output: `07-21 -> deck 7
7-21 -> not a cabin code
aft -> not a cabin code`,
      note: `The pattern type is looser than the list of all codes, and the regular expression makes up for that at the border. The checker does less work and the program is safer.`
    }
  ]
};
