import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `6. Lazy pipelines`,
  level: `advanced`,
  paragraphs: [
    `Because a generator pulls its values from another iterable only when asked, you can put several in a row. A source, a filter, a transformation, a limit: each is a small generic function that takes an Iterable and returns one. Nothing runs until the last one is looped over, and then the values go through the chain individually.`,
    `This differs from a chain of array methods in two ways. There are no intermediate arrays, and the work stops as soon as the consumer has enough. The source can be endless.`,
    `The types are the pleasant part. Each function has type parameters for its input and output, inference connects them, and the callbacks get their parameter types from the step before.`
  ],
  analogy: `On an assembly line, one chair is sanded, painted and packed before the last one has even been cut. If the customer wants two chairs, nobody cuts the wood for fifty.`,
  wrongCode: `function* mapEach<In, Out>(source: Iterable<In>, change: (item: In) => Out): Generator<Out, void, undefined> {
  for (const item of source) yield change(item);
}

const lengths = mapEach(["ash", "beech"], (tree) => tree.length);
for (const length of lengths) {
  console.log(length.toUpperCase());
}`,
  compilerError: `index.ts(7,22): error TS2339: Property 'toUpperCase' does not exist on type 'number'.`,
  code: `function* oddNumbers(): Generator<number, never, undefined> {
  for (let n = 1; ; n += 2) yield n;
}

function* keep<Item>(source: Iterable<Item>, test: (item: Item) => boolean): Generator<Item, void, undefined> {
  for (const item of source) if (test(item)) yield item;
}

function* mapEach<In, Out>(source: Iterable<In>, change: (item: In) => Out): Generator<Out, void, undefined> {
  for (const item of source) yield change(item);
}

function* take<Item>(source: Iterable<Item>, count: number): Generator<Item, void, undefined> {
  if (count <= 0) return;
  for (const item of source) {
    yield item;
    if (--count === 0) return;
  }
}

let tested = 0;
const matches = keep(oddNumbers(), (n) => { tested += 1; return n % 5 === 0; });
console.log([...take(mapEach(matches, (n) => \`house \${n}\`), 3)]);
console.log("numbers tested:", tested);`,
  compilerResult: `No errors.`,
  output: `[ 'house 5', 'house 15', 'house 25' ]
numbers tested: 13`,
  note: `take checks the count after the yield and stops at once. A version that checks at the start of the loop would fetch one more value from the source than it needs, and with a filter in front that can mean a lot of work.`,
  mistakes: [
    `Spreading an endless generator. There is no error, the program just hangs until it runs out of memory.`,
    `Using a pipeline twice. A generator is used up after the first loop, so wrap the chain in a function and call it for each use.`
  ],
  edgeCases: [
    `For a few hundred elements that you need in full, array methods are simpler and normally faster. Laziness pays off for early exits, large inputs and endless sources.`
  ],
  subsections: [
    {
      heading: `6.1 Cleaning up along the chain`,
      level: `advanced`,
      paragraphs: [
        `What happens to the source when the consumer stops in the middle of a pipeline? break calls return on the last generator. This one is paused inside a for...of loop of its own. That loop is left early, so it calls return on its source, and so on to the front. If each step uses for...of or yield*, the signal arrives by itself.`,
        `The chain breaks if a step calls next by hand and does not care about return. Then the finally block of the source is not executed. You have to add your own try and finally in such a step, and forward the call.`
      ],
      analogy: `When the last person in a bucket chain shouts "enough", the word is passed back to the well. If one of them wears headphones, water keeps being drawn for nobody.`,
      wrongCode: `function* readings(): Generator<number, void, undefined> {
  try {
    yield 7; yield 9; yield 4;
  } finally {
    console.log("sensor switched off");
  }
}

function* pairs(source: Iterable<number>): Generator<[number, number], void, undefined> {
  const run = source[Symbol.iterator]();
  for (let a = run.next(), b = run.next(); !a.done && !b.done; a = run.next(), b = run.next()) {
    yield [a.value, b.value];
  }
}

for (const pair of pairs(readings())) {
  console.log(pair);
  break;
}`,
      compilerError: `No compiler error. At runtime:
[ 7, 9 ]`,
      code: `function* readings(): Generator<number, void, undefined> {
  try {
    yield 7; yield 9; yield 4;
  } finally {
    console.log("sensor switched off");
  }
}

function* pairs(source: Iterable<number>): Generator<[number, number], void, undefined> {
  let first: number | undefined;
  for (const value of source) {
    if (first === undefined) {
      first = value;
    } else {
      yield [first, value];
      first = undefined;
    }
  }
}

for (const pair of pairs(readings())) {
  console.log(pair);
  break;
}`,
      compilerResult: `No errors.`,
      output: `[ 7, 9 ]
sensor switched off`,
      note: `The wrong version prints the pair and never switches the sensor off. Prefer for...of in every step, even if a manual next looks more elegant.`
    },
    {
      heading: `6.2 Async generators in brief`,
      level: `advanced`,
      paragraphs: [
        `Put async in front of function* and the body may use await between two yields. The type becomes AsyncGenerator<T, TReturn, TNext>, next returns a promise, and consumers write for await instead of for. A typical case is a source that delivers page by page.`,
        `The rules from this lesson stay valid: nothing runs before the first request, break closes the generator, finally cleans up. The two worlds do not mix by accident. A normal for...of over an async generator is a compile error, and so is spread. The lesson on typing async code covers AsyncIterable and its use with timers and queues.`
      ],
      analogy: `A pen friend sends one letter at a time. You read it, reply, and wait for the postman. Nobody would think of asking for the whole correspondence of next year in one envelope.`,
      wrongCode: `async function* pages(): AsyncGenerator<string[], void, undefined> {
  yield ["moss", "fern"];
}

for (const page of pages()) {
  console.log(page);
}`,
      compilerError: `index.ts(5,20): error TS2488: Type 'AsyncGenerator<string[], void, undefined>' must have a '[Symbol.iterator]()' method that returns an iterator.`,
      code: `const archive = [["moss", "fern"], ["lichen"], ["algae", "ivy"]];

async function loadPage(index: number): Promise<string[]> {
  console.log(\`loading page \${index}\`);
  return archive[index] ?? [];
}

async function* allPlants(): AsyncGenerator<string, void, undefined> {
  for (let index = 0; ; index += 1) {
    const page = await loadPage(index);
    if (page.length === 0) return;
    yield* page;
  }
}

for await (const plant of allPlants()) {
  console.log(plant);
  if (plant === "lichen") break;
}`,
      compilerResult: `No errors.`,
      output: `loading page 0
moss
fern
loading page 1
lichen`,
      note: `The third page is never loaded. With a function that returns Promise<string[]> you would have requested everything before looking at the first plant.`
    },
    {
      heading: `6.3 Older targets and newer helpers`,
      level: `advanced`,
      paragraphs: [
        `With a target of ES2015 or later, all of this is part of the language. If you compile to ES5, TypeScript turns for...of into an index loop, which works for arrays and strings only. For a Set, a Map or a generator you get TS2802. The option downlevelIteration makes the compiler emit helper functions that follow the real protocol. The old environment still needs Symbol and the collections, which no option adds.`,
        `At the other end, newer runtimes bring map, filter, take and more as methods on the iterators themselves. Node has them from version 22, and TypeScript knows them from 5.6 with the esnext library. Both are course only and not usable in this site's code. On Node 20 the small functions of this topic do the job.`
      ],
      analogy: `An old tape deck cannot play from a stick. An adapter makes it possible, at the price of another box on the shelf. The new stereo has the socket built in.`,
      tsconfig: `{
  "compilerOptions": {
    "target": "ES5",
    "module": "commonjs",
    "lib": ["ES2015", "DOM"],
    "strict": true,
    "downlevelIteration": true
  }
}`,
      wrongCode: `const colours = new Set(["ochre", "teal"]);
for (const colour of colours) {
  console.log(colour);
}`,
      compilerError: `index.ts(2,22): error TS2802: Type 'Set<string>' can only be iterated through when using the '--downlevelIteration' flag or with a '--target' of 'es2015' or higher.`,
      code: `const colours = new Set(["ochre", "teal"]);
for (const colour of colours) {
  console.log(colour);
}`,
      compilerResult: `No errors.`,
      emittedJs: `"use strict";
var __values = (this && this.__values) || function(o) {
    var s = typeof Symbol === "function" && Symbol.iterator, m = s && o[s], i = 0;
    if (m) return m.call(o);
    if (o && typeof o.length === "number") return {
        next: function () {
            if (o && i >= o.length) o = void 0;
            return { value: o && o[i++], done: !o };
        }
    };
    throw new TypeError(s ? "Object is not iterable." : "Symbol.iterator is not defined.");
};
var e_1, _a;
var colours = new Set(["ochre", "teal"]);
try {
    for (var colours_1 = __values(colours), colours_1_1 = colours_1.next(); !colours_1_1.done; colours_1_1 = colours_1.next()) {
        var colour = colours_1_1.value;
        console.log(colour);
    }
}
catch (e_1_1) { e_1 = { error: e_1_1 }; }
finally {
    try {
        if (colours_1_1 && !colours_1_1.done && (_a = colours_1.return)) _a.call(colours_1);
    }
    finally { if (e_1) throw e_1.error; }
}`,
      output: `ochre
teal`,
      note: `Look at the size of the output for a loop of three lines. If you do not have to support ES5, raise the target and forget the option.`
    }
  ]
};
