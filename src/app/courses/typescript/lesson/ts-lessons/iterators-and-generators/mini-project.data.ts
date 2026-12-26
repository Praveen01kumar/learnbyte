import { TypeScriptMiniProject } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptMiniProject = {
  title: `Reading a bird count, line by line`,
  description: [
    `Volunteers send in counts as text. Each line has a place, a species and a number, and some lines are damaged. The program reads the lines lazily, turns them into records, groups them into small batches for storage and keeps a running total that can be asked at any time.`,
    `Every topic of the lesson has a part. Lines come from a generator with try and finally. The parser yields records and returns the number of bad lines, which the report collects through yield*. batches works on any iterable. The tally is a two-way generator behind a small function. And the first loop stops early, which you can see from the message about the closed file.`,
    `As an extension, write a generator that skips records with a count of zero and wrap it around withSummary. Only the line that calls batches has to change.`
  ],
  code: `interface Sighting {
  place: string;
  species: string;
  count: number;
}

const report = \`Reed Lake;heron;3
Reed Lake;coot;x
North Pier;gull;41
North Pier;tern;5
;gull;2
Old Quarry;swift;17\`;

function* linesOf(text: string): Generator<string, void, undefined> {
  console.log("file opened");
  let start = 0;
  try {
    while (start <= text.length) {
      const end = text.indexOf("\\n", start);
      yield text.slice(start, end === -1 ? undefined : end);
      if (end === -1) return;
      start = end + 1;
    }
  } finally {
    console.log("file closed");
  }
}

function* parse(lines: Iterable<string>): Generator<Sighting, number, undefined> {
  let damaged = 0;
  for (const line of lines) {
    const [place, species, count] = line.split(";");
    if (!place || !species || !/^\\d+$/.test(count ?? "")) {
      damaged += 1;
      continue;
    }
    yield { place, species, count: Number(count) };
  }
  return damaged;
}

function* batches<Item>(source: Iterable<Item>, size: number): Generator<Item[], void, undefined> {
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

function* tallyMachine(): Generator<ReadonlyMap<string, number>, never, Sighting> {
  const totals = new Map<string, number>();
  while (true) {
    const { place, count } = yield totals;
    totals.set(place, (totals.get(place) ?? 0) + count);
  }
}

function createTally(): (sighting: Sighting) => ReadonlyMap<string, number> {
  const machine = tallyMachine();
  machine.next();
  return (sighting) => machine.next(sighting).value;
}

for (const { species, count } of parse(linesOf(report))) {
  if (count > 40) {
    console.log(\`big flock: \${count} x \${species}\`);
    break;
  }
}

function* withSummary(text: string): Generator<Sighting, void, undefined> {
  const damaged = yield* parse(linesOf(text));
  console.log(\`damaged lines: \${damaged}\`);
}

const addToTally = createTally();
for (const batch of batches(withSummary(report), 3)) {
  let totals: ReadonlyMap<string, number> = new Map();
  for (const sighting of batch) totals = addToTally(sighting);
  console.log(\`stored \${batch.length}, totals so far:\`, Object.fromEntries(totals));
}`,
  compilerResult: `No errors.`,
  output: `file opened
big flock: 41 x gull
file closed
file opened
stored 3, totals so far: { 'Reed Lake': 3, 'North Pier': 46 }
file closed
damaged lines: 2
stored 1, totals so far: { 'Reed Lake': 3, 'North Pier': 46, 'Old Quarry': 17 }`
};
