import { TypeScriptMiniProject } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptMiniProject = {
  title: `Festival programme from mixed sources`,
  description: [
    `The programme of a small festival is put together from three sources: a list of concerts, a list of workshops and announcements that come in as plain text. All of them should end up in one list, sorted by time, with one line per entry.`,
    `The places in which candidates meet are easy to spot. The combined list, the function that reads an announcement and returns either an entry or a reason, the empty collections, and the branches in the output. The union is declared by name, and each variant has a tag. Add a film screening as a fourth variant, and see how many places the compiler shows you.`
  ],
  code: `interface Concert {
  kind: "concert";
  start: number;
  band: string;
}

interface Workshop {
  kind: "workshop";
  start: number;
  topic: string;
  places: number;
}

interface Announcement {
  kind: "announcement";
  start: number;
  text: string;
}

type Entry = Concert | Workshop | Announcement;

const concerts: Concert[] = [
  { kind: "concert", start: 1930, band: "The Low Tides" },
  { kind: "concert", start: 1700, band: "Brass Attic" },
];
const workshops: Workshop[] = [
  { kind: "workshop", start: 1500, topic: "Kite building", places: 12 },
];

function readAnnouncement(line: string) {
  const match = /^(\\d{2}):(\\d{2}) (.+)$/.exec(line);
  if (match === null) return { ok: false, reason: \`cannot read "\${line}"\` } as const;
  const [, hours, minutes, text] = match;
  const entry: Announcement = {
    kind: "announcement",
    start: Number(hours) * 100 + Number(minutes),
    text,
  };
  return { ok: true, entry } as const;
}

const announcements: Announcement[] = [];
const rejected: string[] = [];
for (const line of ["16:15 Lost and found opens", "sometime: fireworks"]) {
  const result = readAnnouncement(line);
  if (result.ok) announcements.push(result.entry);
  else rejected.push(result.reason);
}

function describeEntry(entry: Entry): string {
  switch (entry.kind) {
    case "concert":
      return \`\${entry.band} on stage\`;
    case "workshop":
      return \`\${entry.topic} (\${entry.places > 0 ? \`\${entry.places} places\` : "full"})\`;
    case "announcement":
      return entry.text;
  }
}

const programme: Entry[] = [...concerts, ...workshops, ...announcements];
programme.sort((a, b) => a.start - b.start);

for (const entry of programme) {
  console.log(entry.start, describeEntry(entry));
}
console.log(rejected.join("\\n"));`,
  compilerResult: `No errors.`,
  output: `1500 Kite building (12 places)
1615 Lost and found opens
1700 Brass Attic on stage
1930 The Low Tides on stage
cannot read "sometime: fireworks"`
};
