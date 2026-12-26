import { TypeScriptMiniProject } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptMiniProject = {
  title: `A typed work queue for a festival office`,
  description: [
    `On the morning of a festival the office has a pile of jobs: print passes, confirm riders, look up the weather. Some fail the first time. The project combines the helpers of this lesson into a small runner that processes jobs of any kind in batches, retries them, and reports results with their input next to them.`,
    `Notice how few annotations the bottom half needs. The job list has a type, everything after it is inferred: the runner knows what each worker returns and the reports know what went in.`,
    `As an extension, let runAll accept a callback that is informed after every batch. Decide what type it should receive before you write it.`
  ],
  code: `type Report<Job, Result> =
  | { job: Job; ok: true; result: Result; tries: number }
  | { job: Job; ok: false; problem: string };

function* chunksOf<Item>(source: Iterable<Item>, size: number): Generator<Item[]> {
  let chunk: Item[] = [];
  for (const item of source) {
    chunk.push(item);
    if (chunk.length === size) {
      yield chunk;
      chunk = [];
    }
  }
  if (chunk.length > 0) yield chunk;
}

async function runOne<Job, Result>(
  job: Job,
  work: (job: Job, attempt: number) => Promise<Result>,
  maxTries: number,
): Promise<Report<Job, Result>> {
  let problem = "never started";
  for (let tries = 1; tries <= maxTries; tries++) {
    try {
      return { job, ok: true, result: await work(job, tries), tries };
    } catch (error) {
      problem = error instanceof Error ? error.message : String(error);
    }
  }
  return { job, ok: false, problem };
}

async function runAll<Job, Result>(
  jobs: Iterable<Job>,
  work: (job: Job, attempt: number) => Promise<Result>,
  options: { batchSize: number; maxTries: number },
): Promise<Report<Job, Result>[]> {
  const reports: Report<Job, Result>[] = [];
  for (const batch of chunksOf(jobs, options.batchSize)) {
    reports.push(...(await Promise.all(batch.map((job) => runOne(job, work, options.maxTries)))));
  }
  return reports;
}

const passes = [
  { holder: "Marisol", guests: 2 },
  { holder: "Tin Roof", guests: 5 },
  { holder: "Glass", guests: 0 },
];

const reports = await runAll(
  passes,
  async (pass, attempt) => {
    if (pass.holder === "Tin Roof" && attempt === 1) throw new Error("printer jam");
    if (pass.guests === 0) throw new Error("no guests listed");
    return Array.from({ length: pass.guests }, (_, index) => \`\${pass.holder}-\${index + 1}\`);
  },
  { batchSize: 2, maxTries: 2 },
);

for (const report of reports) {
  console.log(
    report.ok
      ? \`\${report.job.holder}: \${report.result.length} passes (tries: \${report.tries})\`
      : \`\${report.job.holder}: \${report.problem}\`,
  );
}`,
  compilerResult: `No errors.`,
  output: `Marisol: 2 passes (tries: 1)
Tin Roof: 5 passes (tries: 2)
Glass: no guests listed`
};
