import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `4. Generic rest parameters`,
  level: `advanced`,
  paragraphs: [
    `With a type parameter for the rest list, the compiler remembers what the caller passed. <Args extends unknown[]>(...args: Args) infers a tuple, not merely an array: for the call f("a", 1) Args becomes [string, number].`,
    `That makes it possible to accept a function together with its arguments and to check the two against each other. The function decides the list, and the arguments have to match it. unknown[] is only the lower limit here. It says that Args must be some list and tells nothing about its elements, so the body cannot do much with them except pass them on.`,
    `And passing on is precisely the job of such helpers: run something later, repeat it, count it, or put it in a queue.`
  ],
  analogy: `A removal firm takes sealed boxes from the old flat to the new one. It counts and stacks them. What is in them concerns the people who packed and those who unpack.`,
  wrongCode: `function retry<Args extends unknown[], Result>(
  times: number,
  work: (...args: Args) => Result,
  ...args: Args
): Result | undefined {
  return times > 0 ? work(...args) : undefined;
}

const sum = (a: number, b: number): number => a + b;
retry(3, sum, 4, "5");`,
  compilerError: `index.ts(10,18): error TS2345: Argument of type 'string' is not assignable to parameter of type 'number'.`,
  code: `function retry<Args extends unknown[], Result>(
  times: number,
  work: (...args: Args) => Result,
  ...args: Args
): Result | undefined {
  for (let attempt = 1; attempt <= times; attempt++) {
    try {
      return work(...args);
    } catch {
      console.log(\`attempt \${attempt} failed\`);
    }
  }
  return undefined;
}

let failuresLeft = 2;
const readMeter = (building: string, floor: number): string => {
  if (failuresLeft-- > 0) throw new Error("no signal");
  return \`\${building}/\${floor}: 482 kWh\`;
};

console.log(retry(5, readMeter, "North", 2)?.toUpperCase());`,
  compilerResult: `No errors.`,
  output: `attempt 1 failed
attempt 2 failed
NORTH/2: 482 KWH`,
  note: `The result keeps its type string as well, so toUpperCase is available. Neither readMeter nor its callers had to be changed.`,
  mistakes: [
    `Using any[] for the constraint and any for the result. It compiles, and nothing is checked at the call any more.`,
    `Constraining to string[] when the function also gets numbers. The constraint has to allow every element.`
  ],
  edgeCases: [
    `For overloaded functions Args is inferred from the last overload only. Such functions lose part of their signatures when you wrap them.`
  ],
  subsections: [
    {
      heading: `4.1 Filling in arguments early`,
      level: `advanced`,
      paragraphs: [
        `Two generic lists side by side let you split an argument list. The first part is given now, the second later. The function type (...args: [...Now, ...Later]) => Result joins them again. This is a variadic tuple, available since TypeScript 4.0.`,
        `The compiler works out Later from what is left over. Of all the uses for this feature, it is the one you are most likely to meet in real code, usually inside a library.`
      ],
      analogy: `You pay for ten yoga classes in advance and only choose the days. Each booking needs the date, and the price has been settled.`,
      wrongCode: `function preset<Now extends unknown[], Later extends unknown[], Result>(
  work: (...args: [...Now, ...Later]) => Result,
  ...now: Now
): (...later: Later) => Result {
  return (...later) => work(...now, ...later);
}

const stamp = (office: string, year: number, serial: number): string =>
  \`\${office}-\${year}-\${serial}\`;
const localStamp = preset(stamp, "BRN", 2031);
localStamp("seven");`,
      compilerError: `index.ts(11,12): error TS2345: Argument of type 'string' is not assignable to parameter of type 'number'.`,
      code: `function preset<Now extends unknown[], Later extends unknown[], Result>(
  work: (...args: [...Now, ...Later]) => Result,
  ...now: Now
): (...later: Later) => Result {
  return (...later) => work(...now, ...later);
}

const stamp = (office: string, year: number, serial: number): string =>
  \`\${office}-\${year}-\${String(serial).padStart(4, "0")}\`;

const localStamp = preset(stamp, "BRN", 2031);
const officeStamp = preset(stamp, "ZRH");

console.log(localStamp(7));
console.log(officeStamp(2030, 118));`,
      compilerResult: `No errors.`,
      output: `BRN-2031-0007
ZRH-2030-0118`,
      note: `For one or two fixed values an arrow function is shorter: (serial: number) => stamp("BRN", 2031, serial). Keep preset for places where you do not know the function in advance.`
    },
    {
      heading: `4.2 A typed event emitter`,
      level: `advanced`,
      paragraphs: [
        `An event emitter ties names to argument lists. Write the lists down once, in a type with one tuple per event, and use the name to look up the right one: ...args: Events[Name]. Emitting and listening are then both checked against the same table.`,
        `An event without data gets an empty tuple. That is better than an optional payload, since a surplus argument is reported too.`
      ],
      analogy: `Every bell in the old manor house has its own cord and its own room. Pull the one for the library and nobody runs to the kitchen.`,
      wrongCode: `interface ShopEvents {
  opened: [];
  sold: [article: string, cents: number];
}

function emit<Name extends keyof ShopEvents>(name: Name, ...args: ShopEvents[Name]): void {
  console.log(name, args.length);
}

emit("sold", "candle");
emit("opened", "early");`,
      compilerError: `index.ts(10,1): error TS2554: Expected 3 arguments, but got 2.
index.ts(11,16): error TS2554: Expected 1 arguments, but got 2.`,
      code: `interface ShopEvents {
  opened: [];
  sold: [article: string, cents: number];
}

type Listeners = { [Name in keyof ShopEvents]: Array<(...args: ShopEvents[Name]) => void> };
const listeners: Listeners = { opened: [], sold: [] };

function on<Name extends keyof ShopEvents>(name: Name, run: (...args: ShopEvents[Name]) => void): void {
  listeners[name].push(run);
}

function emit<Name extends keyof ShopEvents>(name: Name, ...args: ShopEvents[Name]): void {
  for (const run of listeners[name]) run(...args);
}

let revenue = 0;
on("opened", () => console.log("shop is open"));
on("sold", (article, cents) => {
  revenue += cents;
  console.log(\`\${article} sold, \${(revenue / 100).toFixed(2)} so far\`);
});

emit("opened");
emit("sold", "candle", 890);
emit("sold", "matches", 120);`,
      compilerResult: `No errors.`,
      output: `shop is open
candle sold, 8.90 so far
matches sold, 10.10 so far`,
      note: `article and cents have no annotations. Their names and types come from the table, so adding a third value to sold shows you each place that has to change.`
    }
  ]
};
