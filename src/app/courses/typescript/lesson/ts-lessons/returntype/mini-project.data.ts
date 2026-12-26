import { TypeScriptMiniProject } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptMiniProject = {
  title: `Report pipeline for a bike repair shop`,
  description: [
    `A repair shop keeps a list of jobs and wants a morning report. The report consists of sections, each produced by one function. The project defines the sections as plain functions in an object and derives everything else: the type of the full report, the type of a single section, and the parameters of the printer.`,
    `One section is asynchronous because it asks a supplier for stock. SectionResult uses Awaited, so synchronous and asynchronous sections look the same to the printer. runReport carries one assertion where the loop loses track of the names.`,
    `Add a section, for example the number of jobs per mechanic, and look at the errors. The printer complains until you decide how the new section should be shown, because its table of formatters is keyed by the sections.`
  ],
  code: `interface Job {
  bike: string;
  part: "chain" | "tyre" | "brake";
  minutes: number;
  done: boolean;
}

const sections = {
  workload: (jobs: Job[]) => {
    const open = jobs.filter((job) => !job.done);
    return { open: open.length, minutes: open.reduce((sum, job) => sum + job.minutes, 0) };
  },
  finished: (jobs: Job[]) => jobs.filter((job) => job.done).map((job) => job.bike),
  missingParts: async (jobs: Job[]) => {
    const stock = await askSupplier();
    return [...new Set(jobs.map((job) => job.part))].filter((part) => stock[part] === 0);
  },
};

async function askSupplier(): Promise<Record<Job["part"], number>> {
  return { chain: 12, tyre: 0, brake: 4 };
}

type Sections = typeof sections;
type SectionName = keyof Sections;
type SectionResult<N extends SectionName> = Awaited<ReturnType<Sections[N]>>;
type Report = { [N in SectionName]: SectionResult<N> };
type Printers = { [N in SectionName]: (result: SectionResult<N>) => string };

async function runReport(jobs: Job[]): Promise<Report> {
  const pairs = await Promise.all(
    Object.entries(sections).map(async ([name, build]) => [name, await build(jobs)] as const),
  );
  return Object.fromEntries(pairs) as Report;
}

const printers: Printers = {
  workload: ({ open, minutes }) => \`\${open} open jobs, \${(minutes / 60).toFixed(1)} h of work\`,
  finished: (bikes) => \`ready for pickup: \${bikes.join(", ") || "none"}\`,
  missingParts: (parts) => \`order today: \${parts.join(", ") || "nothing"}\`,
};

function print(report: Report): string {
  return [
    printers.workload(report.workload),
    printers.finished(report.finished),
    printers.missingParts(report.missingParts),
  ].join("\\n");
}

const today: Job[] = [
  { bike: "red cargo bike", part: "chain", minutes: 40, done: true },
  { bike: "blue racer", part: "tyre", minutes: 25, done: false },
  { bike: "folding bike", part: "brake", minutes: 50, done: false },
];

console.log(print(await runReport(today)));`,
  compilerResult: `No errors.`,
  output: `2 open jobs, 1.3 h of work
ready for pickup: red cargo bike
order today: tyre`
};
