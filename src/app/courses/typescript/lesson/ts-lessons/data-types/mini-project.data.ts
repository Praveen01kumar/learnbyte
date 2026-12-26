import { TypeScriptMiniProject } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptMiniProject = {
  title: `Festival programme model`,
  description: [
    `A small music festival wants its programme in code. The model uses one member of nearly every family: literal unions for the stage, a tuple for the time slot, an array of acts, a union of variants for the booking state, a Map for the search index and unknown for the import.`,
    `Read the types first and try to say why each was chosen. Then add a new stage and see how many places the compiler sends you to.`
  ],
  code: `const stages = ["river", "barn"] as const;
type Stage = (typeof stages)[number];
type Slot = [startHour: number, endHour: number];

type Booking =
  | { state: "confirmed"; feeCents: number }
  | { state: "waiting"; since: string };

interface Act {
  name: string;
  stage: Stage;
  slot: Slot;
  booking: Booking;
  note?: string;
}

const stageLabels: Record<Stage, string> = { river: "River Stage", barn: "The Barn" };

function isStage(value: unknown): value is Stage {
  return stages.some((stage) => stage === value);
}

function importAct(row: unknown): Act | undefined {
  if (!Array.isArray(row)) return undefined;
  const cells: readonly unknown[] = row;
  const [name, stage, start, end, fee] = cells;
  if (typeof name !== "string" || !isStage(stage)) return undefined;
  if (typeof start !== "number" || typeof end !== "number") return undefined;
  const booking: Booking =
    typeof fee === "number"
      ? { state: "confirmed", feeCents: fee * 100 }
      : { state: "waiting", since: "2030-01-15" };
  return { name, stage, slot: [start, end], booking };
}

function describeBooking(booking: Booking): string {
  return booking.state === "confirmed"
    ? \`\${(booking.feeCents / 100).toFixed(2)} EUR\`
    : \`waiting since \${booking.since}\`;
}

const rows: unknown = JSON.parse(
  '[["Copper Wren","river",18,19,350],["Null Island","barn",20,22],["Lost Van","car park",21,22,90]]',
);

const byStage = new Map<Stage, Act[]>();
let rejected = 0;
for (const row of Array.isArray(rows) ? rows : []) {
  const act = importAct(row);
  if (act === undefined) {
    rejected += 1;
  } else {
    byStage.set(act.stage, [...(byStage.get(act.stage) ?? []), act]);
  }
}

for (const stage of stages) {
  console.log(stageLabels[stage]);
  for (const { name, slot: [start, end], booking } of byStage.get(stage) ?? []) {
    console.log(\`  \${start}:00-\${end}:00 \${name} (\${describeBooking(booking)})\`);
  }
}
console.log(\`rejected rows: \${rejected}\`);`,
  compilerResult: `No errors.`,
  output: `River Stage
  18:00-19:00 Copper Wren (350.00 EUR)
The Barn
  20:00-22:00 Null Island (waiting since 2030-01-15)
rejected rows: 1`
};
