import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `3. Reading and writing files`,
  level: `intermediate`,
  paragraphs: [
    `node:fs exists in three flavours: callbacks, synchronous functions with Sync at the end, and promises in node:fs/promises. For a service take the promises. The synchronous ones block every other request while the disk works, and are fine in a build script or during start-up.`,
    `The signature of readFile rewards a closer look. Its return type depends on the second argument. Give it an encoding such as "utf8" and you get a string. Leave the encoding out and you get a Buffer, the raw bytes. The declarations express that with overloads, so the compiler notices when you mix them up.`,
    `What it cannot notice is the content. JSON.parse returns any, whatever the file contains, so treat a file as untrusted input like everything else that comes from outside.`
  ],
  analogy: `Order a book in the shop and you may take it home or have it read to you. Same book, but only one of the two fits in a rucksack.`,
  wrongCode: `import { readFile } from "node:fs/promises";

const programme: string = await readFile("programme.txt");
console.log(programme.trim());`,
  compilerError: `index.ts(3,7): error TS2322: Type 'Buffer' is not assignable to type 'string'.`,
  code: `import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

const folder = await mkdtemp(join(tmpdir(), "dome-"));
const file = join(folder, "programme.txt");

try {
  await writeFile(file, "20:00 Orion\\n21:30 Süd-Milchstraße\\n", "utf8");
  const text = await readFile(file, "utf8");
  const bytes = await readFile(file);
  console.log(text.trimEnd().split("\\n"));
  console.log(text.length, "characters,", bytes.length, "bytes");
} finally {
  await rm(folder, { recursive: true });
}`,
  compilerResult: `No errors.`,
  output: `[ '20:00 Orion', '21:30 Süd-Milchstraße' ]
34 characters, 36 bytes`,
  note: `The two numbers differ because ü and ß take two bytes each in UTF-8. Never use a string length as a file size.`,
  mistakes: [
    `Forgetting the encoding and then fighting the Buffer with toString() in six places.`,
    `Checking with access or existsSync whether a file is there and opening it afterwards. It can vanish in between. Open it and handle the error.`
  ],
  edgeCases: [
    `readFile loads the entire file into memory. For anything that can grow to hundreds of megabytes, use a stream.`
  ],
  subsections: [
    {
      heading: `3.1 Telling a missing file from a broken disk`,
      level: `intermediate`,
      paragraphs: [
        `A failed file operation rejects with an Error that carries more: code, errno, syscall, path. In a catch block you have unknown, though, and even after instanceof Error the property code is not there for the compiler.`,
        `The declarations name the extended shape NodeJS.ErrnoException. Write one small predicate that tests for it and use it everywhere. The interesting codes are few: ENOENT for "does not exist", EACCES and EPERM for "not allowed", EEXIST for "already there".`,
        `Handle the code you expect and throw the rest again. A missing file might mean "use the defaults". A permission problem never does, and swallowing it produces a program that forgets settings without telling anyone.`
      ],
      analogy: `"The shop is closed" and "I could not find the street" both mean no bread. Only in the first case is it sensible to come back tomorrow.`,
      wrongCode: `import { readFile } from "node:fs/promises";

try {
  await readFile("notes.txt", "utf8");
} catch (error) {
  if (error instanceof Error && error.code === "ENOENT") console.log("no notes yet");
}`,
      compilerError: `index.ts(6,39): error TS2339: Property 'code' does not exist on type 'Error'.`,
      code: `import { readFile } from "node:fs/promises";

function isNodeError(error: unknown): error is NodeJS.ErrnoException {
  return error instanceof Error && "code" in error;
}

async function readOr(path: string, fallback: string): Promise<string> {
  try {
    return await readFile(path, "utf8");
  } catch (error) {
    if (isNodeError(error) && error.code === "ENOENT") return fallback;
    throw error;
  }
}

console.log(await readOr("no-such-notes.txt", "(no notes yet)"));
try {
  await readOr(".", "(no notes yet)");
} catch (error) {
  console.log(isNodeError(error) ? error.code : "something else");
}`,
      compilerResult: `No errors.`,
      output: `(no notes yet)
EISDIR`,
      note: `return await matters here. Without await the promise leaves the try block before it rejects, and the catch never sees the error.`
    },
    {
      heading: `3.2 Listing a folder with typed entries`,
      level: `intermediate`,
      paragraphs: [
        `readdir has overloads as well. Called plainly it gives you names. With withFileTypes set to true it gives Dirent objects, which know whether they are a file or a directory and save you one stat call per entry.`,
        `The order of the entries is not guaranteed by Node, so sort them if anybody will compare the result. And build paths with join instead of pasting a slash between strings. Windows usually forgives you a forward slash, but a path that you compare with another path will not match.`
      ],
      analogy: `A phone book lists names only. The version with little symbols for "shop" and "private" saves you from ringing each number to find out.`,
      wrongCode: `import { readdir } from "node:fs/promises";

const entries = await readdir(".");
console.log(entries.filter((entry) => entry.isDirectory()));`,
      compilerError: `index.ts(4,45): error TS2339: Property 'isDirectory' does not exist on type 'string'.`,
      code: `import { mkdir, mkdtemp, readdir, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

const archive = await mkdtemp(join(tmpdir(), "slides-"));
try {
  await mkdir(join(archive, "nebulae"));
  await writeFile(join(archive, "moon.svg"), "<svg/>");
  await writeFile(join(archive, "index.md"), "# Slides");

  const entries = await readdir(archive, { withFileTypes: true });
  const lines = entries
    .map((entry) => (entry.isDirectory() ? \`[\${entry.name}]\` : entry.name))
    .sort();
  console.log(lines.join("  "));
} finally {
  await rm(archive, { recursive: true });
}`,
      compilerResult: `No errors.`,
      output: `[nebulae]  index.md  moon.svg`,
      note: `readdir also takes recursive: true since Node 18.17 and 20.1, which replaces most hand-written folder walkers.`
    }
  ]
};
