import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `2. Tuples as argument lists`,
  level: `intermediate`,
  paragraphs: [
    `A parameter list is a tuple. Use a tuple type for a rest parameter, ...args: Booking, and the function has one parameter for each position, with the labels as names in the editor.`,
    `That gives an argument list a name. You can store it, put it in a queue, and spread it into a call later. The compiler accepts the spread because it knows the length, which it does not for an ordinary array.`,
    `It also keeps functions in step. If three functions take the same Booking, a new position in the type is reported in each of them.`
  ],
  analogy: `A completed order slip is not a meal. But it can hang on the rail for ten minutes, and whoever takes it down knows exactly what to cook.`,
  wrongCode: `function reserve(room: string, nights: number, breakfast: boolean): string {
  return \`\${room}, \${nights} nights\${breakfast ? ", breakfast" : ""}\`;
}

const request = ["Loft", 3, true];
reserve(...request);`,
  compilerError: `index.ts(6,9): error TS2556: A spread argument must either have a tuple type or be passed to a rest parameter.`,
  code: `type Booking = [room: string, nights: number, breakfast: boolean];

function reserve(...[room, nights, breakfast]: Booking): string {
  return \`\${room}, \${nights} nights\${breakfast ? ", breakfast" : ""}\`;
}

function price(...[, nights, breakfast]: Booking): number {
  return nights * (breakfast ? 95 : 80);
}

const waiting: Booking[] = [["Loft", 3, true], ["Garden", 1, false]];
for (const booking of waiting) {
  console.log(reserve(...booking), "=", price(...booking));
}`,
  compilerResult: `No errors.`,
  output: `Loft, 3 nights, breakfast = 285
Garden, 1 nights = 80`,
  note: `Callers can still write reserve("Loft", 3, true). The rest parameter is invisible to them.`,
  mistakes: [
    `Spreading an array of unknown length into fixed parameters. The compiler answers with TS2556.`,
    `Using this for lists of settings. Beyond three positions an options object is easier to read.`
  ],
  edgeCases: [
    `Defaults do not exist in tuple types. Mark the position optional and give the default in the destructuring pattern.`
  ],
  subsections: [
    {
      heading: `2.1 Wrap a function and keep its parameters`,
      level: `advanced`,
      paragraphs: [
        `A wrapper that adds logging or timing should have the same parameters as the function it wraps. Capture them as a tuple type parameter: Args extends unknown[], use ...args: Args in both places, and the number, types and names of the parameters are carried over.`,
        `This replaces the old habit of writing (...args: any[]), which switches off checking for each caller.`
      ],
      analogy: `A stand-in actor has to know the whole part. "He says something" would not get anyone through the evening.`,
      wrongCode: `function counted<Args extends unknown[], Result>(run: (...args: Args) => Result): (...args: Args) => Result {
  let calls = 0;
  return (...args) => {
    calls += 1;
    console.log(\`call \${calls}\`);
    return run(...args);
  };
}

const area = counted((width: number, depth: number) => width * depth);
area(4);`,
      compilerError: `index.ts(11,1): error TS2554: Expected 2 arguments, but got 1.`,
      code: `function counted<Args extends unknown[], Result>(run: (...args: Args) => Result): (...args: Args) => Result {
  let calls = 0;
  return (...args) => {
    calls += 1;
    console.log(\`call \${calls} with \${args.length} argument(s)\`);
    return run(...args);
  };
}

const area = counted((width: number, depth: number) => width * depth);
const shout = counted((text: string) => text.toUpperCase());
console.log(area(4, 2.5));
console.log(shout("mind the gap"));`,
      compilerResult: `No errors.`,
      output: `call 1 with 2 argument(s)
10
call 1 with 1 argument(s)
MIND THE GAP`,
      note: `unknown[] is only the constraint and means "any parameter list". What callers see is the concrete tuple.`
    },
    {
      heading: `2.2 A union of tuples for dependent arguments`,
      level: `advanced`,
      paragraphs: [
        `Sometimes the second argument depends on the first. A union of tuples as the rest parameter expresses that: either ["move", number, number] or ["say", string]. The editor offers one signature per member.`,
        `If you destructure the parameters in the signature, TypeScript 4.6 and later remembers that the variables belong together. Checking the first narrows the others.`
      ],
      analogy: `At the counter you say "stamps" and are asked how many, or "parcel" and are asked where to. The first word decides what comes next.`,
      wrongCode: `type RobotCall = [action: "move", metres: number] | [action: "say", text: string];

function robot(...[action, detail]: RobotCall): string {
  return \`\${action} \${detail.toFixed(1)}\`;
}`,
      compilerError: `index.ts(4,30): error TS2339: Property 'toFixed' does not exist on type 'string | number'.
  Property 'toFixed' does not exist on type 'string'.`,
      code: `type RobotCall = [action: "move", metres: number] | [action: "say", text: string];

function robot(...[action, detail]: RobotCall): string {
  if (action === "move") {
    return \`rolls \${detail.toFixed(1)} m\`;
  }
  return \`says "\${detail.trim()}"\`;
}

console.log(robot("move", 2));
console.log(robot("say", " battery low "));`,
      compilerResult: `No errors.`,
      output: `rolls 2.0 m
says "battery low"`,
      note: `This relationship holds as long as the destructured variables are const or never reassigned parameters. Assign to one of them and the link is gone.`
    }
  ]
};
