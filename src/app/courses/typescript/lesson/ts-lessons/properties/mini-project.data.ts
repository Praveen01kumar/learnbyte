import { TypeScriptMiniProject } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptMiniProject = {
  title: `Field station weather logger`,
  description: [
    `A logger at a mountain hut collects readings, keeps its calibration secret, and sends a report to the valley. All kinds of fields meet here: readonly identity, an optional note, a private mutable list behind a readonly view, a # field for the calibration, and a toJSON method that decides what is transmitted.`,
    `After running it, delete toJSON and look at what would be sent. Then try to push a reading into station.readings from outside, and to change the station id in a method.`
  ],
  code: `interface Reading {
  readonly hour: number;
  readonly celsius: number;
}

interface StationReport {
  id: string;
  readings: number;
  coldest: number | null;
  note?: string;
}

class WeatherLogger {
  readonly id: string;
  note?: string;
  private readonly log: Reading[] = [];
  #offset: number;

  constructor(id: string, offset = 0) {
    this.id = id;
    this.#offset = offset;
  }

  get readings(): readonly Reading[] {
    return this.log;
  }

  record(hour: number, rawCelsius: number): this {
    const celsius = Math.round((rawCelsius + this.#offset) * 10) / 10;
    this.log.push({ hour, celsius });
    return this;
  }

  recalibrate(offset: number): void {
    this.#offset = offset;
    this.note = \`offset changed after \${this.log.length} readings\`;
  }

  get coldest(): number | undefined {
    if (this.log.length === 0) {
      return undefined;
    }
    return Math.min(...this.log.map((reading) => reading.celsius));
  }

  toJSON(): StationReport {
    const report: StationReport = {
      id: this.id,
      readings: this.log.length,
      coldest: this.coldest ?? null,
    };
    if (this.note !== undefined) {
      report.note = this.note;
    }
    return report;
  }
}

const hut = new WeatherLogger("HUT-2140", -0.4);
const lake = new WeatherLogger("LAKE-3");

hut.record(6, -7.2).record(9, -3.1);
hut.recalibrate(0.1);
hut.record(12, 0.8);

console.log(hut.readings.map((reading) => \`\${reading.hour}h \${reading.celsius}\`).join(" | "));
console.log(JSON.stringify(hut));
console.log(JSON.stringify(lake));`,
  compilerResult: `No errors.`,
  output: `6h -7.6 | 9h -3.5 | 12h 0.9
{"id":"HUT-2140","readings":3,"coldest":-7.6,"note":"offset changed after 2 readings"}
{"id":"LAKE-3","readings":0,"coldest":null}`
};
