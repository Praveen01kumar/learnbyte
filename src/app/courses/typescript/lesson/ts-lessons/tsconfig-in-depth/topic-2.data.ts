import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `2. Merging configs with extends`,
  level: `intermediate`,
  paragraphs: [
    `The extends option loads another config first and puts yours on top. Since TypeScript 5.0 it accepts an array, and the configs are applied from left to right, so a later one overrides an earlier one and your own file overrides them all.`,
    `The merge has two rules. Inside compilerOptions, each option is replaced as a whole. Outside of it, files, include and exclude are replaced as well, each on its own. Nothing is ever joined together. References are the exception to inheritance: they are not taken over at all, so each config states its own.`,
    `You can also extend a config from an npm package by writing its name. That is how companies share one set of rules among repositories, and how the community bases under the @tsconfig scope work.`
  ],
  analogy: `Transparent sheets on an overhead projector. Each new sheet covers the one below only where something is drawn on it. Everywhere else the lower sheet shines through.`,
  tsconfig: `{
  "extends": ["../config/base.json", "../config/library.json"],
  "compilerOptions": {
    "lib": ["ES2021"]
  },
  "include": ["src"]
}`,
  code: `interface Options {
  strict?: boolean;
  target?: string;
  lib?: string[];
  types?: string[];
}

function mergeConfigs(...layers: Options[]): Options {
  return layers.reduce((result, layer) => ({ ...result, ...layer }), {});
}

const base: Options = { strict: true, target: "ES2022", lib: ["ES2022", "DOM"] };
const legacy: Options = { strict: false };
const own: Options = { lib: ["ES2021"], types: [] };

console.log(mergeConfigs(base, legacy, own));`,
  compilerResult: `No errors.`,
  output: `{ strict: false, target: 'ES2022', lib: [ 'ES2021' ], types: [] }`,
  note: `Look at strict in the output. The second base quietly switched it off for everyone who lists it last. When two bases disagree, order is the only thing that decides.`,
  mistakes: [
    `Adding "lib": ["WebWorker"] in a child config and expecting the lib entries of the base to stay. You now have WebWorker and nothing else, not even Array.`,
    `Extending a config and forgetting include. The child inherits the include of the base, and its patterns point to the base's folder, not to yours.`
  ],
  edgeCases: [
    `Two configs that extend each other are reported as TS18000 with the whole chain in the message.`
  ],
  subsections: [
    {
      heading: `2.1 Paths belong to the file that wrote them`,
      level: `intermediate`,
      paragraphs: [
        `A base config in a config folder says "outDir": "out". Where does the output of your app go? Into config/out. Relative paths are resolved against the file in which they are written, before the merge takes place. The same is true for include, exclude, rootDir and paths.`,
        `This is why shared bases should contain rules and no locations. Strictness, target and module belong in the base. Everything that names a folder belongs in the config of the project. TypeScript 5.5 added a placeholder, \${configDir}, which stands for the folder of the final config. It is not available in the compiler of this site.`
      ],
      analogy: `A note on the office fridge says "the bin is on the left". Copy that note to another kitchen and it sends people to the wall.`,
      code: `import { posix } from "node:path";

interface ConfigFile {
  location: string;
  outDir?: string;
}

function resolveOutDir(child: ConfigFile, base: ConfigFile): string {
  const owner = child.outDir === undefined ? base : child;
  return posix.join(posix.dirname(owner.location), owner.outDir ?? ".");
}

const shared: ConfigFile = { location: "repo/config/base.json", outDir: "out" };
console.log(resolveOutDir({ location: "repo/canal/tsconfig.json" }, shared));
console.log(resolveOutDir({ location: "repo/canal/tsconfig.json", outDir: "out" }, shared));`,
      compilerResult: `No errors.`,
      output: `repo/config/out
repo/canal/out`,
      note: `tsc --showConfig prints paths relative to the current config. An outDir that begins with ../ in that output is the sign that a base brought it in.`
    },
    {
      heading: `2.2 One folder, several configs`,
      level: `intermediate`,
      paragraphs: [
        `A project often needs more than one answer. The editor should see tests and scripts. The build must leave them out. The tests want extra global types. One tsconfig.json cannot say all that.`,
        `The usual arrangement is one wide config and small ones that extend it. The wide one is called tsconfig.json, because this is the name editors look for, and it has noEmit on. A tsconfig.build.json extends it, narrows the files and turns emit back on. You run the second one by name with tsc -p tsconfig.build.json.`
      ],
      analogy: `A theatre has one script, and the lighting crew has its own marked copy of it. Nobody writes a second play for the lamps.`,
      tsconfig: `{
  "extends": "./tsconfig.json",
  "compilerOptions": {
    "noEmit": false,
    "rootDir": "src",
    "outDir": "dist",
    "types": []
  },
  "include": ["src"],
  "exclude": ["src/**/*.spec.ts"]
}`,
      code: `type Purpose = "editor" | "build" | "test";

interface Plan {
  sees: string[];
  emits: boolean;
  globals: string[];
}

const plans: Record<Purpose, Plan> = {
  editor: { sees: ["src", "test", "scripts"], emits: false, globals: ["node"] },
  build: { sees: ["src"], emits: true, globals: [] },
  test: { sees: ["src", "test"], emits: false, globals: ["node"] },
};

for (const [purpose, plan] of Object.entries(plans)) {
  const mode = plan.emits ? "writes files" : "checks only";
  console.log(\`\${purpose}: \${plan.sees.join("+")}, \${mode}, globals: \${plan.globals.join() || "none"}\`);
}`,
      compilerResult: `No errors.`,
      output: `editor: src+test+scripts, checks only, globals: node
build: src, writes files, globals: none
test: src+test, checks only, globals: node`,
      note: `Keep the strict flags in the wide config only. If the build is stricter than the editor, people meet errors after they have pushed.`
    }
  ]
};
