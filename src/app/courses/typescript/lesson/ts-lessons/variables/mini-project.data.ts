import { TypeScriptMiniProject } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptMiniProject = {
  title: `Greenhouse climate log`,
  description: [
    `Raw lines come from a cheap sensor: a zone, a temperature and sometimes a note. The program turns them into a short report. Look at which declarations are const (nearly all), which are let (the running values), and why the thresholds use as const.`,
    `After running it, try changing one let to const and read the error. Then replace a const array by a let and ask yourself what a reader loses.`
  ],
  code: `const thresholds = { min: 12, max: 30 } as const;
const rawLines = [
  "north,18.5",
  "north,31.2,door closed",
  "south,11.4,heater off",
  "south,22",
  "north,broken",
];

interface Reading {
  zone: string;
  celsius: number;
  note: string;
}

function parseLine(line: string): Reading | undefined {
  const [zone, celsiusText, note = "-"] = line.split(",");
  const celsius = Number(celsiusText);
  return Number.isNaN(celsius) ? undefined : { zone, celsius, note };
}

const byZone = new Map<string, Reading[]>();
let skipped = 0;

for (const line of rawLines) {
  const reading = parseLine(line);
  if (reading === undefined) {
    skipped += 1;
    continue;
  }
  const list = byZone.get(reading.zone) ?? [];
  list.push(reading);
  byZone.set(reading.zone, list);
}

for (const [zone, readings] of byZone) {
  let warmest = readings[0];
  let sum = 0;
  for (const reading of readings) {
    sum += reading.celsius;
    if (reading.celsius > warmest.celsius) {
      warmest = reading;
    }
  }
  const average = (sum / readings.length).toFixed(1);
  console.log(\`\${zone}: average \${average}, warmest \${warmest.celsius}\`);

  const alarms = readings.filter(
    ({ celsius }) => celsius < thresholds.min || celsius > thresholds.max,
  );
  for (const { celsius, note } of alarms) {
    console.log(\`  alarm at \${celsius} (\${note})\`);
  }
}
console.log(\`skipped lines: \${skipped}\`);`,
  compilerResult: `No errors.`,
  output: `north: average 24.9, warmest 31.2
  alarm at 31.2 (door closed)
south: average 16.7, warmest 22
  alarm at 11.4 (heater off)
skipped lines: 1`
};
