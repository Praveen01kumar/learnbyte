import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `4. Unions and intersections turn around`,
  level: `advanced`,
  paragraphs: [
    `Apply keyof to a union of object types and you get only the names that every member has. That feels backwards until you think about safety: with a value that is one of several shapes, only the common properties can be read without a check.`,
    `For an intersection it is the other way round. A value of type A & B has everything from both, so keyof (A & B) is keyof A | keyof B. The rule to remember: union outside becomes intersection of keys, intersection outside becomes union of keys.`,
    `This has consequences for helper types. Pick, Omit and any function with K extends keyof T treat a union as its common part, unless you distribute over it.`
  ],
  analogy: `You are told a visitor will arrive by car or by bicycle. You can count on wheels. You cannot count on a boot.`,
  wrongCode: `interface CarVisit { plate: string; arrival: string; bootOpen: boolean }
interface BikeVisit { arrival: string; helmet: boolean }

type Visit = CarVisit | BikeVisit;

const shown: (keyof Visit)[] = ["arrival", "plate"];`,
  compilerError: `index.ts(6,44): error TS2322: Type '"plate"' is not assignable to type '"arrival"'.`,
  code: `interface CarVisit { plate: string; arrival: string; bootOpen: boolean }
interface BikeVisit { arrival: string; helmet: boolean }

type Visit = CarVisit | BikeVisit;
type Both = CarVisit & BikeVisit;

const common: (keyof Visit)[] = ["arrival"];
const everything: (keyof Both)[] = ["plate", "arrival", "bootOpen", "helmet"];

const visits: Visit[] = [
  { plate: "KX 204", arrival: "08:15", bootOpen: false },
  { arrival: "08:40", helmet: true },
];
console.log(visits.map((visit) => visit[common[0]]));
console.log(everything.length);`,
  compilerResult: `No errors.`,
  output: `[ '08:15', '08:40' ]
4`,
  note: `never as the result of keyof on a union means that the members have no property in common.`,
  mistakes: [
    `Reading keyof (A | B) as "all keys of A and all keys of B".`,
    `Fixing the resulting error by making all properties optional in one big interface. The distributive version below keeps the variants apart.`
  ],
  edgeCases: [
    `The more members a union has, the fewer keys remain. Adding a variant can therefore remove a key from a union you use elsewhere.`
  ],
  subsections: [
    {
      heading: `4.1 All keys from all members`,
      level: `advanced`,
      paragraphs: [
        `If you do want each name that occurs anywhere, distribute: T extends unknown ? keyof T : never. The conditional type runs once per member, and the results are joined.`,
        `You need this for column pickers and generic comparisons over variants. With such a key you cannot index the union directly. First find out at runtime whether the object at hand has it.`
      ],
      analogy: `The menu for a table of friends with different tastes: collect what each of them likes, then ask before serving.`,
      wrongCode: `type TrainTicket = { from: string; to: string; coach: number };
type MuseumTicket = { museum: string; from: string };
type Ticket = TrainTicket | MuseumTicket;

type KeysOfEach<T> = T extends unknown ? keyof T : never;

function field(ticket: Ticket, key: KeysOfEach<Ticket>) {
  return ticket[key];
}`,
      compilerError: `index.ts(8,10): error TS7053: Element implicitly has an 'any' type because expression of type '"from" | "to" | "coach" | "museum"' can't be used to index type 'Ticket'.
  Property 'to' does not exist on type 'Ticket'.`,
      code: `type TrainTicket = { from: string; to: string; coach: number };
type MuseumTicket = { museum: string; from: string };
type Ticket = TrainTicket | MuseumTicket;

type KeysOfEach<T> = T extends unknown ? keyof T : never;

function field(ticket: Ticket, key: KeysOfEach<Ticket>): string {
  const entry = Object.entries(ticket).find(([name]) => name === key);
  return entry ? String(entry[1]) : "-";
}

const columns: KeysOfEach<Ticket>[] = ["museum", "from", "coach"];
const train: Ticket = { from: "Turin", to: "Lyon", coach: 6 };
const museum: Ticket = { museum: "Coins", from: "May" };
for (const ticket of [train, museum]) {
  console.log(columns.map((column) => field(ticket, column)).join(" | "));
}`,
      compilerResult: `No errors.`,
      output: `- | Turin | 6
Coins | May | -`,
      note: `The dash for missing values is a decision that you make at runtime. The type only tells you that you have to make it.`
    },
    {
      heading: `4.2 Require exactly the common part`,
      level: `advanced`,
      paragraphs: [
        `Sometimes the shrinking is welcome. A function that works on the common properties of a union can say so, and it will stay correct when a variant changes. With a type parameter over the union, keyof T is already the common part.`,
        `In the example the audit log may show only names that every event has. If someone removes user from one of the events, the array no longer compiles.`
      ],
      analogy: `For the group photo everyone wears something from their own wardrobe that all of them own. That will be the white shirt, not the kilt.`,
      wrongCode: `type LoginEvent = { at: string; user: string; device: string };
type ExportEvent = { at: string; user: string; rows: number };
type AuditEvent = LoginEvent | ExportEvent;

const auditColumns: readonly (keyof AuditEvent)[] = ["at", "user", "rows"];`,
      compilerError: `index.ts(5,68): error TS2322: Type '"rows"' is not assignable to type '"at" | "user"'.`,
      code: `type LoginEvent = { at: string; user: string; device: string };
type ExportEvent = { at: string; user: string; rows: number };
type AuditEvent = LoginEvent | ExportEvent;

const auditColumns: readonly (keyof AuditEvent)[] = ["at", "user"];

function auditLine(event: AuditEvent): string {
  return auditColumns.map((column) => \`\${column}=\${event[column]}\`).join(" ");
}

console.log(auditLine({ at: "10:02", user: "mira", device: "tablet" }));
console.log(auditLine({ at: "10:07", user: "joon", rows: 1200 }));`,
      compilerResult: `No errors.`,
      output: `at=10:02 user=mira
at=10:07 user=joon`,
      note: `event[column] compiles without a check, precisely because the column exists in each member.`
    }
  ]
};
