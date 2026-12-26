import { TypeScriptMiniProject } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptMiniProject = {
  title: `Shift planner for a mountain hut`,
  description: [
    `The hut plans who does what. The cook may not be put on night duty, a closed day takes no bookings, and the plan for guests must not show internal notes. Three rules, three uses of Exclude: on a union of names, on a discriminated union, and on the keys of an object.`,
    `StrictExclude guards the literal names. The table of night workers is keyed by the remaining roles, so hiring a "ranger" makes the compiler ask whether rangers work at night. Try it, and then misspell "cook" in NightRole to see the strict helper respond.`
  ],
  code: `type StrictExclude<T, U extends T> = Exclude<T, U>;

type Role = "host" | "cook" | "guide" | "cleaner";
type NightRole = StrictExclude<Role, "cook">;

type Day =
  | { status: "open"; date: string; beds: number; note: string }
  | { status: "event"; date: string; beds: number; title: string; note: string }
  | { status: "closed"; date: string; reason: string };

type BookableDay = Exclude<Day, { status: "closed" }>;
type PublicField = StrictExclude<keyof BookableDay, "note">;

const nightPay: Record<NightRole, number> = { host: 30, guide: 45, cleaner: 25 };
const publicFields: readonly PublicField[] = ["date", "status", "beds"];

function canWorkNights(role: Role): role is NightRole {
  return role !== "cook";
}

function isBookable(day: Day): day is BookableDay {
  return day.status !== "closed";
}

function guestView(day: BookableDay): string {
  return publicFields.map((field) => \`\${field}=\${day[field]}\`).join(" ");
}

function book(day: BookableDay, beds: number): string {
  if (beds > day.beds) return \`\${day.date}: only \${day.beds} beds left\`;
  day.beds -= beds;
  return \`\${day.date}: booked \${beds}, \${day.beds} left\`;
}

const week: Day[] = [
  { status: "open", date: "07-01", beds: 14, note: "gas low" },
  { status: "closed", date: "07-02", reason: "storm" },
  { status: "event", date: "07-03", beds: 4, title: "Star night", note: "bring telescope" },
];

for (const day of week) {
  if (isBookable(day)) {
    console.log(book(day, 6));
    console.log("  " + guestView(day));
  } else {
    console.log(\`\${day.date}: closed, \${day.reason}\`);
  }
}

const staff: Role[] = ["cook", "guide", "host"];
const cost = staff.filter(canWorkNights).reduce((sum, role) => sum + nightPay[role], 0);
console.log(\`night shift costs \${cost}\`);`,
  compilerResult: `No errors.`,
  output: `07-01: booked 6, 8 left
  date=07-01 status=open beds=8
07-02: closed, storm
07-03: only 4 beds left
  date=07-03 status=event beds=4
night shift costs 75`
};
