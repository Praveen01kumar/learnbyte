import { TypeScriptExercise } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptExercise[] = [
  {
    title: `Borrow two types`,
    task: `The interface Museum has an openingHours object and an array of rooms, each with a name and an area. Create aliases for the opening hours and for a single room without repeating their shapes, and write a function that describes a room.`,
    hint: `One lookup for a property, and one that ends with [number].`,
    solution: `interface Museum {
  openingHours: { from: number; to: number };
  rooms: { name: string; squareMetres: number }[];
}

type OpeningHours = Museum["openingHours"];
type Room = Museum["rooms"][number];

const hours: OpeningHours = { from: 10, to: 17 };
const describeRoom = (room: Room): string => \`\${room.name}, \${room.squareMetres} m2\`;

console.log(describeRoom({ name: "Coins", squareMetres: 38 }));
console.log(hours.to - hours.from, "hours a day");`,
    expectedOutput: `Coins, 38 m2
7 hours a day`
  },
  {
    title: `Group by a column`,
    task: `Write countBy(rows, key), which counts how many rows have the same value in a column. The key must be a real property. Return a Map from the value to the count.`,
    hint: `The key type of the Map is T[K].`,
    solution: `function countBy<T, K extends keyof T>(rows: T[], key: K): Map<T[K], number> {
  const counts = new Map<T[K], number>();
  for (const row of rows) {
    counts.set(row[key], (counts.get(row[key]) ?? 0) + 1);
  }
  return counts;
}

const visits = [
  { pet: "Miso", species: "rabbit", paid: true },
  { pet: "Taro", species: "parrot", paid: true },
  { pet: "Nori", species: "rabbit", paid: false },
];
console.log(countBy(visits, "species").get("rabbit"));
console.log(countBy(visits, "paid").get(false));`,
    expectedOutput: `2
1`
  },
  {
    title: `Typed event emitter call`,
    task: `Given an interface that maps event names to payloads, write emit(name, payload) and on(name, handler) so that the payload always belongs to the name.`,
    hint: `Store the handlers in an object with one array per event, described by a mapped type.`,
    solution: `interface DoorEvents {
  opened: { by: string };
  alarm: { zone: number; loud: boolean };
}

type HandlerLists = { [K in keyof DoorEvents]: ((payload: DoorEvents[K]) => void)[] };

const handlers: HandlerLists = { opened: [], alarm: [] };

function on<K extends keyof DoorEvents>(name: K, handler: (payload: DoorEvents[K]) => void): void {
  handlers[name].push(handler);
}

function emit<K extends keyof DoorEvents>(name: K, payload: DoorEvents[K]): void {
  handlers[name].forEach((handler) => handler(payload));
}

on("opened", ({ by }) => console.log(\`opened by \${by}\`));
on("alarm", ({ zone, loud }) => console.log(\`alarm in zone \${zone}\${loud ? "!" : ""}\`));
emit("opened", { by: "Noor" });
emit("alarm", { zone: 3, loud: true });`,
    expectedOutput: `opened by Noor
alarm in zone 3!`
  },
  {
    title: `Largest value in a numeric column`,
    task: `Write maxBy(rows, column) that returns the row with the largest number in the given column, or undefined for an empty list. Non-numeric columns must be rejected.`,
    hint: `Put the requirement into the constraint of T, with K as the key of a Record.`,
    solution: `function maxBy<K extends string, T extends Record<K, number>>(rows: T[], column: K): T | undefined {
  let best: T | undefined;
  for (const row of rows) {
    if (best === undefined || row[column] > best[column]) {
      best = row;
    }
  }
  return best;
}

const peaks = [
  { name: "Storhorn", metres: 1914, huts: 2 },
  { name: "Vesle", metres: 1420, huts: 5 },
];
console.log(maxBy(peaks, "metres")?.name, maxBy(peaks, "huts")?.name);`,
    expectedOutput: `Storhorn Vesle`
  }
];
