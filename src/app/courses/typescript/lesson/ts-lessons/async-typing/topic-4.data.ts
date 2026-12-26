import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `4. Choosing a combinator`,
  level: `intermediate`,
  paragraphs: [
    `Four static methods combine promises, and they differ in what they wait for. all wants every success and gives up at the first failure. allSettled waits for everything and never rejects. any takes the first success. race takes whatever settles first, good or bad. How Awaited shapes their result types is covered in the Awaited Type lesson. Here the question is which one fits.`,
    `One detail about all is easy to miss. Giving up means that your await throws. The other operations are not cancelled. They carry on, and their effects still happen.`
  ],
  analogy: `Ordering for a table of four. Do you start eating when all plates are there, when the first arrives, or do you wait to hear about each plate, including the one that was dropped?`,
  diagram: `method       waits for            rejects when
all          every success        one fails (at once)
allSettled   every outcome        never
any          first success        all of them fail
race         first outcome        that first outcome is a failure`,
  wrongCode: `const seats = Promise.resolve(48);
const film = Promise.resolve("Night Ferry");

const outcomes = await Promise.allSettled([seats, film]);
console.log(outcomes[0] + 2);`,
  compilerError: `index.ts(5,13): error TS2365: Operator '+' cannot be applied to types 'PromiseSettledResult<number>' and 'number'.`,
  code: `const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));
const events: string[] = [];

async function print(poster: string, ms: number, jam = false): Promise<string> {
  await sleep(ms);
  if (jam) throw new Error(\`\${poster}: paper jam\`);
  events.push(\`\${poster} printed\`);
  return poster;
}

try {
  await Promise.all([print("A3", 5, true), print("A2", 40)]);
} catch (error) {
  events.push(error instanceof Error ? \`gave up, \${error.message}\` : "gave up");
}
await sleep(80);
console.log(events.join("\\n"));`,
  compilerResult: `No errors.`,
  output: `gave up, A3: paper jam
A2 printed`,
  note: `The A2 poster is printed after the program gave up. If that matters, pass a signal to every job and abort it in the catch block.`,
  mistakes: [
    `Using all for a dashboard of independent widgets. One dead service then blanks the entire page, where allSettled would leave one gap.`,
    `Using race to get the fastest successful answer. The fastest one may well be the failure. any ignores failures as long as one success is possible.`
  ],
  edgeCases: [
    `Promise.all([]) resolves with an empty array. Promise.any([]) rejects, and Promise.race([]) never settles.`
  ],
  subsections: [
    {
      heading: `4.1 Tuples, lists and mixed inputs`,
      level: `intermediate`,
      paragraphs: [
        `If you write the array literal directly in the call, Promise.all infers a tuple and every position keeps its own type. Store the same array in a variable first and it becomes a list of a union. The connection between position and type is lost, and each result could be any of the members.`,
        `as const on the variable restores the tuple. For a list that comes from map there is nothing to restore: all elements have the same type and T[] is right.`
      ],
      analogy: `Three labelled envelopes laid side by side, you know which is which. Tip them into a box and you still have three letters, but each could be from anyone.`,
      wrongCode: `const jobs = [Promise.resolve("Studio 2"), Promise.resolve(90)];
const [room, minutes] = await Promise.all(jobs);
console.log(room.toUpperCase(), minutes);`,
      compilerError: `index.ts(3,18): error TS2339: Property 'toUpperCase' does not exist on type 'string | number'.
  Property 'toUpperCase' does not exist on type 'number'.`,
      code: `const jobs = [Promise.resolve("Studio 2"), Promise.resolve(90)] as const;
const [room, minutes] = await Promise.all(jobs);
console.log(room.toUpperCase(), minutes / 2);

const singers = ["alto", "bass"];
const warmups = await Promise.all(
  singers.map(async (voice, index) => ({ voice, scale: index + 3 })),
);
console.log(warmups.map(({ voice, scale }) => \`\${voice}:\${scale}\`).join(" "));`,
      compilerResult: `No errors.`,
      output: `STUDIO 2 45
alto:3 bass:4`,
      note: `Nested promises inside objects are not awaited. Promise.all([{ room: load() }]) gives you the object back with the promise still in it.`
    },
    {
      heading: `4.2 Splitting settled results`,
      level: `intermediate`,
      paragraphs: [
        `After allSettled you often want two lists: what worked and what did not. filter alone does not narrow the element type in TypeScript 5.0, so results.filter(...) followed by .value fails. A type predicate as the callback does it, and because it is generic you write it once.`,
        `The outcomes keep the order of the input. That gives you a way back to the item that failed, which the reason alone often does not name.`
      ],
      analogy: `After a school trip you count two groups: those who are back, and those whose parents need a call. For the second group you want names, not a number.`,
      wrongCode: `const outcomes = await Promise.allSettled([Promise.resolve(12), Promise.reject(new Error("wet"))]);
const values = outcomes.filter((o) => o.status === "fulfilled").map((o) => o.value);`,
      compilerError: `index.ts(2,78): error TS2339: Property 'value' does not exist on type 'PromiseRejectedResult | PromiseFulfilledResult<number> | PromiseFulfilledResult<never>'.
  Property 'value' does not exist on type 'PromiseRejectedResult'.`,
      code: `function isFulfilled<T>(outcome: PromiseSettledResult<T>): outcome is PromiseFulfilledResult<T> {
  return outcome.status === "fulfilled";
}

async function dry(herb: string): Promise<number> {
  if (herb === "basil") throw new Error("still wet");
  return herb.length * 2;
}

const herbs = ["sage", "basil", "thyme"];
const outcomes = await Promise.allSettled(herbs.map(dry));

const grams = outcomes.filter(isFulfilled).map((outcome) => outcome.value);
const again = herbs.filter((_herb, index) => outcomes[index].status === "rejected");
console.log(grams, again);`,
      compilerResult: `No errors.`,
      output: `[ 8, 10 ] [ 'basil' ]`,
      note: `TypeScript 5.5 infers such predicates from simple filter callbacks. The version used here does not, so the function stays.`
    },
    {
      heading: `4.3 First success with Promise.any`,
      level: `advanced`,
      paragraphs: [
        `any is made for sources that are interchangeable, such as mirrors of a file. The result type is the union of the possible values. Only if every source fails does it reject, and then with an AggregateError. Its errors property is declared as any[], one entry per input and in the order of the input.`
      ],
      analogy: `You ring three taxi firms and take the first that says yes. Only after three refusals do you have a problem, and then you have three reasons.`,
      wrongCode: `const mirrors = [Promise.reject(new Error("north down")), Promise.reject(new Error("south down"))];

try {
  await Promise.any(mirrors);
} catch (error) {
  console.log(error.errors.length);
}`,
      compilerError: `index.ts(6,15): error TS18046: 'error' is of type 'unknown'.`,
      code: `async function fetchChart(mirror: string, up: boolean): Promise<string> {
  if (!up) throw new Error(\`\${mirror} down\`);
  return \`chart from \${mirror}\`;
}

async function firstChart(states: Record<string, boolean>): Promise<string> {
  const attempts = Object.entries(states).map(([mirror, up]) => fetchChart(mirror, up));
  try {
    return await Promise.any(attempts);
  } catch (error) {
    if (!(error instanceof AggregateError)) throw error;
    const reasons: unknown[] = error.errors;
    return reasons.map((r) => (r instanceof Error ? r.message : String(r))).join(", ");
  }
}

console.log(await firstChart({ north: false, south: true }));
console.log(await firstChart({ north: false, south: false }));`,
      compilerResult: `No errors.`,
      output: `chart from south
north down, south down`,
      note: `Assigning errors to an unknown[] constant is a small habit that pays off. any would otherwise spread into every line below.`
    }
  ]
};
