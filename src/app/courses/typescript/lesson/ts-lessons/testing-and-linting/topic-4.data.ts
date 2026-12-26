import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `4. Failures and async code`,
  level: `intermediate`,
  paragraphs: [
    `Half of a good test suite is about things going wrong. The obvious way to test for an exception is a try/catch with an assertion in the catch block, and it has a hole: if nothing is thrown, the catch block never runs, and the test passes.`,
    `assert.throws closes the hole. It calls the function and fails if there was no exception. The second argument says which one: an error class, a regular expression for the message, or an object with the properties you care about. For promises there is assert.rejects, which returns a promise itself, and you have to await it.`,
    `The types cannot tell you which errors a function throws; TypeScript has no throws clause. So these tests carry more weight than others. They are the only place where the failure of a function is written down and checked.`
  ],
  analogy: `You test a smoke alarm by making smoke. Standing in a clean room and hearing nothing proves only that the room is clean.`,
  wrongCode: `import { test } from "node:test";
import assert from "node:assert/strict";

function parseTempo(text: string): number {
  return Number(text);
}

test("rejects words", () => {
  try {
    parseTempo("allegro");
  } catch (error) {
    assert.ok(error instanceof RangeError);
  }
});`,
  compilerError: `No compiler error. At runtime:
✔ rejects words
ℹ tests 1
ℹ suites 0
ℹ pass 1
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0`,
  code: `import { test } from "node:test";
import assert from "node:assert/strict";

function parseTempo(text: string): number {
  const beats = Number(text);
  if (Number.isNaN(beats)) throw new TypeError(\`"\${text}" is not a number\`);
  if (beats < 20 || beats > 300) throw new RangeError(\`\${beats} is not playable\`);
  return beats;
}

test("rejects words", () => {
  assert.throws(() => parseTempo("allegro"), TypeError);
});

test("names the impossible tempo", () => {
  assert.throws(() => parseTempo("900"), { name: "RangeError", message: /^900 / });
});

test("accepts the limits", () => {
  assert.deepEqual(["20", "300"].map(parseTempo), [20, 300]);
});`,
  compilerResult: `No errors.`,
  output: `✔ rejects words
✔ names the impossible tempo
✔ accepts the limits
ℹ tests 3
ℹ suites 0
ℹ pass 3
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0`,
  note: `Pass a function to assert.throws, not a call. assert.throws(parseTempo("x")) throws before assert has a chance to look.`,
  mistakes: [
    `Asserting the full text of a message. Check the class, a code, or the one value in the message that matters.`,
    `Testing only that something was thrown. A typo inside the function throws a TypeError as well, and the test is happy.`
  ],
  edgeCases: [
    `Tests in one file run one after the other, files run in parallel. Two files that write the same temporary file will disturb each other.`
  ],
  subsections: [
    {
      heading: `4.1 The await that makes a test real`,
      level: `intermediate`,
      paragraphs: [
        `A test function may be async, and the runner waits for the promise it returns. It cannot wait for a promise that you started and forgot. Such a test ends early and is reported as passed. Node 20 prints a note about activity after the end of the test, but the result stays green.`,
        `No compiler flag finds this, because ignoring a value is legal. The lint rule no-floating-promises does, and it is the best single reason to lint test files.`
      ],
      analogy: `You ask a colleague to check whether the stove is off and leave the house before the answer comes. "I have checked" is not quite what happened.`,
      wrongCode: `import { test } from "node:test";
import assert from "node:assert/strict";

async function openVault(code: string): Promise<string> {
  return \`opened with \${code}\`;
}

test("refuses an empty code", () => {
  assert.rejects(openVault(""), RangeError);
});`,
      compilerError: `No compiler error. At runtime:
✔ refuses an empty code
ℹ Error: Test "refuses an empty code" at index.js:6:1 generated asynchronous activity after the test ended. This activity created the error "AssertionError [ERR_ASSERTION]: Missing expected rejection (RangeError)." and would have caused the test to fail, but instead triggered an unhandledRejection event.
ℹ tests 1
ℹ suites 0
ℹ pass 1
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0`,
      code: `import { test } from "node:test";
import assert from "node:assert/strict";

async function openVault(code: string): Promise<string> {
  if (code === "") throw new RangeError("a code is needed");
  return \`opened with \${code}\`;
}

test("refuses an empty code", async () => {
  await assert.rejects(openVault(""), RangeError);
});

test("opens with any other code", async () => {
  await assert.doesNotReject(openVault("demo"));
  assert.equal(await openVault("demo"), "opened with demo");
});`,
      compilerResult: `No errors.`,
      output: `✔ refuses an empty code
✔ opens with any other code
ℹ tests 2
ℹ suites 0
ℹ pass 2
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0`,
      note: `When you write a test for a failure, break the code once on purpose and see it turn red. Then you know that it looks at something.`
    },
    {
      heading: `4.2 Checking the details of an error`,
      level: `advanced`,
      paragraphs: [
        `If your error class carries fields, the test should look at them. An object as second argument compares its listed properties with those of the error. If you need logic, pass a function: it receives the error, makes its own assertions and returns true.`,
        `The parameter of that function is unknown, because anything can be thrown. Narrow it with instanceof first, and the compiler helps you with the fields of your class.`
      ],
      analogy: `A garage that writes "car is broken" on the bill has not said much. "Rear left tyre, 1.1 bar" can be checked, and repaired.`,
      wrongCode: `class SeatTakenError extends Error {
  constructor(readonly row: number, readonly heldBy: string) {
    super(\`row \${row} is taken\`);
  }
}

function check(error: unknown): boolean {
  return error.row === 4 && error instanceof SeatTakenError && error.holder === "choir";
}`,
      compilerError: `index.ts(8,10): error TS18046: 'error' is of type 'unknown'.
index.ts(8,70): error TS2339: Property 'holder' does not exist on type 'SeatTakenError'.`,
      code: `import { test } from "node:test";
import assert from "node:assert/strict";

class SeatTakenError extends Error {
  override readonly name = "SeatTakenError";
  constructor(readonly row: number, readonly heldBy: string) {
    super(\`row \${row} is taken\`);
  }
}

function reserve(row: number, plan: ReadonlyMap<number, string>): string {
  const heldBy = plan.get(row);
  if (heldBy !== undefined) throw new SeatTakenError(row, heldBy);
  return \`row \${row} is yours\`;
}

const plan = new Map([[4, "choir"]]);

test("says who holds the row", () => {
  assert.throws(() => reserve(4, plan), { name: "SeatTakenError", row: 4, heldBy: "choir" });
  assert.throws(() => reserve(4, plan), (error: unknown) => {
    assert.ok(error instanceof SeatTakenError);
    assert.match(error.heldBy, /^ch/);
    return true;
  });
});`,
      compilerResult: `No errors.`,
      output: `✔ says who holds the row
ℹ tests 1
ℹ suites 0
ℹ pass 1
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0`,
      note: `Forget return true, and assert.throws treats the check as failed, although all your assertions were fine.`
    }
  ]
};
