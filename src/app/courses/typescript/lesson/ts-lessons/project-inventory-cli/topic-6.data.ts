import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `6. Testing the tool from the inside out`,
  level: `advanced`,
  paragraphs: [
    `The order of construction pays off now. The rules can be tested with plain calls. The commands need a storage and an output, and both are small interfaces, so a test passes an object that remembers things in memory. Only a handful of tests has to start a real process.`,
    `Node 20 includes a test runner, node:test, with node:assert/strict for comparisons. Name the files like stock.test.ts, compile the project and run node --test dist. How to organise larger suites, type fakes and test types is the subject of Testing and linting typed code.`,
    `Make the entry function take everything it needs: the arguments, the store, the output. It returns the exit code instead of setting it. The real entry file then has three lines and contains nothing worth testing.`
  ],
  analogy: `A pilot practises an engine failure in the simulator. The instruments are the same and so are the decisions, and nobody has to land in a field.`,
  wrongCode: `interface Store {
  load: () => Promise<Map<string, number>>;
  save: (counts: Map<string, number>) => Promise<void>;
}

const memory: Store = {
  load: async () => ({ "ink-red": 4 }),
  save: async () => {},
};`,
  compilerError: `index.ts(7,21): error TS2322: Type 'Promise<{ "ink-red": number; }>' is not assignable to type 'Promise<Map<string, number>>'.
  Type '{ "ink-red": number; }' is missing the following properties from type 'Map<string, number>': clear, delete, forEach, get, and 8 more.`,
  code: `import assert from "node:assert/strict";
import { test } from "node:test";

interface Store {
  load: () => Promise<Map<string, number>>;
  save: (counts: Map<string, number>) => Promise<void>;
}

async function main(args: readonly string[], store: Store, print: (line: string) => void): Promise<0 | 1> {
  const [code = "", amount = "0"] = args;
  const counts = await store.load();
  const left = (counts.get(code) ?? 0) - Number(amount);
  if (left < 0) {
    print("too few");
    return 1;
  }
  await store.save(counts.set(code, left));
  print(\`\${left} left\`);
  return 0;
}

function memoryStore(start: Record<string, number>) {
  const saved: Map<string, number>[] = [];
  const store: Store = {
    load: async () => new Map(Object.entries(start)),
    save: async (counts) => void saved.push(counts),
  };
  return { store, saved };
}

test("taking less than there is saves the rest", async () => {
  const { store, saved } = memoryStore({ "ink-red": 4 });
  const lines: string[] = [];
  assert.equal(await main(["ink-red", "3"], store, (line) => lines.push(line)), 0);
  assert.equal(saved[0].get("ink-red"), 1);
  assert.deepEqual(lines, ["1 left"]);
});

test("taking too much saves nothing", async () => {
  const { store, saved } = memoryStore({ "ink-red": 4 });
  assert.equal(await main(["ink-red", "9"], store, () => {}), 1);
  assert.equal(saved.length, 0);
});`,
  compilerResult: `No errors.`,
  output: `✔ taking less than there is saves the rest
✔ taking too much saves nothing
ℹ tests 2
ℹ suites 0
ℹ pass 2
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0`,
  note: `The second test is the more valuable one. That nothing was saved is easy to break and hard to notice by hand.`,
  mistakes: [
    `Replacing console.log globally in a test. Tests that run side by side then steal each other's lines. Pass the output in.`,
    `Comparing the whole help text letter by letter. Test that each command name occurs in it, and wording can be improved without red tests.`
  ],
  edgeCases: [
    `main must not call process.exit. In a test it would end the runner in the middle of the suite.`
  ],
  subsections: [
    {
      heading: `6.1 Real files in a folder of their own`,
      level: `intermediate`,
      paragraphs: [
        `A few tests should touch the disk, because encoding, missing files and rename are precisely what a memory store cannot show. Give each test a fresh folder from mkdtemp and remove it afterwards. t.after registers the removal right where the folder is created, and it runs even if an assertion fails.`,
        `Then tests can run in any order and next to each other, and your real stock file is never in danger.`
      ],
      analogy: `A cookery course gives each pair its own hob. With one pan for all, the salt of the neighbour ends up in your sauce.`,
      wrongCode: `import { test } from "node:test";

test("saves the stock", async (t) => {
  t.afterAll(() => console.log("clean up"));
});`,
      compilerError: `index.ts(4,5): error TS2339: Property 'afterAll' does not exist on type 'TestContext'.`,
      code: `import assert from "node:assert/strict";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";

interface Cleaner {
  after: (clean: () => Promise<void>) => void;
}

async function tempFile(t: Cleaner, name: string): Promise<string> {
  const folder = await mkdtemp(join(tmpdir(), "stock-test-"));
  t.after(() => rm(folder, { recursive: true }));
  return join(folder, name);
}

test("umlauts survive the round trip", async (t) => {
  const file = await tempFile(t, "stock.json");
  await writeFile(file, JSON.stringify({ name: "Büttenpapier" }), "utf8");
  assert.match(await readFile(file, "utf8"), /Büttenpapier/);
});

test("a missing file is reported as ENOENT", async (t) => {
  const file = await tempFile(t, "stock.json");
  await assert.rejects(readFile(file, "utf8"), { code: "ENOENT" });
});`,
      compilerResult: `No errors.`,
      output: `✔ umlauts survive the round trip
✔ a missing file is reported as ENOENT
ℹ tests 2
ℹ suites 0
ℹ pass 2
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0`,
      note: `The helper asks only for the one method it needs, and the test context fits structurally. Write it once and use it in every file test. Forgotten clean-up is the reason why temp folders fill up on build servers.`
    },
    {
      heading: `6.2 One test through the front door`,
      level: `advanced`,
      paragraphs: [
        `Finally check that the pieces are connected: that the entry file reads the arguments, writes to the right channel and sets the code. Start the compiled file as a child with spawnSync and look at stdout, stderr and status. Use process.execPath, so that the child runs on the same Node version.`,
        `Such a test takes far longer than a function call, as a new Node starts each time. Two or three are enough, one for success and one per kind of failure.`
      ],
      analogy: `Before opening night there is one full dress rehearsal with lights and curtain. The single scenes were practised in a room without either.`,
      wrongCode: `import { spawnSync } from "node:child_process";

const run = spawnSync(process.execPath, ["entry.js", "ink"], { encoding: "utf8" });
if (run.status > 0) console.log(run.stderr);`,
      compilerError: `index.ts(4,5): error TS18047: 'run.status' is possibly 'null'.`,
      code: `// file: entry.ts
const [code] = process.argv.slice(2);
if (code === undefined) {
  console.error("usage: label <code>");
  process.exitCode = 2;
} else {
  console.log(\`[ \${code.toUpperCase()} ]\`);
}
// file: index.ts
import { spawnSync } from "node:child_process";

function label(...args: string[]) {
  const { status, stdout, stderr } = spawnSync(process.execPath, ["entry.js", ...args], { encoding: "utf8" });
  return { status, stdout: stdout.trim(), stderr: stderr.trim() };
}

console.log(label("ink-red"));
console.log(label());`,
      compilerResult: `No errors.`,
      output: `{ status: 0, stdout: '[ INK-RED ]', stderr: '' }
{ status: 2, stdout: '', stderr: 'usage: label <code>' }`,
      note: `status is number | null. It is null when a signal ended the child, so compare with === and avoid the greater-than sign.`
    }
  ]
};
