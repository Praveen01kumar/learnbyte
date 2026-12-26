import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `2. How TypeScript types the pair`,
  level: `beginner`,
  paragraphs: [
    `To the checker, get and set with the same name describe one property. If you annotate only the getter, the setter's parameter takes the same type, and the other way round. Annotating the getter is a good habit, since its body may otherwise infer something wider than you meant.`,
    `What you leave out matters as much. With only a getter, the property is readonly, and an assignment is TS2540. With only a setter, the property can be written, and reading it compiles as well, although the runtime value is always undefined. That second case is almost never what you want.`,
    `Access modifiers apply to the property. The two halves may differ in visibility in one direction only: the getter has to be at least as accessible as the setter. A public getter with a private setter is allowed, the reverse is not.`
  ],
  analogy: `A parish notice box with a glass front can be read by everyone and opened by the clerk. A letter box is the reverse. A box with a slot that nobody can open is a strange piece of furniture, and that is what a lone setter is.`,
  wrongCode: `class FuelTank {
  constructor(private litres: number, readonly capacity: number) {}

  get percent(): number {
    return Math.round((this.litres / this.capacity) * 100);
  }
}

const tank = new FuelTank(18, 60);
tank.percent = 100;`,
  compilerError: `index.ts(10,6): error TS2540: Cannot assign to 'percent' because it is a read-only property.`,
  code: `class FuelTank {
  constructor(private litres: number, readonly capacity: number) {}

  get percent(): number {
    return Math.round((this.litres / this.capacity) * 100);
  }

  refuel(litres: number): void {
    this.litres = Math.min(this.litres + litres, this.capacity);
  }
}

const tank = new FuelTank(18, 60);
console.log(tank.percent);
tank.refuel(30);
console.log(tank.percent);`,
  compilerResult: `No errors.`,
  output: `30
80`,
  note: `A write to a getter-only property from plain JavaScript throws a TypeError in strict mode, so here the runtime agrees with the compiler.`,
  mistakes: [
    `Writing a getter and setter that only pass the value through. A public field does the same and can be turned into an accessor later without touching callers.`,
    `Adding a setter without a getter. Use a method such as applyDiscount, so that nobody tries to read it.`
  ],
  edgeCases: [
    `Accessors need target ES5 or later. That has not been a practical limit for years, though old configuration files may still mention it.`
  ],
  subsections: [
    {
      heading: `2.1 Public to read, private to write`,
      level: `intermediate`,
      paragraphs: [
        `A frequent wish is a value that everybody may read and only the class may change. There are two ways to say it: a private field with a public getter, or a public getter with a private setter. The first is shorter when there is no check. The second pays off when the class itself writes the value from several methods and each write should be validated.`
      ],
      analogy: `The scoreboard at a swimming hall is visible from the stands. The judges have the keypad, and even their keypad refuses a time of minus three seconds.`,
      wrongCode: `class LapTimer {
  private times = 0;

  get laps(): number {
    return this.times;
  }

  private set laps(value: number) {
    this.times = Math.max(value, 0);
  }
}

const timer = new LapTimer();
timer.laps = 8;`,
      compilerError: `index.ts(14,7): error TS2341: Property 'laps' is private and only accessible within class 'LapTimer'.`,
      code: `class LapTimer {
  private times = 0;

  get laps(): number {
    return this.times;
  }

  private set laps(value: number) {
    this.times = Math.max(value, 0);
  }

  touchWall(): void {
    this.laps += 1;
  }

  correct(byLaps: number): void {
    this.laps -= byLaps;
  }
}

const timer = new LapTimer();
timer.touchWall();
timer.touchWall();
console.log(timer.laps);
timer.correct(5);
console.log(timer.laps);`,
      compilerResult: `No errors.`,
      output: `2
0`,
      note: `Both methods go through the setter, so neither has to remember that a negative count makes no sense.`
    },
    {
      heading: `2.2 A setter may accept more than the getter returns`,
      level: `intermediate`,
      paragraphs: [
        `Since TypeScript 4.3 the two halves can have different types. The setter may take a wider type and convert, while the getter always returns the clean one. Callers are free to pass text from an input box, and readers never have to deal with text.`,
        `In TypeScript 5.0 there is one condition: the getter's type must be assignable to the setter's type, otherwise you get TS2380. TypeScript 5.1 dropped that condition for accessors with explicit annotations, which is course only, not usable in this site's code.`
      ],
      analogy: `The recycling station takes bottles, jars and broken glass. What leaves the station is one thing, clean granulate. It would be odd if the station did not accept its own granulate back.`,
      wrongCode: `class RunPace {
  private seconds = 300;

  get perKm(): number {
    return this.seconds;
  }

  set perKm(value: string) {
    const [min = "0", sec = "0"] = value.split(":");
    this.seconds = Number(min) * 60 + Number(sec);
  }
}`,
      compilerError: `index.ts(4,7): error TS2380: The return type of a 'get' accessor must be assignable to its 'set' accessor type`,
      code: `class RunPace {
  private seconds = 300;

  get perKm(): number {
    return this.seconds;
  }

  set perKm(value: number | string) {
    if (typeof value === "number") {
      this.seconds = value;
      return;
    }
    const [min = "0", sec = "0"] = value.split(":");
    this.seconds = Number(min) * 60 + Number(sec);
  }
}

const pace = new RunPace();
pace.perKm = "4:45";
const text: number = pace.perKm;
console.log(text);
pace.perKm = 270;
console.log(pace.perKm + 5);`,
      compilerResult: `No errors.`,
      output: `285
275`,
      note: `Convenient, and easy to overdo. If the conversion can fail in interesting ways, a named method such as parsePace is clearer.`
    }
  ]
};
