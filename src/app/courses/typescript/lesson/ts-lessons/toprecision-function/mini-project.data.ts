import { TypeScriptMiniProject } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptMiniProject = {
  title: `Water quality lab sheet`,
  description: [
    `The lab sheet takes raw concentrations in grams per litre, brings them to a readable unit, prints them with the precision of the instrument and flags values above a limit. Each instrument has its own number of digits, so the precision lives with the instrument instead of the print function.`,
    `Watch the comparison with the limit. It uses the raw number, never the rounded text. One sample lies just above its limit and rounds to exactly the limit. Comparing the printed values would let it pass.`
  ],
  code: `type InstrumentName = "spectrometer" | "test strip";

interface Instrument {
  readonly digits: 1 | 2 | 3 | 4;
}

interface Sample {
  readonly substance: string;
  readonly gramsPerLitre: number;
  readonly limit: number;
  readonly instrument: InstrumentName;
}

const instruments: Record<InstrumentName, Instrument> = {
  spectrometer: { digits: 4 },
  "test strip": { digits: 1 },
};

const scales = [
  { symbol: "g/l", factor: 1 },
  { symbol: "mg/l", factor: 1e-3 },
  { symbol: "ug/l", factor: 1e-6 },
] as const;

function concentration(gramsPerLitre: number, digits: number): string {
  if (!Number.isFinite(gramsPerLitre) || gramsPerLitre < 0) {
    return "invalid";
  }
  const smallest = scales[scales.length - 1] ?? scales[0];
  const scale = scales.find(({ factor }) => gramsPerLitre >= factor) ?? smallest;
  const scaled = Number((gramsPerLitre / scale.factor).toPrecision(15));
  const rounded = scaled.toPrecision(digits);
  const text = rounded.includes("e") ? String(Number(rounded)) : rounded;
  return \`\${text} \${scale.symbol}\`;
}

function verdict(sample: Sample): string {
  if (Number.isNaN(sample.gramsPerLitre)) {
    return "repeat";
  }
  return sample.gramsPerLitre > sample.limit ? "ABOVE LIMIT" : "ok";
}

const sheet: Sample[] = [
  { substance: "nitrate", gramsPerLitre: 0.023417, limit: 0.05, instrument: "spectrometer" },
  { substance: "lead", gramsPerLitre: 0.0000100004, limit: 0.00001, instrument: "spectrometer" },
  { substance: "chloride", gramsPerLitre: 0.1834, limit: 0.25, instrument: "test strip" },
  { substance: "iron", gramsPerLitre: NaN, limit: 0.0002, instrument: "spectrometer" },
];

for (const sample of sheet) {
  const { digits } = instruments[sample.instrument];
  const amount = concentration(sample.gramsPerLitre, digits);
  const limit = concentration(sample.limit, 3);
  console.log(sample.substance.padEnd(9), amount.padStart(11), \`(limit \${limit})\`, verdict(sample));
}`,
  compilerResult: `No errors.`,
  output: `nitrate    23.42 mg/l (limit 50.0 mg/l) ok
lead       10.00 ug/l (limit 10.0 ug/l) ABOVE LIMIT
chloride     200 mg/l (limit 250 mg/l) ok
iron          invalid (limit 200 ug/l) repeat`
};
