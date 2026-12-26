import { TypeScriptMiniProject } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptMiniProject = {
  title: `Workout session tracker`,
  description: [
    `A sports app records a workout. The planned duration accepts minutes as a number or as text, the heart rate is limited to a sane range, and the summary is calculated on demand. The object is then sent to a server as JSON.`,
    `You will find a computed getter, a setter with a wider type, a getter without a setter, a private setter, a toJSON method and one auto-accessor. A subclass overrides a pair and forwards to super.`,
    `Afterwards try three things: delete the setter from IntervalSession and read what happens at runtime, remove toJSON and look at the names in the output, and assign to calories.`
  ],
  code: `interface SessionJson {
  title: string;
  minutes: number;
  calories: number;
}

class WorkoutSession {
  accessor title = "Untitled";
  private plannedMinutes = 30;
  private beats: number[] = [];
  private rejected = 0;

  get minutes(): number {
    return this.plannedMinutes;
  }

  set minutes(value: number | string) {
    const parsed = typeof value === "number" ? value : Number.parseInt(value, 10);
    if (Number.isNaN(parsed) || parsed <= 0) {
      throw new RangeError(\`not a duration: \${value}\`);
    }
    this.plannedMinutes = parsed;
  }

  get badReadings(): number {
    return this.rejected;
  }

  private set badReadings(value: number) {
    this.rejected = Math.min(value, 99);
  }

  record(heartRate: number): void {
    if (heartRate < 30 || heartRate > 220) {
      this.badReadings += 1;
      return;
    }
    this.beats.push(heartRate);
  }

  get averageRate(): number {
    const sum = this.beats.reduce((total, beat) => total + beat, 0);
    return this.beats.length === 0 ? 0 : Math.round(sum / this.beats.length);
  }

  get calories(): number {
    return Math.round(this.minutes * this.averageRate * 0.07);
  }

  toJSON(): SessionJson {
    return { title: this.title, minutes: this.minutes, calories: this.calories };
  }
}

class IntervalSession extends WorkoutSession {
  constructor(private readonly rounds: number) {
    super();
  }

  override get minutes(): number {
    return super.minutes * this.rounds;
  }

  override set minutes(value: number | string) {
    super.minutes = value;
  }
}

const run = new WorkoutSession();
run.title = "Morning run";
run.minutes = "45 min";
[118, 131, 900, 126].forEach((rate) => run.record(rate));

const sprints = new IntervalSession(6);
sprints.title = "Hill sprints";
sprints.minutes = 4;
[150, 162].forEach((rate) => sprints.record(rate));

console.log(JSON.stringify([run, sprints], null, 2));
console.log("ignored readings:", run.badReadings);
try {
  run.minutes = "soon";
} catch (error) {
  console.log(error instanceof RangeError ? error.message : "failed");
}`,
  compilerResult: `No errors.`,
  output: `[
  {
    "title": "Morning run",
    "minutes": 45,
    "calories": 394
  },
  {
    "title": "Hill sprints",
    "minutes": 24,
    "calories": 262
  }
]
ignored readings: 1
not a duration: soon`
};
