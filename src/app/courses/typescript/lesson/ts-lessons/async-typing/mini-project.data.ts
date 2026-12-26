import { TypeScriptMiniProject } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptMiniProject = {
  title: `Star map tiles for a planetarium`,
  description: [
    `A planetarium renders its night sky from tiles. Requests come in over time through an async iterable, at most two tiles are rendered together, and each one has a deadline. A tile that takes too long is given up and reported. Once the evening is over, no further tiles are started. In this run the presenter loses patience at the first late tile and ends the evening there.`,
    `Look at the types as you read. The requests are an AsyncIterable, so the source could be a socket or a file. An outcome is a union with a tag, so the report has to consider all cases. Two signals do two different jobs: the one for the deadline goes down to the timer and interrupts it, the one for the evening is only checked before a tile starts, so Draco, already running, may finish or miss its own deadline. After running it, change the limit to 1 and compare the order of the lines.`
  ],
  code: `interface Tile {
  name: string;
  renderMs: number;
}

type Outcome =
  | { kind: "ready"; tile: string }
  | { kind: "late"; tile: string }
  | { kind: "skipped"; tile: string };

function wait(ms: number, signal: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    signal.throwIfAborted();
    const stop = (): void => {
      clearTimeout(timer);
      reject(signal.reason);
    };
    const timer = setTimeout(() => {
      signal.removeEventListener("abort", stop);
      resolve();
    }, ms);
    signal.addEventListener("abort", stop, { once: true });
  });
}

async function* requests(tiles: readonly Tile[]): AsyncGenerator<Tile> {
  for (const tile of tiles) {
    await Promise.resolve();
    yield tile;
  }
}

async function render(tile: Tile, deadlineMs: number, evening: AbortSignal): Promise<Outcome> {
  if (evening.aborted) return { kind: "skipped", tile: tile.name };
  console.log(\`start \${tile.name}\`);
  try {
    await wait(tile.renderMs, AbortSignal.timeout(deadlineMs));
    return { kind: "ready", tile: tile.name };
  } catch (error) {
    if (error instanceof DOMException && error.name === "TimeoutError") {
      return { kind: "late", tile: tile.name };
    }
    throw error;
  }
}

async function runShow(
  source: AsyncIterable<Tile>,
  limit: number,
  evening: AbortSignal,
  onOutcome: (outcome: Outcome) => void,
): Promise<void> {
  const running = new Set<Promise<void>>();
  for await (const tile of source) {
    const job: Promise<void> = render(tile, 120, evening).then((outcome) => {
      running.delete(job);
      onOutcome(outcome);
    });
    running.add(job);
    if (running.size >= limit) await Promise.race(running);
  }
  await Promise.all(running);
}

function describe(outcome: Outcome): string {
  switch (outcome.kind) {
    case "ready":
      return \`\${outcome.tile} on the dome\`;
    case "late":
      return \`\${outcome.tile} missed its deadline\`;
    case "skipped":
      return \`\${outcome.tile} not needed any more\`;
  }
}

const evening = new AbortController();
const sky: Tile[] = [
  { name: "Orion", renderMs: 40 },
  { name: "Lyra", renderMs: 5_000 },
  { name: "Cygnus", renderMs: 30 },
  { name: "Draco", renderMs: 200 },
  { name: "Vela", renderMs: 10 },
];

await runShow(requests(sky), 2, evening.signal, (outcome) => {
  console.log(describe(outcome));
  if (outcome.kind === "late") evening.abort();
});`,
  compilerResult: `No errors.`,
  output: `start Orion
start Lyra
Orion on the dome
start Cygnus
Cygnus on the dome
start Draco
Lyra missed its deadline
Vela not needed any more
Draco missed its deadline`
};
