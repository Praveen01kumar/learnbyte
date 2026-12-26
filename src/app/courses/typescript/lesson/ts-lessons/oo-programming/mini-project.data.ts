import { TypeScriptMiniProject } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptMiniProject = {
  title: `Repair workshop job board`,
  description: [
    `A bicycle workshop needs a board of jobs. Each kind of job estimates its own price, a job can only move forward through its states, and progress is announced through whichever channel the shop owner prefers.`,
    `All the ideas appear once. The state is private and changes only in advance. RepairJob holds the shared half, and the two job types supply the rest. The board does not know which kinds exist, and the announcer is a part you pass in.`,
    `After running it, add a third job type without touching JobBoard, then try to set the state from outside and read the error.`
  ],
  code: `type JobState = "waiting" | "in progress" | "done";
type Announcer = (message: string) => void;

abstract class RepairJob {
  private state: JobState = "waiting";

  constructor(readonly customer: string) {}

  protected abstract hours(): number;
  protected abstract parts(): number;

  estimate(): number {
    return this.hours() * 45 + this.parts();
  }

  advance(): JobState {
    if (this.state === "done") {
      throw new Error(\`\${this.customer}: job is already done\`);
    }
    this.state = this.state === "waiting" ? "in progress" : "done";
    return this.state;
  }
}

class PunctureJob extends RepairJob {
  constructor(customer: string, private readonly wheels: number) {
    super(customer);
  }
  protected override hours(): number {
    return 0.5 * this.wheels;
  }
  protected override parts(): number {
    return 6 * this.wheels;
  }
}

class GearJob extends RepairJob {
  protected override hours(): number {
    return 1.5;
  }
  protected override parts(): number {
    return 38;
  }
}

class JobBoard {
  private readonly jobs: RepairJob[] = [];

  constructor(private readonly announce: Announcer) {}

  add(job: RepairJob): this {
    this.jobs.push(job);
    return this;
  }

  workOn(customer: string): void {
    const job = this.jobs.find((item) => item.customer === customer);
    if (job === undefined) {
      this.announce(\`no job for \${customer}\`);
      return;
    }
    this.announce(\`\${customer}: \${job.advance()}\`);
  }

  total(): number {
    return this.jobs.reduce((sum, job) => sum + job.estimate(), 0);
  }
}

const board = new JobBoard((message) => console.log(">", message));
board.add(new PunctureJob("Hedda", 2)).add(new GearJob("Karim"));

console.log("estimated total:", board.total());
board.workOn("Hedda");
board.workOn("Hedda");
board.workOn("Nils");
try {
  board.workOn("Hedda");
} catch (error) {
  console.log(error instanceof Error ? error.message : "failed");
}`,
  compilerResult: `No errors.`,
  output: `estimated total: 162.5
> Hedda: in progress
> Hedda: done
> no job for Nils
Hedda: job is already done`
};
