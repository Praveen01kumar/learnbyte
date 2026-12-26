import { TypeScriptMiniProject } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptMiniProject = {
  title: `Weather station network`,
  description: [
    `Four stations report readings during the day, and at the end you want one summary line per station, including those that stayed silent. The station names are a constant list, so the table of names and the table of summaries are complete Records. The alerts are sparse and use a Partial<Record>. Readings by unknown station ids end up in an open dictionary.`,
    `As an extension, add a fifth station to the list. The compiler points at exactly one table that needs a row, because the others are built from the list.`
  ],
  code: `const stations = ["harbour", "ridge", "forest", "airport"] as const;
type Station = (typeof stations)[number];

interface Reading {
  station: string;
  celsius: number;
}

interface Summary {
  readings: number;
  highest: number | undefined;
}

const displayNames: Record<Station, string> = {
  harbour: "Old Harbour",
  ridge: "North Ridge",
  forest: "Pine Forest",
  airport: "Airport",
};

const alertAbove: Partial<Record<Station, number>> = { forest: 30, ridge: 25 };

function recordOf<K extends string, V>(keys: readonly K[], make: (key: K) => V): Record<K, V> {
  const result = {} as Record<K, V>;
  for (const key of keys) result[key] = make(key);
  return result;
}

function isStation(name: string): name is Station {
  return Object.hasOwn(displayNames, name);
}

function summarise(readings: Reading[]) {
  const known = recordOf(stations, (): Summary => ({ readings: 0, highest: undefined }));
  const strangers: Record<string, number> = {};

  for (const { station, celsius } of readings) {
    if (!isStation(station)) {
      strangers[station] = (strangers[station] ?? 0) + 1;
      continue;
    }
    const summary = known[station];
    summary.readings += 1;
    summary.highest = Math.max(summary.highest ?? -Infinity, celsius);
  }
  return { known, strangers };
}

function line(station: Station, { readings, highest }: Summary): string {
  if (highest === undefined) return \`\${displayNames[station]}: no data\`;
  const limit = alertAbove[station];
  const alert = limit !== undefined && highest > limit ? " ALERT" : "";
  return \`\${displayNames[station]}: \${readings} readings, max \${highest}\${alert}\`;
}

const { known, strangers } = summarise([
  { station: "ridge", celsius: 19 },
  { station: "forest", celsius: 31 },
  { station: "ridge", celsius: 24 },
  { station: "balloon", celsius: -40 },
  { station: "harbour", celsius: 22 },
]);

for (const station of stations) console.log(line(station, known[station]));
for (const [name, count] of Object.entries(strangers)) console.log(\`ignored \${count} from \${name}\`);`,
  compilerResult: `No errors.`,
  output: `Old Harbour: 1 readings, max 22
North Ridge: 2 readings, max 24
Pine Forest: 1 readings, max 31 ALERT
Airport: no data
ignored 1 from balloon`
};
