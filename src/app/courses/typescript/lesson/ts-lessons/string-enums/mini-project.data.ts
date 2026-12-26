import { TypeScriptMiniProject } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptMiniProject = {
  title: `Radio schedule importer`,
  description: [
    `A small radio station receives its weekly schedule as JSON from a planning tool. The tool is older than your code, spells one value differently, and sometimes contains words you have never seen. The importer reads the entries, translates them into string enums, and prints a schedule together with a list of problems.`,
    `Watch how the enum types stay clean. The former value "phone-in" is known to the reader only, labels live in a Record, and the bad entries are collected and not lost. As an exercise, add a value "podcast" to the data and follow the compiler until it is shown properly.`
  ],
  code: `enum ShowKind {
  Music = "music",
  Talk = "talk",
  CallIn = "call_in",
}

enum Weekday {
  Monday = "mon",
  Friday = "fri",
}

interface Show {
  title: string;
  kind: ShowKind;
  day: Weekday;
}

const kindLabel: Record<ShowKind, string> = {
  [ShowKind.Music]: "music",
  [ShowKind.Talk]: "talk radio",
  [ShowKind.CallIn]: "listeners on air",
};

function reader<E extends string>(source: Record<string, E>, former: [string, E][] = []) {
  const known = new Map<string, E>([...former, ...Object.values(source).map((v): [string, E] => [v, v])]);
  return (text: string): E | undefined => known.get(text.trim().toLowerCase());
}

const readKind = reader(ShowKind, [["phone-in", ShowKind.CallIn]]);
const readDay = reader(Weekday);

function importShows(json: string): { shows: Show[]; problems: string[] } {
  const rows: { title: string; kind: string; day: string }[] = JSON.parse(json);
  const shows: Show[] = [];
  const problems: string[] = [];
  for (const row of rows) {
    const kind = readKind(row.kind);
    const day = readDay(row.day);
    if (kind === undefined) problems.push(\`\${row.title}: unknown kind "\${row.kind}"\`);
    else if (day === undefined) problems.push(\`\${row.title}: unknown day "\${row.day}"\`);
    else shows.push({ title: row.title, kind, day });
  }
  return { shows, problems };
}

const { shows, problems } = importShows(\`[
  { "title": "Night Shift", "kind": "Music", "day": "fri" },
  { "title": "Your Turn", "kind": "phone-in", "day": "mon" },
  { "title": "Early Birds", "kind": "talk", "day": "sun" },
  { "title": "Mystery Hour", "kind": "drama", "day": "fri" }
]\`);

for (const [dayName, day] of Object.entries(Weekday)) {
  for (const show of shows.filter((entry) => entry.day === day)) {
    console.log(\`\${dayName}: \${show.title} (\${kindLabel[show.kind]})\`);
  }
}
console.log(problems.join("\\n"));
console.log(JSON.stringify(shows[1]));`,
  compilerResult: `No errors.`,
  output: `Monday: Your Turn (listeners on air)
Friday: Night Shift (music)
Early Birds: unknown day "sun"
Mystery Hour: unknown kind "drama"
{"title":"Your Turn","kind":"call_in","day":"mon"}`
};
