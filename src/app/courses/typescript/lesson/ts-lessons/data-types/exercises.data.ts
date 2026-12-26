import { TypeScriptExercise } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptExercise[] = [
  {
    title: `Tighten a loose type`,
    task: `A library card is described as { holder: string; kind: string; books: string; }. In reality kind is child, adult or staff, and books is a list of titles. Write a better interface and a function that returns the loan limit for each kind.`,
    hint: `A Record keyed by the union is a compact way to store the limits.`,
    solution: `type CardKind = "child" | "adult" | "staff";

interface LibraryCard {
  holder: string;
  kind: CardKind;
  books: string[];
}

const limits: Record<CardKind, number> = { child: 5, adult: 10, staff: 50 };

function remaining(card: LibraryCard): number {
  return limits[card.kind] - card.books.length;
}

console.log(remaining({ holder: "Suri", kind: "child", books: ["Kites", "Moss"] }));`,
    expectedOutput: `3`
  },
  {
    title: `Pick a structure for four cases`,
    task: `Choose a fitting type for each value and print one line that uses all of them: the scores of an open number of rounds, a chess square, opening hours for Saturday and Sunday, and the number of votes per nickname, where nicknames are not known in advance.`,
    hint: `Array, tuple, Record with a union as key, Map. Say why while you write each one.`,
    solution: `const roundScores: number[] = [14, 9, 21];
const square: [file: string, rank: number] = ["e", 4];
const weekendHours: Record<"sat" | "sun", string> = { sat: "10-18", sun: "closed" };
const votes = new Map<string, number>([["owl", 3], ["finch", 5]]);

const best = Math.max(...roundScores);
console.log(\`\${best} | \${square.join("")} | \${weekendHours.sun} | \${votes.get("finch") ?? 0}\`);`,
    expectedOutput: `21 | e4 | closed | 5`
  },
  {
    title: `Replace flags with variants`,
    task: `A file upload is stored as { name: string; isUploading: boolean; isFailed: boolean; percent?: number; error?: string }. Model it as a union so that percent exists only while uploading and error only after a failure. Print a line for each state.`,
    hint: `Give every variant a property called state with its own literal value.`,
    solution: `type Upload =
  | { state: "uploading"; name: string; percent: number }
  | { state: "failed"; name: string; error: string }
  | { state: "done"; name: string };

function statusLine(upload: Upload): string {
  switch (upload.state) {
    case "uploading":
      return \`\${upload.name}: \${upload.percent}%\`;
    case "failed":
      return \`\${upload.name}: failed, \${upload.error}\`;
    case "done":
      return \`\${upload.name}: done\`;
  }
}

const uploads: Upload[] = [
  { state: "uploading", name: "a.png", percent: 60 },
  { state: "failed", name: "b.png", error: "too large" },
  { state: "done", name: "c.png" },
];
uploads.forEach((upload) => console.log(statusLine(upload)));`,
    expectedOutput: `a.png: 60%
b.png: failed, too large
c.png: done`
  }
];
