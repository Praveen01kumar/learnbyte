import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `1. Leaving out a type argument`,
  level: `beginner`,
  paragraphs: [
    `Write an equals sign and a type after the parameter: interface Episode<Notes = string>. From then on Episode and Episode<string> mean the same. Episode<string[]> replaces the default. If all parameters have one, you can even omit the angle brackets altogether.`,
    `The substitution happens when the type is used, just as if you had written the argument yourself. Error messages show Episode<string>, not Episode, so you can always see what was filled in.`,
    `Without a default, a generic type in an annotation always needs its arguments, and TypeScript reports TS2314 if they are missing. The default is therefore also a statement to readers: this one may be ignored until you need it.`
  ],
  analogy: `In a café "a coffee, please" gets you a normal cup with milk on the side. Nobody asks. If you want oat milk or a double, you say it, and the normal case remains short for everyone else.`,
  wrongCode: `interface Episode<Notes> {
  title: string;
  notes: Notes;
}

const pilot: Episode = { title: "Tidal Clocks", notes: "Intro runs too long" };`,
  compilerError: `index.ts(6,14): error TS2314: Generic type 'Episode<Notes>' requires 1 type argument(s).`,
  code: `interface Episode<Notes = string> {
  title: string;
  notes: Notes;
}

const pilot: Episode = { title: "Tidal Clocks", notes: "Intro runs too long" };
const second: Episode<string[]> = { title: "Moss", notes: ["fix hum", "add credits"] };

console.log(pilot.notes.toUpperCase());
console.log(second.notes.length, "notes for", second.title);`,
  compilerResult: `No errors.`,
  output: `INTRO RUNS TOO LONG
2 notes for Moss`,
  note: `Hover over pilot in your editor and you will see Episode<string>. The default is not a separate type, only an argument you did not have to type.`,
  mistakes: [
    `Confusing the default with a constraint. Notes = string does not say that only strings are allowed.`,
    `Adding a default to every parameter so that errors about missing arguments disappear. Sometimes that error is the useful reminder.`
  ],
  edgeCases: [
    `A default leaves no trace in the emitted JavaScript. No value is created, unlike with default values of function parameters.`
  ],
  subsections: [
    {
      heading: `1.1 Defaults on functions with nothing to infer`,
      level: `beginner`,
      paragraphs: [
        `For function calls the default plays a smaller role, because the arguments normally determine the type. It matters if the type parameter does not occur in any argument that was passed. Without a default the result would be unknown, with a default it is something you can work with.`,
        `Typical cases are optional parameters and functions that create something empty.`
      ],
      analogy: `If a guest brings a bottle, you drink that one. If he comes with empty hands, the house wine is on the table.`,
      wrongCode: `function createQueue<Item>(first?: Item): Item[] {
  return first === undefined ? [] : [first];
}

const names = createQueue();
names.push("Ilse");
console.log(names[0].length);`,
      compilerError: `index.ts(7,13): error TS2571: Object is of type 'unknown'.`,
      code: `function createQueue<Item = string>(first?: Item): Item[] {
  return first === undefined ? [] : [first];
}

const names = createQueue();
names.push("Ilse", "Bram");

const minutes = createQueue(42);
minutes.push(8);

console.log(names.map((name) => name.length));
console.log(minutes.reduce((sum, value) => sum + value, 0));`,
      compilerResult: `No errors.`,
      output: `[ 4, 4 ]
50`,
      note: `minutes is number[], although the default is string. The argument 42 supplied evidence, and evidence beats the default.`
    },
    {
      heading: `1.2 Defaults on classes`,
      level: `beginner`,
      paragraphs: [
        `A class with a default can be created without angle brackets even if the constructor gives no hint. The same applies in annotations: let recorder: Recorder is allowed, and means the variant with the default.`,
        `When you extend such a class, you may omit the argument as well. The subclass is then based on the default, which is easy to overlook if you wanted the subclass to stay generic.`
      ],
      analogy: `A rented van comes with a normal driving seat. Whoever needs a child seat orders one. If you say nothing, do not be surprised about what is installed.`,
      wrongCode: `class Recorder<Sample = number> {
  readonly samples: Sample[] = [];
  add(sample: Sample): void {
    this.samples.push(sample);
  }
}

class NamedRecorder<Sample> extends Recorder {
  constructor(readonly name: string) {
    super();
  }
}

new NamedRecorder<string>("cues").add("applause");`,
      compilerError: `index.ts(14,39): error TS2345: Argument of type 'string' is not assignable to parameter of type 'number'.`,
      code: `class Recorder<Sample = number> {
  readonly samples: Sample[] = [];
  add(sample: Sample): void {
    this.samples.push(sample);
  }
}

class NamedRecorder<Sample = number> extends Recorder<Sample> {
  constructor(readonly name: string) {
    super();
  }
}

const levels = new Recorder();
levels.add(-12);
const cues = new NamedRecorder<string>("cues");
cues.add("applause");

console.log(Math.abs(levels.samples[0]));
console.log(cues.name, cues.samples[0].toUpperCase());`,
      compilerResult: `No errors.`,
      output: `12
cues APPLAUSE`,
      note: `extends Recorder without an argument silently means Recorder<number>. Without the default the compiler would have asked for one.`
    }
  ]
};
