import { TypeScriptMiniProject } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptMiniProject = {
  title: `Rules for a museum audio guide`,
  description: [
    `An audio guide reacts to events: a visitor arrives at an exhibit, pauses, changes the language or returns the device. The program uses all the techniques of this lesson, each in its place: a table for the languages, a return type as a check, assertNever for events that come in as JSON, and satisfies never in a function without a result.`,
    `When it runs, add the language "it" and then an event "help" with a room number. Count how many places the compiler shows you in each case. Then remove one of the protections and repeat the experiment.`
  ],
  code: `const languages = ["en", "no", "ja"] as const;
type Language = (typeof languages)[number];

type GuideEvent =
  | { type: "arrive"; exhibit: number }
  | { type: "pause"; seconds: number }
  | { type: "language"; to: Language }
  | { type: "return" };

interface Guide {
  language: Language;
  heard: number[];
  active: boolean;
}

const greetings: Record<Language, string> = {
  en: "Welcome",
  no: "Velkommen",
  ja: "Yokoso",
};

const statistics = { visits: 0, pausedSeconds: 0, changes: 0 };

function assertNever(value: never, where: string): never {
  throw new Error(\`\${where} cannot handle \${JSON.stringify(value)}\`);
}

function update(guide: Guide, event: GuideEvent): Guide {
  switch (event.type) {
    case "arrive":
      return { ...guide, heard: [...guide.heard, event.exhibit] };
    case "pause":
      return guide;
    case "language":
      return { ...guide, language: event.to };
    case "return":
      return { ...guide, active: false };
    default:
      return assertNever(event, "update");
  }
}

function message(guide: Guide, event: GuideEvent): string {
  switch (event.type) {
    case "arrive":
      return \`[\${guide.language}] track \${event.exhibit}\`;
    case "pause":
      return \`silent for \${event.seconds}s\`;
    case "language":
      return greetings[event.to];
    case "return":
      return \`goodbye after \${guide.heard.length} exhibits\`;
  }
}

function count(event: GuideEvent): void {
  switch (event.type) {
    case "arrive":
      statistics.visits += 1;
      break;
    case "pause":
      statistics.pausedSeconds += event.seconds;
      break;
    case "language":
      statistics.changes += 1;
      break;
    case "return":
      break;
    default:
      event satisfies never;
  }
}

let guide: Guide = { language: "en", heard: [], active: true };
const tour: GuideEvent[] = [
  { type: "arrive", exhibit: 4 },
  { type: "language", to: "no" },
  { type: "pause", seconds: 30 },
  { type: "arrive", exhibit: 11 },
  { type: "return" },
];

for (const event of tour) {
  guide = update(guide, event);
  count(event);
  console.log(message(guide, event));
}
console.log(statistics, guide.active);

try {
  update(guide, JSON.parse('{"type":"dance"}') as GuideEvent);
} catch (error) {
  console.log(error instanceof Error ? error.message : error);
}`,
  compilerResult: `No errors.`,
  output: `[en] track 4
Velkommen
silent for 30s
[no] track 11
goodbye after 2 exhibits
{ visits: 2, pausedSeconds: 30, changes: 1 } false
update cannot handle {"type":"dance"}`
};
