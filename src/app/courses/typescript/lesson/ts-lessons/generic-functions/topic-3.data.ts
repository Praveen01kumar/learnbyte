import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `3. Callbacks carry types both ways`,
  level: `intermediate`,
  paragraphs: [
    `A callback in a generic function plays two parts. Its parameters receive types you already know, so callers do not have to annotate them. Its return value delivers a new type that nothing else in the call mentions.`,
    `The compiler handles this in steps. First it looks at the arguments that need no help, such as the array, and settles their type parameters. Then it uses the result to type the callback's parameters, checks the callback's body, and takes the return type from there.`,
    `That is why the data usually comes first and the callback last. The order is not a law, since the compiler postpones callbacks with untyped parameters wherever they stand, but a reader benefits from it in the same way.`
  ],
  analogy: `A translator needs the original first. Hand over the letter, then say "into Finnish", and the work can start. Shouting "into Finnish" at someone without a letter leads nowhere.`,
  wrongCode: `function collect<Row, Cell>(rows: Row[], read: (row: Row, line: number) => Cell): Cell[] {
  return rows.map((row, index) => read(row, index + 1));
}

const orders = [{ table: 4, dish: "ramen" }, { table: 9, dish: "udon" }];
collect(orders, (order) => order.tabel);`,
  compilerError: `index.ts(6,34): error TS2551: Property 'tabel' does not exist on type '{ table: number; dish: string; }'. Did you mean 'table'?`,
  code: `function collect<Row, Cell>(rows: Row[], read: (row: Row, line: number) => Cell): Cell[] {
  return rows.map((row, index) => read(row, index + 1));
}

const orders = [{ table: 4, dish: "ramen" }, { table: 9, dish: "udon" }];

const tickets = collect(orders, (order, line) => \`\${line}. \${order.dish}\`);
const tables = collect(orders, (order) => order.table);

console.log(tickets.join(" / "));
console.log(tables.reduce((sum, table) => sum + table, 0));`,
  compilerResult: `No errors.`,
  output: `1. ramen / 2. udon
13`,
  note: `A callback with fewer parameters than the type offers is fine. The second call ignores the line number, and the compiler does not mind.`,
  mistakes: [
    `Annotating callback parameters by hand. It is repetition at best, and it can hide that the data has changed.`,
    `Typing the callback as Function. You lose both directions: no types go in and any comes out.`
  ],
  edgeCases: [
    `A callback that returns different things in different branches produces a union. If that surprises you at the call site, annotate the callback's return type.`
  ],
  subsections: [
    {
      heading: `3.1 Folding into another type`,
      level: `intermediate`,
      paragraphs: [
        `Reducing a list to a single value is the place where people first get stuck, because the running value has a different type than the elements. Give it a parameter of its own. The starting value then determines the type, and the step function has to return the same type it receives.`,
        `Watch out for starting values that are too poor. An empty array or an empty object says little about what you plan to put into it, so annotate the variable or the step.`
      ],
      analogy: `You walk along a row of coin jars with one notebook. The jars hold coins, the notebook holds a sum, and at every jar you leave with the same kind of notebook you came with.`,
      wrongCode: `function fold<Entry, Total>(entries: Entry[], start: Total, step: (total: Total, entry: Entry) => Total): Total {
  let total = start;
  for (const entry of entries) total = step(total, entry);
  return total;
}

fold(["rain", "sun"], 0, (count, weather) => \`\${count}\${weather}\`);`,
      compilerError: `index.ts(7,46): error TS2322: Type 'string' is not assignable to type 'number'.`,
      code: `function fold<Entry, Total>(entries: Entry[], start: Total, step: (total: Total, entry: Entry) => Total): Total {
  let total = start;
  for (const entry of entries) total = step(total, entry);
  return total;
}

const days = ["rain", "sun", "rain", "fog"];
const letters = fold(days, 0, (count, day) => count + day.length);
const tally = fold(days, new Map<string, number>(), (counts, day) => counts.set(day, (counts.get(day) ?? 0) + 1));

console.log(letters);
console.log(tally.get("rain"), tally.size);`,
      compilerResult: `No errors.`,
      output: `14
2 3`,
      note: `Map.set returns the map, which is what makes the one-line step in the second call work.`
    },
    {
      heading: `3.2 Wrapping a function without changing its signature`,
      level: `advanced`,
      paragraphs: [
        `Timing, logging, caching and permission checks all share one structure: take a function, return a function that does the same plus something. The wrapper should be invisible to the type checker. For that you capture the argument list as a tuple with Args extends unknown[], and the result as Result.`,
        `Rest parameters do the rest. The new function takes ...args: Args and passes them on. Parameter names and optional parameters survive as well, so editor hints still show the original signature.`
      ],
      analogy: `A theatre places an usher at the door. Visitors still need the same ticket and see the same play. The usher only counts them on the way in.`,
      wrongCode: `function audited<Args extends unknown[], Result>(name: string, action: (...args: Args) => Result) {
  return (...args: Args): Result => {
    console.log(\`\${name} called with \${args.length} argument(s)\`);
    return action(...args);
  };
}

const refund = audited("refund", (ticketId: string, percent: number) => \`\${ticketId}: \${percent}%\`);
refund("T-51");`,
      compilerError: `index.ts(9,1): error TS2554: Expected 2 arguments, but got 1.`,
      code: `function audited<Args extends unknown[], Result>(name: string, action: (...args: Args) => Result) {
  return (...args: Args): Result => {
    console.log(\`\${name} called with \${args.length} argument(s)\`);
    return action(...args);
  };
}

const refund = audited("refund", (ticketId: string, percent: number, note?: string) =>
  \`\${ticketId}: \${percent}%\${note ? \` (\${note})\` : ""}\`);

console.log(refund("T-51", 100));
console.log(refund("T-52", 50, "arrived late").length);`,
      compilerResult: `No errors.`,
      output: `refund called with 2 argument(s)
T-51: 100%
refund called with 3 argument(s)
24`,
      note: `If the function you wrap is itself overloaded, only its last overload is captured. Wrapping turns a set of signatures into one.`
    }
  ]
};
