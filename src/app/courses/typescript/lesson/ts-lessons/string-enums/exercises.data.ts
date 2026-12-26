import { TypeScriptExercise } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptExercise[] = [
  {
    title: `Coffee sizes`,
    task: `Declare a string enum CupSize with values "s", "m" and "l", and a Record with the millilitres 200, 300 and 400. Write describeCup(size) that returns text such as: Medium: 300 ml. Take the member name from the enum object.`,
    hint: `Object.entries gives you pairs of name and value. Find the pair whose value is the size.`,
    solution: `enum CupSize {
  Small = "s",
  Medium = "m",
  Large = "l",
}

const millilitres: Record<CupSize, number> = {
  [CupSize.Small]: 200,
  [CupSize.Medium]: 300,
  [CupSize.Large]: 400,
};

function describeCup(size: CupSize): string {
  const entry = Object.entries(CupSize).find(([, value]) => value === size);
  return \`\${entry?.[0] ?? "Unknown"}: \${millilitres[size]} ml\`;
}

console.log(describeCup(CupSize.Medium));
console.log(describeCup(CupSize.Large));`,
    expectedOutput: `Medium: 300 ml
Large: 400 ml`
  },
  {
    title: `Query string filter`,
    task: `A web page receives ?status=open,done,OPEN,later as text. Write parseStatuses(query) that returns the unique members of a TaskStatus enum (open, done, blocked), ignoring case and unknown words. Print the result.`,
    hint: `Normalise, filter with a type guard, then remove duplicates with a Set.`,
    solution: `enum TaskStatus {
  Open = "open",
  Done = "done",
  Blocked = "blocked",
}

const isStatus = (text: string): text is TaskStatus =>
  Object.values<string>(TaskStatus).includes(text);

function parseStatuses(query: string): TaskStatus[] {
  const words = query.replace(/^\\?status=/, "").split(",");
  return [...new Set(words.map((word) => word.toLowerCase()).filter(isStatus))];
}

console.log(parseStatuses("?status=open,done,OPEN,later"));`,
    expectedOutput: `[ 'open', 'done' ]`
  },
  {
    title: `Allowed transitions`,
    task: `A repair ticket has the states received, diagnosed, repaired and returned. Describe the allowed next states in a Record from state to list of states, and write move(from, to) that returns the new state or throws an error. Print one good and one forbidden move.`,
    hint: `The type is Record<Repair, readonly Repair[]>.`,
    solution: `enum Repair {
  Received = "received",
  Diagnosed = "diagnosed",
  Repaired = "repaired",
  Returned = "returned",
}

const nextStates: Record<Repair, readonly Repair[]> = {
  [Repair.Received]: [Repair.Diagnosed],
  [Repair.Diagnosed]: [Repair.Repaired, Repair.Returned],
  [Repair.Repaired]: [Repair.Returned],
  [Repair.Returned]: [],
};

function move(from: Repair, to: Repair): Repair {
  if (!nextStates[from].includes(to)) {
    throw new Error(\`cannot go from \${from} to \${to}\`);
  }
  return to;
}

console.log(move(Repair.Diagnosed, Repair.Returned));
try {
  move(Repair.Returned, Repair.Repaired);
} catch (error) {
  console.log(error instanceof Error ? error.message : "failed");
}`,
    expectedOutput: `returned
cannot go from returned to repaired`
  }
];
