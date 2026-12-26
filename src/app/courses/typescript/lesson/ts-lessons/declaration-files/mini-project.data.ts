import { TypeScriptMiniProject } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptMiniProject = {
  title: `Types for a small JavaScript package`,
  description: [
    `Here is a complete little package, written in JavaScript, with hand-made declarations and an export map. It plans the fabric for cushions. The entry point exports a class with typed events, a function with overloads, and named types for options and results. A second entry holds the constants.`,
    `The index.ts file plays the user. It uses both entry points, wraps the function with the exported options type and contains two lines which must not compile. Change something in the .d.ts files, make a required property optional or rename an event, and see which line reports it.`
  ],
  code: `// file: node_modules/cushion-plan/package.json
{
  "name": "cushion-plan",
  "version": "1.0.0",
  "type": "module",
  "types": "./index.d.ts",
  "main": "./index.js",
  "exports": {
    ".": { "types": "./index.d.ts", "default": "./index.js" },
    "./sizes": { "types": "./sizes.d.ts", "default": "./sizes.js" }
  }
}
// file: node_modules/cushion-plan/sizes.js
export const presets = { small: 30, large: 50 };
// file: node_modules/cushion-plan/sizes.d.ts
export type Preset = "small" | "large";
export declare const presets: Readonly<Record<Preset, number>>;
// file: node_modules/cushion-plan/index.js
import { presets } from "./sizes.js";

export function fabricFor(first, options = {}) {
  const side = typeof first === "string" ? presets[first] : first;
  const cut = side + 2 * (options.seam ?? 1);
  return { cut, area: cut * cut * 2 };
}

export class Workshop {
  #listeners = { cut: [], empty: [] };
  #left;
  constructor(area) { this.#left = area; }
  on(name, listener) { this.#listeners[name].push(listener); return this; }
  make(first, options) {
    const plan = fabricFor(first, options);
    if (plan.area > this.#left) {
      this.#listeners.empty.forEach((listener) => listener({ missing: plan.area - this.#left }));
      return false;
    }
    this.#left -= plan.area;
    this.#listeners.cut.forEach((listener) => listener({ plan, left: this.#left }));
    return true;
  }
}
// file: node_modules/cushion-plan/index.d.ts
import { Preset } from "./sizes.js";

export interface FabricOptions {
  /** Seam allowance in centimetres. Default: 1 */
  seam?: number;
}
export interface FabricPlan {
  readonly cut: number;
  readonly area: number;
}
export interface WorkshopEvents {
  cut: { plan: FabricPlan; left: number };
  empty: { missing: number };
}
export declare function fabricFor(preset: Preset, options?: FabricOptions): FabricPlan;
export declare function fabricFor(side: number, options?: FabricOptions): FabricPlan;
export declare class Workshop {
  #private;
  constructor(area: number);
  on<Name extends keyof WorkshopEvents>(name: Name, listener: (event: WorkshopEvents[Name]) => void): this;
  make(first: Preset | number, options?: FabricOptions): boolean;
}
// file: index.ts
import { fabricFor, Workshop, type FabricOptions, type FabricPlan } from "cushion-plan";
import { presets } from "cushion-plan/sizes";

const withWideSeam = (side: number, options: FabricOptions = {}): FabricPlan =>
  fabricFor(side, { seam: 2, ...options });

console.log("preset:", fabricFor("small").cut, "own size:", withWideSeam(40).cut);

const workshop = new Workshop(7600)
  .on("cut", ({ plan, left }) => console.log(\`cut \${plan.cut} cm, \${left} left\`))
  .on("empty", ({ missing }) => console.log(\`\${missing} short\`));

console.log(workshop.make("large"), workshop.make(presets.small), workshop.make(10));

// @ts-expect-error there is no medium preset
const medium = () => fabricFor("medium");
// @ts-expect-error constants of a package are read-only
const change = () => { presets.small = 35; };
console.log(typeof medium, typeof change);`,
  compilerResult: `No errors.`,
  output: `preset: 32 own size: 44
cut 52 cm, 2192 left
cut 32 cm, 144 left
144 short
true true false
function function`
};
