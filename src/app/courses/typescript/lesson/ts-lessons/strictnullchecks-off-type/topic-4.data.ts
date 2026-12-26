import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `4. Preparing while the flag is still off`,
  level: `intermediate`,
  paragraphs: [
    `You rarely get to flip the switch on day one. A few thousand errors in one pull request help nobody. What you can do from the first day is to stop making it worse and to write code that is right in both modes.`,
    `Start with annotations. Every time you touch a function that can return nothing, add | undefined or | null to its return type. Nothing happens now, but the information is captured while you still remember it. The same goes for interface fields: a question mark where the field may be missing, and none where it may not.`,
    `Next come the guards. A check for undefined compiles in both modes and works in both modes. Any lookup you fix today is an error less later. Reviews are a good place to ask for this, since the compiler will not.`
  ],
  analogy: `Before a house move you label the boxes while packing, even though nobody reads the labels yet. On the day itself, that is what decides between two hours and two weeks.`,
  wrongCode: `const deposits = new Map([["kayak", 40]]);

function refund(item: string, damaged: boolean): string {
  const deposit = deposits.get(item);
  return \`\${item}: refund \${damaged ? 0 : deposit}\`;
}

console.log(refund("kayak", false));
console.log(refund("canoe", false));`,
  compilerError: `No compiler error. At runtime:
kayak: refund 40
canoe: refund undefined`,
  code: `const deposits = new Map([["kayak", 40]]);

function depositFor(item: string): number | undefined {
  return deposits.get(item);
}

function refund(item: string, damaged: boolean): string {
  const deposit = depositFor(item);
  if (deposit === undefined) {
    return \`\${item}: no deposit was taken\`;
  }
  return \`\${item}: refund \${damaged ? 0 : deposit}\`;
}

console.log(refund("kayak", false));
console.log(refund("canoe", false));`,
  compilerResult: `No errors. Compiled with strictNullChecks off, and the same source also passes with the flag on.`,
  output: `kayak: refund 40
canoe: no deposit was taken`,
  note: `Point your editor at a config that has the flag on, if you can. You will see the errors in the file you are working on, long before the build enforces them.`,
  mistakes: [
    `Leaving out | null "because it does nothing here". It documents the truth and it becomes active later.`,
    `Turning on typescript-eslint rules that reason about unnecessary conditions while the flag is off. They depend on it, and would call necessary checks unnecessary.`
  ],
  edgeCases: [
    `Defensive checks on every variable are not the goal. Guard the lookups, the optional inputs and the outside data, and leave the rest alone.`
  ],
  subsections: [
    {
      heading: `4.1 One helper for "this must exist"`,
      level: `intermediate`,
      paragraphs: [
        `Old code is full of places where the author knew that the value exists. You cannot prove it, and you do not want to rewrite the function. A small helper that throws with a message states the assumption and tests it at the same time.`,
        `It also gives you something to search for. When the migration is over, a list of all calls to the helper is a list of assumptions worth a second look.`
      ],
      analogy: `Before old scaffolding is reused, somebody hits each joint with a hammer. Most of them ring true. The one that does not is found on the ground and not at the fifth floor.`,
      wrongCode: `const template = "Dear {name}, your order is ready";
const match = template.match(/\\{(\\d+)\\}/);
console.log("placeholder:", match[1]);`,
      compilerError: `No compiler error. At runtime:
TypeError: Cannot read properties of null (reading '1')`,
      code: `function mustExist<T>(value: T | null | undefined, what: string): T {
  if (value === null || value === undefined) {
    throw new Error(\`Expected \${what}\`);
  }
  return value;
}

const template = "Dear {name}, your order is ready";
const word = mustExist(template.match(/\\{(\\w+)\\}/), "a named placeholder");
console.log("placeholder:", word[1]);

try {
  mustExist(template.match(/\\{(\\d+)\\}/), "a numbered placeholder");
} catch (error) {
  console.log(error instanceof Error ? error.message : "failed");
}`,
      compilerResult: `No errors.`,
      output: `placeholder: name
Expected a numbered placeholder`,
      note: `The signature is written for strict mode already. After the switch, the same calls return a clean T without any edit.`
    },
    {
      heading: `4.2 Cleaning values at the border`,
      level: `intermediate`,
      paragraphs: [
        `The largest single source of missing values is data from outside. Loose projects tend to describe an API response with the interface they wish for. Fixing that at the point of entry protects all code behind it, whatever the flag says.`,
        `Read the input, fill what has a sensible default, reject the rest. Everything behind that function can then stay as it is, because its types have become true.`
      ],
      analogy: `A harbour inspects ships at the entrance and not in every shop in town. The shops go on selling as if all goods were fine, and thanks to the inspection they are.`,
      wrongCode: `interface Station {
  id: string;
  altitude: number;
}

const stations = JSON.parse('[{"id":"peak","altitude":2100},{"id":"lake"}]') as Station[];
console.log(stations.map((station) => station.altitude + 10).join(" "));`,
      compilerError: `No compiler error. At runtime:
2110 NaN`,
      code: `interface RawStation {
  id?: string | null;
  altitude?: number | null;
}

interface Station {
  id: string;
  altitude: number;
}

function readStations(text: string): Station[] {
  const raw = JSON.parse(text) as RawStation[];
  const complete: Station[] = [];
  for (const { id, altitude } of raw) {
    if (id != null && altitude != null) {
      complete.push({ id, altitude });
    } else {
      console.log(\`dropped record \${id ?? "without id"}\`);
    }
  }
  return complete;
}

const stations = readStations('[{"id":"peak","altitude":2100},{"id":"lake"}]');
console.log(stations.map((station) => station.altitude + 10).join(" "));`,
      compilerResult: `No errors.`,
      output: `dropped record lake
2110`,
      note: `The assertion to RawStation[] still trusts that the text holds an array of objects. For data you do not control, validate the structure as well.`
    }
  ]
};
