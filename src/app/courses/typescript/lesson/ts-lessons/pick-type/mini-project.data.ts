import { TypeScriptMiniProject } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptMiniProject = {
  title: `A small table component for the terminal`,
  description: [
    `Tables are the natural habitat of Pick. You have rows with many fields, and each table shows only a few. The project builds a renderer whose columns are chosen by key. Column names are checked, formatters get the correct value type for their column, and a summary works only on numeric columns.`,
    `Look at the type Column first. It is a union with one member per key, so the format function for litres receives a number and the one for grower a string. The switch in renderTable narrows that union by key, which keeps each formatter paired with its own value type. Then try to add a column that does not exist, or sum up the name.`
  ],
  code: `interface Harvest {
  plot: string;
  grower: string;
  crop: string;
  kilograms: number;
  litres: number;
  organic: boolean;
  internalNote?: string;
}

type Column<T> = {
  [K in keyof T]-?: { key: K; title: string; format?: (value: T[K]) => string };
}[keyof T];

type NumericKeys<T> = { [K in keyof T]-?: T[K] extends number ? K : never }[keyof T];

function pick<T extends object, K extends keyof T>(source: T, keys: readonly K[]): Pick<T, K> {
  const result = {} as Pick<T, K>;
  for (const key of keys) result[key] = source[key];
  return result;
}

function cell<T, K extends keyof T>(row: T, key: K, format?: (value: T[K]) => string): string {
  return format ? format(row[key]) : String(row[key]);
}

function renderTable(rows: Harvest[], columns: Column<Harvest>[]): string {
  const lines = rows.map((row) =>
    columns.map((column) => {
      switch (column.key) {
        case "kilograms":
        case "litres":
          return cell(row, column.key, column.format);
        case "organic":
          return cell(row, column.key, column.format);
        case "internalNote":
          return "(hidden)";
        default:
          return cell(row, column.key, column.format);
      }
    }).join(" | "),
  );
  return [columns.map((column) => column.title).join(" | "), ...lines].join("\\n");
}

function sumOf(rows: Pick<Harvest, NumericKeys<Harvest>>[], key: NumericKeys<Harvest>): number {
  return rows.reduce((sum, row) => sum + row[key], 0);
}

const harvests: Harvest[] = [
  { plot: "A1", grower: "Ines", crop: "beans", kilograms: 14, litres: 40, organic: true },
  { plot: "B3", grower: "Teodor", crop: "squash", kilograms: 52, litres: 95, organic: false, internalNote: "late" },
];

console.log(renderTable(harvests, [
  { key: "plot", title: "Plot" },
  { key: "crop", title: "Crop", format: (crop) => crop.toUpperCase() },
  { key: "kilograms", title: "Weight", format: (kg) => \`\${kg.toFixed(1)} kg\` },
  { key: "organic", title: "Organic", format: (organic) => (organic ? "yes" : "no") },
]));
console.log("total kg:", sumOf(harvests, "kilograms"));
console.log("water:", sumOf([{ kilograms: 0, litres: 12 }], "litres"));
console.log(pick(harvests[0], ["plot", "grower"]));`,
  compilerResult: `No errors.`,
  output: `Plot | Crop | Weight | Organic
A1 | BEANS | 14.0 kg | yes
B3 | SQUASH | 52.0 kg | no
total kg: 66
water: 12
{ plot: 'A1', grower: 'Ines' }`
};
