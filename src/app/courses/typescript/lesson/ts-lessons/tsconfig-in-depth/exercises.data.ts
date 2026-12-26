import { TypeScriptExercise } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptExercise[] = [
  {
    title: `The winner among neighbours`,
    task: `When allowJs is on and boat.ts, boat.tsx and boat.js share a folder, an include pattern picks only boat.ts. Without the .ts file it picks boat.tsx, and boat.js is taken only if it is alone. Write pickInputs(files) which returns one file for each base name according to this order, and print the result for a list of six files.`,
    hint: `Strip the extension to get the base name, then compare the positions of the extensions in a priority list.`,
    solution: `const priority = [".ts", ".tsx", ".js"];

function split(file: string): [base: string, extension: string] {
  const dot = file.lastIndexOf(".");
  return [file.slice(0, dot), file.slice(dot)];
}

function pickInputs(files: string[]): string[] {
  const best = new Map<string, string>();
  for (const file of files) {
    const [base, extension] = split(file);
    const current = best.get(base);
    if (current === undefined || priority.indexOf(extension) < priority.indexOf(current)) {
      best.set(base, extension);
    }
  }
  return [...best].map(([base, extension]) => base + extension);
}

console.log(pickInputs(["boat.js", "boat.tsx", "boat.ts", "oar.js", "oar.tsx", "pin.js"]));`,
    expectedOutput: `[ 'boat.ts', 'oar.tsx', 'pin.js' ]`
  },
  {
    title: `Is this flag on?`,
    task: `Write isOn(flag, options) for the members of the strict family. A flag that is set explicitly wins, otherwise the value of strict counts, and without either the answer is false. Print the state of three flags for strict: true with strictNullChecks: false.`,
    hint: `The ?? operator treats false as a value and only undefined as missing. That is exactly the rule you need, twice.`,
    solution: `type StrictFlag = "noImplicitAny" | "strictNullChecks" | "strictFunctionTypes";
type StrictOptions = Partial<Record<StrictFlag | "strict", boolean>>;

function isOn(flag: StrictFlag, options: StrictOptions): boolean {
  return options[flag] ?? options.strict ?? false;
}

const options: StrictOptions = { strict: true, strictNullChecks: false };
const flags: StrictFlag[] = ["noImplicitAny", "strictNullChecks", "strictFunctionTypes"];
for (const flag of flags) {
  console.log(flag, isOn(flag, options));
}
console.log("empty config:", isOn("noImplicitAny", {}));`,
    expectedOutput: `noImplicitAny true
strictNullChecks false
strictFunctionTypes true
empty config: false`
  },
  {
    title: `Who has to be rebuilt?`,
    task: `Write affected(changed, references), where references maps each project to the ones it refers to. Return all projects that depend on the changed one, directly or through others. Assume that every rebuild changes the declarations. Print the result for a change in a shared project.`,
    hint: `Go through the projects repeatedly and add each one that refers to something already in the set. Stop when a round adds nothing.`,
    solution: `function affected(changed: string, references: Record<string, string[]>): string[] {
  const dirty = new Set([changed]);
  let size = 0;
  while (size !== dirty.size) {
    size = dirty.size;
    for (const [project, needs] of Object.entries(references)) {
      if (needs.some((need) => dirty.has(need))) dirty.add(project);
    }
  }
  dirty.delete(changed);
  return [...dirty].sort();
}

const references = {
  web: ["ui", "tickets"],
  ui: ["theme"],
  tickets: ["money"],
  reports: ["money"],
  theme: [],
  money: [],
};
console.log(affected("money", references));
console.log(affected("theme", references));`,
    expectedOutput: `[ 'reports', 'tickets', 'web' ]
[ 'ui', 'web' ]`
  }
];
