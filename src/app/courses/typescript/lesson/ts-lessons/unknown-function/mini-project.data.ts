import { TypeScriptMiniProject } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptMiniProject = {
  title: `Import desk for sensor files`,
  description: [
    `A garden centre receives files from sensors of three manufacturers. Some are broken, some have the wrong shape, and one manufacturer supplies a conversion function that cannot be trusted. The import desk accepts text and an unknown converter and gives back a report without ever throwing.`,
    `Follow the word unknown while reading. It appears at each entrance: the parsed JSON, the caught value, the result of the converter. Behind each check there are only normal types. A good exercise afterwards is to replace one unknown by any and see how many mistakes you can make without a complaint.`
  ],
  code: `type Outcome<T> = { ok: true; value: T } | { ok: false; problem: string };

interface Reading {
  sensor: string;
  celsius: number;
}

const fail = (problem: string): { ok: false; problem: string } => ({ ok: false, problem });

function describeError(thrown: unknown): string {
  return thrown instanceof Error ? thrown.message : String(thrown);
}

function attempt(action: () => unknown): Outcome<unknown> {
  try {
    return { ok: true, value: action() };
  } catch (thrown) {
    return fail(describeError(thrown));
  }
}

function convert(raw: unknown, converter: unknown): Outcome<number> {
  if (typeof converter !== "function") {
    return typeof raw === "number" ? { ok: true, value: raw } : fail("temperature is not a number");
  }
  const result = attempt(() => converter(raw));
  if (!result.ok) return fail(\`converter failed: \${result.problem}\`);
  return typeof result.value === "number"
    ? { ok: true, value: result.value }
    : fail(\`converter returned \${typeof result.value}\`);
}

function parseReading(input: unknown, converter: unknown): Outcome<Reading> {
  if (typeof input !== "object" || input === null) return fail("not an object");
  if (!("sensor" in input) || typeof input.sensor !== "string") return fail("sensor name missing");
  if (!("temp" in input)) return fail(\`\${input.sensor}: no temperature\`);
  const celsius = convert(input.temp, converter);
  return celsius.ok
    ? { ok: true, value: { sensor: input.sensor, celsius: celsius.value } }
    : fail(\`\${input.sensor}: \${celsius.problem}\`);
}

function importFile(text: string, converter?: unknown): string {
  const data = attempt(() => JSON.parse(text));
  if (!data.ok) return "rejected, not JSON";
  const reading = parseReading(data.value, converter);
  return reading.ok
    ? \`\${reading.value.sensor} \${reading.value.celsius.toFixed(1)} C\`
    : \`rejected, \${reading.problem}\`;
}

const fromFahrenheit = (value: number): number => ((value - 32) * 5) / 9;
const fussy = (): never => {
  throw "licence expired";
};

console.log(importFile('{"sensor":"fern","temp":21.4}'));
console.log(importFile('{"sensor":"palm","temp":77}', fromFahrenheit));
console.log(importFile('{"sensor":"moss","temp":"cold"}'));
console.log(importFile('{"sensor":"ivy","temp":12}', fussy));
console.log(importFile('{"sensor":"reed","temp":12}', () => "warm"));
console.log(importFile('{"temp":12}'));
console.log(importFile("sensor=fern"));`,
  compilerResult: `No errors.`,
  output: `fern 21.4 C
palm 25.0 C
rejected, moss: temperature is not a number
rejected, ivy: converter failed: licence expired
rejected, reed: converter returned string
rejected, sensor name missing
rejected, not JSON`
};
