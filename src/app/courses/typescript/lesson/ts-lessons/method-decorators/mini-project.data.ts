import { TypeScriptMiniProject } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptMiniProject = {
  title: `Guarded meter readings`,
  description: [
    `An energy company takes meter readings through a small service. Readings may only be stored by technicians, every change goes into a journal, and the monthly estimate is expensive enough to remember. The three decorators are standard ones, each with one job.`,
    `Look at the order on record. The permission check is on top, so it runs first and a refused call never reaches the journal. Exchange the two lines and the journal will contain an entry for an attempt that was refused. The estimate is remembered per instance and forgotten as soon as a new reading arrives.`
  ],
  code: `interface HasRole {
  readonly role: "technician" | "visitor";
}

const journal: string[] = [];
const estimates = new WeakMap<object, number>();

function technicianOnly<This extends HasRole, Args extends unknown[], Return>(
  method: (this: This, ...args: Args) => Return,
  context: ClassMethodDecoratorContext<This>,
) {
  return function (this: This, ...args: Args): Return {
    if (this.role !== "technician") {
      throw new Error(\`\${String(context.name)} is not allowed for a \${this.role}\`);
    }
    return method.call(this, ...args);
  };
}

function journaled<This, Args extends unknown[], Return>(
  method: (this: This, ...args: Args) => Return,
  context: ClassMethodDecoratorContext,
) {
  return function (this: This, ...args: Args): Return {
    journal.push(\`\${String(context.name)}(\${args.join(", ")})\`);
    return method.call(this, ...args);
  };
}

function rememberedEstimate<This extends object>(
  method: (this: This) => number,
  _context: ClassMethodDecoratorContext<This>,
) {
  return function (this: This): number {
    const known = estimates.get(this);
    if (known !== undefined) {
      return known;
    }
    const fresh = method.call(this);
    estimates.set(this, fresh);
    return fresh;
  };
}

class MeterService implements HasRole {
  readonly #readings: number[] = [];
  calculations = 0;

  constructor(readonly role: HasRole["role"]) {}

  @technicianOnly
  @journaled
  record(kwh: number): number {
    estimates.delete(this);
    return this.#readings.push(kwh);
  }

  @rememberedEstimate
  estimate(): number {
    this.calculations += 1;
    const total = this.#readings.reduce((sum, kwh) => sum + kwh, 0);
    return total / Math.max(this.#readings.length, 1);
  }
}

const technician = new MeterService("technician");
technician.record(310);
technician.record(290);
console.log(technician.estimate(), technician.estimate(), "calculations:", technician.calculations);
technician.record(330);
console.log(technician.estimate(), "calculations:", technician.calculations);

try {
  new MeterService("visitor").record(1);
} catch (error) {
  console.log(error instanceof Error ? error.message : error);
}
console.log(journal.join(" | "));`,
  compilerResult: `No errors.`,
  output: `300 300 calculations: 1
310 calculations: 2
record is not allowed for a visitor
record(310) | record(290) | record(330)`
};
