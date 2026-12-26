import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `6. Starting, failing and stopping a process`,
  level: `advanced`,
  paragraphs: [
    `A process reports how it went with a number. Zero means success, everything else means failure, and shells, containers and CI systems act on it. Node uses 1 for an uncaught exception.`,
    `There are two ways to set it. process.exit(code) stops at once, even if output is still waiting to be written. Assigning process.exitCode only notes the number, and Node leaves by itself when no work remains. Prefer the second, and keep process.exit for the moments when nothing can be saved.`,
    `For the type checker process.exit has the return type never, so the code behind it counts as unreachable and a check before it narrows. Wrap it in a helper and that knowledge is lost, unless you annotate the helper with never yourself.`
  ],
  analogy: `Leaving a concert by the emergency door is quick, and your coat stays in the cloakroom. Usually you want to collect it first and then go.`,
  wrongCode: `function giveUp(reason: string) {
  console.error(reason);
  process.exit(2);
}

const hall = process.argv[2] as string | undefined;
if (hall === undefined) giveUp("usage: lights <hall>");
console.log(hall.toUpperCase());`,
  compilerError: `index.ts(8,13): error TS18048: 'hall' is possibly 'undefined'.`,
  code: `import { spawnSync } from "node:child_process";

function giveUp(reason: string): never {
  console.error(reason);
  process.exit(2);
}

const hall: string | undefined = ["copernicus"].at(0);
if (hall === undefined) giveUp("no hall given");
console.log(hall.toUpperCase());

const scripts: Record<string, string> = {
  finished: "1 + 1",
  noted: "process.exitCode = 3",
  threw: "throw new Error('fuse blown')",
};
for (const [name, script] of Object.entries(scripts)) {
  console.log(name, spawnSync(process.execPath, ["-e", script]).status);
}`,
  compilerResult: `No errors.`,
  output: `COPERNICUS
finished 0
noted 3
threw 1`,
  note: `process.execPath is the Node binary that is running right now. Starting children with it avoids picking up another version from the PATH.`,
  mistakes: [
    `Calling process.exit() right after a large console.log into a pipe. The end of the output can be lost.`,
    `Registering an uncaughtException listener that logs and carries on. After an unknown failure the state is unknown too. Log it, set the code and leave.`
  ],
  edgeCases: [
    `Reasons of unhandled rejections are typed unknown, because a promise can reject with anything. Narrow before you read a message.`
  ],
  subsections: [
    {
      heading: `6.1 Shutting down when a signal arrives`,
      level: `advanced`,
      paragraphs: [
        `Before a container is stopped it receives SIGTERM, and Ctrl+C sends SIGINT. Without a listener Node ends immediately, with half-answered requests in the air. With a listener you take over the responsibility: stop accepting work, finish what is running, close files, and let the process end.`,
        `The known names form the union NodeJS.Signals. process.on also accepts any other string, because a process is an ordinary event emitter too, so a misspelled signal would compile and never fire. Put the names in a constant typed with the union and the typo is caught. Two more habits make the handler dependable. Run the clean-up only once, since impatient people press Ctrl+C repeatedly. And set a deadline with a timer on which you call unref, so that the timer itself does not keep the process alive.`,
        `Windows knows signals only partly. Ctrl+C arrives as SIGINT, but another process cannot deliver a SIGTERM that you could catch.`
      ],
      analogy: `At closing time a good café locks the entrance, serves the guests who are already seated, and then switches off the light. Pulling the main fuse is faster, and nobody returns.`,
      wrongCode: `const stopSignals: readonly NodeJS.Signals[] = ["SIGINT", "SIGTEMR"];

for (const name of stopSignals) {
  process.on(name, () => console.log("closing the dome"));
}`,
      compilerError: `index.ts(1,59): error TS2820: Type '"SIGTEMR"' is not assignable to type 'Signals'. Did you mean '"SIGTERM"'?`,
      code: `type Cleanup = () => Promise<void>;

function onShutdown(steps: ReadonlyArray<readonly [string, Cleanup]>): (signal: NodeJS.Signals) => Promise<void> {
  let running: Promise<void> | undefined;
  const run = async (signal: NodeJS.Signals) => {
    console.log(\`\${signal}: shutting down\`);
    setTimeout(() => process.exit(1), 5000).unref();
    for (const [name, step] of steps) {
      await step();
      console.log(\`- \${name}\`);
    }
  };
  return (signal) => (running ??= run(signal));
}

const shutdown = onShutdown([
  ["stopped taking requests", async () => {}],
  ["saved the lamp positions", async () => {}],
]);
const stopSignals: readonly NodeJS.Signals[] = ["SIGTERM", "SIGINT"];
for (const name of stopSignals) process.on(name, shutdown);

// simulate two signals so that the example runs on every system
process.emit("SIGTERM", "SIGTERM");
process.emit("SIGINT", "SIGINT");
await shutdown("SIGTERM");
console.log("done");`,
      compilerResult: `No errors.`,
      output: `SIGTERM: shutting down
- stopped taking requests
- saved the lamp positions
done`,
      note: `??= stores the promise of the first run and hands it to every later caller. One line replaces a boolean flag and a waiting loop.`
    },
    {
      heading: `6.2 Stack traces that point at your source`,
      level: `advanced`,
      paragraphs: [
        `When the compiled program throws, the stack trace names lines in dist. With sourceMap: true tsc writes a .js.map file next to each output file, and node --enable-source-maps uses it to translate positions back into your .ts files. Type declarations, blank lines and rewritten syntax shift the numbers, so without the maps you end up searching.`,
        `The option takes effect for modules loaded after it is switched on, so set it on the command line or in NODE_OPTIONS and not somewhere in your code. Deploy the .map files with the .js files, or the flag has nothing to read. Building an Error becomes slower with it, which matters only if your program creates errors in large numbers.`
      ],
      analogy: `A translated novel with the page numbers of the original in the margin lets you quote the right passage to a reader who owns the original.`,
      shell: `npx tsc --watch
node --watch --enable-source-maps dist/main.js`,
      code: `// file: lamp.ts
interface Lamp {
  name: string;
  watts: number;
}

type Check = (lamp: Lamp) => void;

const check: Check = (lamp) => {
  if (lamp.watts > 500) throw new Error(\`\${lamp.name} is too strong\`);
};

check({ name: "zenith", watts: 650 });
// file: index.ts
import { spawnSync } from "node:child_process";

function whereItFailed(...flags: string[]): string {
  const run = spawnSync(process.execPath, [...flags, "lamp.js"], { encoding: "utf8" });
  return run.stderr.match(/lamp\\.(ts|js):\\d+/)?.[0] ?? "not found";
}

console.log("plain:      ", whereItFailed());
console.log("source maps:", whereItFailed("--enable-source-maps"));`,
      compilerResult: `No errors.`,
      output: `plain:       lamp.js:3
source maps: lamp.ts:9`,
      note: `In development run tsc --watch in one terminal and node --watch in another. The first rebuilds, the second restarts when a file it has loaded changes.`
    }
  ]
};
