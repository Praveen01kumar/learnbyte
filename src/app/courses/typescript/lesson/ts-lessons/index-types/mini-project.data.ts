import { TypeScriptMiniProject } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptMiniProject = {
  title: `Race results table`,
  description: [
    `A results page for a running club needs columns with different types: names, seconds, a flag for the club record. Each column has a formatter, and the formatter for the time column should receive a number while the one for the name receives a string.`,
    `The mini-project uses a lookup for each of these ties. Column is a union with one member per key, so key and format always match. The table component is generic over the row type, and only the array element lookup at the top knows that rows come from a nested response.`,
    `After running it, swap two formatters. The error names the property type that the wrong function expected. Then add a column for a key that does not exist.`
  ],
  code: `interface RaceResponse {
  race: { name: string; distanceKm: number };
  results?: {
    runner: string;
    seconds: number;
    clubRecord: boolean;
  }[];
}

type Result = NonNullable<RaceResponse["results"]>[number];

// one column type per property, joined into a union
type Column<Row> = {
  [K in keyof Row]: { key: K; header: string; format: (value: Row[K]) => string };
}[keyof Row];

function column<Row, K extends keyof Row>(
  key: K,
  header: string,
  format: (value: Row[K]) => string,
): (row: Row) => [header: string, cell: string] {
  return (row) => [header, format(row[key])];
}

function clock(seconds: Result["seconds"]): string {
  const minutes = Math.floor(seconds / 60);
  return \`\${minutes}:\${String(seconds % 60).padStart(2, "0")}\`;
}

function renderTable<Row>(rows: Row[], columns: ((row: Row) => [string, string])[]): string[] {
  return rows.map((row) =>
    columns
      .map((read) => read(row))
      .map(([header, cell]) => \`\${header}: \${cell}\`)
      .join(" | "),
  );
}

const response: RaceResponse = {
  race: { name: "Canal Run", distanceKm: 10 },
  results: [
    { runner: "Femke", seconds: 2471, clubRecord: true },
    { runner: "Yusuf", seconds: 2538, clubRecord: false },
  ],
};

const definitions: Column<Result>[] = [
  { key: "runner", header: "Name", format: (name) => name.toUpperCase() },
  { key: "seconds", header: "Time", format: clock },
];
console.log(definitions.map((definition) => \`\${definition.key} -> \${definition.header}\`));

const columns = [
  column<Result, "runner">("runner", "Name", (name) => name.toUpperCase()),
  column<Result, "seconds">("seconds", "Time", clock),
  column<Result, "clubRecord">("clubRecord", "Record", (isRecord) => (isRecord ? "yes" : "-")),
];

console.log(response.race.name, \`\${response.race.distanceKm} km\`);
for (const line of renderTable(response.results ?? [], columns)) {
  console.log(line);
}`,
  compilerResult: `No errors.`,
  output: `[ 'runner -> Name', 'seconds -> Time' ]
Canal Run 10 km
Name: FEMKE | Time: 41:11 | Record: yes
Name: YUSUF | Time: 42:18 | Record: -`
};
