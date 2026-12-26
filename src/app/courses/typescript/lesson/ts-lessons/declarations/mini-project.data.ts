import { TypeScriptMiniProject } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptMiniProject = {
  title: `Parcel intake desk`,
  description: [
    `The desk receives JSON from a scanner, checks it, and assigns each parcel a shelf. The file reads from top to bottom because of hoisting: the run comes first, the details below. You will find an assertion function, a never helper, an overload and a written return type on everything.`,
    `Play with it. Remove : never from reject and see which line complains. Then turn assertParcel into an arrow function and read the error.`
  ],
  code: `interface Parcel {
  code: string;
  grams: number;
}

const heavyLimit = 5000;

const scans = [
  '{"code":"PK-1","grams":800}',
  '{"code":"PK-2","grams":7200}',
  '{"code":"PK-3"}',
  "{broken",
];

runDesk(scans);

function runDesk(lines: readonly string[]): void {
  const accepted: Parcel[] = [];
  for (const line of lines) {
    try {
      const parcel = readParcel(line);
      accepted.push(parcel);
      console.log(\`\${parcel.code} -> shelf \${shelfFor(parcel.grams)}\`);
    } catch (error) {
      console.log(\`refused: \${error instanceof Error ? error.message : "unknown"}\`);
    }
  }
  console.log("lightest:", describe(accepted[0]));
  console.log("all:", describe(accepted).join(", "));
}

function readParcel(line: string): Parcel {
  const data: unknown = parseJson(line);
  assertParcel(data);
  return data;
}

function parseJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    reject("not valid JSON", text);
  }
}

function assertParcel(value: unknown): asserts value is Parcel {
  if (typeof value !== "object" || value === null) {
    reject("no object", String(value));
  }
  if (!("code" in value) || typeof value.code !== "string") {
    reject("code is missing", JSON.stringify(value));
  }
  if (!("grams" in value) || typeof value.grams !== "number") {
    reject("weight is missing", value.code);
  }
}

function reject(reason: string, context: string): never {
  throw new Error(\`\${reason} (\${context})\`);
}

function shelfFor(grams: number): "A" | "floor" {
  return grams > heavyLimit ? "floor" : "A";
}

function describe(parcel: Parcel): string;
function describe(parcels: readonly Parcel[]): string[];
function describe(input: Parcel | readonly Parcel[]): string | string[] {
  if ("code" in input) {
    return \`\${input.code} \${(input.grams / 1000).toFixed(1)} kg\`;
  }
  return input.map((parcel) => describe(parcel));
}`,
  compilerResult: `No errors.`,
  output: `PK-1 -> shelf A
PK-2 -> shelf floor
refused: weight is missing (PK-3)
refused: not valid JSON ({broken)
lightest: PK-1 0.8 kg
all: PK-1 0.8 kg, PK-2 7.2 kg`
};
