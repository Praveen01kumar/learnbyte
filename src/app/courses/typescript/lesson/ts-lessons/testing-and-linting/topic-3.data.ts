import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `3. Fakes, stubs and mocks with real types`,
  level: `intermediate`,
  paragraphs: [
    `Code that sends mail or asks a server needs a stand-in during tests. A stub returns prepared answers, a fake is a small working version, such as a repository on top of a Map, and a mock records how it was called.`,
    `How hard this is depends on what the code under test demands. If it takes the whole MailClient class with thirty methods, you end up with as unknown as MailClient. Let it demand only what it uses, by an interface with one method or by Pick, and an object literal is a full stand-in that the compiler checks.`,
    `That is the point of typed fakes. If the real method gets another parameter or returns something different, the fake stops compiling. An asserted fake goes on pretending, and the tests describe a world that is gone.`
  ],
  analogy: `For a fire drill you need somebody who plays the injured person. You do not need a hospital. But the actor has to know which leg is supposed to be broken.`,
  wrongCode: `interface Courier {
  book(address: string, grams: number): Promise<string>;
  cancel(code: string): Promise<void>;
  track(code: string): Promise<string[]>;
}

async function ship(courier: Courier, address: string): Promise<string> {
  return \`label \${await courier.book(address, 500)}\`;
}

ship({ book: async () => "T-1" }, "Quay 4");
ship({ book: () => "T-1", cancel: async () => {}, track: async () => [] }, "Quay 4");`,
  compilerError: `index.ts(11,6): error TS2345: Argument of type '{ book: () => Promise<string>; }' is not assignable to parameter of type 'Courier'.
  Type '{ book: () => Promise<string>; }' is missing the following properties from type 'Courier': cancel, track
index.ts(12,20): error TS2322: Type 'string' is not assignable to type 'Promise<string>'.`,
  code: `import { test } from "node:test";
import assert from "node:assert/strict";

interface Courier {
  book(address: string, grams: number): Promise<string>;
  cancel(code: string): Promise<void>;
  track(code: string): Promise<string[]>;
}

async function ship(courier: Pick<Courier, "book">, address: string, grams: number): Promise<string> {
  if (grams > 30_000) return "too heavy, call us";
  return \`label \${await courier.book(address, grams)}\`;
}

test("prints the code of the courier", async () => {
  const courier: Pick<Courier, "book"> = { book: async (address) => \`T-\${address.length}\` };
  assert.equal(await ship(courier, "Quay 4", 500), "label T-6");
});

test("does not book heavy parcels", async () => {
  const courier: Pick<Courier, "book"> = { book: () => assert.fail("must not be called") };
  assert.equal(await ship(courier, "Quay 4", 31_000), "too heavy, call us");
});`,
  compilerResult: `No errors. assert.fail returns never, which fits every return type, so the second stub needs no dummy value.`,
  output: `✔ prints the code of the courier
✔ does not book heavy parcels
ℹ tests 2
ℹ suites 0
ℹ pass 2
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0`,
  note: `A fake may take fewer parameters than the real method. Leave out what you do not use.`,
  mistakes: [
    `Writing as unknown as Courier to get rid of the error. You switched off the only check that keeps the fake honest.`,
    `Mocking your own pure functions. Call them; they are fast and always give the same answer.`
  ],
  edgeCases: [
    `Test the real adapter, too, at least once and against something real, such as a local server. A fake proves only that your code matches your idea of the other side.`
  ],
  subsections: [
    {
      heading: `3.1 Recording calls with mock.fn`,
      level: `intermediate`,
      paragraphs: [
        `mock.fn wraps a function and remembers each call. In TypeScript it keeps the signature: the mock can be passed wherever the original fits, and mock.calls gives you arguments as a typed tuple. Without an implementation, mock.fn() accepts any arguments unchecked, so give it a function with annotations.`,
        `mock.method replaces a method on an existing object. The name is checked against the methods of that object, so a typo is a compile error. Use the mock that hangs on the test context, t.mock: everything it replaced is put back when the test ends.`
      ],
      analogy: `A guest book at the door notes who came and when. It does not change the visit, but you can look it up afterwards, and the next event starts with a new book.`,
      wrongCode: `import { mock, test } from "node:test";

const announce = mock.fn((platform: number, text: string) => {});
announce("3", "Mind the gap");

test("announces", (t) => {
  t.mock.method(console, "lgo");
  const text: string | undefined = announce.mock.calls[0]?.arguments[0];
});`,
      compilerError: `index.ts(4,10): error TS2345: Argument of type 'string' is not assignable to parameter of type 'number'.
index.ts(7,26): error TS2345: Argument of type '"lgo"' is not assignable to parameter of type 'FunctionPropertyNames<Console>'.
index.ts(8,9): error TS2322: Type 'number' is not assignable to type 'string'.`,
      code: `import { test } from "node:test";
import assert from "node:assert/strict";

type Announce = (platform: number, text: string) => void;

function reportDelays(delays: ReadonlyMap<number, number>, announce: Announce): void {
  for (const [platform, minutes] of delays) {
    if (minutes >= 5) announce(platform, \`\${minutes} minutes late\`);
  }
}

test("announces only real delays", (t) => {
  const announce = t.mock.fn((platform: number, text: string) => {});
  reportDelays(new Map([[1, 2], [4, 11]]), announce);

  assert.equal(announce.mock.callCount(), 1);
  const [call] = announce.mock.calls;
  assert.deepEqual(call?.arguments, [4, "11 minutes late"]);
});

test("writes to the console", (t) => {
  const log = t.mock.method(console, "log", () => {});
  reportDelays(new Map([[7, 9]]), console.log);
  assert.deepEqual(log.mock.calls.map((call) => call.arguments), [[7, "9 minutes late"]]);
});`,
      compilerResult: `No errors.`,
      output: `✔ announces only real delays
✔ writes to the console
ℹ tests 2
ℹ suites 0
ℹ pass 2
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0`,
      note: `Check calls only if the call is the result, as with an announcement. If there is a return value or a changed state, assert on that and leave the way there free.`
    },
    {
      heading: `3.2 Time as a parameter`,
      level: `advanced`,
      paragraphs: [
        `A function that calls Date.now() inside cannot be tested on a chosen day. Pass the clock in: a parameter now of type () => number with Date.now as its default. Callers notice nothing, tests supply a fixed time. The same goes for Math.random.`,
        `For setTimeout the test runner has fake timers: t.mock.timers.enable replaces the timer functions, and tick moves the time forward at once. In Node 20 this part is still marked experimental, so use it in tests with an eye on the release notes.`
      ],
      analogy: `To find out whether the alarm clock works, you do not sit next to it until seven. You turn the hands.`,
      wrongCode: `interface Pass {
  validUntil: number;
}

function isValid(pass: Pass, now: () => number = Date.now): boolean {
  return now() <= pass.validUntil;
}

const pass: Pass = { validUntil: 1_000 };
console.log(isValid(pass, 999));
console.log(isValid(pass, () => new Date(0)));`,
      compilerError: `index.ts(10,27): error TS2345: Argument of type 'number' is not assignable to parameter of type '() => number'.
index.ts(11,27): error TS2345: Argument of type '() => Date' is not assignable to parameter of type '() => number'.
  Type 'Date' is not assignable to type 'number'.`,
      code: `import { test } from "node:test";
import assert from "node:assert/strict";

const DAY = 86_400_000;
function daysLeft(expires: Date, now: () => number = Date.now): number {
  return Math.max(0, Math.ceil((expires.getTime() - now()) / DAY));
}

function lockAfter(ms: number, lock: () => void): () => void {
  let timer = setTimeout(lock, ms);
  return () => {
    clearTimeout(timer);
    timer = setTimeout(lock, ms);
  };
}

test("counts a started day", () => {
  const noon = (): number => Date.UTC(2024, 1, 27, 12);
  assert.equal(daysLeft(new Date("2024-03-01T00:00:00Z"), noon), 3);
});

test("activity postpones the lock", (t) => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const lock = t.mock.fn();
  const activity = lockAfter(60_000, lock);
  t.mock.timers.tick(59_000);
  activity();
  t.mock.timers.tick(59_000);
  assert.equal(lock.mock.callCount(), 0);
  t.mock.timers.tick(1_000);
  assert.equal(lock.mock.callCount(), 1);
});`,
      compilerResult: `No errors.`,
      output: `✔ counts a started day
✔ activity postpones the lock
ℹ tests 2
ℹ suites 0
ℹ pass 2
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0`,
      note: `27 February 2024, noon, to 1 March is two and a half days, because 2024 has a 29 February. Fixed dates let you write down such cases once and for all.`
    }
  ]
};
