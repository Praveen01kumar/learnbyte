import { TypeScriptMiniProject } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptMiniProject = {
  title: `A settings reader for a command line tool`,
  description: [
    `Settings for a small backup tool come from three sources: numbers and booleans typed in code, strings from the command line, and parsed JSON. The reader accepts them all as unknown and turns them into typed values, or explains in one line what was wrong.`,
    `Each reader function starts with the ideal kind and then deals with the textual form. Notice that kindName adds the two answers typeof does not have, null and array, because error messages with "object" in them help nobody.`
  ],
  code: `type Reader<Value> = (raw: unknown, name: string) => Value;

function kindName(raw: unknown): string {
  if (raw === null) {
    return "null";
  }
  return Array.isArray(raw) ? "array" : typeof raw;
}

function reject(name: string, wanted: string, raw: unknown): never {
  throw new Error(\`\${name} must be \${wanted}, got \${kindName(raw)}\`);
}

const readCount: Reader<number> = (raw, name) => {
  const value = typeof raw === "string" && raw.trim() !== "" ? Number(raw) : raw;
  if (typeof value === "number" && Number.isInteger(value) && value >= 0) {
    return value;
  }
  return reject(name, "a whole number", raw);
};

const readSwitch: Reader<boolean> = (raw, name) => {
  switch (typeof raw) {
    case "boolean":
      return raw;
    case "string":
      if (raw === "on" || raw === "off") {
        return raw === "on";
      }
      return reject(name, "on or off", raw);
    default:
      return reject(name, "on or off", raw);
  }
};

const readFolders: Reader<string[]> = (raw, name) => {
  if (typeof raw === "string") {
    return raw.split(",").map((folder) => folder.trim());
  }
  if (Array.isArray(raw) && raw.every((entry): entry is string => typeof entry === "string")) {
    return raw;
  }
  return reject(name, "a list of folders", raw);
};

function describe(raw: Record<string, unknown>): string {
  try {
    const keep = readCount(raw.keep, "keep");
    const compress = readSwitch(raw.compress, "compress");
    const folders = readFolders(raw.folders, "folders");
    return \`keep \${keep}, \${compress ? "compressed" : "plain"}, \${folders.join(" + ")}\`;
  } catch (problem) {
    return problem instanceof Error ? \`error: \${problem.message}\` : "error";
  }
}

console.log(describe({ keep: 7, compress: true, folders: ["docs", "photos"] }));
console.log(describe({ keep: "3", compress: "off", folders: "music, notes" }));
console.log(describe({ keep: "many", compress: "on", folders: [] }));
console.log(describe({ keep: 1, compress: null, folders: [] }));
console.log(describe({ keep: 1, compress: "on", folders: ["docs", 5] }));`,
  compilerResult: `No errors.`,
  output: `keep 7, compressed, docs + photos
keep 3, plain, music + notes
error: keep must be a whole number, got string
error: compress must be on or off, got null
error: folders must be a list of folders, got array`
};
