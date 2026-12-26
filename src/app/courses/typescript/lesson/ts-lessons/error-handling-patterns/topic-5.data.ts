import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `5. Cleanup that always happens`,
  level: `advanced`,
  paragraphs: [
    `Between open and close anything can go wrong. finally is the place for the closing half. It runs after a normal end, after a return, and after an exception, and it does so before the error travels on. An async function may use await in it.`,
    `Put the opening line in front of the try block, not inside. If opening fails there is nothing to close, and with the declaration inside you would have to deal with a variable that may be undefined.`,
    `A function that takes a callback turns the pair into something nobody can forget. The caller gets the resource for the duration of the callback, and cannot leave without closing.`
  ],
  analogy: `The key to the workshop hangs on a board. Whoever takes it signs, works, and hangs it back, also on days when the work went badly.`,
  wrongCode: `function openDome(): { close(): void } {
  return { close: () => console.log("dome closed") };
}

try {
  const dome = openDome();
} finally {
  dome.close();
}`,
  compilerError: `index.ts(8,3): error TS2304: Cannot find name 'dome'.`,
  code: `interface Dome {
  photograph(target: string): Promise<string>;
}

async function withOpenDome<T>(work: (dome: Dome) => Promise<T>): Promise<T> {
  console.log("shutter open");
  const dome: Dome = {
    photograph: async (target) => {
      if (target === "Sun") throw new Error("refusing to look at the Sun");
      return \`\${target}.fits\`;
    },
  };
  try {
    return await work(dome);
  } finally {
    console.log("shutter closed");
  }
}

console.log(await withOpenDome((dome) => dome.photograph("Saturn")));
await withOpenDome((dome) => dome.photograph("Sun")).catch((error: Error) => {
  console.log("night log:", error.message);
});`,
  compilerResult: `No errors.`,
  output: `shutter open
shutter closed
Saturn.fits
shutter open
shutter closed
night log: refusing to look at the Sun`,
  note: `The return await is needed here for the same reason as before. Without it the shutter would close while the picture is still being taken.`,
  mistakes: [
    `Closing in the last line of the try block. One exception above it and the resource stays open.`,
    `Handling the error inside finally. It runs in the good case as well and does not know which of the two happened.`
  ],
  edgeCases: [
    `finally does not run if the process is killed or process.exit is called inside the block. Do not rely on it for data that must not be lost.`
  ],
  subsections: [
    {
      heading: `5.1 No return in finally`,
      level: `intermediate`,
      paragraphs: [
        `A return inside finally replaces whatever was going on, including an exception on its way up. The error is gone without a trace. The same goes for throw: a failure while closing hides the failure that mattered.`,
        `TypeScript does not report it. It is valid JavaScript, and ESLint has the rule no-unsafe-finally for it.`
      ],
      analogy: `You are about to say that the kitchen is on fire. The host claps his hands and announces dessert.`,
      wrongCode: `function weighTruck(kg: number): string {
  try {
    if (kg > 40_000) throw new RangeError("over the limit");
    return "may pass";
  } finally {
    return "weighed";
  }
}

console.log(weighTruck(52_000));`,
      compilerError: `No compiler error. At runtime:
weighed`,
      code: `function weighTruck(kg: number, journal: string[]): string {
  try {
    if (kg > 40_000) throw new RangeError("over the limit");
    return "may pass";
  } finally {
    journal.push(\`\${kg} kg weighed\`);
  }
}

const journal: string[] = [];
for (const kg of [18_000, 52_000]) {
  try {
    console.log(weighTruck(kg, journal));
  } catch (error) {
    console.log("stop:", error instanceof Error ? error.message : "unknown");
  }
}
console.log(journal);`,
      compilerResult: `No errors.`,
      output: `may pass
stop: over the limit
[ '18000 kg weighed', '52000 kg weighed' ]`,
      note: `Keep finally blocks to a line or two of cleanup that cannot fail in interesting ways.`
    },
    {
      heading: `5.2 A stack of cleanup steps`,
      level: `advanced`,
      paragraphs: [
        `Three resources mean three nested try blocks, or a list. Register the closing step directly after each opening and run the list backwards at the end, since later resources tend to depend on earlier ones. A step that fails must not keep the others from running, so its error is collected and reported at the end together with the original one.`,
        `TypeScript 5.2 added the using declaration for this, which is course only and not usable in this site's code. It calls the cleanup at the end of the block for objects that define Symbol.dispose, also in reverse order.`
      ],
      analogy: `Building a stage: floor, scaffolding, lights. You take it down in the opposite order, and a jammed lamp is no reason to leave the scaffolding standing.`,
      wrongCode: `class Cleanup {
  private readonly steps: (() => void)[] = [];
  defer(step: () => void): void {
    this.steps.push(step);
  }
}

const cleanup = new Cleanup();
cleanup.defer(console.log("lights down"));`,
      compilerError: `index.ts(9,15): error TS2345: Argument of type 'void' is not assignable to parameter of type '() => void'.`,
      code: `async function withCleanup<T>(work: (defer: (step: () => void) => void) => Promise<T>): Promise<T> {
  const steps: (() => void)[] = [];
  const failures: unknown[] = [];
  let outcome: { value: T } | undefined;
  try {
    outcome = { value: await work((step) => steps.push(step)) };
  } catch (error) {
    failures.push(error);
  }
  for (const step of steps.reverse()) {
    try {
      step();
    } catch (error) {
      failures.push(error);
    }
  }
  if (outcome && failures.length === 0) return outcome.value;
  if (failures.length === 1) throw failures[0];
  throw new AggregateError(failures, \`\${failures.length} failures\`);
}

try {
  await withCleanup(async (defer) => {
    defer(() => console.log("floor packed"));
    defer(() => { throw new Error("lamp jammed"); });
    defer(() => console.log("curtain folded"));
    throw new Error("singer lost her voice");
  });
} catch (error) {
  if (error instanceof AggregateError) {
    const parts: Error[] = error.errors;
    console.log(error.message, parts.map((part) => part.message));
  }
}`,
      compilerResult: `No errors.`,
      output: `curtain folded
floor packed
2 failures [ 'singer lost her voice', 'lamp jammed' ]`,
      note: `The original failure comes first in the list. Whoever reads the log should start with the singer and not with the lamp.`
    },
    {
      heading: `5.3 Several failures in one report`,
      level: `intermediate`,
      paragraphs: [
        `Stopping at the first problem is right when the next step depends on the previous one. When the checks are independent it annoys people: they correct one field, submit, and get the next complaint. Collect all of them.`,
        `Within your code a list of problems in a Result is the natural form. AggregateError is for the case where you must throw, for instance in a start-up script. Its errors property is any[], so give it a type as soon as you take it out.`
      ],
      analogy: `A driving examiner who ends the lesson at every mistake makes you come back nine times. A good one fills the sheet and hands it to you at the end.`,
      wrongCode: `const trouble = new AggregateError([new Error("no paddle")], "boat not ready");
const first: string = trouble.errors[0].message;
const count: string = trouble.errors.length;`,
      compilerError: `index.ts(3,7): error TS2322: Type 'number' is not assignable to type 'string'.`,
      code: `interface Boat { name: string; paddles: number; vests: number; seats: number }

type Check = (boat: Boat) => string | undefined;

const checks: readonly Check[] = [
  (boat) => (boat.paddles < 2 ? \`\${boat.paddles} of 2 paddles\` : undefined),
  (boat) => (boat.vests < boat.seats ? \`\${boat.seats - boat.vests} vests missing\` : undefined),
];

function assertReady(boat: Boat): void {
  const errors = checks.flatMap((check) => {
    const text = check(boat);
    return text === undefined ? [] : [new Error(text)];
  });
  if (errors.length > 0) throw new AggregateError(errors, \`\${boat.name} is not ready\`);
}

try {
  assertReady({ name: "Otter", paddles: 1, vests: 1, seats: 3 });
} catch (error) {
  if (!(error instanceof AggregateError)) throw error;
  const reasons: readonly Error[] = error.errors;
  console.log(\`\${error.message}: \${reasons.map((reason) => reason.message).join("; ")}\`);
}`,
      compilerResult: `No errors.`,
      output: `Otter is not ready: 1 of 2 paddles; 2 vests missing`,
      note: `In the wrong version line 2 compiles without a complaint, because everything taken from errors is any. Only the length has a real type.`
    }
  ]
};
