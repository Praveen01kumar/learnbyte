import { TypeScriptMiniProject } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptMiniProject = {
  title: `A greenhouse monitor with three kinds of foreign modules`,
  description: [
    `The monitor uses a sensor package without types, a file with thresholds that a loader provides, and a small core of its own that other files may extend. Each needs a different tool from this lesson.`,
    `sensor-hub gets an ambient module with an honest return type, because a sensor may be offline. Files ending in .limits are covered by a wildcard. The core exports a registry interface called Alerts, and the frost feature adds its own entry by augmentation, in the same file that contains its code.`,
    `As in the earlier wildcard example, the .limits file contains what the loader would produce. Once it runs, try to break each part: declare the reading without undefined, misspell the alert name in frost.ts, and add an import at the top of the sensor declaration. The last one produces the most confusing message, and now you know why.`
  ],
  code: `// file: node_modules/sensor-hub/package.json
{ "name": "sensor-hub", "version": "4.0.2", "main": "index.js" }
// file: node_modules/sensor-hub/index.js
const values = { bench: 3.5, door: -1.2, roof: 31 };
exports.read = (id) => (id in values ? { id, celsius: values[id] } : undefined);
exports.ids = () => ["bench", "door", "roof", "cellar"];
// file: glasshouse.limits
module.exports = { frost: 0, heat: 30 };
// file: types/sensor-hub.d.ts
// checked against sensor-hub 4.0.2
declare module "sensor-hub" {
  export interface Reading {
    readonly id: string;
    readonly celsius: number;
  }
  export function read(id: string): Reading | undefined;
  export function ids(): string[];
}
// file: types/limits.d.ts
declare module "*.limits" {
  const limits: { readonly frost: number; readonly heat: number };
  export default limits;
}
// file: alerts.ts
export interface Alerts {
  offline: { id: string };
}

const log: string[] = [];

export function raise<Name extends keyof Alerts>(name: Name, details: Alerts[Name]): void {
  log.push(\`\${name}: \${Object.values(details).join(" ")}\`);
}

export const raised = (): readonly string[] => log;
// file: frost.ts
import type { Reading } from "sensor-hub";
import { raise } from "./alerts.js";

declare module "./alerts.js" {
  interface Alerts {
    frost: { id: string; celsius: number };
  }
}

export function checkFrost(reading: Reading, limit: number): boolean {
  if (reading.celsius >= limit) return false;
  raise("frost", { id: reading.id, celsius: reading.celsius });
  return true;
}
// file: index.ts
import { ids, read } from "sensor-hub";
import limits from "./glasshouse.limits";
import { raise, raised } from "./alerts.js";
import { checkFrost } from "./frost.js";

for (const id of ids()) {
  const reading = read(id);
  if (reading === undefined) {
    raise("offline", { id });
    continue;
  }
  const state = checkFrost(reading, limits.frost) ? "FROST" : reading.celsius > limits.heat ? "hot" : "fine";
  console.log(\`\${id.padEnd(6)} \${reading.celsius.toFixed(1).padStart(5)}  \${state}\`);
}
console.log(raised().join("\\n"));`,
  compilerResult: `No errors.`,
  output: `bench    3.5  fine
door    -1.2  FROST
roof    31.0  hot
frost: door -1.2
offline: cellar`
};
