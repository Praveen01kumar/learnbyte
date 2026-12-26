import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `4. Generic async functions`,
  level: `intermediate`,
  paragraphs: [
    `An async function returns a promise, so a generic one typically returns Promise<T>. Inside, await unwraps the promise and leaves you with a T. Nothing about this is special, but async helpers are where generics pay off fastest: retrying, timing out, caching and batching have nothing to do with what is being loaded.`,
    `Take the work as a function and not as a promise. A promise has already started, and you cannot start it a second time. A function of type () => Promise<T> can be called as often as you need.`,
    `Rejections have no type. Promise<T> describes only the success, and whatever is thrown arrives in the catch clause as unknown under strict settings.`
  ],
  analogy: `"Phone the plumber until he answers" is an instruction you can repeat. "Here is the call I made this morning" is not.`,
  wrongCode: `async function withRetry<Reply>(attempts: number, request: () => Promise<Reply>): Promise<Reply> {
  for (let attempt = 1; attempt < attempts; attempt++) {
    try {
      return await request();
    } catch {
      console.log(\`attempt \${attempt} failed\`);
    }
  }
}`,
  compilerError: `index.ts(1,83): error TS2366: Function lacks ending return statement and return type does not include 'undefined'.`,
  code: `async function withRetry<Reply>(attempts: number, request: () => Promise<Reply>): Promise<Reply> {
  for (let attempt = 1; attempt < attempts; attempt++) {
    try {
      return await request();
    } catch {
      console.log(\`attempt \${attempt} failed\`);
    }
  }
  return request();
}

let calls = 0;
async function windSpeed(): Promise<{ station: string; knots: number }> {
  calls += 1;
  if (calls < 3) throw new Error("timeout");
  return { station: "North Pier", knots: 22 };
}

const wind = await withRetry(4, windSpeed);
console.log(\`\${wind.station}: \${wind.knots} kn after \${calls} calls\`);`,
  compilerResult: `No errors.`,
  output: `attempt 1 failed
attempt 2 failed
North Pier: 22 kn after 3 calls`,
  note: `TS2366 in the first version points at a real hole: after the loop the function would return undefined, although the signature promises a reply.`,
  mistakes: [
    `Passing request() instead of request. That hands over a promise that has already begun, and the types tell you so.`,
    `Writing Promise<Promise<T>> style signatures. Promises flatten themselves, and await gives you the inner value at once.`
  ],
  edgeCases: [
    `If T is itself a promise type, await in the body produces Awaited<T>, not T. For ordinary helpers you never notice.`
  ],
  subsections: [
    {
      heading: `4.1 Errors as values`,
      level: `intermediate`,
      paragraphs: [
        `Instead of throwing, a helper can catch the error and return a description of what happened. The caller then gets a union and cannot forget the failure case. The type parameter belongs to the success branch only.`,
        `This works well at boundaries: loading configuration, calling a flaky service, reading a file that may not be there. Deep inside your own code, exceptions are often simpler.`
      ],
      analogy: `A courier who fails to deliver leaves a card. You open the letterbox and find either the parcel or the card, never silence.`,
      wrongCode: `type Attempt<Value> = { done: true; value: Value } | { done: false; problem: string };

async function attempt<Value>(work: () => Promise<Value>): Promise<Attempt<Value>> {
  try {
    return { done: true, value: await work() };
  } catch (error) {
    return { done: false, problem: error.message };
  }
}`,
      compilerError: `index.ts(7,36): error TS18046: 'error' is of type 'unknown'.`,
      code: `type Attempt<Value> = { done: true; value: Value } | { done: false; problem: string };

async function attempt<Value>(work: () => Promise<Value>): Promise<Attempt<Value>> {
  try {
    return { done: true, value: await work() };
  } catch (error) {
    return { done: false, problem: error instanceof Error ? error.message : String(error) };
  }
}

const menu = await attempt(async () => ["borscht", "pelmeni"]);
const wine = await attempt(async (): Promise<string> => {
  throw new Error("cellar is locked");
});

console.log(menu.done ? menu.value.length : menu.problem);
console.log(wine.done ? wine.value : wine.problem);`,
      compilerResult: `No errors.`,
      output: `2
cellar is locked`,
      note: `TS18046 appears because error is unknown in a catch clause. Anything can be thrown in JavaScript, including a string.`
    },
    {
      heading: `4.2 Generators that hand out batches`,
      level: `advanced`,
      paragraphs: [
        `Generic functions can be generators too. The type Generator<Yielded> or the simpler Iterable<Yielded> describes what each step of the loop receives. A batching helper takes any iterable and yields arrays, so it works on lists, sets, maps and other generators alike.`,
        `Accepting Iterable<Item> instead of Item[] costs you nothing and doubles the number of things callers can pass.`
      ],
      analogy: `An egg packer does not wait until the hen house is empty. Six eggs, close the box, next box. The last box may be half full.`,
      wrongCode: `function* inBatches<Item>(source: Iterable<Item>, size: number): Generator<Item[]> {
  let batch: Item[] = [];
  for (const item of source) {
    batch.push(item);
    if (batch.length === size) {
      yield item;
      batch = [];
    }
  }
}`,
      compilerError: `index.ts(6,13): error TS2322: Type 'Item' is not assignable to type 'Item[]'.`,
      code: `function* inBatches<Item>(source: Iterable<Item>, size: number): Generator<Item[]> {
  let batch: Item[] = [];
  for (const item of source) {
    batch.push(item);
    if (batch.length === size) {
      yield batch;
      batch = [];
    }
  }
  if (batch.length > 0) yield batch;
}

const wristbands = new Set([501, 502, 503, 504, 505]);
for (const batch of inBatches(wristbands, 2)) {
  console.log(batch.map((id) => \`#\${id}\`).join(" "));
}`,
      compilerResult: `No errors.`,
      output: `#501 #502
#503 #504
#505`,
      note: `Start a new array for every batch instead of emptying the old one with length = 0. Whoever kept a reference to the previous batch would find it empty.`
    }
  ]
};
