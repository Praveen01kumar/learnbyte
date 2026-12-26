import { TypeScriptMiniProject } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptMiniProject = {
  title: `A small parcel depot in four modules`,
  description: [
    `The depot program shows a layered set of modules. zones.ts holds data and imports nothing. rates.ts builds on it, labels.ts formats, and index.ts puts them together. There is one side-effect import, for a zone that is registered by its own file, and the entry file says so openly.`,
    `Draw the arrows on paper before you run it. They should all point away from index.ts, with zones.ts at the bottom. Then try to import something from index.ts inside rates.ts and watch what the runtime makes of it.`
  ],
  code: `// file: zones.ts
export interface Zone {
  code: string;
  centsPerKg: number;
}

const zones = new Map<string, Zone>();

export function registerZone(zone: Zone): void {
  zones.set(zone.code, zone);
}

export function findZone(code: string): Zone | undefined {
  return zones.get(code);
}

registerZone({ code: "CITY", centsPerKg: 90 });
registerZone({ code: "RURAL", centsPerKg: 140 });
// file: island-zone.ts
import { registerZone } from "./zones.js";

registerZone({ code: "ISLAND", centsPerKg: 320 });
// file: rates.ts
import { findZone } from "./zones.js";

const handlingCents = 250;

export function priceCents(code: string, kilos: number): number | undefined {
  const zone = findZone(code);
  return zone === undefined ? undefined : handlingCents + zone.centsPerKg * kilos;
}
// file: labels.ts
export function label(id: string, code: string, cents: number | undefined): string {
  const price = cents === undefined ? "no such zone" : (cents / 100).toFixed(2);
  return \`\${id} | \${code.padEnd(6)} | \${price}\`;
}
// file: index.ts
import "./island-zone.js";
import type { Zone } from "./zones.js";
import { priceCents } from "./rates.js";
import { label } from "./labels.js";

interface Parcel {
  id: string;
  zone: Zone["code"];
  kilos: number;
}

const parcels: Parcel[] = [
  { id: "P-01", zone: "CITY", kilos: 2 },
  { id: "P-02", zone: "ISLAND", kilos: 5 },
  { id: "P-03", zone: "MOON", kilos: 1 },
];

for (const parcel of parcels) {
  console.log(label(parcel.id, parcel.zone, priceCents(parcel.zone, parcel.kilos)));
}`,
  compilerResult: `No errors.`,
  output: `P-01 | CITY   | 4.30
P-02 | ISLAND | 18.50
P-03 | MOON   | no such zone`
};
