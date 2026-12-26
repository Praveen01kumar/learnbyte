import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `5. Starting with nothing`,
  level: `intermediate`,
  paragraphs: [
    `An empty array has no elements and therefore no candidates. What is its type? It depends on where it stands.`,
    `If it is assigned to a local variable without annotation, TypeScript waits. It observes what you push or assign, and at each point of use the type is the array of everything seen so far. These arrays are called evolving arrays. The mechanism works only within the function, and only under noImplicitAny.`,
    `Everywhere else, in a property or as an inferred return value, the empty array is never[], unless its surroundings already expect a certain array type. Nothing can be of type never, so nothing can be added. The message Argument of type 'number' is not assignable to parameter of type 'never' almost always means that an empty array has not been told its element type.`
  ],
  analogy: `A new notebook without a title is whatever you write in it. If you hand it over to someone else, they will ask what it is for, and "nothing" is a poor answer.`,
  wrongCode: `const planner = { month: "May", tasks: [] };
planner.tasks.push("repot the basil");`,
  compilerError: `index.ts(2,20): error TS2345: Argument of type 'string' is not assignable to parameter of type 'never'.`,
  code: `const planner = { month: "May", tasks: new Array<string>() };
planner.tasks.push("repot the basil");

const seen = [];
seen.push(14);
seen.push("noon");
const labels = seen.map((entry) => String(entry));

console.log(planner.tasks);
console.log(labels.join(", "));`,
  compilerResult: `No errors.`,
  output: `[ 'repot the basil' ]
14, noon`,
  note: `new Array<string>() is one way, an interface for the planner is the better one if it has more than two or three properties.`,
  mistakes: [
    `Believing that an evolving array protects you. You can push anything, and the type simply grows with it.`,
    `Repairing never[] with as any[].`
  ],
  edgeCases: [
    `If a nested function or a callback uses an evolving array before its type is settled, you get TS7034 at the declaration and TS7005 at the use.`
  ],
  subsections: [
    {
      heading: `5.1 reduce and its first value`,
      level: `intermediate`,
      paragraphs: [
        `The second argument of reduce sets the type of the accumulator. With an empty array that is never[], with an empty object it is {}. Both leave you no room to add anything.`,
        `Give the type argument to reduce itself. That is clearer than an assertion on the empty value, and the callback is checked against it.`
      ],
      analogy: `The treasurer opens a new cash book and writes "Income in euros" on the first page before anyone brings money. Whoever then comes with seashells is turned away.`,
      wrongCode: `const visits = ["fern", "ivy", "fern"];

const counts = visits.reduce((table, plant) => {
  table[plant] = (table[plant] ?? 0) + 1;
  return table;
}, {});`,
      compilerError: `index.ts(4,3): error TS7053: Element implicitly has an 'any' type because expression of type 'string' can't be used to index type '{}'.
  No index signature with a parameter of type 'string' was found on type '{}'.
index.ts(4,19): error TS7053: Element implicitly has an 'any' type because expression of type 'string' can't be used to index type '{}'.
  No index signature with a parameter of type 'string' was found on type '{}'.`,
      code: `const visits = ["fern", "ivy", "fern"];

const counts = visits.reduce<Record<string, number>>((table, plant) => {
  table[plant] = (table[plant] ?? 0) + 1;
  return table;
}, {});

console.log(counts);`,
      compilerResult: `No errors.`,
      output: `{ fern: 2, ivy: 1 }`,
      note: `Frequently a for...of loop with a Map is easier to read than a reduce, and the question of the accumulator type does not even arise.`
    },
    {
      heading: `5.2 Crossing a function boundary`,
      level: `advanced`,
      paragraphs: [
        `An evolving array is followed through the statements of one function. A callback runs at some unknown time, so the compiler cannot say what the array contains by then. It gives up and asks for an annotation.`,
        `This is why moving a few lines into an inner function can produce an error in a declaration that was fine before. The declaration was never complete, it was only completed by the lines that followed.`
      ],
      analogy: `You can leave a pot on the stove without a label as long as you stay in the kitchen. If somebody else comes to take over, "you will see what it is" is not enough.`,
      wrongCode: `const log = [];

function remember(line: string): void {
  log.push(line);
}

remember("door opened");
console.log(log);`,
      compilerError: `index.ts(1,7): error TS7034: Variable 'log' implicitly has type 'any[]' in some locations where its type cannot be determined.
index.ts(8,13): error TS7005: Variable 'log' implicitly has an 'any[]' type.`,
      code: `const log: string[] = [];

function remember(line: string): void {
  log.push(line);
}

remember("door opened");
remember("light on");
console.log(log);`,
      compilerResult: `No errors.`,
      output: `[ 'door opened', 'light on' ]`,
      note: `Annotate every array that starts out empty. It costs a few characters, and you never have to think about evolving types again.`
    }
  ]
};
