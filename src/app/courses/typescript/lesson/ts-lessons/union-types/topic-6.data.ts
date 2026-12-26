import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `6. Building unions from other unions`,
  level: `advanced`,
  paragraphs: [
    `Unions can be calculated. Exclude<T, U> removes members, Extract<T, U> keeps the matching ones, and NonNullable<T> takes away null and undefined. The results stay linked to the source: change the original and the derived types follow.`,
    `Behind these helpers is a rule called distribution. If a conditional type is applied to a type parameter and you pass a union, the compiler evaluates the condition for each member and joins the results. Members that yield never vanish.`,
    `A warning about Exclude: the second argument is not compared with the first. If you try to remove a member that does not exist, for instance because of a typo, nothing is removed and nobody tells you.`
  ],
  analogy: `You take the staff list and cross out those on holiday to get the list for today. Nobody writes a second list by hand, for it would be wrong by Thursday.`,
  wrongCode: `type Role = "guest" | "member" | "coach" | "owner";
type Staff = Exclude<Role, "guest" | "member">;

const onDuty: Staff[] = ["coach", "member"];`,
  compilerError: `index.ts(4,35): error TS2322: Type '"member"' is not assignable to type 'Staff'.`,
  code: `type Role = "guest" | "member" | "coach" | "owner";
type Staff = Exclude<Role, "guest" | "member">;
type Paying = Extract<Role, "member" | "owner">;

const keysFor: Record<Staff, number> = { coach: 2, owner: 5 };
const discount: Record<Paying, number> = { member: 10, owner: 100 };

const isStaff = (role: Role): role is Staff => role in keysFor;

for (const role of ["member", "coach", "owner"] as const) {
  console.log(role, isStaff(role) ? \`\${keysFor[role]} keys\` : \`\${discount[role]}% off\`);
}`,
  compilerResult: `No errors.`,
  output: `member 10% off
coach 2 keys
owner 5 keys`,
  note: `The last line indexes discount with role in the false branch. It compiles because removing Staff from the loop variable leaves "member", which is a key of the discount table.`,
  mistakes: [
    `Copying a union and deleting a member by hand. The copy will not follow later changes.`,
    `Writing [T] extends [U] by accident, or on purpose without a comment. The brackets switch the distribution off.`
  ],
  edgeCases: [
    `Exclude compares by assignability. Exclude<string | "a", "a"> is string, since the literal had already been absorbed by string.`
  ],
  subsections: [
    {
      heading: `6.1 One source for the type and the values`,
      level: `intermediate`,
      paragraphs: [
        `A union exists only at compile time, so you cannot loop over it. If you need the values for a select box or a validation, start from the values. An array with as const keeps the literals, and typeof options[number] reads the union from it.`,
        `An object works too. keyof typeof table gives you the union of its keys.`
      ],
      analogy: `Print the menu from the kitchen's list, and the two never disagree. Type the menu separately, and the waiter apologises every evening.`,
      wrongCode: `const surfaces = ["clay", "grass", "hard"];
type Surface = (typeof surfaces)[number];

const court: Record<"clay" | "grass" | "hard", number> = { clay: 4, grass: 1, hard: 6 };
const pick: Surface = "sand";
console.log(court[pick]);`,
      compilerError: `index.ts(6,13): error TS7053: Element implicitly has an 'any' type because expression of type 'string' can't be used to index type 'Record<"clay" | "grass" | "hard", number>'.
  No index signature with a parameter of type 'string' was found on type 'Record<"clay" | "grass" | "hard", number>'.`,
      code: `const surfaces = ["clay", "grass", "hard"] as const;
type Surface = (typeof surfaces)[number];

const courts: Record<Surface, number> = { clay: 4, grass: 1, hard: 6 };

function parseSurface(text: string): Surface | undefined {
  return surfaces.find((surface) => surface === text);
}

for (const surface of surfaces) {
  console.log(surface.padEnd(6, "."), courts[surface]);
}
console.log(parseSurface("grass"), parseSurface("sand"));`,
      compilerResult: `No errors.`,
      output: `clay.. 4
grass. 1
hard.. 6
grass undefined`,
      note: `Without as const the array has the type string[], and the derived type is string. In the wrong version, "sand" is accepted for that reason, and the error appears only at the lookup.`
    },
    {
      heading: `6.2 Mapping each member of a union`,
      level: `advanced`,
      paragraphs: [
        `Distribution can turn each member into something else. Given a union of event names you can produce a union of handler descriptions, one for each name, in which the name and the data still belong together.`,
        `An elegant way to do this is a mapped type that you index immediately with its own keys: { [K in Name]: ... }[Name]. The mapped type makes one entry per member, and the index collects the entries into a union.`
      ],
      analogy: `You have a list of guests and want a place card for each. Writing one card with all the names on it would be quicker, and useless on the table.`,
      wrongCode: `type Payloads = { start: { lap: number }; stop: { reason: string } };
type Loose = { name: keyof Payloads; data: Payloads[keyof Payloads] };
type Exact = { [K in keyof Payloads]: { name: K; data: Payloads[K] } }[keyof Payloads];

const loose: Loose = { name: "start", data: { reason: "rain" } };
const exact: Exact = { name: "start", data: { reason: "rain" } };`,
      compilerError: `index.ts(6,47): error TS2322: Type '{ name: "start"; data: { reason: string; }; }' is not assignable to type 'Exact'.
  Types of property 'data' are incompatible.
    Type '{ reason: string; }' is not assignable to type '{ lap: number; }'.
      Object literal may only specify known properties, and 'reason' does not exist in type '{ lap: number; }'.`,
      code: `type Payloads = { start: { lap: number }; stop: { reason: string }; finish: { seconds: number } };
type RaceEvent = { [K in keyof Payloads]: { name: K; data: Payloads[K] } }[keyof Payloads];

function log(event: RaceEvent): string {
  if (event.name === "stop") {
    return \`stopped: \${event.data.reason}\`;
  }
  return event.name === "start" ? \`lap \${event.data.lap}\` : \`done in \${event.data.seconds}s\`;
}

const events: RaceEvent[] = [
  { name: "start", data: { lap: 1 } },
  { name: "stop", data: { reason: "rain" } },
  { name: "finish", data: { seconds: 71 } },
];
console.log(events.map(log).join(" | "));`,
      compilerResult: `No errors.`,
      output: `lap 1 | stopped: rain | done in 71s`,
      note: `In the wrong version, only the second constant is rejected. Loose pairs any name with any data, so the mistake gets through.`
    }
  ]
};
