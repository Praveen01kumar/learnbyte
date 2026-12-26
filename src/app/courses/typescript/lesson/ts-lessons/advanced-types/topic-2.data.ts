import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `2. Start from what the code already says`,
  level: `intermediate`,
  paragraphs: [
    `Before computing anything you need a source of truth. Two are available. An interface is one, and keyof plus T[K] read it. A runtime value is the other, and typeof reads that. When data has to exist at runtime anyway, a price table or a list of allowed statuses for instance, starting from the value saves you from writing it twice.`,
    `Values need one precaution. TypeScript widens literals inside mutable objects, so a price of 4 is remembered as number and a code of "north" as string. Adding as const freezes the literals and marks everything readonly. After that, typeof gives you the exact strings and numbers.`,
    `The three operators then fit together: typeof turns the value into a type, keyof lists its keys, and an indexed access digs out the part you want.`
  ],
  analogy: `A restaurant prints the bill from the same menu file the kitchen uses. If the bill had its own list of dishes, someone would soon pay for a soup that no longer exists.`,
  wrongCode: `const ferryZones = {
  north: { fare: 4, minutes: 25 },
  island: { fare: 9, minutes: 70 },
} as const;

type Zone = keyof typeof ferryZones;

const destination: Zone = "south";`,
  compilerError: `index.ts(8,7): error TS2322: Type '"south"' is not assignable to type '"north" | "island"'.`,
  code: `const ferryZones = {
  north: { fare: 4, minutes: 25 },
  island: { fare: 9, minutes: 70 },
} as const;

type Zone = keyof typeof ferryZones;
type Fare = (typeof ferryZones)[Zone]["fare"];

function fareFor(zone: Zone): Fare {
  return ferryZones[zone].fare;
}

const islandFare: Fare = fareFor("island");
console.log(islandFare, ferryZones.island.minutes);`,
  compilerResult: `No errors. Fare is the union 4 | 9, taken from the table itself.`,
  output: `9 70`,
  note: `Pick one direction per fact. Either the type is the source and values are checked against it, or the value is the source and the type is derived. Doing both brings the duplication back.`,
  mistakes: [
    `Forgetting as const and then wondering why the derived type is just string or number.`,
    `Writing keyof ferryZones. keyof wants a type, so a value needs typeof in front of it.`
  ],
  edgeCases: [
    `as const has no effect on the running program. It does not freeze the object, so code without type checking can still change it.`
  ],
  subsections: [
    {
      heading: `2.1 Turn a list of values into a union`,
      level: `intermediate`,
      paragraphs: [
        `A const array of strings plus an indexed access with number gives you a union. Read (typeof stages)[number] as "the type of whatever sits at any numeric position". You keep the array for loops, menus and validation, and you get the type for free.`,
        `This replaces a good many enums. The runtime value is an ordinary array, the type is an ordinary union, and there is a single list to edit.`
      ],
      analogy: `Write the guest list once. The doorman reads names from it, and the kitchen counts the lines to know how many plates to warm.`,
      wrongCode: `const stages = ["draft", "review", "printed"];
type Stage = (typeof stages)[number];

function nextStep(stage: "draft" | "review" | "printed"): string {
  return \`after \${stage}\`;
}

const current: Stage = "review";
nextStep(stages[0]);`,
      compilerError: `index.ts(9,10): error TS2345: Argument of type 'string' is not assignable to parameter of type '"draft" | "review" | "printed"'.`,
      code: `const stages = ["draft", "review", "printed"] as const;
type Stage = (typeof stages)[number];

function isStage(text: string): text is Stage {
  return (stages as readonly string[]).includes(text);
}

for (const input of ["review", "lost"]) {
  console.log(input, isStage(input) ? \`is step \${stages.indexOf(input) + 1}\` : "is not a stage");
}`,
      compilerResult: `No errors.`,
      output: `review is step 2
lost is not a stage`,
      note: `In the wrong version Stage is plain string, since the array can change later. The annotation compiled, and the problem only surfaced at the function that wanted the precise union.`
    },
    {
      heading: `2.2 A return type that follows the argument`,
      level: `intermediate`,
      paragraphs: [
        `Generics bring the operators into function signatures. With K extends keyof T for the key and T[K] for the result, the caller gets the type of exactly the property they asked for. No overloads, no assertion.`,
        `The checker infers K as the literal you passed, for example "weightKg", and looks that key up on the inferred T. Everything is settled at the call site.`
      ],
      analogy: `A coat check works because the ticket is tied to one hook. If every ticket just said "a coat", you would have to try them all on.`,
      wrongCode: `function pluck<T, K extends keyof T>(items: T[], key: K): T[K][] {
  return items.map((item) => item[key]);
}

const parcels = [{ code: "K1", weightKg: 2.5 }, { code: "K2", weightKg: 0.4 }];
const codes: number[] = pluck(parcels, "code");`,
      compilerError: `index.ts(6,7): error TS2322: Type 'string[]' is not assignable to type 'number[]'.
  Type 'string' is not assignable to type 'number'.`,
      code: `function pluck<T, K extends keyof T>(items: T[], key: K): T[K][] {
  return items.map((item) => item[key]);
}

const parcels = [{ code: "K1", weightKg: 2.5 }, { code: "K2", weightKg: 0.4 }];

const codes = pluck(parcels, "code").map((code) => code.toLowerCase());
const total = pluck(parcels, "weightKg").reduce((sum, weight) => sum + weight, 0);
console.log(codes, total.toFixed(1));`,
      compilerResult: `No errors.`,
      output: `[ 'k1', 'k2' ] 2.9`,
      note: `If you wrote key: keyof T without the K parameter, the result would be the union of all property types, and toLowerCase would be rejected.`
    }
  ]
};
