import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `3. One after another or side by side`,
  level: `intermediate`,
  paragraphs: [
    `Where you put await decides how long your program takes. await first(), then await second() runs them in line: the second one is not even started until the first has finished. Call both, keep the promises, and await them afterwards, and the two overlap.`,
    `The types do not show you the difference. Both versions compile, both give the same values. So ask one question each time: does the second step need the result of the first? If yes, wait in line. If no, you are giving away time.`
  ],
  analogy: `You put the kettle on and stand beside it until it boils. Then you slice the bread. Or you slice the bread while the kettle does its thing.`,
  diagram: `in line        first  |=====|
               second        |=====|
overlapping    first  |=====|
               second |=====|`,
  code: `const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

async function step(name: string, ms: number, log: string[]): Promise<string> {
  log.push(\`+\${name}\`);
  await sleep(ms);
  log.push(\`-\${name}\`);
  return name;
}

const inLine: string[] = [];
await step("kettle", 40, inLine);
await step("bread", 5, inLine);
console.log(inLine.join(" "));

const overlapping: string[] = [];
const kettle = step("kettle", 40, overlapping);
const bread = step("bread", 5, overlapping);
console.log(await Promise.all([kettle, bread]));
console.log(overlapping.join(" "));`,
  compilerResult: `No errors. Promise.all returns the values in the order of the input, although bread was finished first.`,
  output: `+kettle -kettle +bread -bread
[ 'kettle', 'bread' ]
+kettle +bread -bread -kettle`,
  note: `JavaScript still runs your code on a single thread. What overlaps is the waiting, for a disk, a network or a timer.`,
  mistakes: [
    `Awaiting independent requests one by one out of habit. Three calls of 200 ms take 600 ms that way, instead of about 200.`,
    `Making everything parallel, including steps that write to the same record. The order of those writes is then a matter of luck.`
  ],
  edgeCases: [
    `Even without await the call itself is synchronous up to its first pause. A function that parses a huge file before its first await holds up everything started after it.`
  ],
  subsections: [
    {
      heading: `3.1 Array callbacks that return promises`,
      level: `intermediate`,
      paragraphs: [
        `map with an async callback is fine as long as Promise.all follows. The other array methods are traps. filter, some, every and find look at the return value of the callback right away and do not wait. What they see is a promise, and every object counts as true.`,
        `TypeScript lets this pass, since the callback of filter is declared to return unknown. Compute the answers first, then filter synchronously with the finished booleans.`
      ],
      analogy: `You ask at each door whether anyone is home, and before a single answer comes you tick all the houses, because at each one you did ask.`,
      wrongCode: `async function inStock(yarn: string): Promise<boolean> {
  return yarn !== "teal";
}

const wanted = ["moss", "teal", "rust"];
const available = wanted.filter(async (yarn) => await inStock(yarn));
console.log(available);`,
      compilerError: `No compiler error. At runtime:
[ 'moss', 'teal', 'rust' ]`,
      code: `async function inStock(yarn: string): Promise<boolean> {
  return yarn !== "teal";
}

async function filterAsync<T>(items: readonly T[], keep: (item: T) => Promise<boolean>): Promise<T[]> {
  const answers = await Promise.all(items.map(keep));
  return items.filter((_item, index) => answers[index]);
}

const wanted = ["moss", "teal", "rust"];
console.log(await filterAsync(wanted, inStock));`,
      compilerResult: `No errors.`,
      output: `[ 'moss', 'rust' ]`,
      note: `some and every have the same hole. For them a for...of loop with an await inside is better anyway: it can stop at the first answer that settles the question.`
    },
    {
      heading: `3.2 Started early, awaited too late`,
      level: `advanced`,
      paragraphs: [
        `Overlapping by hand has a catch. Start two promises, await the slow one first, and suppose the other one fails in the meantime. At that moment nobody is listening to it. Node reports an unhandled rejection and ends the process, even though the line that would have handled the error was only a little further down.`,
        `Promise.all avoids that. It attaches itself to every promise the moment you call it. So the rule is short: if you start several things, hand all of them to a combinator before the first await.`
      ],
      analogy: `Two pans on the stove, and you watch only the left one. The right one does not wait until you have time for its smoke.`,
      wrongCode: `const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

async function reserveHall(): Promise<string> {
  await sleep(60);
  return "hall reserved";
}
async function hireBand(): Promise<string> {
  await sleep(5);
  throw new Error("band is on tour");
}

const hall = reserveHall();
const band = hireBand();
try {
  console.log(await hall, await band);
} catch {
  console.log("handled");
}`,
      compilerError: `No compiler error. At runtime:
Error: band is on tour`,
      code: `const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

async function reserveHall(): Promise<string> {
  await sleep(60);
  return "hall reserved";
}
async function hireBand(): Promise<string> {
  await sleep(5);
  throw new Error("band is on tour");
}

try {
  const [hall, band] = await Promise.all([reserveHall(), hireBand()]);
  console.log(hall, band);
} catch (error) {
  console.log("handled:", error instanceof Error ? error.message : "unknown");
}`,
      compilerResult: `No errors.`,
      output: `handled: band is on tour`,
      note: `The word handled never appears in the first version. The try block is there, but the process is gone before await band is reached.`
    }
  ]
};
