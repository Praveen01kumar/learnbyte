import { TypeScriptMiniProject } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptMiniProject = {
  title: `Catalogue query from a URL`,
  description: [
    `The search page of a small seed library reads its state from the address: which columns to show, how to sort, which minimum to apply. All of it is text and any of it may be wrong. This mini-project turns the text into a typed query and then works only with keyof.`,
    `The table fields describes each column once: its label and whether it is numeric. A Record over keyof Seed guarantees that no column is missing. NumericKey is computed from the interface, and two small predicates connect the runtime table with the types. Problems are collected and shown, not thrown.`,
    `Add a property "sownIn" to Seed and see which lines react. Then try to sort by a column that does not exist by calling runQuery directly.`
  ],
  code: `interface Seed {
  name: string;
  family: string;
  germinationDays: number;
  packets: number;
}

type NumericKey = {
  [K in keyof Seed]: Seed[K] extends number ? K : never;
}[keyof Seed];

interface Query {
  columns: (keyof Seed)[];
  sortBy: keyof Seed;
  minimum?: { column: NumericKey; value: number };
  problems: string[];
}

const fields: Record<keyof Seed, { label: string; numeric: boolean }> = {
  name: { label: "Name", numeric: false },
  family: { label: "Family", numeric: false },
  germinationDays: { label: "Days", numeric: true },
  packets: { label: "Packets", numeric: true },
};

function isSeedKey(name: string): name is keyof Seed {
  return Object.hasOwn(fields, name);
}

function isNumericKey(name: string): name is NumericKey {
  return isSeedKey(name) && fields[name].numeric;
}

function parseQuery(search: string): Query {
  const params = new URLSearchParams(search);
  const query: Query = { columns: ["name"], sortBy: "name", problems: [] };

  const requested = (params.get("show") ?? "name").split(",");
  query.columns = requested.filter(isSeedKey);
  query.problems.push(...requested.filter((name) => !isSeedKey(name)).map((name) => \`unknown column \${name}\`));

  const sort = params.get("sort") ?? "name";
  if (isSeedKey(sort)) {
    query.sortBy = sort;
  } else {
    query.problems.push(\`cannot sort by \${sort}\`);
  }

  const [column = "", value = ""] = (params.get("min") ?? "").split(":");
  if (isNumericKey(column)) {
    query.minimum = { column, value: Number(value) };
  } else if (column !== "") {
    query.problems.push(\`no minimum for \${column}\`);
  }
  return query;
}

function runQuery(seeds: readonly Seed[], { columns, sortBy, minimum }: Query): string[] {
  return seeds
    .filter((seed) => minimum === undefined || seed[minimum.column] >= minimum.value)
    .sort((a, b) => (a[sortBy] < b[sortBy] ? -1 : a[sortBy] > b[sortBy] ? 1 : 0))
    .map((seed) => columns.map((column) => \`\${fields[column].label}: \${seed[column]}\`).join(", "));
}

const seeds: Seed[] = [
  { name: "Tomato", family: "Nightshade", germinationDays: 7, packets: 14 },
  { name: "Parsley", family: "Umbellifer", germinationDays: 21, packets: 3 },
  { name: "Chilli", family: "Nightshade", germinationDays: 12, packets: 9 },
];

for (const search of ["show=name,packets&sort=germinationDays&min=packets:5", "show=name,price&sort=toString&min=family:2"]) {
  const query = parseQuery(search);
  runQuery(seeds, query).forEach((line) => console.log(line));
  query.problems.forEach((problem) => console.log(\`! \${problem}\`));
}`,
  compilerResult: `No errors.`,
  output: `Name: Tomato, Packets: 14
Name: Chilli, Packets: 9
Name: Chilli
Name: Parsley
Name: Tomato
! unknown column price
! cannot sort by toString
! no minimum for family`
};
