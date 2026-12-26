import { TypeScriptMiniProject } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptMiniProject = {
  title: `A checker for tsconfig files`,
  description: [
    `You have seen a dozen ways in which a config can be legal and still wrong. This program looks for them. It takes a small set of config files as objects, resolves extends the way tsc does, and prints warnings: strict switched off by a base, an outDir that points into another folder, dependent flags without the flag they need, and a hand-made exclude that forgets the output folder.`,
    `Add a rule of your own afterwards. A good candidate is a config with references that is not composite and that others refer to.`
  ],
  code: `import { posix } from "node:path";

interface CompilerOptions {
  strict?: boolean;
  strictNullChecks?: boolean;
  exactOptionalPropertyTypes?: boolean;
  declaration?: boolean;
  emitDeclarationOnly?: boolean;
  outDir?: string;
}

interface ConfigFile {
  extends?: string[];
  compilerOptions?: CompilerOptions;
  exclude?: string[];
}

interface Resolved {
  options: CompilerOptions;
  origin: Map<string, string>;
  exclude?: string[];
}

type Rule = (path: string, config: Resolved) => string | undefined;
const files = new Map<string, ConfigFile>([
  ["config/base.json", { compilerOptions: { strict: true, outDir: "out" } }],
  ["config/loose.json", { compilerOptions: { strict: false } }],
  ["ferry/tsconfig.json", {
    extends: ["../config/base.json", "../config/loose.json"],
    compilerOptions: { exactOptionalPropertyTypes: true },
  }],
  ["dock/tsconfig.json", {
    extends: ["../config/base.json"],
    compilerOptions: { outDir: "dist", emitDeclarationOnly: true },
    exclude: ["fixtures"],
  }],
]);

function resolve(path: string): Resolved {
  const file = files.get(path);
  if (file === undefined) throw new Error(\`No config at \${path}\`);
  const folder = posix.dirname(path);
  const result: Resolved = { options: {}, origin: new Map() };
  for (const parent of file.extends ?? []) {
    const base = resolve(posix.join(folder, parent));
    Object.assign(result.options, base.options);
    base.origin.forEach((source, option) => result.origin.set(option, source));
    result.exclude = base.exclude ?? result.exclude;
  }
  const own = { ...file.compilerOptions };
  if (own.outDir !== undefined) own.outDir = posix.join(folder, own.outDir);
  Object.assign(result.options, own);
  Object.keys(own).forEach((option) => result.origin.set(option, path));
  result.exclude = file.exclude ?? result.exclude;
  return result;
}

const rules: Rule[] = [
  (_, { options, origin }) =>
    options.strict ? undefined : \`strict is off, set in \${origin.get("strict") ?? "no file"}\`,
  (path, { options }) =>
    options.outDir?.startsWith(posix.dirname(path) + "/") === false
      ? \`output goes to \${options.outDir}\` : undefined,
  (_, { options }) =>
    options.exactOptionalPropertyTypes && !(options.strictNullChecks ?? options.strict)
      ? "exactOptionalPropertyTypes needs strictNullChecks" : undefined,
  (_, { options }) =>
    options.emitDeclarationOnly && !options.declaration
      ? "emitDeclarationOnly needs declaration" : undefined,
  (_, { exclude, options }) =>
    exclude && options.outDir && !exclude.includes(posix.basename(options.outDir))
      ? "own exclude list does not cover the output folder" : undefined,
];

for (const path of ["ferry/tsconfig.json", "dock/tsconfig.json"]) {
  const config = resolve(path);
  console.log(path);
  rules.map((rule) => rule(path, config)).filter(Boolean).forEach((text) => console.log("  - " + text));
}`,
  compilerResult: `No errors.`,
  output: `ferry/tsconfig.json
  - strict is off, set in config/loose.json
  - output goes to config/out
  - exactOptionalPropertyTypes needs strictNullChecks
dock/tsconfig.json
  - emitDeclarationOnly needs declaration
  - own exclude list does not cover the output folder`
};
