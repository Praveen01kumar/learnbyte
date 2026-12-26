import { TypeScriptMiniProject } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptMiniProject = {
  title: `Greenhouse watering controller`,
  description: [
    `A greenhouse has beds with moisture sensors and one pump. The controller decides which beds get water, and it should be testable without a greenhouse. Everything it needs therefore comes in through the constructor.`,
    `Look at how the forms are mixed. Bed is a tiny value class made only of the shorthand. ThirstyBed passes values through to super and adds one of its own. The controller keeps its collaborators as private readonly properties, computes one field in the constructor body, and takes a plain parameter that is used once.`,
    `When it runs, replace the pump by one that throws for a certain bed and decide where that error should be handled.`
  ],
  code: `interface MoistureSensor {
  percent(bedName: string): number;
}

type Pump = (bedName: string, litres: number) => void;

class Bed {
  constructor(
    readonly name: string,
    readonly squareMetres: number,
    readonly minimumPercent = 35,
  ) {}

  litresNeeded(): number {
    return this.squareMetres * 4;
  }
}

class ThirstyBed extends Bed {
  constructor(name: string, squareMetres: number, private readonly factor: number) {
    super(name, squareMetres, 55);
  }

  override litresNeeded(): number {
    return super.litresNeeded() * this.factor;
  }
}

class WateringController {
  private readonly beds: readonly Bed[];
  private used = 0;

  constructor(
    private readonly sensor: MoistureSensor,
    private readonly pump: Pump,
    private readonly tankLitres: number,
    beds: readonly Bed[],
  ) {
    if (tankLitres <= 0) {
      throw new RangeError("the tank is empty before we start");
    }
    this.beds = [...beds].sort((a, b) => sensor.percent(a.name) - sensor.percent(b.name));
  }

  run(): string {
    for (const bed of this.beds) {
      if (this.sensor.percent(bed.name) >= bed.minimumPercent) {
        continue;
      }
      const litres = Math.min(bed.litresNeeded(), this.tankLitres - this.used);
      if (litres > 0) {
        this.pump(bed.name, litres);
        this.used += litres;
      }
    }
    return \`\${this.used} of \${this.tankLitres} litres used\`;
  }
}

const readings = new Map([["herbs", 30], ["cucumber", 41], ["cactus", 38]]);
const controller = new WateringController(
  { percent: (name) => readings.get(name) ?? 100 },
  (name, litres) => console.log(\`pump: \${litres} l to \${name}\`),
  50,
  [new Bed("cactus", 2, 10), new ThirstyBed("cucumber", 5, 2), new Bed("herbs", 3)],
);

console.log(controller.run());`,
  compilerResult: `No errors.`,
  output: `pump: 12 l to herbs
pump: 38 l to cucumber
50 of 50 litres used`
};
