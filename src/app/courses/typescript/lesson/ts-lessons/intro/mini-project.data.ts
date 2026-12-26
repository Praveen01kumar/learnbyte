import { TypeScriptMiniProject } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptMiniProject = {
  title: `Library checkout desk`,
  description: [
    `A small checkout desk brings the lesson together. Raw text comes in from a barcode scanner, gets validated once at the edge, and from there on everything is typed. The union for the status, the interface for a loan and the function that returns a problem instead of throwing all do a job you met above.`,
    `Try three changes after running it. Misspell a status, remove the undefined check, and pass a raw string to checkout. Each one is caught before Node sees the file.`
  ],
  code: `type CopyStatus = "available" | "loaned" | "repair";

interface BookCopy {
  barcode: string;
  title: string;
  status: CopyStatus;
}

interface ScanRequest {
  barcode: string;
  days: number;
}

const shelf: BookCopy[] = [
  { barcode: "B-100", title: "Tide Tables", status: "available" },
  { barcode: "B-101", title: "Salt and Iron", status: "repair" },
];

function parseScan(line: string): ScanRequest | string {
  const [barcode, daysText] = line.split(",");
  const days = Number(daysText);
  if (!barcode || !Number.isInteger(days) || days < 1) {
    return \`unreadable scan "\${line}"\`;
  }
  return { barcode, days };
}

function checkout(copies: BookCopy[], request: ScanRequest): string {
  const copy = copies.find((item) => item.barcode === request.barcode);
  if (copy === undefined) {
    return \`\${request.barcode} is not in the catalogue\`;
  }
  if (copy.status !== "available") {
    return \`\${copy.title} cannot leave: \${copy.status}\`;
  }
  copy.status = "loaned";
  return \`\${copy.title} is yours for \${request.days} days\`;
}

for (const line of ["B-100,14", "B-100,7", "B-101,7", "B-999,3", "B-100,soon"]) {
  const scan = parseScan(line);
  console.log(typeof scan === "string" ? scan : checkout(shelf, scan));
}`,
  compilerResult: `No errors.`,
  output: `Tide Tables is yours for 14 days
Tide Tables cannot leave: loaned
Salt and Iron cannot leave: repair
B-999 is not in the catalogue
unreadable scan "B-100,soon"`
};
