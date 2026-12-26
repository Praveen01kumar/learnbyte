import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `5. Stopping work with AbortSignal`,
  level: `intermediate`,
  paragraphs: [
    `A promise has no cancel method. What JavaScript has is a separate pair: an AbortController with a method abort, and its signal, which you pass to the functions doing the work. The function that receives the signal decides when to look at it. Nothing gets interrupted by force.`,
    `By convention the signal is an optional property of the last parameter, { signal?: AbortSignal }, the same form that fetch uses. For your own functions there are two tools. signal.throwIfAborted() at every sensible stopping point, and the abort event for work that is waiting. When a function stops because of a signal, it rejects with signal.reason.`
  ],
  analogy: `The conductor lowers his baton. The musicians see it and stop at the end of the bar. Anyone who never looks up keeps playing.`,
  wrongCode: `async function copyFrames(count: number, signal?: AbortSignal): Promise<number> {
  signal.throwIfAborted();
  return count;
}`,
  compilerError: `index.ts(2,3): error TS18048: 'signal' is possibly 'undefined'.`,
  code: `interface WorkOptions {
  signal?: AbortSignal;
}

async function copyFrames(total: number, { signal }: WorkOptions = {}): Promise<number> {
  for (let frame = 1; frame <= total; frame++) {
    signal?.throwIfAborted();
    await Promise.resolve();
    console.log(\`frame \${frame}\`);
    if (frame === 2) controller.abort(new Error("reel removed"));
  }
  return total;
}

const controller = new AbortController();
try {
  await copyFrames(5, { signal: controller.signal });
} catch (error) {
  const stopped = controller.signal.aborted;
  console.log(stopped, error instanceof Error ? error.message : "unknown");
}`,
  compilerResult: `No errors.`,
  output: `frame 1
frame 2
true reel removed`,
  note: `signal.reason is declared as any. Call abort() without an argument and the reason is a DOMException named AbortError.`,
  mistakes: [
    `Accepting a signal and not passing it on. The outer function stops, and the request it started inside runs to the end.`,
    `Treating an abort as a failure in the user interface. The user closed the dialog, there is no need for a red banner.`
  ],
  edgeCases: [
    `In Node the timer behind AbortSignal.timeout does not keep the process alive. If nothing else is pending, the program ends before the deadline.`,
    `A controller works once. For the next operation create a new one, since a signal cannot be reset.`
  ],
  subsections: [
    {
      heading: `5.1 A wait that can be interrupted`,
      level: `intermediate`,
      paragraphs: [
        `For anything that sits and waits you have to react to the abort event. Two things are easily forgotten. The signal may already be aborted when you are called, and then no event will come. And after normal completion the listener has to go, otherwise a long-lived signal collects one per call.`,
        `Watch the spelling, too. addEventListener has a second overload for custom events that takes any string, so "aborted" instead of "abort" compiles and the listener never runs. In the first version below the wait goes on to its end although it was cancelled long before.`
      ],
      analogy: `You nap until the alarm rings, or until somebody shakes you. Whichever comes first, you do not leave the other one armed.`,
      wrongCode: `function waitForTide(ms: number, signal: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    setTimeout(resolve, ms);
    signal.addEventListener("aborted", () => reject(signal.reason), { once: true });
  });
}

const outing = new AbortController();
setTimeout(() => outing.abort(), 5);
await waitForTide(60, outing.signal);
console.log("waited to the end, aborted:", outing.signal.aborted);`,
      compilerError: `No compiler error. At runtime:
waited to the end, aborted: true`,
      code: `function waitFor(ms: number, signal: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    signal.throwIfAborted();
    const onAbort = (): void => {
      clearTimeout(timer);
      reject(signal.reason);
    };
    const timer = setTimeout(() => {
      signal.removeEventListener("abort", onAbort);
      resolve();
    }, ms);
    signal.addEventListener("abort", onAbort, { once: true });
  });
}

const trip = new AbortController();
await waitFor(5, trip.signal);
console.log("high tide");

setTimeout(() => trip.abort(new Error("storm warning")), 5);
await waitFor(10_000, trip.signal).catch((reason: Error) => console.log(reason.message));
await waitFor(5, trip.signal).catch((reason: Error) => console.log(\`again: \${reason.message}\`));`,
      compilerResult: `No errors.`,
      output: `high tide
storm warning
again: storm warning`,
      note: `throwIfAborted inside the executor is fine. An error thrown synchronously there rejects the promise, so callers see one kind of failure.`
    },
    {
      heading: `5.2 Deadlines and more than one reason to stop`,
      level: `advanced`,
      paragraphs: [
        `AbortSignal.timeout(ms) returns a signal that aborts by itself, with a DOMException named TimeoutError. That name lets you tell a deadline from a cancellation by the user, which would be called AbortError.`,
        `Often you want both: the caller's signal and your own deadline. Node 20.3 added AbortSignal.any for that. The DOM library of TypeScript 5.0 does not know it yet, so the compiler rejects the call. Until you upgrade, a few lines with a controller do the job.`
      ],
      analogy: `The meeting ends when the hour is up or when the fire alarm goes off. Two causes, one door, and afterwards people want to know which it was.`,
      wrongCode: `const user = new AbortController();
const signal = AbortSignal.any([user.signal, AbortSignal.timeout(50)]);`,
      compilerError: `index.ts(2,28): error TS2339: Property 'any' does not exist on type '{ new (): AbortSignal; prototype: AbortSignal; abort(reason?: any): AbortSignal; timeout(milliseconds: number): AbortSignal; }'.`,
      code: `function anySignal(signals: readonly AbortSignal[]): AbortSignal {
  const combined = new AbortController();
  for (const signal of signals) {
    if (signal.aborted) {
      combined.abort(signal.reason);
      break;
    }
    signal.addEventListener("abort", () => combined.abort(signal.reason), { signal: combined.signal });
  }
  return combined.signal;
}

function rehearse(signal: AbortSignal): Promise<string> {
  return new Promise((_resolve, reject) => {
    const hall = setTimeout(() => undefined, 5_000);
    signal.addEventListener("abort", () => {
      clearTimeout(hall);
      reject(signal.reason);
    });
  });
}

const user = new AbortController();
const why = (reason: unknown) => console.log(reason instanceof DOMException ? reason.name : "other");

await rehearse(anySignal([user.signal, AbortSignal.timeout(20)])).catch(why);
setTimeout(() => user.abort(), 5);
await rehearse(anySignal([user.signal, AbortSignal.timeout(2_000)])).catch(why);`,
      compilerResult: `No errors.`,
      output: `TimeoutError
AbortError`,
      note: `The listeners in anySignal are registered with the combined signal itself. As soon as one source fires, all listeners are removed together.`
    }
  ]
};
