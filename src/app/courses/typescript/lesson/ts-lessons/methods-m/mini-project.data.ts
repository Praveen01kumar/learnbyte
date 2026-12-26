import { TypeScriptMiniProject } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptMiniProject = {
  title: `Radio schedule parser`,
  description: [
    `The station keeps its schedule in a text file, one show per line. The parser below uses methods from all four families: string methods to cut lines, a match that may return null, array methods to group and sort, number formatting for the clock, and Object.entries for the summary.`,
    `Follow the types through the chain in parseSchedule. The flatMap step returns either a list with one show or an empty list, so bad lines vanish and no undefined is left in the result. The two sinks are declared as function properties, so a handler that expects too much would be rejected.`
  ],
  code: `interface Show {
  readonly title: string;
  readonly startMinute: number;
  readonly minutes: number;
  readonly host: string;
}

interface ReportSinks {
  line: (text: string) => void;
  problem: (text: string) => void;
}

function parseLine(line: string): Show | undefined {
  const match = line.match(/^(\\d{2}):(\\d{2})\\s+(\\d+)m\\s+(.+?)\\s+\\/\\s+(.+)$/);
  if (match === null) {
    return undefined;
  }
  const [, hours = "0", mins = "0", length = "0", title = "", host = ""] = match;
  return {
    title,
    host: host.trim(),
    startMinute: Number(hours) * 60 + Number(mins),
    minutes: Number(length),
  };
}

function parseSchedule(text: string, sinks: ReportSinks): Show[] {
  return text
    .split("\\n")
    .map((line) => line.trim())
    .filter((line) => line.length > 0)
    .flatMap((line) => {
      const show = parseLine(line);
      if (show === undefined) {
        sinks.problem(\`cannot read "\${line}"\`);
        return [];
      }
      return [show];
    });
}

function clock(minute: number): string {
  const hours = Math.floor(minute / 60) % 24;
  return [hours, minute % 60].map((part) => part.toString().padStart(2, "0")).join(":");
}

function minutesPerHost(shows: readonly Show[]): Record<string, number> {
  return shows.reduce<Record<string, number>>((totals, show) => {
    totals[show.host] = (totals[show.host] ?? 0) + show.minutes;
    return totals;
  }, {});
}

const sinks: ReportSinks = {
  line: (text) => console.log(text),
  problem: (text) => console.log("!", text),
};

const shows = parseSchedule(\`
  20:00 90m Jazz Hour / Tariq
  06:30 150m Early Birds / Mira
  half past nine, something with trains
  21:30 45m Night Shift / Tariq
\`, sinks);

for (const show of [...shows].sort((a, b) => a.startMinute - b.startMinute)) {
  sinks.line(\`\${clock(show.startMinute)}-\${clock(show.startMinute + show.minutes)} \${show.title}\`);
}

Object.entries(minutesPerHost(shows)).forEach(([host, minutes]) => {
  sinks.line(\`\${host.padEnd(6)} \${(minutes / 60).toFixed(2)} h\`);
});`,
  compilerResult: `No errors.`,
  output: `! cannot read "half past nine, something with trains"
06:30-09:00 Early Birds
20:00-21:30 Jazz Hour
21:30-22:15 Night Shift
Tariq  2.25 h
Mira   2.50 h`
};
