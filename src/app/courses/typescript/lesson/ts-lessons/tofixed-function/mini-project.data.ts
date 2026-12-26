import { TypeScriptMiniProject } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptMiniProject = {
  title: `Fuel log report`,
  description: [
    `This mini-project prints a report for a delivery van. Raw rows arrive as text, get parsed into numbers once, and stay numbers until the last function turns them into columns. The price per litre has three decimals, since petrol stations really do charge 1.659, and each fill-up is rounded to whole cents exactly once.`,
    `Look at where toFixed is called: only inside column and in the summary lines. Every calculation above works on numbers. The row with a broken value is reported and skipped, and the consumption of the first fill-up is shown as n/a because there is no earlier odometer value to compare with.`
  ],
  code: `interface FillUp {
  readonly date: string;
  readonly odometerKm: number;
  readonly litres: number;
  readonly pricePerLitre: number;
}

type Digits = 0 | 1 | 2 | 3;

function parseRow(row: string): FillUp | string {
  const [date = "", odometer, litres, price] = row.split(";");
  const values = [odometer, litres, price].map((text) => (text ? Number(text) : NaN));
  const [odometerKm = NaN, litreCount = NaN, pricePerLitre = NaN] = values;
  if (!values.every((value) => Number.isFinite(value))) {
    return \`skipped "\${row}"\`;
  }
  return { date, odometerKm, litres: litreCount, pricePerLitre };
}

function column(value: number | undefined, digits: Digits, width: number): string {
  const text = value !== undefined && Number.isFinite(value) ? value.toFixed(digits) : "n/a";
  return text.padStart(width);
}

function costInCents(fill: FillUp): number {
  return Math.round(fill.litres * fill.pricePerLitre * 100);
}

const rows = [
  "2024-03-02;48210;44.1;1.659",
  "2024-03-11;48795;41.27;1.689",
  "2024-03-19;oops;40;1.7",
  "2024-03-23;49402;43.905;1.649",
];

const fills: FillUp[] = [];
for (const row of rows) {
  const parsed = parseRow(row);
  if (typeof parsed === "string") {
    console.log(parsed);
  } else {
    fills.push(parsed);
  }
}

let totalCents = 0;
fills.forEach((fill, index) => {
  const previous = index > 0 ? fills[index - 1] : undefined;
  const km = previous ? fill.odometerKm - previous.odometerKm : undefined;
  const per100 = km ? (fill.litres / km) * 100 : undefined;
  totalCents += costInCents(fill);
  console.log(fill.date, column(fill.litres, 2, 7), column(costInCents(fill) / 100, 2, 8), column(per100, 1, 6));
});

console.log("total cost", (totalCents / 100).toFixed(2));`,
  compilerResult: `No errors.`,
  output: `skipped "2024-03-19;oops;40;1.7"
2024-03-02   44.10    73.16    n/a
2024-03-11   41.27    69.71    7.1
2024-03-23   43.91    72.40    7.2
total cost 215.27`
};
