import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `6. Many values over time`,
  level: `advanced`,
  paragraphs: [
    `A promise delivers once. For a series of values, such as the pages of a listing or messages from a socket, there is AsyncIterable<T>. You consume it with for await, which waits for each value before it runs the loop body. The next value is requested only when the body is done, so a slow consumer slows the producer down and memory stays flat.`,
    `The simplest way to produce one is an async generator, a function with async and an asterisk that yields values. How generators work in detail is the subject of the Iterators and Generators lesson. For the consumer only the type AsyncIterable<T> counts, and as a parameter type it is the best choice, because any source fits.`
  ],
  analogy: `Reading a novel in instalments. You fetch the next issue when you have finished this one, and if the story bores you, you stop buying it.`,
  wrongCode: `async function* logbookPages(): AsyncGenerator<string[]> {
  yield ["fog", "calm"];
}

for (const page of logbookPages()) {
  console.log(page.length);
}`,
  compilerError: `index.ts(5,20): error TS2488: Type 'AsyncGenerator<string[], any, unknown>' must have a '[Symbol.iterator]()' method that returns an iterator.`,
  code: `const logbook = [["fog", "calm"], ["gale"], ["clear", "swell", "calm"]];

async function* pages(): AsyncGenerator<string[]> {
  for (const [index, page] of logbook.entries()) {
    console.log(\`request page \${index + 1}\`);
    await Promise.resolve();
    yield page;
  }
}

async function findEntry(source: AsyncIterable<string[]>, word: string): Promise<number> {
  let position = 0;
  for await (const page of source) {
    const hit = page.indexOf(word);
    if (hit >= 0) return position + hit + 1;
    position += page.length;
  }
  return -1;
}

console.log(\`entry \${await findEntry(pages(), "gale")}\`);`,
  compilerResult: `No errors. The third page is never requested. Leaving the loop early ends the generator.`,
  output: `request page 1
request page 2
entry 3`,
  note: `Node's readable streams are async iterables as well. for await (const chunk of stream) replaces the data, end and error events for simple cases.`,
  mistakes: [
    `Collecting everything into an array before processing it. With an async iterable you had the chance to hold one page in memory, and gave it away.`,
    `Running for await over an array of promises that were already started. It handles them in order, and a later one that fails early is an unhandled rejection again.`
  ],
  edgeCases: [
    `for await also accepts ordinary iterables and awaits each element. It is legal, and with a list of promises it is usually the wrong tool.`
  ],
  subsections: [
    {
      heading: `6.1 At most three at a time`,
      level: `advanced`,
      paragraphs: [
        `Between one after another and all at once lies what you need most often: a limit. Starting a thousand requests together earns you refused connections. A pool starts a fixed number of workers. Each takes the next index, does the job, stores the result at that index and comes back for more.`,
        `No lock is needed for the shared counter. Between reading and increasing next there is no await, so no other worker can get in between.`
      ],
      analogy: `Four tills, one queue. Whoever is free takes the next customer, and nobody has to plan who goes where.`,
      wrongCode: `async function pool<In, Out>(items: In[], limit: number, work: (item: In) => Promise<Out>): Promise<Out[]> {
  const running = items.slice(0, limit).map(work);
  return running;
}`,
      compilerError: `index.ts(3,3): error TS2322: Type 'Promise<Out>[]' is not assignable to type 'Out[]'.
  Type 'Promise<Out>' is not assignable to type 'Out'.
    'Out' could be instantiated with an arbitrary type which could be unrelated to 'Promise<Out>'.`,
      code: `const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

async function pool<In, Out>(
  items: readonly In[],
  limit: number,
  work: (item: In) => Promise<Out>,
): Promise<Out[]> {
  const results = new Array<Out>(items.length);
  let next = 0;
  async function worker(): Promise<void> {
    while (next < items.length) {
      const index = next++;
      results[index] = await work(items[index]);
    }
  }
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker));
  return results;
}

let active = 0;
let peak = 0;
const labels = await pool([4, 1, 3, 2, 5], 2, async (crate) => {
  peak = Math.max(peak, ++active);
  await sleep(crate * 4);
  active -= 1;
  return \`crate \${crate}\`;
});
console.log(labels.join(", "));
console.log(\`peak \${peak}\`);`,
      compilerResult: `No errors.`,
      output: `crate 4, crate 1, crate 3, crate 2, crate 5
peak 2`,
      note: `If one job throws, the pool rejects, but the other workers go on taking jobs. Catch inside work, or have the workers check a signal, if that is not what you want.`
    },
    {
      heading: `6.2 A queue between producer and consumer`,
      level: `advanced`,
      paragraphs: [
        `Events push values at you. A for await loop pulls them. The piece in between is a queue: push stores a value or hands it directly to a waiting consumer, close ends the loop. Implementing AsyncIterable<T> needs one method, [Symbol.asyncIterator], that returns an object with next.`,
        `Two situations have to be covered. Values may arrive before anybody asks, so they are buffered. Or somebody asks before there is a value, and then you store the resolve function of a promise and call it later. That is the deferred from above in a new role.`
      ],
      analogy: `The hatch between kitchen and dining room. Either plates are waiting for a waiter, or a waiter is waiting for a plate, never both.`,
      wrongCode: `class Hatch<T> implements AsyncIterable<T> {
  private plates: T[] = [];

  push(plate: T): void {
    this.plates.push(plate);
  }
}`,
      compilerError: `index.ts(1,7): error TS2420: Class 'Hatch<T>' incorrectly implements interface 'AsyncIterable<T>'.
  Property '[Symbol.asyncIterator]' is missing in type 'Hatch<T>' but required in type 'AsyncIterable<T>'.`,
      code: `class Hatch<T> implements AsyncIterable<T> {
  private readonly plates: T[] = [];
  private readonly waiters: ((result: IteratorResult<T, undefined>) => void)[] = [];
  private closed = false;

  push(plate: T): void {
    const waiter = this.waiters.shift();
    if (waiter) waiter({ value: plate, done: false });
    else this.plates.push(plate);
  }

  close(): void {
    this.closed = true;
    for (const waiter of this.waiters.splice(0)) waiter({ value: undefined, done: true });
  }

  [Symbol.asyncIterator](): AsyncIterator<T, undefined> {
    return {
      next: async () => {
        if (this.plates.length > 0) return { value: this.plates.shift() as T, done: false };
        if (this.closed) return { value: undefined, done: true };
        return new Promise((resolve) => this.waiters.push(resolve));
      },
    };
  }
}

const hatch = new Hatch<string>();
hatch.push("soup");
setTimeout(() => hatch.push("risotto"), 5);
setTimeout(() => hatch.close(), 30);

for await (const plate of hatch) console.log(\`serving \${plate}\`);
console.log("kitchen closed");`,
      compilerResult: `No errors.`,
      output: `serving soup
serving risotto
kitchen closed`,
      note: `The assertion on shift is justified: the length was checked in the same line. Testing the value for undefined instead would break a queue whose T includes undefined.`
    }
  ]
};
