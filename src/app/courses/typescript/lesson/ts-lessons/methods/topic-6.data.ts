import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `6. Generic methods and types derived from methods`,
  level: `advanced`,
  paragraphs: [
    `A method can have type parameters of its own, independent of the class. The class need not be generic for that. The parameter is worked out anew at each call, usually from the arguments, so one method can serve callers with very different data.`,
    `The rule for a type parameter on a method is the same as for functions: it should connect at least two places, such as an argument and the result. If it occurs once, a plain type does the job.`,
    `Compared with a parameter on the class the difference is time. Class parameters are fixed when the object is created. Method parameters live for one call.`
  ],
  analogy: `A courier who takes one parcel at a time does not care what is inside. Each customer gets back exactly what they handed over. A refrigerated van, on the other hand, was fitted out once for one kind of goods.`,
  wrongCode: `class StopWatch {
  runs: string[] = [];

  measure<T>(label: string, task: () => T): T {
    this.runs.push(label);
    return task();
  }
}

const watch = new StopWatch();
const words: number = watch.measure("split", () => "a b c".split(" "));`,
  compilerError: `index.ts(11,7): error TS2322: Type 'string[]' is not assignable to type 'number'.`,
  code: `class StopWatch {
  runs: string[] = [];

  measure<T>(label: string, task: () => T): T {
    this.runs.push(label);
    return task();
  }
}

const watch = new StopWatch();
const words = watch.measure("split", () => "a b c".split(" "));
const total = watch.measure("sum", () => words.length + 7);
console.log(words, total);
console.log(watch.runs);`,
  compilerResult: `No errors. words is inferred as string[] and total as number, from the return type of each task.`,
  output: `[ 'a', 'b', 'c' ] 10
[ 'split', 'sum' ]`,
  note: `If you find yourself writing type arguments at every call, the parameter probably does not appear in the arguments, and the method is an assertion in disguise.`,
  mistakes: [
    `A method get<T>(key: string): T. The caller picks T freely and nothing verifies it. Return unknown, or type the keys.`,
    `Naming the method's parameter T when the class already has a T. The inner one hides the outer, and error messages become hard to read.`
  ],
  edgeCases: [
    `Type parameters are erased. A generic method exists once in the output, no matter how many types it is called with.`
  ],
  subsections: [
    {
      heading: `6.1 Making a class iterable with a generator method`,
      level: `intermediate`,
      paragraphs: [
        `A generator method named [Symbol.iterator] lets your object work in for...of, in a spread and in Array.from. Its return type is Generator or IterableIterator with the element type, and the compiler derives the loop variable from it.`,
        `You decide what is iterated, and the internal storage can stay private. Values are produced one by one, so a loop with break does no superfluous work.`
      ],
      analogy: `A sweet dispenser gives you one piece per press and does not show the spring. You stop when you have had enough.`,
      wrongCode: `class KnittingPattern {
  constructor(private readonly rows: string[]) {}
}

for (const row of new KnittingPattern(["knit", "purl"])) {
  console.log(row);
}`,
      compilerError: `index.ts(5,19): error TS2488: Type 'KnittingPattern' must have a '[Symbol.iterator]()' method that returns an iterator.`,
      code: `class KnittingPattern {
  constructor(private readonly rows: string[], private readonly repeats: number) {}

  *[Symbol.iterator](): Generator<string> {
    for (let round = 1; round <= this.repeats; round += 1) {
      for (const row of this.rows) {
        yield \`\${round}:\${row}\`;
      }
    }
  }
}

const scarf = new KnittingPattern(["knit", "purl"], 100);
for (const step of scarf) {
  console.log(step);
  if (step === "2:knit") {
    break;
  }
}`,
      compilerResult: `No errors.`,
      output: `1:knit
1:purl
2:knit`,
      note: `With 100 repeats only three steps were computed. An array with all rows would have been built completely first.`
    },
    {
      heading: `6.2 Reusing a method's types elsewhere`,
      level: `advanced`,
      paragraphs: [
        `When a wrapper, a mock or a cache deals with a method, it needs the same parameter and result types. Do not copy them. Take them from the class: SeatPlan["reserve"] is the method's type, and Parameters and ReturnType take it apart.`,
        `If the signature changes later, the derived types change with it, and every place that no longer fits is reported.`
      ],
      analogy: `Tracing paper laid over the original picks up every correction made below it. A sketch from memory does not.`,
      wrongCode: `class SeatPlan {
  reserve(row: string, seats: number): { code: string } {
    return { code: \`\${row}\${seats}\` };
  }
}

type ReserveArgs = Parameters<SeatPlan["reserve"]>;
const request: ReserveArgs = ["C"];`,
      compilerError: `index.ts(8,7): error TS2322: Type '[string]' is not assignable to type '[row: string, seats: number]'.
  Source has 1 element(s) but target requires 2.`,
      code: `class SeatPlan {
  reserve(row: string, seats: number): { code: string } {
    return { code: \`\${row}\${seats}\` };
  }
}

type ReserveArgs = Parameters<SeatPlan["reserve"]>;
type Reservation = ReturnType<SeatPlan["reserve"]>;

const waiting: ReserveArgs[] = [["C", 2], ["K", 5]];
const plan = new SeatPlan();
const confirmed: Reservation[] = waiting.map((args) => plan.reserve(...args));
console.log(confirmed.map((item) => item.code).join(", "));`,
      compilerResult: `No errors.`,
      output: `C2, K5`,
      note: `For an overloaded method, Parameters and ReturnType look only at the last signature. Keep that in mind before deriving types from one.`
    }
  ]
};
