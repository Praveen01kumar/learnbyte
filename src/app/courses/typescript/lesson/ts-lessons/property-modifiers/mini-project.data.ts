import { TypeScriptMiniProject } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptMiniProject = {
  title: `Aquarium tank registry`,
  description: [
    `An aquarium wants a class for each type of tank. All tanks share an id counter and a ceiling for the temperature. Each type has to state its water, may tighten the ceiling, and keeps a log that others can read and not alter.`,
    `Every modifier from the lesson has a job here. The counter is private static, the ceiling is a protected static readonly that one subclass overrides, water is abstract, and the reef tank uses declare to refine the type of a field without erasing it.`,
    `Try removing declare from the reef tank after running it. The compiler explains the danger before you lose any data.`
  ],
  code: `interface TankPlan {
  readonly litres: number;
}

interface ReefPlan extends TankPlan {
  readonly corals: readonly string[];
}

abstract class Tank {
  private static lastId = 0;
  protected static readonly maxCelsius: number = 30;

  readonly id = \`T\${++Tank.lastId}\`;
  readonly plan: TankPlan;
  protected abstract readonly water: "salt" | "fresh";
  private readonly entries: string[] = [];
  private celsius = 20;

  constructor(plan: TankPlan) {
    this.plan = plan;
  }

  protected ceiling(): number {
    return Tank.maxCelsius;
  }

  get log(): readonly string[] {
    return this.entries;
  }

  heatTo(target: number): void {
    const allowed = Math.min(target, this.ceiling());
    this.entries.push(\`\${this.id} \${this.water}: \${this.celsius} -> \${allowed}\`);
    this.celsius = allowed;
  }
}

class PondTank extends Tank {
  protected override readonly water = "fresh";
}

class ReefTank extends Tank {
  protected static override readonly maxCelsius = 26;
  protected override readonly water = "salt";
  declare readonly plan: ReefPlan;

  constructor(plan: ReefPlan) {
    super(plan);
  }

  protected override ceiling(): number {
    return ReefTank.maxCelsius;
  }

  sign(): string {
    return \`\${this.plan.litres} l with \${this.plan.corals.join(" and ")}\`;
  }
}

const pond = new PondTank({ litres: 900 });
const reef = new ReefTank({ litres: 2500, corals: ["staghorn", "brain"] });

pond.heatTo(24);
reef.heatTo(29);
reef.heatTo(25);

console.log(reef.sign());
for (const entry of [...pond.log, ...reef.log]) {
  console.log(entry);
}`,
  compilerResult: `No errors.`,
  output: `2500 l with staghorn and brain
T1 fresh: 20 -> 24
T2 salt: 20 -> 26
T2 salt: 26 -> 25`
};
