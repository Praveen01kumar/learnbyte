import { TypeScriptExercise } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptExercise[] = [
  {
    title: `Weekdays without the weekend`,
    task: `Declare a union with the seven days in short form. Derive Workday from it and write a table with opening hours for the working days. Print the hours for Friday.`,
    hint: `Two members go into the second argument, joined with a vertical bar.`,
    solution: `type DayName = "mo" | "tu" | "we" | "th" | "fr" | "sa" | "su";
type Workday = Exclude<DayName, "sa" | "su">;

const hours: Record<Workday, string> = {
  mo: "9-17",
  tu: "9-17",
  we: "9-12",
  th: "9-17",
  fr: "9-15",
};

console.log(hours.fr);`,
    expectedOutput: `9-15`
  },
  {
    title: `Build Omit yourself`,
    task: `Write MyOmit<T, K> so that K may contain only existing property names. Use it to remove the seed from a type for a puzzle and print an object of the resulting type.`,
    hint: `Constrain K with extends keyof T, then combine Exclude and Pick, or use a mapped type.`,
    solution: `type MyOmit<T, K extends keyof T> = { [P in Exclude<keyof T, K>]: T[P] };

interface Puzzle {
  title: string;
  level: number;
  seed: string;
}

const shown: MyOmit<Puzzle, "seed"> = { title: "Archipelago", level: 3 };
console.log(shown);`,
    expectedOutput: `{ title: 'Archipelago', level: 3 }`
  },
  {
    title: `Everything but the functions`,
    task: `Write DataKeys<T>, the union of all keys whose value is not a function, and DataOnly<T>, the object type with just those keys. Then take a snapshot of a player object that has a method.`,
    hint: `A mapped type with as can rename a key to never when its value type is a function. keyof the result gives you the names.`,
    solution: `type AnyFunction = (...args: never[]) => unknown;
type DataOnly<T> = { [K in keyof T as T[K] extends AnyFunction ? never : K]: T[K] };
type DataKeys<T> = keyof DataOnly<T>;

interface Player {
  track: string;
  second: number;
  skip(): void;
}

const player: Player = { track: "Copper Wire", second: 42, skip: () => undefined };
const keys: DataKeys<Player>[] = ["track", "second"];
const snapshot: DataOnly<Player> = { track: player.track, second: player.second };

console.log(keys.join(","), JSON.stringify(snapshot));`,
    expectedOutput: `track,second {"track":"Copper Wire","second":42}`
  },
  {
    title: `Which handlers are missing?`,
    task: `You have a union of webhook names and a constant object with handlers for some of them. Derive the type of the unhandled names and write a table that gives a reason for each. Print every webhook with "handled" or its reason.`,
    hint: `The handled names are keyof typeof handlers. Subtract them from the union.`,
    solution: `type Webhook = "paid" | "refunded" | "disputed" | "expired";

const handlers = {
  paid: () => "send receipt",
  refunded: () => "update ledger",
};

type Handled = keyof typeof handlers;
type Unhandled = Exclude<Webhook, Handled>;

const reasons: Record<Unhandled, string> = {
  disputed: "done by hand",
  expired: "not needed",
};

const isHandled = (hook: Webhook): hook is Handled => hook in handlers;

const hooks: Webhook[] = ["paid", "refunded", "disputed", "expired"];
for (const hook of hooks) {
  console.log(hook, "->", isHandled(hook) ? handlers[hook]() : reasons[hook]);
}`,
    expectedOutput: `paid -> send receipt
refunded -> update ledger
disputed -> done by hand
expired -> not needed`
  }
];
