import { TypeScriptMiniProject } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptMiniProject = {
  title: `Ski resort lift board`,
  description: [
    `This project uses a namespace in the way old code does and in the way new code may, side by side. LiftBoard holds private state, exported functions and an alias at the bottom that shortens a call. The Lift namespace carries only types that belong to the Lift interface, so it disappears from the output.`,
    `Run it, then try the conversion yourself: move the LiftBoard body into lift-board.ts, delete the wrapper and import it with import * as LiftBoard. Only the alias line needs a new form. The other calls should not change at all, and that is the test of a clean migration.`
  ],
  code: `interface Lift {
  name: string;
  status: Lift.Status;
  queueMinutes: number;
}

namespace Lift {
  export type Status = "open" | "wind hold" | "closed";
  export type Change = Partial<Pick<Lift, "status" | "queueMinutes">>;
}

namespace LiftBoard {
  const lifts = new Map<string, Lift>();
  const history: string[] = [];

  function find(name: string): Lift {
    const lift = lifts.get(name);
    if (lift === undefined) {
      throw new Error(\`No lift called \${name}\`);
    }
    return lift;
  }

  export function add(name: string): void {
    lifts.set(name, { name, status: "closed", queueMinutes: 0 });
  }

  export function update(name: string, change: Lift.Change): void {
    const before = find(name);
    const after: Lift = { ...before, ...change };
    lifts.set(name, after);
    if (before.status !== after.status) {
      history.push(\`\${name}: \${before.status} -> \${after.status}\`);
    }
  }

  export function shortestQueue(): string {
    const open = [...lifts.values()].filter((lift) => lift.status === "open");
    if (open.length === 0) return "nothing is running";
    open.sort((a, b) => a.queueMinutes - b.queueMinutes);
    return \`\${open[0].name}, \${open[0].queueMinutes} min\`;
  }

  export function report(): string {
    return history.join("\\n");
  }
}

import best = LiftBoard.shortestQueue;

LiftBoard.add("Eagle");
LiftBoard.add("Marmot");
console.log(best());
LiftBoard.update("Eagle", { status: "open", queueMinutes: 14 });
LiftBoard.update("Marmot", { status: "open", queueMinutes: 6 });
console.log(best());
LiftBoard.update("Marmot", { status: "wind hold" });
console.log(best());
console.log(LiftBoard.report());
try {
  LiftBoard.update("Yeti", { status: "open" });
} catch (error) {
  console.log(error instanceof Error ? error.message : "unknown problem");
}`,
  compilerResult: `No errors.`,
  output: `nothing is running
Marmot, 6 min
Eagle, 14 min
Eagle: closed -> open
Marmot: closed -> open
Marmot: open -> wind hold
No lift called Yeti`
};
