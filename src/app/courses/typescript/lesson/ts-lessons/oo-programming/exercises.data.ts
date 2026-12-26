import { TypeScriptExercise } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptExercise[] = [
  {
    title: `Guard a parking garage`,
    task: `Write a class Garage with a fixed number of spaces. enter() returns true when there was room, leave() frees a space but never more than exist, and free() returns the number of free spaces. Outside code must not be able to change the count.`,
    hint: `Keep the number of parked vehicles private and compute the free spaces from it.`,
    solution: `class Garage {
  private parked = 0;

  constructor(private readonly spaces: number) {}

  enter(): boolean {
    if (this.parked >= this.spaces) {
      return false;
    }
    this.parked += 1;
    return true;
  }

  leave(): void {
    this.parked = Math.max(this.parked - 1, 0);
  }

  free(): number {
    return this.spaces - this.parked;
  }
}

const garage = new Garage(2);
console.log(garage.enter(), garage.enter(), garage.enter());
garage.leave();
console.log(garage.free());`,
    expectedOutput: `true true false
1`
  },
  {
    title: `Subscriptions with their own renewal rule`,
    task: `Define an interface for a subscription with a name and a yearlyCost() method. Add a monthly plan and a plan that charges once a year plus a fee. Print a line for each from one loop.`,
    hint: `The loop should only mention the interface. The arithmetic belongs in the classes.`,
    solution: `interface Subscription {
  readonly name: string;
  yearlyCost(): number;
}

class MonthlyPlan implements Subscription {
  constructor(readonly name: string, private readonly perMonth: number) {}
  yearlyCost(): number {
    return this.perMonth * 12;
  }
}

class AnnualPlan implements Subscription {
  constructor(readonly name: string, private readonly price: number, private readonly fee: number) {}
  yearlyCost(): number {
    return this.price + this.fee;
  }
}

const plans: Subscription[] = [new MonthlyPlan("Gym", 29.5), new AnnualPlan("Museum", 60, 5)];
for (const plan of plans) {
  console.log(\`\${plan.name}: \${plan.yearlyCost().toFixed(2)} a year\`);
}`,
    expectedOutput: `Gym: 354.00 a year
Museum: 65.00 a year`
  },
  {
    title: `Replace a hierarchy with parts`,
    task: `A game has enemies that differ in how they move and how they attack. Model an enemy so that any movement can be combined with any attack, and create two enemies that share an attack.`,
    hint: `Two function types and one class with a constructor are enough.`,
    solution: `type Movement = (name: string) => string;
type Attack = (name: string) => string;

const fly: Movement = (name) => \`\${name} glides in\`;
const crawl: Movement = (name) => \`\${name} crawls closer\`;
const spit: Attack = (name) => \`\${name} spits acid\`;
const bite: Attack = (name) => \`\${name} bites\`;

class Enemy {
  constructor(
    private readonly name: string,
    private readonly move: Movement,
    private readonly attack: Attack,
  ) {}

  turn(): string {
    return \`\${this.move(this.name)} and \${this.attack(this.name)}\`;
  }
}

const wave = [new Enemy("Wasp", fly, bite), new Enemy("Moth", fly, spit), new Enemy("Slug", crawl, spit)];
wave.forEach((enemy) => console.log(enemy.turn()));`,
    expectedOutput: `Wasp glides in and Wasp bites
Moth glides in and Moth spits acid
Slug crawls closer and Slug spits acid`
  }
];
