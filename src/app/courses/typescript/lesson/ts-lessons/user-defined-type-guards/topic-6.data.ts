import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `6. Validating data from outside`,
  level: `advanced`,
  paragraphs: [
    `All of this comes together at the edge of a program. A response body, a message from a queue or a file on disk has the type unknown, whatever its documentation says. One guard at the entrance turns it into a typed value, and nothing behind it needs to check again.`,
    `A plain guard answers yes or no. During development and in log files you want to know why. A parser answers that: it returns either the typed value or a list of problems. It can also convert, for example from text to a Date, which a guard must never do.`,
    `As a rule of thumb, use a guard to choose between known alternatives, and a parser for data from strangers.`
  ],
  analogy: `The night porter only decides whether you may come in. The customs form also tells you which line you filled in wrongly. For a visitor who wants to try again, the second is far more useful.`,
  wrongCode: `interface Reading {
  station: string;
  rainMm: number[];
}

function load(body: string): Reading {
  return JSON.parse(body) as Reading;
}

const reading = load('{"station":"Hill 4","rainMm":"12"}');
console.log(reading.rainMm.map((mm) => mm * 2));`,
  compilerError: `No compiler error. At runtime:
TypeError: reading.rainMm.map is not a function`,
  code: `interface Reading {
  station: string;
  rainMm: number[];
}

function isReading(value: unknown): value is Reading {
  return (
    typeof value === "object" && value !== null &&
    "station" in value && typeof value.station === "string" &&
    "rainMm" in value && Array.isArray(value.rainMm) &&
    value.rainMm.every((mm) => typeof mm === "number")
  );
}

function load(body: string): Reading | undefined {
  const data: unknown = JSON.parse(body);
  return isReading(data) ? data : undefined;
}

console.log(load('{"station":"Hill 4","rainMm":[12,3]}')?.rainMm.length);
console.log(load('{"station":"Hill 4","rainMm":"12"}'));`,
  compilerResult: `No errors.`,
  output: `2
undefined`,
  note: `Look at where the wrong version fails: not in load, but at the first use, which in a real application may be three files away.`,
  mistakes: [
    `Validating the outer object and forgetting the elements of the lists inside it.`,
    `Checking the same data again in each layer because nobody is sure that it was checked. Put the check at the entrance and let the type tell the others.`
  ],
  edgeCases: [
    `Guards built on typeof accept NaN and Infinity as numbers. JSON has no way to write NaN, but an oversized literal such as 1e999 does parse to Infinity.`
  ],
  subsections: [
    {
      heading: `6.1 Reporting what is wrong`,
      level: `advanced`,
      paragraphs: [
        `Return a union with a tag for success. On success it holds the value, on failure the list of problems. The caller has to look at the tag before getting the value, so forgetting to handle failure is a compile error.`,
        `Collect all problems and do not stop at the first. People who fix a file prefer one round to five.`
      ],
      analogy: `A good proofreader gives the whole manuscript back with every mistake marked. One who returns it after each comma makes the author want a different proofreader.`,
      wrongCode: `type Parsed<T> = { ok: true; value: T } | { ok: false; problems: string[] };

function parseLevel(input: unknown): Parsed<number> {
  return typeof input === "number" ? { ok: true, value: input } : { ok: false, problems: ["level"] };
}

console.log(parseLevel("high").value);`,
      compilerError: `index.ts(7,32): error TS2339: Property 'value' does not exist on type 'Parsed<number>'.
  Property 'value' does not exist on type '{ ok: false; problems: string[]; }'.`,
      code: `type Parsed<T> = { ok: true; value: T } | { ok: false; problems: string[] };
interface Room {
  name: string;
  beds: number;
}

function parseRoom(input: unknown): Parsed<Room> {
  const source: object = typeof input === "object" && input !== null ? input : {};
  const name = "name" in source ? source.name : undefined;
  const beds = "beds" in source ? source.beds : undefined;
  if (typeof name === "string" && typeof beds === "number") {
    return { ok: true, value: { name, beds } };
  }
  const problems: string[] = [];
  if (typeof name !== "string") problems.push("name must be text");
  if (typeof beds !== "number") problems.push("beds must be a number");
  return { ok: false, problems };
}

for (const input of [{ name: "Loft", beds: 2 }, { beds: "two" }]) {
  const result = parseRoom(input);
  console.log(result.ok ? \`\${result.value.name}: \${result.value.beds}\` : result.problems.join("; "));
}`,
      compilerResult: `No errors.`,
      output: `Loft: 2
name must be text; beds must be a number`,
      note: `The parser builds a new object with the known properties. Whatever else was in the input does not travel any further.`
    },
    {
      heading: `6.2 A list as the source for a literal union`,
      level: `intermediate`,
      paragraphs: [
        `Statuses, roles and categories are often literal unions, and checking them requires the list of allowed values at runtime. Write the list once as a constant array with as const and derive the union from it. The guard then uses the array.`,
        `includes on such an array only accepts the literals themselves, so an arbitrary string is rejected by the compiler. Look the value up with some, or widen the array to readonly string[] for the check.`
      ],
      analogy: `The menu on the wall and the list in the waiter's head should be the same menu. When the kitchen drops a dish, you want to cross it out in one place.`,
      wrongCode: `const grades = ["raw", "washed", "roasted"] as const;
type Grade = (typeof grades)[number];

function isGrade(text: string): text is Grade {
  return grades.includes(text);
}`,
      compilerError: `index.ts(5,26): error TS2345: Argument of type 'string' is not assignable to parameter of type '"raw" | "washed" | "roasted"'.`,
      code: `const grades = ["raw", "washed", "roasted"] as const;
type Grade = (typeof grades)[number];

function isGrade(value: unknown): value is Grade {
  return grades.some((grade) => grade === value);
}

const labels: Record<Grade, string> = { raw: "green beans", washed: "ready to dry", roasted: "ready to ship" };

for (const text of ["washed", "burnt"]) {
  console.log(text, "->", isGrade(text) ? labels[text] : \`not one of \${grades.join(", ")}\`);
}`,
      compilerResult: `No errors.`,
      output: `washed -> ready to dry
burnt -> not one of raw, washed, roasted`,
      note: `The error message uses the list too. Add a grade and the type, the guard and the message all follow, while the Record demands the new label.`
    }
  ]
};
