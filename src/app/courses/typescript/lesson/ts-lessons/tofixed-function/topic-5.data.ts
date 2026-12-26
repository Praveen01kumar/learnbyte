import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `5. Values toFixed cannot format nicely`,
  level: `intermediate`,
  paragraphs: [
    `The declaration says a string always comes back, and that is true. It does not say the string will contain decimals. NaN gives the text NaN, infinite values give Infinity, and any number of 1e21 or larger is returned in exponent notation, with the digit argument ignored.`,
    `None of this is visible to the compiler, since NaN and Infinity both have the type number. A division by zero in a report therefore reaches the page as "Infinity per visitor" unless you check for it.`,
    `Checking is one call. Number.isFinite returns false for all three troublemakers: NaN and both infinities.`
  ],
  analogy: `A form asks for your height in centimetres with one decimal. "Not measured" is an honest answer, but it will not fit into the boxes, and the clerk needs a rule for it.`,
  wrongCode: `function averageSpend(revenue: number, visitors: number): string {
  return (revenue / visitors).toFixed(2);
}

console.log(averageSpend(0, 0));
console.log(averageSpend(120, 0));`,
  compilerError: `No compiler error. At runtime:
NaN
Infinity`,
  code: `function averageSpend(revenue: number, visitors: number): string {
  const average = revenue / visitors;
  return Number.isFinite(average) ? average.toFixed(2) : "n/a";
}

console.log(averageSpend(340, 16));
console.log(averageSpend(0, 0));
console.log(averageSpend(120, 0));`,
  compilerResult: `No errors.`,
  output: `21.25
n/a
n/a`,
  note: `Use Number.isFinite, not the global isFinite. The global one converts its argument first, and TypeScript only accepts a number there anyway.`,
  mistakes: [
    `Testing the formatted text against "NaN". Check the number before you format it, then the text never needs inspecting.`,
    `Falling back to 0.00 for missing data. Zero is a measurement, and "no data" is not.`
  ],
  edgeCases: [
    `From 1e21 upwards toFixed returns the same text as String(value). In practice you meet this only with scientific data or a runaway multiplication.`
  ],
  subsections: [
    {
      heading: `5.1 Optional numbers`,
      level: `beginner`,
      paragraphs: [
        `API responses often have fields that may be absent. Under strict settings TypeScript refuses to call toFixed on a value that could be undefined, and this is the error you will see most often in templates and reports.`,
        `Optional chaining combined with ?? covers it in a single expression. The chain stops with undefined, and the right-hand side supplies the text.`
      ],
      analogy: `A weather station with a broken rain gauge leaves the cell empty. The newspaper prints a dash there, because a printed 0.0 would claim a dry day.`,
      wrongCode: `interface StationReport {
  station: string;
  rainMm?: number;
}

function rainText(report: StationReport): string {
  return report.rainMm.toFixed(1) + " mm";
}`,
      compilerError: `index.ts(7,10): error TS18048: 'report.rainMm' is possibly 'undefined'.`,
      code: `interface StationReport {
  station: string;
  rainMm?: number;
}

function rainText(report: StationReport): string {
  return report.rainMm?.toFixed(1) ?? "-";
}

console.log(rainText({ station: "Harbour", rainMm: 0 }));
console.log(rainText({ station: "Airport", rainMm: 4.25 }));
console.log(rainText({ station: "Hilltop" }));`,
      compilerResult: `No errors.`,
      output: `0.0
4.3
-`,
      note: `Do not test with report.rainMm ? ... : "-". A dry day has the value 0, which is falsy, and it would be printed as missing.`
    },
    {
      heading: `5.2 Numbers that are really strings`,
      level: `intermediate`,
      paragraphs: [
        `JSON from some back ends sends decimals as text to protect their precision, and form fields always deliver text. If your interface claims number while the value is a string, the compiler is satisfied and the program stops with "toFixed is not a function".`,
        `Describe the data as it arrives, convert once at the edge, and keep plain numbers inside.`
      ],
      analogy: `A parcel labelled "glass" that contains books survives the trip, right up to the moment somebody plans a dinner around the glasses.`,
      wrongCode: `interface MeterReading {
  kwh: number;
}

const reading = JSON.parse('{"kwh":"312.75"}') as MeterReading;
console.log(reading.kwh.toFixed(1));`,
      compilerError: `No compiler error. At runtime:
TypeError: reading.kwh.toFixed is not a function`,
      code: `interface RawMeterReading {
  kwh: string;
}

function parseKwh(raw: RawMeterReading): number {
  const kwh = Number(raw.kwh);
  if (raw.kwh.trim() === "" || !Number.isFinite(kwh)) {
    throw new Error(\`Unreadable meter value "\${raw.kwh}"\`);
  }
  return kwh;
}

console.log(parseKwh({ kwh: "312.75" }).toFixed(1));
try {
  parseKwh({ kwh: "error" });
} catch (error) {
  console.log(error instanceof Error ? error.message : "failed");
}`,
      compilerResult: `No errors.`,
      output: `312.8
Unreadable meter value "error"`,
      note: `"toFixed is not a function" nearly always means one thing: a string got past a type that said number. Look for the as or the JSON.parse, not for the toFixed.`
    }
  ]
};
