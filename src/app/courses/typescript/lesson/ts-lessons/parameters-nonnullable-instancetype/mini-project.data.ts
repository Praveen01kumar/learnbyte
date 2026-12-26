import { TypeScriptMiniProject } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptMiniProject = {
  title: `A workbench that runs stations`,
  description: [
    `A small workshop has stations, each a class. A job names a station, a method on it and the arguments. The bench creates each station once, runs the jobs and informs an optional listener. Every type in the job is derived: the station object from the class, the arguments from the method, the listener's arguments from the settings.`,
    `The central piece is Job. It is a union that contains one entry for each station and method, with the matching tuple in args. Writing a job with a wrong argument is therefore an error in the list of jobs, before anything runs. In the runner the connection between name and arguments has to be asserted once, because the union has been taken apart by then.`,
    `Try to add a class Polisher with a method shine(rounds: number) to the table. Jobs for it are available at once, and the compiler asks for the missing entry in benches. Then give cut a third required parameter, and both saw jobs are reported.`
  ],
  code: `class Saw {
  private cuts = 0;
  cut(wood: string, lengthCm: number): string {
    this.cuts += 1;
    return \`cut \${this.cuts}: \${wood} to \${lengthCm} cm\`;
  }
}

class Press {
  glue(parts: string[], minutes = 30): string {
    return \`glued \${parts.join(" + ")} for \${minutes} min\`;
  }
  release(): string {
    return "press is free";
  }
}

const stations = { saw: Saw, press: Press };

type Stations = typeof stations;
type Station<Name extends keyof Stations> = InstanceType<Stations[Name]>;
type ArgumentsOf<T> = T extends (...args: infer Args) => string ? Args : never;

type Job = {
  [Name in keyof Stations]: {
    [Method in keyof Station<Name>]: { station: Name; method: Method; args: ArgumentsOf<Station<Name>[Method]> };
  }[keyof Station<Name>];
}[keyof Stations];

interface BenchSettings {
  jobs: Job[];
  onStep?: (step: number, report: string) => void;
}
type StepArgs = Parameters<NonNullable<BenchSettings["onStep"]>>;

function runBench({ jobs, onStep }: BenchSettings): StepArgs[] {
  const benches: { [Name in keyof Stations]: Station<Name> } = {
    saw: new stations.saw(),
    press: new stations.press(),
  };
  return jobs.map((job, index) => {
    const bench = benches[job.station] as unknown as Record<string, (...args: Job["args"]) => string>;
    const step: StepArgs = [index + 1, bench[job.method](...job.args)];
    onStep?.(...step);
    return step;
  });
}

const jobs: Job[] = [
  { station: "saw", method: "cut", args: ["oak", 80] },
  { station: "saw", method: "cut", args: ["oak", 45] },
  { station: "press", method: "glue", args: [["leg", "top"]] },
  { station: "press", method: "release", args: [] },
];

const steps = runBench({ jobs, onStep: (step, report) => console.log(\`\${step}. \${report}\`) });
console.log(\`\${steps.length} steps, last: \${steps[steps.length - 1][1]}\`);`,
  compilerResult: `No errors.`,
  output: `1. cut 1: oak to 80 cm
2. cut 2: oak to 45 cm
3. glued leg + top for 30 min
4. press is free
4 steps, last: press is free`
};
