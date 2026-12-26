import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `5. Initialisation order and the ES2022 trap`,
  level: `advanced`,
  paragraphs: [
    `Here is a class that worked for years: private readonly api comes in through the constructor, and a field above it is initialised with this.api. After a change of target to ES2022 it still compiles, and api is undefined when the initialiser reads it.`,
    `The reason is a difference between two kinds of class fields. Older TypeScript output had no real fields. The compiler moved initialisers into the constructor, below the parameter assignments, so api was already there. Standard JavaScript fields are initialised before the constructor body starts, and the assignment of a parameter property is part of that body. The order is reversed.`,
    `Which behaviour you get is decided by useDefineForClassFields. It is on by default for target ES2022 and later, and off for older targets. Do not count on a warning: TypeScript 5.0 reports TS2729 for this mistake only when the target is ESNext. With ES2022 it stays silent, while newer compiler releases report both.`
  ],
  analogy: `Two kitchens follow the same recipe. In one the cook waits for the delivery and then chops. In the other the chopping starts at eight sharp, and the vegetables come at nine. The recipe was never the problem.`,
  diagram: `useDefineForClassFields: true          useDefineForClassFields: false
1. field initialisers                  1. parameter properties assigned
2. parameter properties assigned       2. field initialisers
3. rest of the constructor body        3. rest of the constructor body`,
  wrongCode: `class WeatherStation {
  readonly title = "Station " + this.place;

  constructor(private readonly place: string) {}
}

console.log(new WeatherStation("Andenes").title);`,
  compilerError: `No compiler error. At runtime:
Station undefined`,
  code: `class WeatherStation {
  readonly title: string;

  constructor(private readonly place: string) {
    this.title = "Station " + this.place;
  }

  report(degrees: number): string {
    return \`\${this.title}: \${degrees} C\`;
  }
}

console.log(new WeatherStation("Andenes").report(-4));`,
  compilerResult: `No errors.`,
  output: `Station Andenes: -4 C`,
  note: `Moving the dependent line into the constructor body works under both settings. Prefer that in code that may move between projects.`,
  mistakes: [
    `Fixing TS2729 by adding an exclamation mark or a cast. The value really is undefined at that moment.`,
    `Copying a class from an Angular project into a plain ES2022 project and trusting it because it compiles. The two may use different settings, and only the output tells you.`
  ],
  edgeCases: [
    `With standard fields, the parameter property's own field is created as undefined first and gets its value a moment later. You only notice if an initialiser looks.`
  ],
  subsections: [
    {
      heading: `5.1 The older order, still used by Angular`,
      level: `advanced`,
      paragraphs: [
        `Angular 16 projects target ES2022 but set useDefineForClassFields to false, precisely because so much code reads injected services in field initialisers. An example is a stream built from a service at the top of a component.`,
        `With the option off, the emitted constructor assigns the parameter first and then runs the initialisers. The same source that is rejected under ESNext then compiles and works. The wrong block below uses target ESNext to make the compiler speak up, the other one uses the settings shown.`
      ],
      analogy: `Your new flat allows you to move furniture in before the inspection, the previous one did not. The furniture is identical, the house rules differ.`,
      tsconfig: `{
  "compilerOptions": {
    "target": "ES2022",
    "useDefineForClassFields": false,
    "strict": true
  }
}`,
      wrongCode: `class TrainFeed {
  delays(): number[] {
    return [3, 0, 12];
  }
}

class DelayBoard {
  readonly late = this.feed.delays().filter((minutes) => minutes > 2);
  constructor(private readonly feed: TrainFeed) {}
}`,
      compilerError: `index.ts(8,24): error TS2729: Property 'feed' is used before its initialization.`,
      code: `class TrainFeed {
  delays(): number[] {
    return [3, 0, 12];
  }
}

class DelayBoard {
  readonly late = this.feed.delays().filter((minutes) => minutes > 2);
  constructor(private readonly feed: TrainFeed) {}
}

console.log(new DelayBoard(new TrainFeed()).late);`,
      compilerResult: `No errors.`,
      emittedJs: `class TrainFeed {
    delays() {
        return [3, 0, 12];
    }
}
class DelayBoard {
    constructor(feed) {
        this.feed = feed;
        this.late = this.feed.delays().filter((minutes) => minutes > 2);
    }
}
console.log(new DelayBoard(new TrainFeed()).late);`,
      output: `[ 3, 12 ]`,
      note: `Angular's inject() function is the other way out. A field written as inject(TrainFeed) does not depend on the constructor at all.`
    },
    {
      heading: `5.2 Arrow function fields are safe`,
      level: `advanced`,
      paragraphs: [
        `Not every mention of a parameter property in a field initialiser is a problem. What counts is when the code runs. An arrow function stored in a field mentions this.rate while the object is being built, but reads it later, when somebody calls the function. By then the constructor has finished.`,
        `The checker understands this distinction. With target ESNext it reports the direct read in the wrong block and leaves the arrow function alone.`
      ],
      analogy: `Writing "ask the porter for the key" on a note at eight in the morning is fine, even if the porter starts at nine. Trying to get the key at eight is not.`,
      tsconfig: `{
  "compilerOptions": {
    "target": "ESNext",
    "strict": true
  }
}`,
      wrongCode: `class CurrencyDesk {
  readonly sample = 100 * this.rate;
  readonly convert = (amount: number) => amount * this.rate;

  constructor(private readonly rate: number) {}
}`,
      compilerError: `index.ts(2,32): error TS2729: Property 'rate' is used before its initialization.`,
      code: `class CurrencyDesk {
  readonly convert = (amount: number): string => (amount * this.rate).toFixed(2);

  constructor(private readonly rate: number) {}

  get sample(): string {
    return this.convert(100);
  }
}

const desk = new CurrencyDesk(11.35);
console.log([5, 20].map(desk.convert));
console.log(desk.sample);`,
      compilerResult: `No errors.`,
      output: `[ '56.75', '227.00' ]
1135.00`,
      note: `A getter solves the sample case nicely. It is evaluated on demand, and it follows if the source value ever changes.`
    }
  ]
};
