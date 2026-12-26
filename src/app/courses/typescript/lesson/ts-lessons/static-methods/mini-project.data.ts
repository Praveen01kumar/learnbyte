import { TypeScriptMiniProject } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptMiniProject = {
  title: `Beehive inspection log`,
  description: [
    `A beekeeper writes inspections in short lines of text and wants them checked, stored and summed up. The class Inspection has a private constructor, so parse is the only entrance. A static block prepares the table of codes, a static compare is used for sorting, and the rules class can be replaced by a stricter one for a certain region.`,
    `The line parser returns either an inspection or a message. The main loop has to look at both cases, because the compiler does not let you treat a message as an inspection.`,
    `Change the strict rules after running it, or add a code to the table. You should not have to touch the loop.`
  ],
  code: `type ParseResult =
  | { ok: true; inspection: Inspection }
  | { ok: false; problem: string };

class Inspection {
  private static moods: ReadonlyMap<string, string>;

  static {
    const moods = new Map<string, string>();
    for (const [index, mood] of ["calm", "nervous", "defensive"].entries()) {
      moods.set(String(index + 1), mood);
    }
    this.moods = moods;
  }

  private constructor(
    readonly hive: string,
    readonly mites: number,
    readonly mood: string,
  ) {}

  static parse(line: string): ParseResult {
    const [hive = "", mitesText = "", code = ""] = line.split(";");
    const mites = Number(mitesText);
    const mood = Inspection.moods.get(code);
    if (hive === "" || !Number.isInteger(mites) || mitesText === "") {
      return { ok: false, problem: \`cannot read "\${line}"\` };
    }
    if (mood === undefined) {
      return { ok: false, problem: \`\${hive}: unknown mood code \${code}\` };
    }
    return { ok: true, inspection: new Inspection(hive, mites, mood) };
  }

  static byMites(a: Inspection, b: Inspection): number {
    return b.mites - a.mites;
  }
}

class Rules {
  protected static miteLimit(): number {
    return 10;
  }

  static advise(inspection: Inspection): string {
    return inspection.mites > this.miteLimit() ? "treat now" : "check again in two weeks";
  }
}

class IslandRules extends Rules {
  protected static override miteLimit(): number {
    return 3;
  }
}

function report(lines: readonly string[], rules: typeof Rules): void {
  const accepted: Inspection[] = [];
  for (const line of lines) {
    const result = Inspection.parse(line);
    if (result.ok) {
      accepted.push(result.inspection);
    } else {
      console.log("skipped:", result.problem);
    }
  }
  for (const item of accepted.sort(Inspection.byMites)) {
    console.log(\`\${item.hive} (\${item.mood}, \${item.mites} mites): \${rules.advise(item)}\`);
  }
}

const lines = ["North;4;1", "Orchard;17;3", "Shed;x;1", "South;2;8"];
report(lines, Rules);
console.log("--- island ---");
report(["North;4;1"], IslandRules);`,
  compilerResult: `No errors.`,
  output: `skipped: cannot read "Shed;x;1"
skipped: South: unknown mood code 8
Orchard (defensive, 17 mites): treat now
North (calm, 4 mites): check again in two weeks
--- island ---
North (calm, 4 mites): treat now`
};
