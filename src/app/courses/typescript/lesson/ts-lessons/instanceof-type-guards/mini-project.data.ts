import { TypeScriptMiniProject } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptMiniProject = {
  title: `Error report for a night import`,
  description: [
    `Every night a script imports stock files. Some lines have bad values, some files are missing, and once in a while there is a genuine bug. Each needs a different reaction: collect the bad lines, retry the missing files, and stop immediately for a bug.`,
    `The classes carry the data, and one function decides with instanceof. Look at the order of the checks and at the final throw. To see why it is there, change one of the import functions so that it reads a property of undefined, and run it again.`
  ],
  code: `abstract class ImportProblem extends Error {
  abstract readonly severity: "line" | "file";
}

class BadLine extends ImportProblem {
  override name = "BadLine";
  readonly severity = "line";
  constructor(readonly lineNumber: number, reason: string) {
    super(reason);
  }
}

class MissingFile extends ImportProblem {
  override name = "MissingFile";
  readonly severity = "file";
  constructor(readonly path: string) {
    super(\`\${path} not found\`);
  }
}

const files = new Map<string, string>([
  ["tools.csv", "hammer;12\\nsaw;x\\nnails;400"],
  ["paint.csv", "white;8\\n;3"],
]);

function parseLine(line: string, lineNumber: number): [string, number] {
  const [name = "", amountText = ""] = line.split(";");
  const amount = Number(amountText);
  if (name === "") throw new BadLine(lineNumber, "name is empty");
  if (!Number.isInteger(amount)) throw new BadLine(lineNumber, \`bad amount "\${amountText}"\`);
  return [name, amount];
}

function importFile(path: string, stock: Map<string, number>): BadLine[] {
  const text = files.get(path);
  if (text === undefined) throw new MissingFile(path);
  const skipped: BadLine[] = [];
  text.split("\\n").forEach((line, index) => {
    try {
      stock.set(...parseLine(line, index + 1));
    } catch (error) {
      if (!(error instanceof BadLine)) throw error;
      skipped.push(error);
    }
  });
  return skipped;
}

const stock = new Map<string, number>();
const retryLater: string[] = [];

for (const path of ["tools.csv", "garden.csv", "paint.csv"]) {
  try {
    for (const problem of importFile(path, stock)) {
      console.log(\`\${path}:\${problem.lineNumber} \${problem.message}\`);
    }
  } catch (error) {
    if (error instanceof MissingFile) {
      retryLater.push(error.path);
    } else if (error instanceof ImportProblem) {
      console.log(\`\${error.name} (\${error.severity}) \${error.message}\`);
    } else {
      throw error;
    }
  }
}

console.log([...stock].map(([name, amount]) => \`\${name}=\${amount}\`).join(" "));
console.log("retry:", retryLater.join(", "));`,
  compilerResult: `No errors.`,
  output: `tools.csv:2 bad amount "x"
paint.csv:2 name is empty
hammer=12 nails=400 white=8
retry: garden.csv`
};
