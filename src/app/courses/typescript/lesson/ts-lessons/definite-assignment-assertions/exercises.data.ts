import { TypeScriptExercise } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptExercise[] = [
  {
    title: `Close the hole`,
    task: `The function fine(daysLate) should return 0 for up to 3 days, 5 for up to 14 days and 20 beyond that. Declare a let without a value, assign it in branches and return it. No exclamation mark and no dummy value.`,
    hint: `The last branch has to be a plain else. Otherwise the compiler sees a path without an assignment.`,
    solution: `function fine(daysLate: number): number {
  let amount: number;
  if (daysLate <= 3) {
    amount = 0;
  } else if (daysLate <= 14) {
    amount = 5;
  } else {
    amount = 20;
  }
  return amount;
}

console.log(fine(2), fine(9), fine(30));`,
    expectedOutput: `0 5 20`
  },
  {
    title: `Remove the mark`,
    task: `A class Stopwatch has laps!: number[] and a method init that sets it to an empty array. Users have to call init first. Rewrite the class so that the mark and init both disappear. Print the number of laps after two calls to lap.`,
    hint: `The initial value does not depend on anything from outside.`,
    solution: `class Stopwatch {
  private readonly laps: number[] = [];

  lap(seconds: number): this {
    this.laps.push(seconds);
    return this;
  }

  count(): number {
    return this.laps.length;
  }
}

console.log(new Stopwatch().lap(61).lap(59).count());`,
    expectedOutput: `2`
  },
  {
    title: `Repair the model`,
    task: `A base class Model copies the given data into the object. The class Painting extends it, declares title!: string and year!: number, and prints undefined. Fix it with one word per field, and show the title and the year.`,
    hint: `The subclass should describe the fields without creating them.`,
    solution: `class Model {
  constructor(data: object) {
    Object.assign(this, data);
  }
}

class Painting extends Model {
  declare title: string;
  declare year: number;
}

const work = new Painting({ title: "Ferry at Dusk", year: 1911 });
console.log(work.title, work.year);`,
    expectedOutput: `Ferry at Dusk 1911`
  },
  {
    title: `Fail early`,
    task: `Write a class Projector whose lamp is attached later with attach(lumens). Reading brightness before that must throw an Error with the message "No lamp attached". Print the message first and the brightness afterwards.`,
    hint: `An optional private field plus a getter that checks it.`,
    solution: `class Projector {
  private lumens?: number;

  attach(lumens: number): void {
    this.lumens = lumens;
  }

  get brightness(): number {
    if (this.lumens === undefined) {
      throw new Error("No lamp attached");
    }
    return this.lumens;
  }
}

const projector = new Projector();
try {
  console.log(projector.brightness);
} catch (error) {
  console.log(error instanceof Error ? error.message : "failed");
}
projector.attach(2400);
console.log(projector.brightness);`,
    expectedOutput: `No lamp attached
2400`
  }
];
