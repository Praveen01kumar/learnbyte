import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `2. Wrappers that follow the wrapped function`,
  level: `intermediate`,
  paragraphs: [
    `Most real uses of Parameters are in functions that receive a function and return one with the same arguments. Something is added around the call, a counter, a delay or a journal, and the caller should not notice a difference in the types.`,
    `The signature has a fixed form. F is constrained to "some function", the returned function takes ...args: Parameters<F>, and the call inside spreads them again. For the constraint I use (...args: never[]) => unknown. never[] looks strange at first. It says that you will not call F with arguments of your own invention, and every function type fits.`,
    `In the example the wrapper does not call at all at first. It writes down the arguments and gives you a button to run them all, which is roughly what a dry run mode or an outbox does.`
  ],
  analogy: `A secretary takes messages while you are in a meeting. She does not answer them, she notes who called and what about, and you go through the pile at four o'clock.`,
  wrongCode: `function postpone<F extends (...args: never[]) => unknown>(action: F) {
  const pending: Parameters<F>[] = [];
  return {
    add: (...args: Parameters<F>): number => pending.push(args),
    runAll: (): void => pending.forEach((args) => action(...args)),
  };
}

const watering = postpone((bed: string, litres: number) => console.log(bed, litres));
watering.add("roses");
watering.add("roses", "lots");`,
  compilerError: `index.ts(10,10): error TS2554: Expected 2 arguments, but got 1.
index.ts(11,23): error TS2345: Argument of type 'string' is not assignable to parameter of type 'number'.`,
  code: `function postpone<F extends (...args: never[]) => unknown>(action: F) {
  const pending: Parameters<F>[] = [];
  return {
    add: (...args: Parameters<F>): number => pending.push(args),
    runAll: (): void => {
      for (const args of pending.splice(0)) {
        action(...args);
      }
    },
  };
}

const watering = postpone((bed: string, litres: number) => console.log(\`\${bed}: \${litres} l\`));
console.log(watering.add("roses", 8));
console.log(watering.add("leeks", 5));
watering.runAll();`,
  compilerResult: `No errors.`,
  output: `1
2
roses: 8 l
leeks: 5 l`,
  note: `splice(0) empties the list and returns what was in it. If one of the actions adds a new entry, it stays for the next run and does not extend the current loop.`,
  mistakes: [
    `Typing the wrapper as (...args: any[]) => any. It compiles with every function and checks none of the calls.`,
    `Wrapping a method without thinking about this. The wrapper calls action as a plain function, so a method that uses this needs an arrow around it.`
  ],
  edgeCases: [
    `The wrapper costs an additional call and an array for the arguments each time. In a loop with millions of rounds this is measurable, in event handlers it is not.`
  ],
  subsections: [
    {
      heading: `2.1 Parameters<F> or a type parameter for the list`,
      level: `advanced`,
      paragraphs: [
        `There is a second way to write a wrapper. Instead of one type parameter for the whole function, use two: Args for the parameter list and Result for the return value. TypeScript infers both from the function you pass, and no utility type appears at all.`,
        `The two versions behave alike for ordinary functions. They differ for generic ones. Parameters<F> has to pick an answer immediately and says unknown, while the version with Args and Result can hand the type parameter through to the wrapper. For that reason I start with the second form and use Parameters where only a function type is available, for example in a table of handlers.`
      ],
      analogy: `You can photocopy a filled-in form or an empty one. The first has somebody's answers baked in. The second still works for the next person.`,
      wrongCode: `function metered<F extends (...args: never[]) => unknown>(fn: F) {
  return (...args: Parameters<F>): ReturnType<F> => fn(...args) as ReturnType<F>;
}

const lastOf = <Item>(items: Item[]): Item => items[items.length - 1];
const meteredLast = metered(lastOf);
const finalStop: string = meteredLast(["Quay", "Market", "Depot"]);`,
      compilerError: `index.ts(7,7): error TS2322: Type 'unknown' is not assignable to type 'string'.`,
      code: `const trial = { callsLeft: 2 };

function metered<Args extends unknown[], Result>(fn: (...args: Args) => Result) {
  return (...args: Args): Result => {
    if (trial.callsLeft === 0) throw new Error("trial is over");
    trial.callsLeft -= 1;
    return fn(...args);
  };
}

const lastOf = <Item>(items: Item[]): Item => items[items.length - 1];
const meteredLast = metered(lastOf);

const finalStop: string = meteredLast(["Quay", "Market", "Depot"]);
const finalScore: number = meteredLast([3, 1, 4]);
console.log(finalStop, finalScore, "calls left:", trial.callsLeft);`,
      compilerResult: `No errors. meteredLast is still generic: the same wrapper returns a string for the first call and a number for the second.`,
      output: `Depot 4 calls left: 0`,
      note: `The type parameter survives only if you return a plain function. Return the wrapper with extra properties attached, for example through Object.assign, and Item becomes unknown here as well.`
    },
    {
      heading: `2.2 Taking the first argument away`,
      level: `advanced`,
      paragraphs: [
        `Some functions want a context as their first argument: a clock, a logger, a connection to something. If you supply it once, the callers should see the list without it. Match the tuple with a head and a tail and keep the tail.`,
        `Optional elements and labels in the tail stay as they are. If the function takes no parameters, the pattern does not match and you decide what to return. An empty tuple is a sensible answer.`
      ],
      analogy: `In a restaurant kitchen every dish starts with "table number". The waiter who serves a single table all evening leaves it out, and everybody knows which table he means.`,
      wrongCode: `type WithoutFirst<F extends (...args: never[]) => unknown> =
  Parameters<F> extends [unknown, ...infer Rest] ? Rest : [];

interface Ledger { lines: string[] }
declare function charge(ledger: Ledger, item: string, cents: number): number;

const args: WithoutFirst<typeof charge> = [{ lines: [] }, "tea", 280];`,
      compilerError: `index.ts(7,44): error TS2322: Type '{ lines: never[]; }' is not assignable to type 'string'.
index.ts(7,59): error TS2322: Type 'string' is not assignable to type 'number'.`,
      code: `type WithoutFirst<F extends (...args: never[]) => unknown> =
  Parameters<F> extends [unknown, ...infer Rest] ? Rest : [];

interface Ledger { lines: string[] }

function charge(ledger: Ledger, item: string, cents: number, note?: string): number {
  return ledger.lines.push(\`\${item} \${(cents / 100).toFixed(2)}\${note ? \` (\${note})\` : ""}\`);
}

const tableNine: Ledger = { lines: [] };
const chargeNine = (...args: WithoutFirst<typeof charge>): number => charge(tableNine, ...args);

chargeNine("tea", 280);
chargeNine("cake", 450, "no nuts");
console.log(tableNine.lines);`,
      compilerResult: `No errors.`,
      output: `[ 'tea 2.80', 'cake 4.50 (no nuts)' ]`,
      note: `For one or two functions, an arrow with normal parameters is easier to read. The helper pays off if you treat a whole table of functions the same way.`
    }
  ]
};
