import { TypeScriptMiniProject } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptMiniProject = {
  title: `A workflow runner with one step per file`,
  description: [
    `Tools that load files from a folder like default exports, because they do not know any names in advance. The project imitates such a tool. Each step file exports a Step object as default, checked with satisfies where it is written. The runner receives lazy loaders and reads the default property.`,
    `The shared types and the runner itself use named exports, since other files refer to them by name. That is a reasonable house rule in general: default where a convention demands one thing per file, names everywhere else.`,
    `Try breaking a step after the first run. Remove its default export, or misspell needs, and watch which file the compiler points at.`
  ],
  code: `// file: step.ts
export interface StepResult {
  ok: boolean;
  note: string;
}

export interface Step {
  title: string;
  needs: readonly string[];
  run(input: ReadonlyMap<string, string>): StepResult;
}

export interface StepModule {
  default: Step;
}
// file: steps/check-address.ts
import type { Step } from "../step.js";

export default {
  title: "Check address",
  needs: ["street"],
  run: (input) => {
    const street = input.get("street") ?? "";
    return { ok: /\\d/.test(street), note: street || "empty" };
  },
} satisfies Step;
// file: steps/weigh.ts
import type { Step } from "../step.js";

const maxKilos = 20;

export default {
  title: "Weigh",
  needs: ["kilos"],
  run: (input) => {
    const kilos = Number(input.get("kilos"));
    return { ok: kilos > 0 && kilos <= maxKilos, note: \`\${kilos} of \${maxKilos} kg\` };
  },
} satisfies Step;
// file: runner.ts
import type { StepModule } from "./step.js";

export async function runAll(
  loaders: ReadonlyArray<() => Promise<StepModule>>,
  input: ReadonlyMap<string, string>,
): Promise<string[]> {
  const log: string[] = [];
  for (const load of loaders) {
    const { default: step } = await load();
    const missing = step.needs.filter((key) => !input.has(key));
    if (missing.length > 0) {
      log.push(\`\${step.title}: skipped, no \${missing.join(", ")}\`);
      continue;
    }
    const result = step.run(input);
    log.push(\`\${step.title}: \${result.ok ? "ok" : "failed"} (\${result.note})\`);
  }
  return log;
}
// file: index.ts
import { runAll } from "./runner.js";

const steps = [
  () => import("./steps/check-address.js"),
  () => import("./steps/weigh.js"),
];

const orders = [
  new Map([["street", "Kade 14"], ["kilos", "6.5"]]),
  new Map([["street", "Kade"], ["kilos", "31"]]),
  new Map([["street", "Dijk 2"]]),
];

for (const order of orders) {
  console.log((await runAll(steps, order)).join(" | "));
}`,
  compilerResult: `No errors.`,
  output: `Check address: ok (Kade 14) | Weigh: ok (6.5 of 20 kg)
Check address: failed (Kade) | Weigh: failed (31 of 20 kg)
Check address: ok (Dijk 2) | Weigh: skipped, no kilos`
};
