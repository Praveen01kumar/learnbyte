import { TypeScriptExercise } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptExercise[] = [
  {
    title: `Name the moves`,
    task: `Define aliases for a robot vacuum: Direction as a union of four words, Move as a labelled tuple of direction and metres, and Route as a list of moves. Write distance(route) returning the total metres and print it for three moves.`,
    hint: `A Route is Move[]. Destructure the second position inside reduce.`,
    solution: `type Direction = "north" | "south" | "east" | "west";
type Move = [direction: Direction, metres: number];
type Route = Move[];

function distance(route: Route): number {
  return route.reduce((sum, [, metres]) => sum + metres, 0);
}

const livingRoom: Route = [["north", 3], ["east", 1.5], ["south", 3]];
console.log(distance(livingRoom));`,
    expectedOutput: `7.5`
  },
  {
    title: `A generic history`,
    task: `Write an alias History<State> for an object with past, present and future, where past and future are readonly arrays. Write change(history, next) and undo(history) as generic functions, and show them with a numeric volume setting.`,
    hint: `undo moves the last entry of past to present, and the old present to the front of future.`,
    solution: `type History<State> = {
  readonly past: readonly State[];
  readonly present: State;
  readonly future: readonly State[];
};

function change<State>(history: History<State>, next: State): History<State> {
  return { past: [...history.past, history.present], present: next, future: [] };
}

function undo<State>(history: History<State>): History<State> {
  if (history.past.length === 0) return history;
  return {
    past: history.past.slice(0, -1),
    present: history.past[history.past.length - 1],
    future: [history.present, ...history.future],
  };
}

const start: History<number> = { past: [], present: 20, future: [] };
const louder = change(change(start, 35), 50);
console.log(undo(louder));`,
    expectedOutput: `{ past: [ 20 ], present: 35, future: [ 50 ] }`
  },
  {
    title: `Total a nested budget`,
    task: `Describe a budget as a recursive alias: an entry is either an amount in cents or an object whose values are entries. Write totalOf(entry) and use it on a trip with a nested block for transport.`,
    hint: `typeof entry === "number" separates the two cases.`,
    solution: `type Budget = number | { [name: string]: Budget };

function totalOf(entry: Budget): number {
  if (typeof entry === "number") return entry;
  return Object.values(entry).reduce<number>((sum, part) => sum + totalOf(part), 0);
}

const trip: Budget = {
  hostel: 18000,
  transport: { train: 7400, local: { bus: 1200, ferry: 2600 } },
};
console.log(totalOf(trip));`,
    expectedOutput: `29200`
  },
  {
    title: `Pick the callable members`,
    task: `Write an alias MethodNames<Shape> that yields the names of all properties holding functions. Use it to type call(target, name), which calls a parameterless method by name, for a lamp object with a brightness and the two methods on and off.`,
    hint: `Map each key to itself or never, then index the result with keyof Shape.`,
    solution: `type MethodNames<Shape> = {
  [Key in keyof Shape]: Shape[Key] extends () => string ? Key : never;
}[keyof Shape];

type Lamp = { brightness: number; on: () => string; off: () => string };

function call(lamp: Lamp, name: MethodNames<Lamp>): string {
  return lamp[name]();
}

const deskLamp: Lamp = { brightness: 70, on: () => "light at 70", off: () => "dark" };
console.log(call(deskLamp, "on"));
console.log(call(deskLamp, "off"));`,
    expectedOutput: `light at 70
dark`
  }
];
