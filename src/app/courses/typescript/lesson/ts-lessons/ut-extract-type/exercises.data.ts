import { TypeScriptExercise } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptExercise[] = [
  {
    title: `Paid plans only`,
    task: `From the union "free" | "basic" | "team" | "enterprise", extract the plans that can be invoiced and write a price table for them with Record. Print the yearly price of the team plan.`,
    hint: `List the three paid plans in the second argument.`,
    solution: `type Plan = "free" | "basic" | "team" | "enterprise";
type PaidPlan = Extract<Plan, "basic" | "team" | "enterprise">;

const monthly: Record<PaidPlan, number> = { basic: 5, team: 18, enterprise: 60 };
const yearly = (plan: PaidPlan): number => monthly[plan] * 12;

console.log(yearly("team"));`,
    expectedOutput: `216`
  },
  {
    title: `Write Extract and one variation`,
    task: `Define MyExtract from scratch. Then write ExtractTag<T>, which returns the tag values of all union members that have a tag property called unit. Use both on a union of measurements that also contains a plain string.`,
    hint: `The variation returns the inferred type of the property instead of T.`,
    solution: `type MyExtract<T, U> = T extends U ? T : never;
type ExtractTag<T> = T extends { unit: infer Unit } ? Unit : never;

type Measurement = { unit: "kg"; value: number } | { unit: "cm"; value: number } | "unknown";

type Weight = MyExtract<Measurement, { unit: "kg" }>;
const sack: Weight = { unit: "kg", value: 25 };
const units: ExtractTag<Measurement>[] = ["kg", "cm"];

console.log(sack.value, units.join("/"));`,
    expectedOutput: `25 kg/cm`
  },
  {
    title: `Only the id columns`,
    task: `Given a table row type with bookingId, roomId, guests and paid, derive the union of keys that end in Id. Write a function that returns the values of those columns from a row as an array.`,
    hint: `Use a template literal pattern as the second argument of Extract and declare the list of keys with that type.`,
    solution: `interface BookingRow {
  bookingId: string;
  roomId: string;
  guests: number;
  paid: boolean;
}

type IdColumn = Extract<keyof BookingRow, \`\${string}Id\`>;
const idColumns: IdColumn[] = ["bookingId", "roomId"];

const idsOf = (row: BookingRow): string[] => idColumns.map((column) => row[column]);

console.log(idsOf({ bookingId: "B7", roomId: "R2", guests: 2, paid: true }));`,
    expectedOutput: `[ 'B7', 'R2' ]`
  },
  {
    title: `A typed command runner`,
    task: `Describe three editor commands as a discriminated union: insert with text, remove with a count, and clear without data. Write runners, a table with one function per command that receives the exact variant and the current text, and apply a few commands in sequence.`,
    hint: `Use a mapped type over the tags with Extract in the parameter. For the call, a generic function with the tag as its type parameter can look up the runner.`,
    solution: `type Command =
  | { op: "insert"; text: string }
  | { op: "remove"; count: number }
  | { op: "clear" };

type CommandOf<O extends Command["op"]> = Extract<Command, { op: O }>;

const runners: { [O in Command["op"]]: (command: CommandOf<O>, text: string) => string } = {
  insert: (command, text) => text + command.text,
  remove: (command, text) => text.slice(0, -command.count),
  clear: () => "",
};

function run(command: Command, text: string): string {
  switch (command.op) {
    case "insert":
      return runners.insert(command, text);
    case "remove":
      return runners.remove(command, text);
    case "clear":
      return runners.clear(command, text);
  }
}

const script: Command[] = [{ op: "insert", text: "low tide" }, { op: "remove", count: 4 }, { op: "insert", text: "sun" }];
console.log(script.reduce((text, command) => run(command, text), ""));`,
    expectedOutput: `low sun`
  }
];
