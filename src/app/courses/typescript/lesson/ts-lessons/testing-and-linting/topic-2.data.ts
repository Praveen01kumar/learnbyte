import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `2. Fixtures that stay valid when the model changes`,
  level: `intermediate`,
  paragraphs: [
    `Test data goes stale. A fixture written as JSON and pushed through as Invoice says nothing when the interface gets a new required field; the tests run on data that can no longer exist. Then they are green and worthless.`,
    `Write fixtures in TypeScript and let the type look at them. A const with an annotation is enough for a single object. For several, satisfies keeps the names of the entries as known keys, so a test that asks for fixtures.overdu is corrected on the spot. When the model changes, the compiler lists the fixtures to be repaired, and that list is useful information.`,
    `For objects with many fields, a builder with defaults and overrides is the common pattern. The lesson on Partial shows it. Here we look at what to do when defaults are not enough.`
  ],
  analogy: `A dress on a tailor's dummy looks right for years. The customer has changed in the meantime, and only a new fitting would tell you.`,
  wrongCode: `interface Invoice {
  number: string;
  cents: number;
  currency: "EUR" | "SEK";
}

const fixtures = {
  paid: { number: "F-1", cents: 1200 },
  foreign: { number: "F-2", cents: 900, currency: "NOK" },
} satisfies Record<string, Invoice>;`,
  compilerError: `index.ts(8,3): error TS2741: Property 'currency' is missing in type '{ number: string; cents: number; }' but required in type 'Invoice'.
index.ts(9,41): error TS2322: Type '"NOK"' is not assignable to type '"EUR" | "SEK"'.`,
  code: `import { test } from "node:test";
import assert from "node:assert/strict";

interface Invoice {
  number: string;
  cents: number;
  currency: "EUR" | "SEK";
}

const fixtures = {
  small: { number: "F-1", cents: 1200, currency: "EUR" },
  foreign: { number: "F-2", cents: 90050, currency: "SEK" },
} satisfies Record<string, Invoice>;

const format = ({ cents, currency }: Invoice): string => \`\${(cents / 100).toFixed(2)} \${currency}\`;

test("two decimals, then the currency", () => {
  assert.equal(format(fixtures.small), "12.00 EUR");
  assert.equal(format(fixtures.foreign), "900.50 SEK");
});`,
  compilerResult: `No errors.`,
  output: `✔ two decimals, then the currency
ℹ tests 1
ℹ suites 0
ℹ pass 1
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0`,
  note: `If you must load real JSON as a fixture, send it through the same parser as in production. That gives you a test of the parser for free.`,
  mistakes: [
    `Casting an incomplete object with as Invoice. The one field you left out is the one the next change will read.`,
    `Building one giant fixture that all tests share. Nobody dares to touch it, and no reader can tell which field matters for which test.`
  ],
  edgeCases: [
    `Fields that must differ, such as ids, belong in a counter inside the builder. Random values make a failure impossible to repeat.`
  ],
  subsections: [
    {
      heading: `2.1 Builders for the states of a union`,
      level: `intermediate`,
      paragraphs: [
        `With a discriminated union, overrides break down. A Partial of a union lets you combine status "returned" with fields that only exist for "waiting", and the result is an object that the production code can never see.`,
        `Give every state a function of its own. Its parameters are only the fields that matter for this state, everything else has a default. The return type is one member of the union, taken out with Extract, so tests can read its fields without narrowing.`
      ],
      analogy: `A theatre has costumes for the king and for the beggar, each complete on its own hanger. If all pieces were in one box, somebody would go on stage with a crown and bare feet.`,
      wrongCode: `type Loan =
  | { status: "waiting"; position: number }
  | { status: "out"; dueDay: number };

function aLoan(overrides: Partial<Loan> = {}): Loan {
  return { status: "waiting", position: 1, ...overrides };
}`,
      compilerError: `index.ts(6,3): error TS2322: Type '{ status: "waiting"; position: number; } | { status: "waiting" | "out"; dueDay?: number | undefined; position: number; }' is not assignable to type 'Loan'.
  Type '{ status: "waiting" | "out"; dueDay?: number | undefined; position: number; }' is not assignable to type 'Loan'.
    Type '{ status: "waiting" | "out"; dueDay?: number | undefined; position: number; }' is not assignable to type '{ status: "out"; dueDay: number; }'.
      Types of property 'status' are incompatible.
        Type '"waiting" | "out"' is not assignable to type '"out"'.
          Type '"waiting"' is not assignable to type '"out"'.`,
      code: `import { test } from "node:test";
import assert from "node:assert/strict";

type Loan =
  | { status: "waiting"; title: string; position: number }
  | { status: "out"; title: string; dueDay: number };
type LoanIn<S extends Loan["status"]> = Extract<Loan, { status: S }>;

const waiting = (position = 1): LoanIn<"waiting"> => ({ status: "waiting", title: "Fog Signals", position });
const out = (dueDay = 20): LoanIn<"out"> => ({ status: "out", title: "Fog Signals", dueDay });

function reminder(loan: Loan, today: number): string {
  if (loan.status === "waiting") return \`\${loan.title}: number \${loan.position} in line\`;
  const late = today - loan.dueDay;
  return late > 0 ? \`\${loan.title}: \${late} days late\` : \`\${loan.title}: enjoy\`;
}

test("tells the place in the queue", () => assert.equal(reminder(waiting(3), 1), "Fog Signals: number 3 in line"));
test("counts days after the due day", () => {
  const loan = out();
  assert.equal(reminder(loan, loan.dueDay), "Fog Signals: enjoy");
  assert.equal(reminder(loan, loan.dueDay + 2), "Fog Signals: 2 days late");
});`,
      compilerResult: `No errors.`,
      output: `✔ tells the place in the queue
✔ counts days after the due day
ℹ tests 2
ℹ suites 0
ℹ pass 2
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0`,
      note: `The second test computes today from loan.dueDay. If somebody changes the default, the test still says what it means.`
    },
    {
      heading: `2.2 Fresh data for every test`,
      level: `intermediate`,
      paragraphs: [
        `Tests that share an object influence each other. The first one adds an entry, the second one counts one too many, and if you run the second alone it passes. Such errors eat afternoons.`,
        `The remedy is a function that creates the data, called in every test. beforeEach does the same for a whole group: declare a let with a type at the top and assign it in the hook. If you prefer a shared constant, declare it readonly, deeply. The compiler then refuses any code that would change it.`
      ],
      analogy: `In a cookery class each table gets its own bowl of dough. With one bowl for everybody, the last table would be working with what the others left, salt included.`,
      wrongCode: `import { test } from "node:test";
import assert from "node:assert/strict";

const crates = ["pears"];
const addCrate = (list: string[], name: string): number => list.push(name);

test("adds a crate", () => {
  assert.equal(addCrate(crates, "plums"), 2);
});

test("starts with one crate", () => {
  console.log("crates now:", crates.length);
});`,
      compilerError: `No compiler error. At runtime:
crates now: 2
✔ adds a crate
✔ starts with one crate
ℹ tests 2
ℹ suites 0
ℹ pass 2
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0`,
      code: `import { beforeEach, describe, it } from "node:test";
import assert from "node:assert/strict";

class Crates {
  readonly names: string[] = ["pears"];
  add(name: string): number {
    return this.names.push(name);
  }
}

describe("crates", () => {
  let crates: Crates;

  beforeEach(() => {
    crates = new Crates();
  });

  it("adds a crate", () => assert.equal(crates.add("plums"), 2));
  it("starts with one crate", () => assert.deepEqual(crates.names, ["pears"]));
});`,
      compilerResult: `No errors. The compiler allows crates to be read inside the callbacks, although it cannot prove that the hook has run.`,
      output: `▶ crates
  ✔ adds a crate
  ✔ starts with one crate
✔ crates
ℹ tests 2
ℹ suites 1
ℹ pass 2
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0`,
      note: `describe and it are other names for suite and test. Use whichever reads better, but stick to one pair within a project.`
    }
  ]
};
