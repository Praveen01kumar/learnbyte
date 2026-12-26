import { TypeScriptExercise } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptExercise[] = [
  {
    title: `Test a rule with a table`,
    task: `Write luggageFee(kilos), where up to 10 kilos are free, up to 23 cost 25, and anything above costs 60. Test both sides of each limit with a table of typed rows.`,
    hint: `The interesting values are 10, 10.5, 23 and 23.5. Put the number into the name of the test.`,
    solution: `import { test } from "node:test";
import assert from "node:assert/strict";

function luggageFee(kilos: number): 0 | 25 | 60 {
  if (kilos <= 10) return 0;
  return kilos <= 23 ? 25 : 60;
}

const cases = [
  { kilos: 10, fee: 0 },
  { kilos: 10.5, fee: 25 },
  { kilos: 23, fee: 25 },
  { kilos: 23.5, fee: 60 },
] satisfies { kilos: number; fee: ReturnType<typeof luggageFee> }[];

for (const { kilos, fee } of cases) {
  test(\`\${kilos} kg costs \${fee}\`, () => assert.equal(luggageFee(kilos), fee));
}`,
    expectedOutput: `✔ 10 kg costs 0
✔ 10.5 kg costs 25
✔ 23 kg costs 25
✔ 23.5 kg costs 60
ℹ tests 4
ℹ suites 0
ℹ pass 4
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0`
  },
  {
    title: `Replace a cast by a smaller parameter`,
    task: `The function greetMember(api, id) receives a big Api type but calls only api.fetchName. Change its parameter so that a test needs no assertion, then test the normal case and a rejected request, which should give "Hello, guest".`,
    hint: `Use Pick<Api, "fetchName">. A stub that fails can return Promise.reject(new Error("offline")).`,
    solution: `import { test } from "node:test";
import assert from "node:assert/strict";

interface Api {
  fetchName(id: number): Promise<string>;
  fetchAvatar(id: number): Promise<Uint8Array>;
  close(): void;
}

async function greetMember(api: Pick<Api, "fetchName">, id: number): Promise<string> {
  const name = await api.fetchName(id).catch(() => "guest");
  return \`Hello, \${name}\`;
}

test("uses the name", async () => {
  assert.equal(await greetMember({ fetchName: async (id) => \`member \${id}\` }, 12), "Hello, member 12");
});
test("falls back to guest", async () => {
  const offline = { fetchName: () => Promise.reject(new Error("offline")) };
  assert.equal(await greetMember(offline, 12), "Hello, guest");
});`,
    expectedOutput: `✔ uses the name
✔ falls back to guest
ℹ tests 2
ℹ suites 0
ℹ pass 2
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0`
  },
  {
    title: `Pin down a type`,
    task: `Write pluckAll(list, key), which returns the values of one property of all objects. Add two type tests with Equal, one for a string and one for a number property, and one negative test for a key that does not exist.`,
    hint: `The signature is <T, K extends keyof T>(list: readonly T[], key: K): T[K][]. Put the negative test into a function nobody calls.`,
    solution: `type Equal<A, B> = (<T>() => T extends A ? 1 : 2) extends <T>() => T extends B ? 1 : 2 ? true : false;
type Expect<T extends true> = T;

function pluckAll<T, K extends keyof T>(list: readonly T[], key: K): T[K][] {
  return list.map((item) => item[key]);
}

const peaks = [{ peak: "Skarn", metres: 1840 }, { peak: "Rime", metres: 2210 }];
const names = pluckAll(peaks, "peak");
const heights = pluckAll(peaks, "metres");

export type Checks = [Expect<Equal<typeof names, string[]>>, Expect<Equal<typeof heights, number[]>>];
export function mustFail(): void {
  // @ts-expect-error there is no such key
  pluckAll(peaks, "feet");
}

console.log(names, Math.max(...heights));`,
    expectedOutput: `[ 'Skarn', 'Rime' ] 2210`
  },
  {
    title: `A fake with a memory`,
    task: `Define an interface NoteStore with add(text): Promise<number> and all(): Promise<string[]>. Write a working fake on top of an array, and a function importNotes(store, lines) that trims lines, skips empty ones, and returns how many were added. Test the result through all(), without a mock.`,
    hint: `A fake is a class that implements the interface. The number returned by add can be the new length.`,
    solution: `import { test } from "node:test";
import assert from "node:assert/strict";

interface NoteStore {
  add(text: string): Promise<number>;
  all(): Promise<string[]>;
}

class MemoryNotes implements NoteStore {
  private readonly notes: string[] = [];
  async add(text: string): Promise<number> {
    return this.notes.push(text);
  }
  async all(): Promise<string[]> {
    return [...this.notes];
  }
}

async function importNotes(store: NoteStore, lines: readonly string[]): Promise<number> {
  const texts = lines.map((line) => line.trim()).filter((line) => line !== "");
  for (const text of texts) await store.add(text);
  return texts.length;
}

test("skips empty lines and keeps the order", async () => {
  const store = new MemoryNotes();
  assert.equal(await importNotes(store, [" water ferns ", "", "  ", "oil hinge"]), 2);
  assert.deepEqual(await store.all(), ["water ferns", "oil hinge"]);
});`,
    expectedOutput: `✔ skips empty lines and keeps the order
ℹ tests 1
ℹ suites 0
ℹ pass 1
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0`
  }
];
