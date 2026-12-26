import { TypeScriptMiniProject } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptMiniProject = {
  title: `Observatory data table`,
  description: [
    `A small observatory receives measurements as text, in mixed notations, and prints a catalogue. The program validates every line, stores plain numbers, sorts by order of magnitude and formats only when printing. Broken lines are collected with a reason.`,
    `The result of parsing is a discriminated union, so a line is either a measurement or a problem. The formatter keeps mantissa and exponent aligned. Change the constant for the digits and the whole table follows, without a second place to edit.`
  ],
  code: `interface Measurement {
  readonly kind: "ok";
  readonly object: string;
  readonly quantity: string;
  readonly value: number;
}

interface Rejected {
  readonly kind: "rejected";
  readonly line: string;
  readonly reason: string;
}

type ParsedLine = Measurement | Rejected;

const mantissaDigits = 2;
const numberPattern = /^[+-]?\\d+(\\.\\d+)?(e[+-]?\\d+)?$/i;

function parseLine(line: string): ParsedLine {
  const [object = "", quantity = "", text = ""] = line.split("|").map((part) => part.trim());
  if (object === "" || quantity === "") {
    return { kind: "rejected", line, reason: "missing name" };
  }
  if (!numberPattern.test(text)) {
    return { kind: "rejected", line, reason: \`not a number: "\${text}"\` };
  }
  const value = Number(text);
  return Number.isFinite(value)
    ? { kind: "ok", object, quantity, value }
    : { kind: "rejected", line, reason: "out of range" };
}

function exponentOf(value: number): number {
  return Number(value.toExponential().split("e")[1]);
}

function row({ object, quantity, value }: Measurement): string {
  const [mantissa = "", exponent = ""] = value.toExponential(mantissaDigits).split("e");
  return \`\${object.padEnd(10)}\${quantity.padEnd(14)}\${mantissa.padStart(6)} e\${exponent.padStart(4)}\`;
}

const input = [
  "Proxima | distance km | 40208000000000",
  "Proxima | luminosity | 6.0E-4",
  "Sirius B | density kg/m3 | 2.4e9",
  "Vega | flux | about three",
  "Quasar | output W | 1e999",
  "Halo dust | density kg/m3 | 5.12e-24",
];

const parsed = input.map(parseLine);
const measurements = parsed.filter((entry): entry is Measurement => entry.kind === "ok");
const rejected = parsed.filter((entry): entry is Rejected => entry.kind === "rejected");

measurements.sort((a, b) => exponentOf(a.value) - exponentOf(b.value));
measurements.forEach((measurement) => console.log(row(measurement)));

const powers = measurements.map((measurement) => exponentOf(measurement.value));
console.log(\`span: \${Math.max(...powers) - Math.min(...powers)} orders of magnitude\`);
rejected.forEach(({ line, reason }) => console.log(\`skipped \${line.split("|")[0]?.trim()}: \${reason}\`));`,
  compilerResult: `No errors.`,
  output: `Halo dust density kg/m3   5.12 e -24
Proxima   luminosity      6.00 e  -4
Sirius B  density kg/m3   2.40 e  +9
Proxima   distance km     4.02 e +13
span: 37 orders of magnitude
skipped Vega: not a number: "about three"
skipped Quasar: out of range`
};
