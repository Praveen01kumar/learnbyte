import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `3. this inside an arrow function`,
  level: `intermediate`,
  paragraphs: [
    `An ordinary function receives this from its caller. In harbour.open() it is harbour, in a plain call it is undefined. An arrow does not take part in that. When its body mentions this, the name is looked up in the surrounding code, exactly as with any other variable. People call it lexical this.`,
    `That makes arrows ideal for callbacks inside methods. The timer, the array method or the Promise that calls your function later has no idea about your object, and with an arrow it does not have to.`,
    `If you use an ordinary function there, TypeScript reports TS2683, because this has no known type. The compiler also tells you which container shadows the outer value. Under strict you hear about it before a user does.`
  ],
  analogy: `An employee who takes a call for you and says "I will pass it to my office" means her own office, even when she is calling from yours. Say "our office" in a shared room and it is the room that counts.`,
  wrongCode: `class Harbour {
  private berths = 3;

  announce(boats: string[]): string[] {
    return boats.map(function (boat, index) {
      return \`\${boat}: \${index < this.berths ? "berth" : "anchor"}\`;
    });
  }
}`,
  compilerError: `index.ts(6,34): error TS2683: 'this' implicitly has type 'any' because it does not have a type annotation.`,
  code: `class Harbour {
  private berths = 3;

  announce(boats: string[]): string[] {
    return boats.map((boat, index) => \`\${boat}: \${index < this.berths ? "berth" : "anchor"}\`);
  }
}

const marina = new Harbour();
console.log(marina.announce(["Tern", "Gull", "Skua", "Auk"]).join(", "));`,
  compilerResult: `No errors.`,
  emittedJs: `class Harbour {
    berths = 3;
    announce(boats) {
        return boats.map((boat, index) => \`\${boat}: \${index < this.berths ? "berth" : "anchor"}\`);
    }
}
const marina = new Harbour();
console.log(marina.announce(["Tern", "Gull", "Skua", "Auk"]).join(", "));`,
  output: `Tern: berth, Gull: berth, Skua: berth, Auk: anchor`,
  note: `Old code solves the same problem with const self = this or with bind(this). When you see either next to a callback, an arrow usually replaces it.`,
  mistakes: [
    `Turning all methods of a class into arrows out of caution. Use an arrow only where a method is handed over as a callback.`,
    `Calling an arrow with call or apply to set this. The value you pass for this is ignored without any message at runtime.`
  ],
  edgeCases: [
    `Lexical this also means that an arrow keeps the surrounding object alive. A forgotten interval with an arrow in it can hold a whole component in memory.`
  ],
  subsections: [
    {
      heading: `3.1 Handing a method to somebody else`,
      level: `intermediate`,
      paragraphs: [
        `Pass clock.tick to a timer and you pass only the function. The object before the dot is not part of the deal, so this is undefined when the timer calls it. TypeScript does not report it, since the types of the parameters fit.`,
        `You have two fixes. Wrap the call in an arrow at the place where you pass it, or define the method as a class field holding an arrow. The second creates one function per instance, the first keeps the class ordinary. I prefer the wrapper unless the method is passed around in many places.`
      ],
      analogy: `You tear a page with "add the usual amount" out of a cookbook and give it to a friend. Without the book nobody knows what is usual.`,
      wrongCode: `class LapCounter {
  private laps = 0;
  add(): void {
    this.laps += 1;
    console.log("laps", this.laps);
  }
}

const repeat = (times: number, work: () => void): void => {
  for (let i = 0; i < times; i++) work();
};

repeat(2, new LapCounter().add);`,
      compilerError: `No compiler error. At runtime:
TypeError: Cannot read properties of undefined (reading 'laps')`,
      code: `class LapCounter {
  private laps = 0;
  add(): void {
    this.laps += 1;
    console.log("laps", this.laps);
  }
  readonly addBound = (): void => this.add();
}

const repeat = (times: number, work: () => void): void => {
  for (let i = 0; i < times; i++) work();
};

const counter = new LapCounter();
repeat(2, () => counter.add());
repeat(1, counter.addBound);`,
      compilerResult: `No errors.`,
      output: `laps 1
laps 2
laps 3`,
      note: `The typescript-eslint rule unbound-method finds methods that are passed without their object. It is worth switching on in any project with classes.`
    },
    {
      heading: `3.2 Arrows as object methods are a trap`,
      level: `intermediate`,
      paragraphs: [
        `An object literal does not create a new this. An arrow written as a property of an object therefore does not see that object. It sees whatever this was outside, and at the top of a module that is undefined.`,
        `Use the short method syntax for functions which belong to an object and use its data. Arrows are fine as properties as long as they don't mention this.`
      ],
      analogy: `Putting a note in a folder does not make the note know what else is in the folder. "See the previous page" refers to the pad it was written on.`,
      wrongCode: `const thermostat = {
  target: 21,
  describe: (): string => \`target \${this.target} degrees\`,
};`,
      compilerError: `index.ts(3,37): error TS2532: Object is possibly 'undefined'.`,
      code: `const thermostat = {
  target: 21,
  describe(): string {
    return \`target \${this.target} degrees\`;
  },
  toFahrenheit: (celsius: number): number => celsius * 1.8 + 32,
};

console.log(thermostat.describe());
thermostat.target = 19;
console.log(thermostat.describe());
console.log(thermostat.toFahrenheit(20));`,
      compilerResult: `No errors.`,
      output: `target 21 degrees
target 19 degrees
68`,
      note: `toFahrenheit is a perfectly good arrow property. It uses its parameter and nothing else.`
    }
  ]
};
