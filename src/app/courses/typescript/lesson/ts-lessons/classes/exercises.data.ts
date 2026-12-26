import { TypeScriptExercise } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptExercise[] = [
  {
    title: `Count the laps`,
    task: `Write a class LapCounter with a runner name, a lap count that starts at zero and a method lap that adds one and returns the new count. Create two counters, use one of them twice and the other once, and print both.`,
    hint: `Only the name has to come in through the constructor. The count can have an initial value.`,
    solution: `class LapCounter {
  laps = 0;

  constructor(readonly runner: string) {}

  lap(): number {
    this.laps += 1;
    return this.laps;
  }
}

const sana = new LapCounter("Sana");
const viktor = new LapCounter("Viktor");
sana.lap();
sana.lap();
viktor.lap();
console.log(sana.runner, sana.laps);
console.log(viktor.runner, viktor.laps);`,
    expectedOutput: `Sana 2
Viktor 1`
  },
  {
    title: `Number the raffle tickets`,
    task: `Create a RaffleTicket class that gives every ticket the next number, starting at 100. The number must be readable and not assignable. Print the numbers of three tickets and the total sold.`,
    hint: `Keep a counter in a static field. Let the constructor derive the readonly number from it and then raise the counter.`,
    solution: `class RaffleTicket {
  static readonly firstNumber = 100;
  private static sold = 0;
  readonly number: number;

  constructor(readonly buyer: string) {
    this.number = RaffleTicket.firstNumber + RaffleTicket.sold;
    RaffleTicket.sold += 1;
  }

  static get totalSold(): number {
    return RaffleTicket.sold;
  }
}

const raffle = ["Moss", "Yara", "Moss"].map((buyer) => new RaffleTicket(buyer));
console.log(raffle.map((ticket) => ticket.number).join(", "));
console.log(RaffleTicket.totalSold);`,
    expectedOutput: `100, 101, 102
3`
  },
  {
    title: `Find a seat by value`,
    task: `Model a cinema seat as a value object with a row letter and a number. Give it an equals method, then write isTaken(taken, wanted) that works for a seat object created separately from the ones in the list. Show that includes gives the wrong answer.`,
    hint: `The some method of an array takes a test, so you can call equals in it.`,
    solution: `class Seat {
  constructor(readonly row: string, readonly number: number) {}

  equals(other: Seat): boolean {
    return this.row === other.row && this.number === other.number;
  }
}

function isTaken(taken: readonly Seat[], wanted: Seat): boolean {
  return taken.some((seat) => seat.equals(wanted));
}

const sold = [new Seat("F", 11), new Seat("F", 12)];
const wish = new Seat("F", 12);
console.log(sold.includes(wish));
console.log(isTaken(sold, wish));`,
    expectedOutput: `false
true`
  },
  {
    title: `A registry of classes`,
    task: `Write a function runAll that takes an array of classes whose constructors need no arguments and whose instances have a run method returning a string. It should create one instance of each and return the collected results.`,
    hint: `Describe the element type with a constructor type: new () => Job.`,
    solution: `interface Job {
  run(): string;
}

class SweepFloor {
  run(): string {
    return "floor swept";
  }
}

class WaterPlants {
  litres = 3;
  run(): string {
    return \`\${this.litres} litres poured\`;
  }
}

function runAll(classes: Array<new () => Job>): string[] {
  return classes.map((jobClass) => new jobClass().run());
}

console.log(runAll([SweepFloor, WaterPlants]));`,
    expectedOutput: `[ 'floor swept', '3 litres poured' ]`
  }
];
