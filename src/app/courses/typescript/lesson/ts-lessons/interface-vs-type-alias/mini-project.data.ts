import { TypeScriptMiniProject } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptMiniProject = {
  title: `Festival programme board`,
  description: [
    `A small festival prints its programme from one data set. The project uses both keywords where each belongs. Acts and stages are objects, so they are interfaces. The set of act variants, the filter function and the counts per genre are aliases, since none of them is a plain list of members.`,
    `Two details are worth finding. The settings object is an alias on purpose, because it is handed to a function that takes a Record<string, string>. And the act kinds sit in separate interfaces, so an error message will name the exact one that does not fit. Try changing PrintSettings to an interface and see which line complains.`
  ],
  code: `interface ActBase {
  name: string;
  stage: string;
  startsAt: number;
}
interface Concert extends ActBase {
  kind: "concert";
  genre: "folk" | "jazz";
}
interface Reading extends ActBase {
  kind: "reading";
  author: string;
}
interface Film extends ActBase {
  kind: "film";
  minutes: number;
}

type Act = Concert | Reading | Film;
type ActFilter = (act: Act) => boolean;
type ActCounts = { [Kind in Act["kind"]]: number };
type PrintSettings = {
  title: string;
  footer: string;
};

const clock = (minutes: number): string =>
  \`\${String(Math.floor(minutes / 60)).padStart(2, "0")}:\${String(minutes % 60).padStart(2, "0")}\`;

function details(act: Act): string {
  switch (act.kind) {
    case "concert":
      return act.genre;
    case "reading":
      return \`by \${act.author}\`;
    case "film":
      return \`until \${clock(act.startsAt + act.minutes)}\`;
  }
}

function countKinds(acts: Act[]): ActCounts {
  const counts: ActCounts = { concert: 0, reading: 0, film: 0 };
  for (const act of acts) counts[act.kind] += 1;
  return counts;
}

function fill(template: string, values: Record<string, string>): string {
  return Object.entries(values).reduce(
    (text, [key, value]) => text.replace(\`{\${key}}\`, value),
    template,
  );
}

function programme(acts: Act[], keep: ActFilter, settings: PrintSettings): string {
  const lines = acts
    .filter(keep)
    .sort((a, b) => a.startsAt - b.startsAt)
    .map((act) => \`\${clock(act.startsAt)} \${act.stage}: \${act.name} (\${details(act)})\`);
  return fill(["== {title} ==", ...lines, "-- {footer} --"].join("\\n"), settings);
}

const acts: Act[] = [
  { kind: "film", name: "Salt Flats", stage: "Barn", startsAt: 1290, minutes: 95 },
  { kind: "concert", name: "Trio Marin", stage: "Meadow", startsAt: 1140, genre: "jazz" },
  { kind: "reading", name: "Letters Home", stage: "Barn", startsAt: 1080, author: "A. Lindqvist" },
  { kind: "concert", name: "Hollow Pines", stage: "Meadow", startsAt: 1230, genre: "folk" },
];

const settings: PrintSettings = { title: "Barn stage", footer: "bring a blanket" };
console.log(programme(acts, (act) => act.stage === "Barn", settings));
console.log(countKinds(acts));`,
  compilerResult: `No errors.`,
  output: `== Barn stage ==
18:00 Barn: Letters Home (by A. Lindqvist)
21:30 Barn: Salt Flats (until 23:05)
-- bring a blanket --
{ concert: 2, reading: 1, film: 1 }`
};
