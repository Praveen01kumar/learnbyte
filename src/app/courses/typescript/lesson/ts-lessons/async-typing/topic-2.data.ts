import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `2. Building a promise yourself`,
  level: `beginner`,
  paragraphs: [
    `Most promises you meet come from async functions. You need the constructor when the thing you wait for speaks another language: a timer, an event, an old function with a callback. new Promise takes a function, the executor, and calls it immediately with two functions of its own. Call resolve with the value or reject with an error, and the promise is settled for good. Later calls are ignored.`,
    `TypeScript cannot look into the executor and work out what you will pass to resolve. If nothing else tells it, the result is Promise<unknown>. Either write the type argument, new Promise<number>(...), or give the surrounding function a return type, from which it is inferred.`
  ],
  analogy: `You hand the plumber two cards, "done" and "could not do it", and he drops one of them through your letterbox. You decide beforehand what may be written on the first card.`,
  wrongCode: `const soilMoisture = new Promise((resolve) => {
  setTimeout(() => resolve(31), 5);
});

const percent: number = await soilMoisture;`,
  compilerError: `index.ts(5,7): error TS2322: Type 'unknown' is not assignable to type 'number'.`,
  code: `function soilMoisture(bed: string): Promise<number> {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (bed === "herbs") {
        reject(new Error(\`no sensor in \${bed}\`));
      } else {
        resolve(31);
        resolve(99);
      }
    }, 5);
  });
}

console.log(await soilMoisture("beans"));
await soilMoisture("herbs").catch((reason: unknown) => {
  console.log(reason instanceof Error ? reason.message : "unknown");
});`,
  compilerResult: `No errors. The return annotation of the function supplies the type argument, so resolve only accepts a number or a promise of one.`,
  output: `31
no sensor in herbs`,
  note: `reject takes any. Always pass an Error object, otherwise you lose the stack trace and every catch block has to guess.`,
  mistakes: [
    `Wrapping an existing promise: new Promise((resolve) => load().then(resolve)). If load rejects, the outer promise never settles. Return load() and be done.`,
    `Making the executor async. An error thrown after its first await is lost to the new promise, which then waits forever.`
  ],
  edgeCases: [
    `A promise that never settles is no error, neither for the compiler nor for Node. When nothing else is keeping it busy, Node just exits, and a top-level await on such a promise ends with exit code 13.`
  ],
  subsections: [
    {
      heading: `2.1 Promise<void> and a sleep helper`,
      level: `beginner`,
      paragraphs: [
        `Sometimes there is nothing to deliver, only a moment to wait for. That is Promise<void>. With void as type argument you may call resolve without a value. With any other type you may not, and the message for this mistake is one of the better ones: it asks whether you forgot to include void.`
      ],
      analogy: `The kitchen timer rings. It has no message for you beyond the ringing, and that is all you wanted.`,
      wrongCode: `function proofDough(minutes: number): Promise<string> {
  return new Promise((resolve) => {
    setTimeout(() => resolve(), minutes);
  });
}`,
      compilerError: `index.ts(3,22): error TS2794: Expected 1 arguments, but got 0. Did you forget to include 'void' in your type argument to 'Promise'?`,
      code: `function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

async function glaze(piece: string): Promise<void> {
  console.log(\`\${piece}: first coat\`);
  await sleep(10);
  console.log(\`\${piece}: second coat\`);
}

await glaze("vase");
console.log("kiln on");`,
      compilerResult: `No errors.`,
      output: `vase: first coat
vase: second coat
kiln on`,
      note: `Node ships this helper: import { setTimeout as sleep } from "node:timers/promises". It also accepts a signal, a topic you reach further down.`
    },
    {
      heading: `2.2 Turning a callback function into a promise function`,
      level: `intermediate`,
      paragraphs: [
        `Older Node style functions take a callback as their last parameter, and that callback receives an error or a value. One generic wrapper converts them all. The type parameters do the work: Args collects the leading parameters as a tuple, T is the type of the value in the callback. The new function takes the same Args and returns Promise<T>.`,
        `Node has util.promisify for the same job. Writing your own once shows you what happens there, and which convention the original has to follow: error first, value second, callback last.`
      ],
      analogy: `A travel adapter does not generate electricity. It has one shape on this side, another on that side, and passes through what comes.`,
      wrongCode: `type Done<T> = (error: Error | null, value: T) => void;

function measure(plank: string, done: Done<number>): void {
  done(null, plank.length * 10);
}

const width = measure("oak");`,
      compilerError: `index.ts(7,15): error TS2554: Expected 2 arguments, but got 1.`,
      code: `type Done<T> = (error: Error | null, value: T) => void;

function toAsync<Args extends unknown[], T>(
  work: (...args: [...Args, Done<T>]) => void,
): (...args: Args) => Promise<T> {
  return (...args) =>
    new Promise((resolve, reject) => {
      const done: Done<T> = (error, value) => (error ? reject(error) : resolve(value));
      work(...args, done);
    });
}

function measure(plank: string, sides: number, done: Done<number>): void {
  if (plank === "") done(new Error("no plank"), 0);
  else done(null, plank.length * 10 * sides);
}

const measureAsync = toAsync(measure);
console.log(await measureAsync("oak", 2));
await measureAsync("", 2).catch((reason: Error) => console.log(reason.message));`,
      compilerResult: `No errors. measureAsync has the type (plank: string, sides: number) => Promise<number>.`,
      output: `60
no plank`,
      note: `For functions with overloads the inference looks at the last overload only. Node's own functions come with a ready-made promise version in most cases, for example node:fs/promises, so look there first.`
    },
    {
      heading: `2.3 A promise that somebody else settles`,
      level: `advanced`,
      paragraphs: [
        `Now and then the code that waits and the code that knows the answer live in different places. A dialog opens here, the button is clicked there. You then need resolve outside of the executor. The pattern is called a deferred: an object with the promise and its two functions.`,
        `The exclamation mark after the declarations is needed. TypeScript does not know that the executor runs immediately, so it believes the variables might be unassigned.`
      ],
      analogy: `You wait at the gate, someone else in the tower gives the signal. Neither of you needs to know where the other one stands.`,
      wrongCode: `let open: (visitor: string) => void;

const gate = new Promise<string>((resolve) => {
  open = resolve;
});

open("Ms Okafor");`,
      compilerError: `index.ts(7,1): error TS2454: Variable 'open' is used before being assigned.`,
      code: `interface Deferred<T> {
  promise: Promise<T>;
  resolve: (value: T) => void;
  reject: (reason: Error) => void;
}

function defer<T>(): Deferred<T> {
  let resolve!: (value: T) => void;
  let reject!: (reason: Error) => void;
  const promise = new Promise<T>((yes, no) => {
    resolve = yes;
    reject = no;
  });
  return { promise, resolve, reject };
}

const gate = defer<string>();
const guard = gate.promise.then((visitor) => \`welcome, \${visitor}\`);

console.log("tower: checking the list");
gate.resolve("Ms Okafor");
console.log(await guard);`,
      compilerResult: `No errors.`,
      output: `tower: checking the list
welcome, Ms Okafor`,
      note: `Newer JavaScript has Promise.withResolvers for this. It is missing in Node 20 and in the library files of TypeScript 5.0, so treat it as course only and keep the helper.`
    }
  ]
};
