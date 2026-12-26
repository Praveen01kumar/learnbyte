import { TypeScriptMiniProject } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptMiniProject = {
  title: `Repair café intake desk`,
  description: [
    `A repair café takes in broken appliances, asks a volunteer to look at them and prints a summary. The desk only knows contracts: what an item looks like, what a repairer can do, and where log lines go. It has no idea which concrete objects stand behind them.`,
    `Two repairers are supplied, one as a class and one as an object literal. The logger is a callable object with a counter on it, the workload is a dictionary, and the waiting line is a generic interface. After running it, write a third repairer that only accepts lamps and register it without touching the RepairDesk class.`
  ],
  code: `interface BrokenItem {
  ticket: number;
  kind: string;
  fault: string;
  weightKg: number;
}

interface Repairer {
  name: string;
  canFix(item: BrokenItem): boolean;
  fix(item: BrokenItem): string;
}

interface DeskLog {
  (line: string): void;
  lines: number;
}

interface Workload {
  [repairer: string]: number;
}

interface WaitingLine<T> {
  join(entry: T): void;
  next(): T | undefined;
}

function createLog(): DeskLog {
  const write = (line: string): void => {
    log.lines += 1;
    console.log(\`\${log.lines}. \${line}\`);
  };
  const log: DeskLog = Object.assign(write, { lines: 0 });
  return log;
}

function createLine<T>(): WaitingLine<T> {
  const entries: T[] = [];
  return { join: (entry) => void entries.push(entry), next: () => entries.shift() };
}

class Electrician implements Repairer {
  constructor(readonly name: string) {}

  canFix(item: BrokenItem): boolean {
    return item.fault === "no power" && item.weightKg <= 10;
  }

  fix(item: BrokenItem): string {
    return \`\${item.kind}: new fuse fitted\`;
  }
}

const tailor: Repairer = {
  name: "Mirela",
  canFix: (item) => item.kind === "backpack",
  fix: (item) => \`\${item.kind}: \${item.fault} stitched\`,
};

class RepairDesk {
  private readonly workload: Workload = {};

  constructor(private readonly team: Repairer[], private readonly log: DeskLog) {}

  workThrough(line: WaitingLine<BrokenItem>): void {
    let item = line.next();
    while (item !== undefined) {
      this.handle(item);
      item = line.next();
    }
  }

  private handle(item: BrokenItem): void {
    const repairer = this.team.find((member) => member.canFix(item));
    if (repairer === undefined) {
      this.log(\`ticket \${item.ticket}: nobody here can fix a \${item.kind}\`);
      return;
    }
    this.workload[repairer.name] = (this.workload[repairer.name] ?? 0) + 1;
    this.log(\`ticket \${item.ticket}: \${repairer.fix(item)} by \${repairer.name}\`);
  }

  summary(): string {
    return Object.entries(this.workload).map(([name, jobs]) => \`\${name} \${jobs}\`).join(", ");
  }
}

const log = createLog();
const line = createLine<BrokenItem>();
line.join({ ticket: 1, kind: "toaster", fault: "no power", weightKg: 1 });
line.join({ ticket: 2, kind: "backpack", fault: "torn strap", weightKg: 1 });
line.join({ ticket: 3, kind: "washing machine", fault: "no power", weightKg: 62 });
line.join({ ticket: 4, kind: "radio", fault: "no power", weightKg: 2 });

const desk = new RepairDesk([new Electrician("Tobias"), tailor], log);
desk.workThrough(line);
console.log(desk.summary(), "|", log.lines, "log lines");`,
  compilerResult: `No errors.`,
  output: `1. ticket 1: toaster: new fuse fitted by Tobias
2. ticket 2: backpack: torn strap stitched by Mirela
3. ticket 3: nobody here can fix a washing machine
4. ticket 4: radio: new fuse fitted by Tobias
Tobias 2, Mirela 1 | 4 log lines`
};
