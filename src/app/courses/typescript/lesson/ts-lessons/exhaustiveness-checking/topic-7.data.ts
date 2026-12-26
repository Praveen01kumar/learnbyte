import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `7. Making it work in a growing codebase`,
  level: `advanced`,
  paragraphs: [
    `An exhaustive check is at its best on the day when the union changes. Try it: add a member, run tsc --noEmit, and work through the errors. The list is your task list, with file names and line numbers. If you are surprised by how short it is, there are places without a check.`,
    `Published types need care. If your library exports a union and consumers check it exhaustively, a new member breaks their build. Some libraries therefore document that a union may grow and ask consumers to have a default. Decide this before the first release.`,
    `For data from a server, separate the two questions. The union in your code is closed, and all your switches are complete. The parser at the edge deals with unknown words. Then a new word on the server is a case for the parser and not for forty switches.`
  ],
  analogy: `When a street gets a new house number, the post, the fire brigade and the waste collection must know. A town with a list of whom to notify needs one afternoon. A town without one finds out when the first house burns.`,
  wrongCode: `type Exhibit = "painting" | "sculpture" | "video";

function wattage(exhibit: Exhibit): number {
  switch (exhibit) {
    case "painting":
      return 40;
    case "sculpture":
      return 60;
    default:
      return exhibit satisfies never;
  }
}

const cleaning: Record<Exhibit, string> = { painting: "brush", sculpture: "cloth" };`,
  compilerError: `index.ts(10,7): error TS2322: Type 'string' is not assignable to type 'number'.
index.ts(10,32): error TS1360: Type 'string' does not satisfy the expected type 'never'.
index.ts(14,7): error TS2741: Property 'video' is missing in type '{ painting: string; sculpture: string; }' but required in type 'Record<Exhibit, string>'.`,
  code: `const exhibits = ["painting", "sculpture", "video"] as const;
type Exhibit = (typeof exhibits)[number];

function wattage(exhibit: Exhibit): number {
  switch (exhibit) {
    case "painting":
      return 40;
    case "sculpture":
      return 60;
    case "video":
      return 180;
    default:
      return exhibit satisfies never;
  }
}

const cleaning: Record<Exhibit, string> = { painting: "brush", sculpture: "cloth", video: "none" };

function parseExhibit(text: string): Exhibit | undefined {
  return exhibits.find((exhibit) => exhibit === text);
}

for (const text of ["video", "hologram"]) {
  const exhibit = parseExhibit(text);
  console.log(text, exhibit ? \`\${wattage(exhibit)} W, \${cleaning[exhibit]}\` : "unknown, ask the curator");
}`,
  compilerResult: `No errors.`,
  output: `video 180 W, none
hologram unknown, ask the curator`,
  note: `The wrong version reports both gaps in one run. That is the moment you have been preparing for.`,
  mistakes: [
    `Silencing the errors with a quick default as soon as the union grows. You then have the old problem back.`,
    `Publishing a union and adding members in a patch release.`
  ],
  edgeCases: [
    `Errors in tests are helpful too. A test table typed as Record<Exhibit, number> makes sure that each member has an expected value.`
  ],
  subsections: [
    {
      heading: `7.1 Which technique for which place`,
      level: `advanced`,
      paragraphs: [
        `A function that returns something: annotate the return type and leave out the default. A function without a result: satisfies never or the lint rule. A mapping from word to value: Record. Values that may come from outside: assertNever, because it throws.`,
        `You can mix them in a project. What counts is that each decision about a union has one of these protections.`
      ],
      analogy: `A carpenter has a saw for boards and another one for branches. Both cut. Nobody would throw one away to have a uniform tool box.`,
      wrongCode: `type Log = "info" | "warning" | "fatal";

const counts = { info: 0, warning: 0, fatal: 0 } satisfies Record<Log, number>;

function record(level: Log): void {
  switch (level) {
    case "info":
    case "warning":
      counts[level] += 1;
      break;
    default:
      level satisfies never;
  }
}`,
      compilerError: `index.ts(12,23): error TS1360: Type 'string' does not satisfy the expected type 'never'.`,
      code: `type Log = "info" | "warning" | "fatal";

const counts = { info: 0, warning: 0, fatal: 0 } satisfies Record<Log, number>;
const colours: Record<Log, string> = { info: "grey", warning: "amber", fatal: "red" };

function record(level: Log): void {
  switch (level) {
    case "info":
    case "warning":
      counts[level] += 1;
      break;
    case "fatal":
      counts.fatal += 10;
      break;
    default:
      level satisfies never;
  }
}

const levels: Log[] = ["info", "fatal", "info"];
levels.forEach(record);
console.log(counts, colours.fatal);`,
      compilerResult: `No errors.`,
      output: `{ info: 2, warning: 0, fatal: 10 } red`,
      note: `record returns nothing, so neither the return type nor noImplicitReturns would have noticed the gap. This is the case in which you need the explicit check most.`
    },
    {
      heading: `7.2 Exhaustive checks without a tag`,
      level: `intermediate`,
      paragraphs: [
        `Unions of primitives and classes can be checked as well. After typeof and instanceof have removed all members, the rest is never. That is useful for functions with a parameter such as string | number | Date, which tends to grow over the years.`,
        `One caution: two classes with the same structure can be confused by the compiler, and the check is then less reliable. Private fields keep them apart.`
      ],
      analogy: `You empty a bag by sorting: keys here, coins there, tissues in the bin. You are done when the bag is empty, regardless of how you recognised the things.`,
      wrongCode: `type Cell = string | number | Date | boolean;

function width(cell: Cell): number {
  if (typeof cell === "string") return cell.length;
  if (typeof cell === "number") return 8;
  if (cell instanceof Date) return 10;
  return cell satisfies never;
}`,
      compilerError: `index.ts(7,3): error TS2322: Type 'boolean' is not assignable to type 'number'.
index.ts(7,25): error TS1360: Type 'boolean' does not satisfy the expected type 'never'.`,
      code: `type Cell = string | number | Date | boolean;

function show(cell: Cell): string {
  if (typeof cell === "string") return cell.trim();
  if (typeof cell === "number") return cell.toFixed(2);
  if (typeof cell === "boolean") return cell ? "yes" : "no";
  if (cell instanceof Date) return cell.toISOString().slice(0, 10);
  return cell satisfies never;
}

const row: Cell[] = [" Oslo ", 12.5, true, new Date(Date.UTC(2025, 5, 1))];
console.log(row.map(show).join(" | "));`,
      compilerResult: `No errors.`,
      output: `Oslo | 12.50 | yes | 2025-06-01`,
      note: `The message for the wrong version mentions boolean, the kind that was forgotten.`
    }
  ]
};
