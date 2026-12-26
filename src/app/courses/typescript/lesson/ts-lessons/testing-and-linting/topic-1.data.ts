import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `1. A first test file for typed code`,
  level: `beginner`,
  paragraphs: [
    `A test file is an ordinary module. It imports the function, calls it, and compares the result. With node:test you need no framework and no global names: test comes from node:test, assert from node:assert/strict. The types for both are in @types/node.`,
    `The compiler checks the test file like any other. This saves you a whole class of tests. You never have to write "throws if the argument is a string" for a parameter typed as number, unless the function is called from untyped code. Test behaviour that a type cannot express: limits, rounding, order, special days.`,
    `Node 20 cannot run TypeScript directly, so the usual path is to compile first and then run node --test on the output. The runner finds files such as fee.test.js by their name, runs each in a process of its own, and ends with exit code 1 if anything failed. A CI server needs nothing more than that code.`
  ],
  analogy: `A spell checker tells you that every word in the invitation exists. Only a person who knows the plan notices that it says Tuesday instead of Thursday.`,
  shell: `npm install --save-dev typescript @types/node
npx tsc
node --test`,
  wrongCode: `import { test } from "node:test";
import assert from "node:assert/strict";

function parkingFee(minutes: number, sunday: boolean): number {
  return sunday ? 0 : Math.ceil(minutes / 30) * 2;
}

test("charges per started half hour", () => {
  assert.equal(parkingFee("45", false), 4);
  assert.equal(parkingFee(45), 4);
});`,
  compilerError: `index.ts(9,27): error TS2345: Argument of type 'string' is not assignable to parameter of type 'number'.
index.ts(10,16): error TS2554: Expected 2 arguments, but got 1.`,
  code: `import { test } from "node:test";
import assert from "node:assert/strict";

function parkingFee(minutes: number, sunday: boolean): number {
  return sunday ? 0 : Math.ceil(minutes / 30) * 2;
}

test("charges per started half hour", () => {
  assert.equal(parkingFee(30, false), 2);
  assert.equal(parkingFee(31, false), 4);
});

test("is free on Sundays", () => {
  assert.equal(parkingFee(300, true), 0);
});`,
  compilerResult: `No errors.`,
  output: `✔ charges per started half hour
✔ is free on Sundays
ℹ tests 2
ℹ suites 0
ℹ pass 2
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0`,
  note: `Name a test after the rule it protects, not after the function. "is free on Sundays" tells you what broke; "parkingFee works 2" does not.`,
  mistakes: [
    `Testing that types are respected inside typed code. The compiler has already refused such a call.`,
    `Leaving test files out of the tsconfig, so that nobody checks them. They then keep calling functions with arguments that were removed months ago.`
  ],
  edgeCases: [
    `Exclude test files from the published build with a second tsconfig that extends the first, not by leaving them unchecked.`
  ],
  subsections: [
    {
      heading: `1.1 Table tests with typed rows`,
      level: `beginner`,
      paragraphs: [
        `When a rule has several cases, write the cases as data. One array holds rows of input and expected output, one loop turns each row into a test. A new case is one line, and the report names the row that failed.`,
        `Typing the rows pays off. With satisfies (TypeScript 4.9) the array is checked against a row type, so a misspelled property or an impossible input is an error, and the literal values are still known. If the input is a union, you can go one step further and use a Record with the union as its key: then the compiler insists that there is a case for each member.`
      ],
      analogy: `A swim teacher has a list: name, distance, passed or not. Nobody writes a new page of rules for each child, but the list has the same columns for all of them.`,
      wrongCode: `import { test } from "node:test";
import assert from "node:assert/strict";

type Surface = "ice" | "wood" | "asphalt";
const grip = (surface: Surface): number => ({ ice: 1, wood: 6, asphalt: 9 })[surface];

const expected: Record<Surface, number> = { ice: 1, wood: 6 };

for (const [surface, value] of Object.entries(expected)) {
  test(surface, () => assert.equal(grip(surface as Surface), value));
}`,
      compilerError: `index.ts(7,7): error TS2741: Property 'asphalt' is missing in type '{ ice: number; wood: number; }' but required in type 'Record<Surface, number>'.`,
      code: `import { describe, test } from "node:test";
import assert from "node:assert/strict";

function frameScore(first: number, second: number): number | "spare" | "strike" {
  if (first === 10) return "strike";
  return first + second === 10 ? "spare" : first + second;
}

interface Row {
  rolls: [first: number, second: number];
  score: ReturnType<typeof frameScore>;
}

const rows = [
  { rolls: [3, 4], score: 7 },
  { rolls: [10, 0], score: "strike" },
  { rolls: [0, 10], score: "spare" },
] satisfies Row[];

describe("bowling frame", () => {
  for (const { rolls, score } of rows) {
    test(\`\${rolls.join(" + ")} gives \${score}\`, () => {
      assert.equal(frameScore(...rolls), score);
    });
  }
});`,
      compilerResult: `No errors.`,
      output: `▶ bowling frame
  ✔ 3 + 4 gives 7
  ✔ 10 + 0 gives strike
  ✔ 0 + 10 gives spare
✔ bowling frame
ℹ tests 3
ℹ suites 1
ℹ pass 3
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0`,
      note: `Do not calculate the expected value in the loop with the same formula as the code. Then both are wrong in the same way and the test stays green.`
    },
    {
      heading: `1.2 What an assertion teaches the compiler`,
      level: `intermediate`,
      paragraphs: [
        `The assertion functions in @types/node are more than checks. assert.ok(value) is declared as asserts value, so everything after it is narrowed, as if you had written an if with a throw. In strict mode, assert.equal(actual, expected) narrows as well: afterwards actual has the type of expected.`,
        `Usually this is a gift. You assert that a lookup found something, and go on without a question mark. It can also trip you up. Compare bridge.state with "raised", call a method that changes it, and compare it with "lowered". The compiler does not know that the method changed the property, combines both facts, and ends up with never. Read the property into a fresh variable, or ask through a small function.`
      ],
      analogy: `Once you have seen the passport, you stop asking for the name. But if the person at the desk changes while you look down, you had better look again.`,
      wrongCode: `import assert from "node:assert/strict";

class Drawbridge {
  state: "raised" | "lowered" = "raised";
  lower(): void {
    this.state = "lowered";
  }
}

const bridge = new Drawbridge();
assert.equal(bridge.state, "raised");
bridge.lower();
assert.equal(bridge.state, "lowered");
console.log(bridge.state.toUpperCase());`,
      compilerError: `index.ts(14,26): error TS2339: Property 'toUpperCase' does not exist on type 'never'.`,
      code: `import { test } from "node:test";
import assert from "node:assert/strict";

class Drawbridge {
  private state: "raised" | "lowered" = "raised";
  lower(): void {
    this.state = "lowered";
  }
  read(): "raised" | "lowered" {
    return this.state;
  }
}

test("lowering changes the state", () => {
  const bridge = new Drawbridge();
  assert.equal(bridge.read(), "raised");
  bridge.lower();
  assert.equal(bridge.read(), "lowered");
});

test("the longest queue is found", () => {
  const queues = new Map([["east", 4], ["west", 9]]);
  const west = queues.get("west");
  assert.ok(west !== undefined, "west has a queue");
  assert.equal(west * 2, 18);
});`,
      compilerResult: `No errors.`,
      output: `✔ lowering changes the state
✔ the longest queue is found
ℹ tests 2
ℹ suites 0
ℹ pass 2
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0`,
      note: `Import from node:assert/strict. In plain node:assert, equal compares with ==, and assert.equal(5, "5") passes.`
    }
  ]
};
