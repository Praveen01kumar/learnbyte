import { TypeScriptMiniProject } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptMiniProject = {
  title: `A tested loyalty card for a coffee cart`,
  description: [
    `The module hands out stamps, and the tenth coffee is free. It takes the clock as a parameter, throws a named error for a card that has expired, and tells a notifier when a free coffee is due. Each of these is a decision that makes the tests short.`,
    `The test file uses the whole lesson: a builder with defaults, a table with typed rows, a recording mock, a check of the error fields, an async failure, and one type test. Notice what is missing. There is no test for wrong argument types, and no assertion about private details.`,
    `Afterwards break something on purpose. Change >= to > in the module, make reward return any, or remove one await, and see which of the three tools would notice: the tests, the type check, or only the linter.`
  ],
  code: `// file: loyalty.ts
export interface Card {
  owner: string;
  stamps: number;
  expiresAt: number;
}

export interface Notifier {
  send(owner: string, text: string): Promise<void>;
}

export class CardExpiredError extends Error {
  override readonly name = "CardExpiredError";
  constructor(readonly owner: string, readonly daysAgo: number) {
    super(\`card expired \${daysAgo} days ago\`);
  }
}

const DAY = 86_400_000;
export const STAMPS_NEEDED = 9;

export function reward<S extends number>(stamps: S): { stamps: S; free: boolean } {
  return { stamps, free: stamps >= STAMPS_NEEDED };
}

export async function buyCoffee(card: Card, notifier: Notifier, now: () => number = Date.now): Promise<Card> {
  const overdue = now() - card.expiresAt;
  if (overdue > 0) throw new CardExpiredError(card.owner, Math.ceil(overdue / DAY));
  if (reward(card.stamps).free) return { ...card, stamps: 0 };

  const stamps = card.stamps + 1;
  if (reward(stamps).free) await notifier.send(card.owner, "The next coffee is free");
  return { ...card, stamps };
}
// file: index.ts
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { buyCoffee, CardExpiredError, reward, type Card, type Notifier } from "./loyalty.js";

type Equal<A, B> = (<T>() => T extends A ? 1 : 2) extends <T>() => T extends B ? 1 : 2 ? true : false;
type Expect<T extends true> = T;

const TODAY = Date.UTC(2024, 4, 6);
const today = (): number => TODAY;
const aCard = (overrides: Partial<Card> = {}): Card => ({ owner: "Bea", stamps: 0, expiresAt: TODAY, ...overrides });
const silent: Notifier = { send: async () => {} };

describe("buying a coffee", () => {
  const rows = [
    { before: 0, after: 1 },
    { before: 8, after: 9 },
    { before: 9, after: 0 },
  ] satisfies { before: number; after: number }[];

  for (const { before, after } of rows) {
    it(\`goes from \${before} to \${after} stamps\`, async () => {
      const card = await buyCoffee(aCard({ stamps: before }), silent, today);
      assert.equal(card.stamps, after);
    });
  }

  it("announces the free coffee once", async (t) => {
    const send = t.mock.fn(async (owner: string, text: string) => {});
    let card = aCard({ stamps: 7 });
    for (let i = 0; i < 3; i++) card = await buyCoffee(card, { send }, today);
    assert.equal(send.mock.callCount(), 1);
    assert.equal(send.mock.calls[0]?.arguments[0], "Bea");
  });

  it("refuses an expired card and leaves the original alone", async () => {
    const card = Object.freeze(aCard({ expiresAt: TODAY - 86_400_000 * 2 }));
    await assert.rejects(buyCoffee(card, silent, today), (error: unknown) => {
      assert.ok(error instanceof CardExpiredError);
      assert.equal(error.daysAgo, 2);
      return true;
    });
  });

  it("passes a failed message on", async () => {
    const broken: Notifier = { send: () => Promise.reject(new Error("no signal")) };
    await assert.rejects(buyCoffee(aCard({ stamps: 8 }), broken, today), /no signal/);
  });
});

it("keeps the literal type of the stamps", () => {
  const result = reward(9);
  type _Result = Expect<Equal<typeof result, { stamps: 9; free: boolean }>>;
  assert.deepEqual(result, { stamps: 9, free: true });
});`,
  compilerResult: `No errors.`,
  output: `▶ buying a coffee
  ✔ goes from 0 to 1 stamps
  ✔ goes from 8 to 9 stamps
  ✔ goes from 9 to 0 stamps
  ✔ announces the free coffee once
  ✔ refuses an expired card and leaves the original alone
  ✔ passes a failed message on
✔ buying a coffee
✔ keeps the literal type of the stamps
ℹ tests 7
ℹ suites 1
ℹ pass 7
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0`
};
