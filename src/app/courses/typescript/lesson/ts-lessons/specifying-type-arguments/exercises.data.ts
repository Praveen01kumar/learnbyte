import { TypeScriptExercise } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptExercise[] = [
  {
    title: `Give an empty container a type`,
    task: `Create an empty Set for the numbers of telescopes that need servicing and an empty array of tuples with number and reason, the latter through a function emptyList<Item>(). Add one entry to each and print the length of the reason.`,
    hint: `In both cases there is no value from which something could be learned, so write the argument.`,
    solution: `function emptyList<Item>(): Item[] {
  return [];
}

const needService = new Set<number>();
const reasons = emptyList<[telescope: number, reason: string]>();

needService.add(4);
reasons.push([4, "mirror is dusty"]);

console.log(needService.has(4), reasons[0][1].length);`,
    expectedOutput: `true 15`
  },
  {
    title: `Remove unnecessary brackets`,
    task: `Which type arguments in these calls can go without changing anything: Array.from<string>(names), new Set<"low" | "high">(["low"]), Promise.resolve<number>(3)? Write the calls in their shortest correct form, assuming that "high" is added to the set later.`,
    hint: `In two cases the value says everything. In one, the value shows only a part of what is planned.`,
    solution: `const names = new Set(["Vega", "Altair"]);

const list = Array.from(names);
const levels = new Set<"low" | "high">(["low"]);
levels.add("high");
const three = await Promise.resolve(3);

console.log(list.map((name) => name.length), levels.size, three.toFixed(1));`,
    expectedOutput: `[ 4, 6 ] 2 3.0`
  },
  {
    title: `Write one, infer the other`,
    task: `Write tagged<Event>() that returns a function on(type, handler). Event is a union of objects with a type field. The handler must get the member of the union that belongs to the type. Only Event may be written by callers.`,
    hint: `Extract<Event, { type: Type }> finds the matching member. The second function infers Type from its first argument.`,
    solution: `type DomeEvent = { type: "opened"; degrees: number } | { type: "alarm"; reason: string };

function tagged<Event extends { type: string }>() {
  const handlers = new Map<string, (event: never) => void>();
  return {
    on<Type extends Event["type"]>(type: Type, handler: (event: Extract<Event, { type: Type }>) => void): void {
      handlers.set(type, handler);
    },
    known: (): string[] => [...handlers.keys()],
  };
}

const dome = tagged<DomeEvent>();
dome.on("opened", (event) => console.log(event.degrees.toFixed(0)));
dome.on("alarm", (event) => console.log(event.reason.trim()));
console.log(dome.known());`,
    expectedOutput: `[ 'opened', 'alarm' ]`
  },
  {
    title: `Name a specialised version`,
    task: `Write a generic function indexBy<Row, Key extends PropertyKey>(rows, keyOf). Then create a version for rows of type Star with string keys, without writing a new function, and derive the type of its result with ReturnType.`,
    hint: `An instantiation expression with both arguments is enough. typeof on the constant gives you the function type.`,
    solution: `interface Star {
  name: string;
  parsecs: number;
}

function indexBy<Row, Key extends PropertyKey>(rows: readonly Row[], keyOf: (row: Row) => Key): Map<Key, Row> {
  return new Map(rows.map((row) => [keyOf(row), row]));
}

const indexStars = indexBy<Star, string>;
type StarIndex = ReturnType<typeof indexStars>;

const index: StarIndex = indexStars([{ name: "Vega", parsecs: 7.7 }], (star) => star.name);
console.log(index.get("Vega")?.parsecs, indexStars === indexBy);`,
    expectedOutput: `7.7 true`
  }
];
