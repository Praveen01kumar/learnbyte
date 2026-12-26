import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `5. Promise<void>: finished, with nothing to say`,
  level: `intermediate`,
  paragraphs: [
    `An async function without a result has the type Promise<void>. Compared with plain void there is one large difference: the promise is itself a value, and an important one. It tells you when the work ended and whether it failed. Only the content of the promise is empty.`,
    `So await saveAll() makes sense although there is nothing to assign. You wait, and errors get thrown at that line. Ignoring a void result costs you nothing. Ignoring a Promise<void> costs you the order of events and the error.`,
    `The return statements inside follow the rules you already know. A bare return is fine, return 3 is an error. And a Promise<number> does not fit Promise<void>, because the exception for function types does not reach into the promise. An await in between solves it.`
  ],
  analogy: `A void function is a coin thrown into a fountain. Promise<void> is a parcel with tracking: there is no reply inside, but you can see whether it arrived, and when.`,
  wrongCode: `function uploadPhotos(names: string[]): Promise<number> {
  return Promise.resolve(names.length);
}

function publish(names: string[]): Promise<void> {
  return uploadPhotos(names);
}`,
  compilerError: `index.ts(6,3): error TS2322: Type 'Promise<number>' is not assignable to type 'Promise<void>'.
  Type 'number' is not assignable to type 'void'.`,
  code: `async function uploadPhotos(names: string[]): Promise<number> {
  await Promise.resolve();
  return names.length;
}

async function publish(names: string[]): Promise<void> {
  const count = await uploadPhotos(names);
  console.log(\`\${count} photos online\`);
}

console.log("before");
await publish(["pier.jpg", "gulls.jpg"]);
console.log("after");`,
  compilerResult: `No errors.`,
  output: `before
2 photos online
after`,
  note: `If the number may interest a caller, return it. Turning Promise<number> into Promise<void> throws away information for nothing.`,
  mistakes: [
    `Forgetting await in front of a call that returns Promise<void>. No type error appears, since there is no result you could miss.`,
    `Declaring an async function as : void. The compiler refuses it, because an async function always returns a promise.`
  ],
  edgeCases: [
    `Promise.all over several Promise<void> gives Promise<void[]>, an array of nothing. Await it and return no value if your function is Promise<void>.`
  ],
  subsections: [
    {
      heading: `5.1 Async functions in void positions`,
      level: `intermediate`,
      paragraphs: [
        `A parameter of type () => void accepts an async function, since any return type is accepted. The caller then drops the promise. Whoever passes an async callback to forEach gets a loop that finishes before the work is done.`,
        `The code compiles without a word. typescript-eslint offers no-misused-promises and no-floating-promises for this, and they are worth the setup time.`
      ],
      analogy: `You hand out ten errands and lock up the shop when the last helper has left the door. Whether anyone got back is something you do not find out.`,
      wrongCode: `const totals: number[] = [];

async function weigh(crate: string): Promise<void> {
  await Promise.resolve();
  totals.push(crate.length);
}

["pears", "plums"].forEach(async (crate) => {
  await weigh(crate);
});
console.log("crates weighed:", totals.length);`,
      compilerError: `No compiler error. At runtime:
crates weighed: 0`,
      code: `const totals: number[] = [];

async function weigh(crate: string): Promise<void> {
  await Promise.resolve();
  totals.push(crate.length);
}

for (const crate of ["pears", "plums"]) {
  await weigh(crate);
}
console.log("one by one:", totals.length);

await Promise.all(["figs", "limes"].map((crate) => weigh(crate)));
console.log("in parallel:", totals.length);`,
      compilerResult: `No errors.`,
      output: `one by one: 2
in parallel: 4`,
      note: `Use for...of when the order counts and Promise.all with map when it does not. forEach is for synchronous work.`
    },
    {
      heading: `5.2 Errors that escape through void`,
      level: `advanced`,
      paragraphs: [
        `The same gap swallows failures, or rather, it lets them out at the wrong place. A try/catch around a call to a void callback catches what the callback throws right away. An async callback does not throw. It returns a rejected promise, and nobody holds it. In Node the process then ends with an unhandled rejection.`,
        `Accept async callbacks in the type if you want to support them. () => void | Promise<void> tells callers so, and the await in your code brings the error back into the try.`
      ],
      analogy: `A net under the trapeze catches artists who fall during the show. It does not help with someone who trips in the car park an hour later.`,
      wrongCode: `function runSafely(job: () => void): void {
  try {
    job();
    console.log("job finished");
  } catch {
    console.log("job failed");
  }
}

runSafely(async () => {
  throw new Error("printer on fire");
});`,
      compilerError: `No compiler error. At runtime:
job finished
Error: printer on fire`,
      code: `async function runSafely(job: () => void | Promise<void>): Promise<void> {
  try {
    await job();
    console.log("job finished");
  } catch (error) {
    console.log("job failed:", error instanceof Error ? error.message : "unknown reason");
  }
}

await runSafely(async () => {
  throw new Error("printer on fire");
});
await runSafely(() => console.log("sync jobs work too"));`,
      compilerResult: `No errors.`,
      output: `job failed: printer on fire
sync jobs work too
job finished`,
      note: `If you start async work on purpose without waiting, attach a catch to it. The void operator in front documents the intention, and it does not handle the error.`
    }
  ]
};
