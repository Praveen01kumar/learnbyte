import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `4. Overloads driven by literals`,
  level: `advanced`,
  paragraphs: [
    `The most useful overloads in real libraries hang on a literal argument. The type of an argument is always string, but its value decides the result: "json" gives an object, "text" gives a string. Since a literal is a type, a signature can ask for precisely that value.`,
    `Node's own file functions work like this. Pass an encoding and you get a string, leave it out and you get a Buffer. No generic would describe that as clearly, because the relationship is irregular and there are few forms.`,
    `Internally this is ordinary first-match resolution. When you write a literal at the call and a signature asks for a literal type, the argument keeps its narrow type. If the value went through a let variable first, it was widened to string and no literal signature accepts it.`
  ],
  analogy: `At the car wash you type a programme number. The number is just a number, but 3 includes wax and 1 does not, and the board tells you so before you type.`,
  wrongCode: `function readSensor(name: string, as: "raw"): number;
function readSensor(name: string, as: "label"): string;
function readSensor(name: string, as: "raw" | "label"): number | string {
  const value = name.length * 3;
  return as === "raw" ? value : \`\${name}: \${value} C\`;
}

let format = "raw";
readSensor("boiler", format);`,
  compilerError: `index.ts(9,22): error TS2769: No overload matches this call.
  Overload 1 of 2, '(name: string, as: "raw"): number', gave the following error.
    Argument of type 'string' is not assignable to parameter of type '"raw"'.
  Overload 2 of 2, '(name: string, as: "label"): string', gave the following error.
    Argument of type 'string' is not assignable to parameter of type '"label"'.`,
  code: `function readSensor(name: string, as: "raw"): number;
function readSensor(name: string, as: "label"): string;
function readSensor(name: string, as: "raw" | "label"): number | string {
  const value = name.length * 3;
  return as === "raw" ? value : \`\${name}: \${value} C\`;
}

const format = "raw";
console.log(readSensor("boiler", format) + 1);
console.log(readSensor("attic", "label").toUpperCase());`,
  compilerResult: `No errors. const format has the literal type "raw", so the first signature matches.`,
  output: `19
ATTIC: 15 C`,
  note: `With more than about four literals, switch to an interface that maps each literal to its result, and one generic signature: K extends keyof Results, returning Results[K].`,
  mistakes: [
    `Adding a new literal to the implementation and forgetting the overload. The body handles it, and nobody can call it.`,
    `Using a boolean positional argument to select the result type. load(id, true) tells the reader nothing, while { raw: true } does.`
  ],
  edgeCases: [
    `Literal signatures without a string fallback reject names that are only known at runtime. That can be a virtue: it forces validation before the call.`
  ],
  subsections: [
    {
      heading: `4.1 Option flags that change the result`,
      level: `advanced`,
      paragraphs: [
        `An options object with a boolean flag is the friendliest form for callers. Ask for the literal true in one signature and make false or absent the other. The default form should be reachable without passing any options.`,
        `Then there is the caller with a flag of type boolean. Neither true nor false alone accepts it, so add a third signature for boolean which returns the union. Library authors forget this one regularly.`
      ],
      analogy: `"With receipt" and "without receipt" are two buttons on the machine. If you hold down "I do not know yet", it can only promise you one or the other.`,
      wrongCode: `function closeTill(options: { detailed: true }): string[];
function closeTill(options?: { detailed?: false }): number;
function closeTill(options: { detailed?: boolean } = {}): string[] | number {
  const sales = [12, 30];
  return options.detailed ? sales.map((sale) => \`sale \${sale}\`) : sales.length;
}

function endOfDay(detailed: boolean): void {
  console.log(closeTill({ detailed }));
}`,
      compilerError: `index.ts(9,27): error TS2769: No overload matches this call.
  Overload 1 of 2, '(options: { detailed: true; }): string[]', gave the following error.
    Type 'boolean' is not assignable to type 'true'.
  Overload 2 of 2, '(options?: { detailed?: false | undefined; } | undefined): number', gave the following error.
    Type 'boolean' is not assignable to type 'false'.`,
      code: `interface TillOptions {
  detailed?: boolean;
}

function closeTill(options: { detailed: true }): string[];
function closeTill(options?: { detailed?: false }): number;
function closeTill(options: TillOptions): string[] | number;
function closeTill(options: TillOptions = {}): string[] | number {
  const sales = [12, 30];
  return options.detailed ? sales.map((sale) => \`sale \${sale}\`) : sales.length;
}

function endOfDay(detailed: boolean): string {
  const result = closeTill({ detailed });
  return typeof result === "number" ? \`\${result} sales\` : result.join(" + ");
}

console.log(closeTill());
console.log(closeTill({ detailed: true }).length);
console.log(endOfDay(true));`,
      compilerResult: `No errors.`,
      output: `2
2
sale 12 + sale 30`,
      note: `If a flag changes the result type completely, consider two functions, countSales and listSales. Two names need no overloads and read better at the call.`
    },
    {
      heading: `4.2 One map instead of ten signatures`,
      level: `advanced`,
      paragraphs: [
        `Event subscriptions are the standard example of a list that keeps growing: each event name goes with its own payload. Ten overloads work, and the eleventh event needs a change in two places.`,
        `A lookup interface holds the pairs, and a single generic signature reads from it. Adding an event means adding one line, and a plain function type falls out of it that you can pass around.`
      ],
      analogy: `Instead of ten signs saying "for the dentist, take the lift to 3", the lobby has one directory. New tenants add a line to it and nobody repaints the walls.`,
      wrongCode: `interface HiveEvents {
  swarm: { bees: number };
  harvest: { grams: number; jar: string };
}

function report<K extends keyof HiveEvents>(name: K, details: HiveEvents[K]): string {
  return \`\${name} \${JSON.stringify(details)}\`;
}

report("harvest", { bees: 900 });`,
      compilerError: `index.ts(10,21): error TS2345: Argument of type '{ bees: number; }' is not assignable to parameter of type '{ grams: number; jar: string; }'.
  Object literal may only specify known properties, and 'bees' does not exist in type '{ grams: number; jar: string; }'.`,
      code: `interface HiveEvents {
  swarm: { bees: number };
  harvest: { grams: number; jar: string };
}

type Handlers = { [K in keyof HiveEvents]: ((details: HiveEvents[K]) => void)[] };
const handlers: Handlers = { swarm: [], harvest: [] };

function on<K extends keyof HiveEvents>(name: K, handler: (details: HiveEvents[K]) => void): void {
  handlers[name].push(handler);
}

on("swarm", ({ bees }) => console.log(\`\${bees} bees left the hive\`));
on("harvest", ({ grams, jar }) => console.log(\`\${grams} g into \${jar}\`));

handlers.swarm.forEach((handler) => handler({ bees: 9000 }));
handlers.harvest.forEach((handler) => handler({ grams: 450, jar: "J-3" }));`,
      compilerResult: `No errors.`,
      output: `9000 bees left the hive
450 g into J-3`,
      note: `The handler's parameter gets its type from the event name. With overloads, that inference works as well, but every new event costs another signature.`
    }
  ]
};
