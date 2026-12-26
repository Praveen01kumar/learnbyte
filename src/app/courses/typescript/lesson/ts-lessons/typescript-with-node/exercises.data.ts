import { TypeScriptExercise } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptExercise[] = [
  {
    title: `Refuse an old runtime`,
    task: `Write supports(version, minimum) for versions such as "20.11.0" and compare major and minor. Print the result for "18.20.4", "20.6.1" and "22.1.0" against a minimum of "20.6.0", ignoring the patch number.`,
    hint: `Comparing the strings fails for "9" and "10". Split and convert to numbers first.`,
    solution: `function majorMinor(version: string): [number, number] {
  const [major = "0", minor = "0"] = version.split(".");
  return [Number(major), Number(minor)];
}

function supports(version: string, minimum: string): boolean {
  const [major, minor] = majorMinor(version);
  const [needMajor, needMinor] = majorMinor(minimum);
  return major > needMajor || (major === needMajor && minor >= needMinor);
}

for (const version of ["18.20.4", "20.6.1", "22.1.0"]) {
  console.log(version, supports(version, "20.6.0"));
}`,
    expectedOutput: `18.20.4 false
20.6.1 true
22.1.0 true`
  },
  {
    title: `Read a duration setting`,
    task: `Settings like CACHE_FOR arrive as "45s", "10m" or "2h". Write toSeconds(text) that returns a number of seconds and throws a helpful error for anything else. Derive the type of the unit letters from a constant table.`,
    hint: `A table { s: 1, m: 60, h: 3600 } plus a regular expression with two groups is all you need. Check the unit with Object.hasOwn or a guard.`,
    solution: `const unitSeconds = { s: 1, m: 60, h: 3600 } as const;
type Unit = keyof typeof unitSeconds;

function isUnit(text: string | undefined): text is Unit {
  return text !== undefined && Object.hasOwn(unitSeconds, text);
}

function toSeconds(text: string): number {
  const [, amount, unit] = /^(\\d+)([a-z])$/.exec(text) ?? [];
  if (!isUnit(unit)) throw new Error(\`CACHE_FOR must look like 45s, 10m or 2h, got "\${text}"\`);
  return Number(amount) * unitSeconds[unit];
}

console.log(toSeconds("45s"), toSeconds("10m"), toSeconds("2h"));
try {
  toSeconds("3 days");
} catch (error) {
  console.log(error instanceof Error ? error.message : error);
}`,
    expectedOutput: `45 600 7200
CACHE_FOR must look like 45s, 10m or 2h, got "3 days"`
  },
  {
    title: `Count words in a stream`,
    task: `Write countWords(input: Readable) that returns the number of words without collecting the whole text. Words may be cut in two between pieces. Test it with the pieces "the no", "rthern cr" and "own".`,
    hint: `Remember whether the last character of the previous piece belonged to a word, and count only the beginnings of words.`,
    solution: `import { Readable } from "node:stream";

async function countWords(input: Readable): Promise<number> {
  let words = 0;
  let insideWord = false;
  for await (const chunk of input) {
    const piece: string = chunk;
    for (const character of piece) {
      const isLetter = /\\S/.test(character);
      if (isLetter && !insideWord) words += 1;
      insideWord = isLetter;
    }
  }
  return words;
}

console.log(await countWords(Readable.from(["the no", "rthern cr", "own"])));
console.log(await countWords(Readable.from(["  "])));`,
    expectedOutput: `3
0`
  },
  {
    title: `Close things in reverse order`,
    task: `Write a class ClosingList with add(name, close) and closeAll(). Close in reverse order of adding, continue when one step fails, and return the names of the failed steps. Set process.exitCode only in the caller, never in the class.`,
    hint: `Await each step inside its own try block. Iterate over a reversed copy of the list.`,
    solution: `class ClosingList {
  readonly #steps: { name: string; close: () => Promise<void> }[] = [];

  add(name: string, close: () => Promise<void>): void {
    this.#steps.push({ name, close });
  }
  async closeAll(): Promise<string[]> {
    const failed: string[] = [];
    for (const { name, close } of [...this.#steps].reverse()) {
      try {
        await close();
        console.log("closed", name);
      } catch {
        failed.push(name);
      }
    }
    return failed;
  }
}

const closing = new ClosingList();
closing.add("star catalogue", async () => {});
closing.add("motor", async () => {
  throw new Error("stuck");
});
closing.add("server", async () => {});
console.log("failed:", await closing.closeAll());`,
    expectedOutput: `closed server
closed star catalogue
failed: [ 'motor' ]`
  }
];
