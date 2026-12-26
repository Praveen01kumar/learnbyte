import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `6. Retrying with a policy`,
  level: `advanced`,
  paragraphs: [
    `Some failures go away by themselves. A line is busy, a service restarts, a lock is held for a moment. Trying again helps there, and nowhere else. A retry loop is short to write, and the Awaited Type lesson has one as an exercise. What it lacks there is judgement: which errors, how often, how long to wait, and what to say when it does not work out.`,
    `Put these decisions into an object, the policy, and keep the loop dumb. The policy is typed, can be tested on its own, and reads like a sentence at the call site. Sleeping is passed in as a function as well, so a test does not have to wait.`
  ],
  analogy: `The line is engaged: you try again in five minutes, then in ten. "This number does not exist" you do not dial a second time, however patient you are.`,
  wrongCode: `interface RetryPolicy {
  attempts: number;
  isTransient: (error: unknown) => boolean;
}

const fax: RetryPolicy = {
  attempts: 3,
  isTransient: (error) => error.message.includes("busy"),
};`,
  compilerError: `index.ts(8,27): error TS18046: 'error' is of type 'unknown'.`,
  code: `interface RetryPolicy {
  attempts: number;
  isTransient: (error: unknown) => boolean;
  waitMs: (attempt: number) => number;
  sleep: (ms: number) => Promise<void>;
}

async function withRetry<T>(policy: RetryPolicy, work: (attempt: number) => Promise<T>): Promise<T> {
  for (let attempt = 1; ; attempt++) {
    try {
      return await work(attempt);
    } catch (error) {
      if (attempt >= policy.attempts || !policy.isTransient(error)) throw error;
      await policy.sleep(policy.waitMs(attempt));
    }
  }
}

class LineBusy extends Error {}

const naps: number[] = [];
const fax: RetryPolicy = {
  attempts: 4,
  isTransient: (error) => error instanceof LineBusy,
  waitMs: (attempt) => attempt * 100,
  sleep: async (ms) => { naps.push(ms); },
};

const receipt = await withRetry(fax, async (attempt) => {
  if (attempt < 3) throw new LineBusy("busy");
  return \`sent on attempt \${attempt}\`;
});
console.log(receipt, naps);

await withRetry(fax, async () => { throw new Error("no such number"); }).catch(String).then(console.log);`,
  compilerResult: `No errors.`,
  output: `sent on attempt 3 [ 100, 200 ]
Error: no such number`,
  note: `The loop has no end condition in its head, and the compiler accepts it: every pass either returns, throws or continues, so there is no path that falls out at the bottom.`,
  mistakes: [
    `Retrying in several layers. Three attempts in the client times three in the service times three in the job make twenty-seven calls to a server that is already struggling.`,
    `Retrying a step that already had an effect. If the answer got lost, the payment may have gone through all the same.`
  ],
  edgeCases: [
    `Without a limit on the total time a caller may wait far longer than it is willing to. Combine the policy with an AbortSignal, as shown in the lesson on promises.`
  ],
  subsections: [
    {
      heading: `6.1 Telling transient from permanent`,
      level: `intermediate`,
      paragraphs: [
        `Two kinds of evidence are available. Your own classes say it by type. Errors from Node carry a string code, such as ECONNRESET, that is not part of the type Error, so you have to look for it with in and typeof.`,
        `If in doubt, call it permanent. A wrong retry repeats an effect or adds load, a missing one costs a message to the user. Some teams give their base class an abstract property transient, which forces everybody who writes a new error to answer the question.`
      ],
      analogy: `"Closed for lunch" and "closed for good" are both signs on a door. It is worth reading the second word before you sit down on the step.`,
      wrongCode: `abstract class StationError extends Error {
  abstract readonly transient: boolean;
}

class SensorFrozen extends StationError {
  readonly sensor = "rain gauge";
}`,
      compilerError: `index.ts(5,7): error TS2515: Non-abstract class 'SensorFrozen' does not implement inherited abstract member 'transient' from class 'StationError'.`,
      code: `abstract class StationError extends Error {
  abstract readonly transient: boolean;
}
class SensorFrozen extends StationError {
  readonly transient = true;
}
class SensorRemoved extends StationError {
  readonly transient = false;
}

const passingCodes: ReadonlySet<string> = new Set(["ECONNRESET", "ETIMEDOUT", "EBUSY"]);

function isTransient(error: unknown): boolean {
  if (error instanceof StationError) return error.transient;
  if (error instanceof Error && "code" in error && typeof error.code === "string") {
    return passingCodes.has(error.code);
  }
  return false;
}

const reset = Object.assign(new Error("socket closed"), { code: "ECONNRESET" });
const missing = Object.assign(new Error("no such file"), { code: "ENOENT" });
console.log([new SensorFrozen("ice"), new SensorRemoved("gone"), reset, missing, "?"].map(isTransient));`,
      compilerResult: `No errors.`,
      output: `[ true, false, true, false, false ]`,
      note: `Do not decide by the text of the message. Texts change between versions and may be translated, codes are meant to be compared.`
    },
    {
      heading: `6.2 Growing pauses with a ceiling`,
      level: `advanced`,
      paragraphs: [
        `Waiting the same time after each attempt keeps the pressure on a server that needs air. Doubling the pause is the usual answer, with a ceiling so that attempt ten does not wait a quarter of an hour. If many clients were cut off at the same moment, they would also come back at the same moment. A random share, called jitter, spreads them.`,
        `Write the calculation as a pure function and pass the random source in. Then you can print the whole schedule and check it.`
      ],
      analogy: `Everyone leaves the stadium at once and the gate jams. If each group waits a little longer than the last, and nobody at exactly the same time, the crowd drains.`,
      wrongCode: `interface Backoff {
  baseMs: number;
  maxMs: number;
  random: () => number;
}

const pause = ({ baseMs, maxMs, random }: Backoff, attempt: number): number =>
  Math.min(maxMs, baseMs * 2 ** (attempt - 1)) * random;`,
      compilerError: `index.ts(8,50): error TS2363: The right-hand side of an arithmetic operation must be of type 'any', 'number', 'bigint' or an enum type.`,
      code: `interface Backoff {
  baseMs: number;
  maxMs: number;
  random: () => number;
}

function pause({ baseMs, maxMs, random }: Backoff, attempt: number): number {
  const full = Math.min(maxMs, baseMs * 2 ** (attempt - 1));
  return Math.round(full / 2 + (full / 2) * random());
}

const schedule = (backoff: Backoff, attempts: number): number[] =>
  Array.from({ length: attempts }, (_, index) => pause(backoff, index + 1));

const steady: Backoff = { baseMs: 200, maxMs: 3_000, random: () => 1 };
console.log(schedule(steady, 6));
console.log(schedule({ ...steady, random: () => 0 }, 6));`,
      compilerResult: `No errors.`,
      output: `[ 200, 400, 800, 1600, 3000, 3000 ]
[ 100, 200, 400, 800, 1500, 1500 ]`,
      note: `In production random is Math.random. The two lines show the borders: with this formula every pause lies between half and all of the full value.`
    },
    {
      heading: `6.3 Giving up with a full account`,
      level: `advanced`,
      paragraphs: [
        `When the last attempt fails, throwing the last error is only half of the story. Was it the first try? The fifth? Did it fail each time for the same reason? A dedicated error with the number of attempts and all collected reasons answers that, and callers can recognise it by its class.`,
        `A permanent error should pass through unwrapped, since no patience was lost on it. The example leaves the check for permanent errors out to stay short. In a project it sits in the catch block, as in withRetry above.`
      ],
      analogy: `"I rang the bell" sounds lazy. "I rang three times, the first two it was dark, then a neighbour said they moved" closes the case.`,
      wrongCode: `class GaveUp extends Error {
  constructor(readonly reasons: readonly unknown[]) {
    super(\`gave up after \${reasons.length} attempts\`, { cause: reasons.at(-1) });
  }
}

const last: string = new GaveUp(["dark"]).cause;`,
      compilerError: `index.ts(7,7): error TS2322: Type 'unknown' is not assignable to type 'string'.`,
      code: `class GaveUp extends Error {
  override readonly name = "GaveUp";
  constructor(readonly reasons: readonly unknown[]) {
    super(\`gave up after \${reasons.length} attempts\`, { cause: reasons.at(-1) });
  }
}

async function insist<T>(attempts: number, work: (attempt: number) => Promise<T>): Promise<T> {
  const reasons: unknown[] = [];
  for (let attempt = 1; attempt <= attempts; attempt++) {
    try {
      return await work(attempt);
    } catch (error) {
      reasons.push(error);
    }
  }
  throw new GaveUp(reasons);
}

const replies = ["dark", "dark", "moved away"];
try {
  await insist(3, async (attempt) => {
    throw new Error(replies[attempt - 1]);
  });
} catch (error) {
  if (!(error instanceof GaveUp)) throw error;
  console.log(String(error));
  console.log(error.reasons.map((reason) => (reason instanceof Error ? reason.message : "?")));
}`,
      compilerResult: `No errors.`,
      output: `GaveUp: gave up after 3 attempts
[ 'dark', 'dark', 'moved away' ]`,
      note: `at(-1) is typed with undefined, and a cause of undefined does no harm, so an empty list of reasons is no problem here.`
    }
  ]
};
