import { TypeScriptMiniProject } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptMiniProject = {
  title: `Class marks report: typed rows, student records and a printed table`,
  description: [
    `A teacher pastes comma-separated lines into a text box: a name, two marks and the number of days present. Some of the lines are broken, because somebody typed a word where a number belongs, or left a column out. You will turn the good lines into typed tuples, convert those tuples to records, and print a table with an average and an attendance percentage for each student.`,
    `The project uses almost everything from the lesson. Each line is parsed into a labelled tuple, MarkRow, or rejected. A filter with a type predicate removes the rejected lines, map turns tuples into StudentReport objects with a readonly tuple for the two marks, and sort works on a copy so the original list stays in roll order. Everything that can be undefined, the topper, the first student with low attendance and the class average of an empty class, is handled before it is printed.`,
    `Build it step by step. Start with parseRow and print the rows it accepts. Then add toReport and printTable. Last, add topN and the summary lines. If you change the data to an empty list, the report should still print without crashing.`
  ],
  setup: `class-report/
  report.ts
  tsconfig.json

tsconfig.json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "commonjs",
    "strict": true,
    "outDir": "dist"
  },
  "include": ["report.ts"]
}

Compile and run:
npx tsc
node dist/report.js`,
  code: `type MarkRow = [student: string, maths: number, science: number, daysPresent: number];

interface StudentReport {
  student: string;
  marks: readonly [maths: number, science: number];
  average: number;
  attendancePercent: number;
}

const TOTAL_DAYS = 20;
const rawRows: readonly string[] = [
  "Asha,72,88,19",
  "Bilal,65,59,15",
  "Chen,91,94,20",
  "Dev,48,ninety,18",
  "Esha,80,76",
  "Farah,58,67,17",
];

function parseRow(line: string): MarkRow | undefined {
  const parts = line.split(",").map(part => part.trim());
  if (parts.length !== 4) return undefined;
  const [student, maths, science, days] = parts;
  const numbers = [Number(maths), Number(science), Number(days)];
  if (numbers.some(Number.isNaN)) return undefined;
  return [student, numbers[0], numbers[1], numbers[2]];
}

function toReport(row: MarkRow): StudentReport {
  const [student, maths, science, days] = row;
  return {
    student,
    marks: [maths, science],
    average: (maths + science) / 2,
    attendancePercent: Math.round((days / TOTAL_DAYS) * 100),
  };
}

function topN(reports: readonly StudentReport[], n: number): StudentReport[] {
  return [...reports].sort((a, b) => b.average - a.average).slice(0, n);
}

function printTable(reports: readonly StudentReport[]): void {
  console.log("Student".padEnd(8) + "Maths".padStart(6) + "Science".padStart(9) + "Avg".padStart(7) + "Att%".padStart(6));
  for (const report of reports) {
    const [maths, science] = report.marks;
    console.log(
      report.student.padEnd(8) +
        String(maths).padStart(6) +
        String(science).padStart(9) +
        report.average.toFixed(1).padStart(7) +
        String(report.attendancePercent).padStart(6)
    );
  }
}

const parsed = rawRows.map(parseRow);
const rejected = rawRows.filter((_, index) => parsed[index] === undefined);
const rows = parsed.filter((row): row is MarkRow => row !== undefined);
const reports = rows.map(toReport);

printTable(reports);
console.log("Rejected:", rejected);

const best = topN(reports, 3);
console.log("Top 3:", best.map(report => report.student).join(", "));

const topper = best.at(0);
if (topper) {
  console.log("Topper:", topper.student, "with", topper.average);
}
const lowAttendance = reports.find(report => report.attendancePercent < 80);
console.log("First below 80%:", lowAttendance?.student ?? "nobody");

const classAverage =
  reports.length === 0 ? undefined : reports.reduce((sum, report) => sum + report.average, 0) / reports.length;
console.log("Class average:", classAverage === undefined ? "n/a" : classAverage.toFixed(2));`,
  compilerResult: `No errors.`,
  output: `Student  Maths  Science    Avg  Att%
Asha        72       88   80.0    95
Bilal       65       59   62.0    75
Chen        91       94   92.5   100
Farah       58       67   62.5    85
Rejected: [ 'Dev,48,ninety,18', 'Esha,80,76' ]
Top 3: Chen, Asha, Farah
Topper: Chen with 92.5
First below 80%: Bilal
Class average: 74.25`
};
