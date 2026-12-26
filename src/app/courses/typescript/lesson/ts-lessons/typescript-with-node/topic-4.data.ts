import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `4. Streams: working on data in pieces`,
  level: `intermediate`,
  paragraphs: [
    `A stream hands you data as it arrives instead of all at once. Files, network connections, compression and standard input are all streams in Node, and one interface covers them. The memory you need depends on the size of a piece, not on the size of the file.`,
    `In TypeScript you consume a readable stream with for await. The catch is the type of a piece: the declarations say any. A stream may deliver Buffers, strings or, in object mode, arbitrary values, and the type of the stream does not record which. So annotate the loop value yourself at the first line of the loop, and make sure the annotation is true. Setting an encoding on the stream is what turns the pieces into strings.`,
    `Pieces end wherever the buffer was full. That may be in the middle of a line, or even in the middle of a character. Decode each Buffer separately and those characters break. With an encoding set, Node keeps the unfinished bytes back and joins them with the next piece.`
  ],
  analogy: `Water through a garden hose fills a pool without anybody ever carrying the whole pool. But a bucket held under the hose stops when it is full, not when a sentence is finished.`,
  wrongCode: `import { Readable } from "node:stream";

const bytes = Buffer.from("Süd");
const source = Readable.from([bytes.subarray(0, 2), bytes.subarray(2)]);

let label = "";
for await (const piece of source) label += piece.toString("utf8");
console.log(label, label === "Süd");`,
  compilerError: `No compiler error. At runtime:
S��d false`,
  code: `import { createReadStream } from "node:fs";
import { rm, writeFile } from "node:fs/promises";

await writeFile("caption.txt", "Süd-Milchstraße über Island");
try {
  const source = createReadStream("caption.txt", { encoding: "utf8", highWaterMark: 5 });
  let pieces = 0;
  let caption = "";
  for await (const piece of source) {
    const text: string = piece;
    pieces += 1;
    caption += text;
  }
  console.log(\`\${pieces} pieces: \${caption}\`);
} finally {
  await rm("caption.txt");
}`,
  compilerResult: `No errors.`,
  output: `6 pieces: Süd-Milchstraße über Island`,
  note: `highWaterMark is the buffer size in bytes. Five is absurdly small and only there to force many pieces. File streams use 64 KiB by default.`,
  mistakes: [
    `Assuming that one piece equals one line or one JSON document. It works with small test files and fails with the first large one.`,
    `Listening for data events and forgetting the error event. An unhandled error event ends the process.`
  ],
  edgeCases: [
    `The any from a stream spreads like every other any. The annotation on the first line of the loop is what stops it.`
  ],
  subsections: [
    {
      heading: `4.1 Reading a file line by line`,
      level: `intermediate`,
      paragraphs: [
        `For text files you usually want lines. node:readline does the joining and splitting, and its async iterator is typed as string, so no annotation is needed. Set crlfDelay to Infinity and a Windows line ending always counts as a single break.`,
        `Turn it into an async generator that yields parsed records and the rest of the program no longer knows there is a file involved. This is a comfortable shape for log files and exports that do not fit in memory.`
      ],
      analogy: `A court reporter reads the transcript back one sentence at a time. Nobody asks how many pages are in the folder.`,
      wrongCode: `import { createInterface } from "node:readline";
import { Readable } from "node:stream";

const lines = createInterface({ input: Readable.from(["7;Vega\\n"]) });
for await (const line of lines) {
  const seconds: number = line;
  console.log(seconds);
}`,
      compilerError: `index.ts(6,9): error TS2322: Type 'string' is not assignable to type 'number'.`,
      code: `import { createInterface } from "node:readline";
import { Readable } from "node:stream";

interface Exposure {
  star: string;
  seconds: number;
}

async function* exposures(input: Readable): AsyncGenerator<Exposure> {
  for await (const line of createInterface({ input, crlfDelay: Infinity })) {
    const [seconds, star] = line.split(";");
    if (star !== undefined && Number(seconds) > 0) yield { star, seconds: Number(seconds) };
  }
}

const log = Readable.from(["7;Ve", "ga\\r\\n# clouds\\n12;", "Altair\\n"]);
for await (const { star, seconds } of exposures(log)) {
  console.log(star.padEnd(8), seconds);
}`,
      compilerResult: `No errors.`,
      output: `Vega     7
Altair   12`,
      note: `The input arrives in three pieces that cut "Vega" in half. The lines come out whole.`
    },
    {
      heading: `4.2 Connecting streams with pipeline`,
      level: `advanced`,
      paragraphs: [
        `To change data on its way, put a Transform between a source and a target. Connect them with pipeline from node:stream/promises. It waits until everything is written, slows the source down when the target cannot keep up, and destroys all streams if one of them fails. The older a.pipe(b) does not do that last part, and leaks open files when something breaks.`,
        `In the transform function the chunk is any again. Annotate it with what the previous stream delivers. Its callback takes an error or null first and the new piece second, and forgetting to call it makes the pipeline wait forever.`
      ],
      analogy: `On a bottling line the belt slows down when the packing station is full, and one red button stops all machines. Three machines with people running between them have neither.`,
      wrongCode: `import { Transform } from "node:stream";

const shout = new Transform({
  transform(chunk: Buffer, encoding, done) {
    done(chunk.toString("utf8").toUpperCase());
  },
});`,
      compilerError: `index.ts(5,10): error TS2345: Argument of type 'string' is not assignable to parameter of type 'Error'.`,
      code: `import { Readable, Transform, Writable } from "node:stream";
import { pipeline } from "node:stream/promises";

let received = "";
const redact = new Transform({
  transform(chunk: Buffer, _encoding, done) {
    done(null, chunk.toString("utf8").replace(/\\d/g, "*"));
  },
});
const screen = new Writable({
  write(chunk: Buffer, _encoding, done) {
    received += chunk.toString("utf8");
    done();
  },
});

await pipeline(Readable.from(["seat 14, ", "row 3"]), redact, screen);
console.log(received);

const broken = new Transform({
  transform(_chunk: Buffer, _encoding, done) {
    done(new Error("projector offline"));
  },
});
await pipeline(Readable.from(["x"]), broken, new Writable({ write: (_c, _e, done) => done() }))
  .catch((error: Error) => console.log(error.message));`,
      compilerResult: `No errors.`,
      output: `seat **, row *
projector offline`,
      note: `This transform decodes every chunk separately, which is safe for digits and plain ASCII only. For arbitrary text use a StringDecoder or split into lines first.`
    },
    {
      heading: `4.3 Events with checked payloads`,
      level: `advanced`,
      paragraphs: [
        `Many Node objects are event emitters, and for the built-in ones the declarations list the event names and listener arguments. For an emitter of your own they know nothing: with the @types/node used here, listeners receive any[], so a wrong annotation in a listener compiles.`,
        `Newer releases of @types/node make EventEmitter generic over a map of events. Independently of that version, a small wrapper works: keep the emitter private and expose one method to publish and one to subscribe, both generic over your own event map. The type parameters do the checking, and node:events does the work. For a hand-written emitter without node:events, look at the Rest Parameters lesson.`
      ],
      analogy: `A public notice board accepts any scrap of paper. Put a clerk in front of it who only takes completed forms, and the people reading the board can trust what hangs there.`,
      wrongCode: `import { EventEmitter } from "node:events";

const dome = new EventEmitter();
dome.on("rotated", (degrees: number) => {
  console.log(degrees + 10);
});
dome.emit("rotated", "90");`,
      compilerError: `No compiler error. At runtime:
9010`,
      code: `import { EventEmitter } from "node:events";

interface DomeEvents {
  rotated: { degrees: number };
  showEnded: { title: string; guests: number };
}

class DomeSignals {
  readonly #emitter = new EventEmitter();

  subscribe<Name extends keyof DomeEvents>(name: Name, listener: (event: DomeEvents[Name]) => void): () => void {
    this.#emitter.on(name, listener);
    return () => this.#emitter.off(name, listener);
  }
  publish<Name extends keyof DomeEvents>(name: Name, event: DomeEvents[Name]): boolean {
    return this.#emitter.emit(name, event);
  }
}

const signals = new DomeSignals();
const stop = signals.subscribe("rotated", ({ degrees }) => console.log("now at", degrees + 10));
signals.publish("rotated", { degrees: 90 });
stop();
console.log("anyone listening?", signals.publish("rotated", { degrees: 180 }));`,
      compilerResult: `No errors.`,
      output: `now at 100
anyone listening? false`,
      note: `Do not name one of your own events "error" unless you mean it. An emitter throws when that event has no listener.`
    }
  ]
};
