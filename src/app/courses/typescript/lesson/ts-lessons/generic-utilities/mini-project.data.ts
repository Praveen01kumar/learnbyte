import { TypeScriptMiniProject } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptMiniProject = {
  title: `Delivery day report`,
  description: [
    `A courier service logs its day as text lines. The project turns them into a report with a chain of your own utilities: lines are parsed into results, problems are collected with their line number, trips are grouped and tallied, and a typed event bus tells the outside world about progress.`,
    `There is no cast outside the helpers. Pay attention to the application part at the bottom: apart from the interfaces it contains hardly any types, and still each callback knows exactly what it is dealing with.`,
    `As an extension, write a helper topN(map, count) that returns the entries with the highest numbers, and use it to name the busiest courier.`
  ],
  code: `type Result<Value, Problem> = { ok: true; value: Value } | { ok: false; problem: Problem };

function partitionResults<Value, Problem>(results: readonly Result<Value, Problem>[]) {
  const values: Value[] = [];
  const problems: { line: number; problem: Problem }[] = [];
  results.forEach((result, index) => {
    if (result.ok) values.push(result.value);
    else problems.push({ line: index + 1, problem: result.problem });
  });
  return { values, problems };
}

function reduceBy<Item, Key, Total>(
  items: readonly Item[],
  keyOf: (item: Item) => Key,
  start: () => Total,
  step: (total: Total, item: Item) => Total,
): Map<Key, Total> {
  const totals = new Map<Key, Total>();
  for (const item of items) {
    const key = keyOf(item);
    totals.set(key, step(totals.has(key) ? (totals.get(key) as Total) : start(), item));
  }
  return totals;
}

function createBus<Events extends object>() {
  const listeners: { [Name in keyof Events]?: ((payload: Events[Name]) => void)[] } = {};
  return {
    on<Name extends keyof Events>(name: Name, listener: (payload: Events[Name]) => void): void {
      (listeners[name] ??= []).push(listener);
    },
    emit<Name extends keyof Events>(name: Name, payload: Events[Name]): void {
      listeners[name]?.forEach((listener) => listener(payload));
    },
  };
}

interface Trip {
  courier: string;
  km: number;
  express: boolean;
}

interface ReportEvents {
  skipped: { line: number; problem: "wrong number of fields" | "bad distance" };
  finished: { trips: number };
}

function parseTrip(line: string): Result<Trip, ReportEvents["skipped"]["problem"]> {
  const fields = line.split(",").map((field) => field.trim());
  if (fields.length !== 3) return { ok: false, problem: "wrong number of fields" };
  const [courier, distance, kind] = fields;
  const km = Number(distance);
  if (!(km > 0)) return { ok: false, problem: "bad distance" };
  return { ok: true, value: { courier, km, express: kind === "express" } };
}

const bus = createBus<ReportEvents>();
bus.on("skipped", ({ line, problem }) => console.log(\`line \${line} skipped: \${problem}\`));
bus.on("finished", ({ trips }) => console.log(\`\${trips} trips counted\`));

const log = ["Ana, 4.5, normal", "Bo, 11, express", "Ana, far, normal", "Bo, 2", "Ana, 8, express"];
const { values: trips, problems } = partitionResults(log.map(parseTrip));
problems.forEach((problem) => bus.emit("skipped", problem));

const perCourier = reduceBy(
  trips,
  (trip) => trip.courier,
  () => ({ km: 0, express: 0 }),
  (total, trip) => ({ km: total.km + trip.km, express: total.express + (trip.express ? 1 : 0) }),
);

for (const [courier, { km, express }] of perCourier) {
  console.log(\`\${courier}: \${km} km, \${express} express\`);
}
bus.emit("finished", { trips: trips.length });`,
  compilerResult: `No errors.`,
  output: `line 3 skipped: bad distance
line 4 skipped: wrong number of fields
Ana: 12.5 km, 1 express
Bo: 11 km, 1 express
3 trips counted`
};
