import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `1. List helpers that keep their element type`,
  level: `beginner`,
  paragraphs: [
    `Grouping is the most wanted helper of all. Orders by customer, trips by day, errors by file: the pattern is always the same, and written by hand it is always six lines with a lookup in the middle. The generic version has two type parameters, one for the elements and one for the keys. The key type follows from the return value of a callback.`,
    `Return a Map rather than an object. A plain object turns every key into a string, so the numbers and dates you grouped by would come back as text. A Map keeps the key as it is, and iteration follows the order in which the groups first appeared.`,
    `Note what the types say about reading. get returns Item[] | undefined, because no type can know which groups turned up. The caller has to decide what a missing group means, and that is correct.`
  ],
  analogy: `Sorting laundry by colour needs no knowledge of the clothes, only someone who holds up a piece and says "dark". Afterwards you still have socks and shirts, just on several piles.`,
  wrongCode: `function groupBy<Item, Key>(items: readonly Item[], keyOf: (item: Item) => Key): Map<Key, Item[]> {
  const groups = new Map<Key, Item[]>();
  for (const item of items) {
    groups.get(keyOf(item)).push(item);
  }
  return groups;
}`,
  compilerError: `index.ts(4,5): error TS2532: Object is possibly 'undefined'.`,
  code: `function groupBy<Item, Key>(items: readonly Item[], keyOf: (item: Item) => Key): Map<Key, Item[]> {
  const groups = new Map<Key, Item[]>();
  for (const item of items) {
    const key = keyOf(item);
    const group = groups.get(key);
    if (group === undefined) groups.set(key, [item]);
    else group.push(item);
  }
  return groups;
}

const rides = [
  { courier: "Ana", km: 4 },
  { courier: "Bo", km: 11 },
  { courier: "Ana", km: 9 },
];

const byLength = groupBy(rides, (ride) => (ride.km > 5 ? "long" : "short"));
for (const [length, group] of byLength) {
  console.log(length, group.map((ride) => ride.courier).join("+"));
}`,
  compilerResult: `No errors.`,
  output: `short Ana
long Bo+Ana`,
  note: `The key type here is the union "long" | "short", taken from the callback. byLength.get("medium") would be a compile error.`,
  mistakes: [
    `Returning Record<string, Item[]> from a grouping helper. The type then claims that every string has a group, and reading a missing one crashes.`,
    `Calling the key callback twice per element. If it is expensive or has side effects, the helper becomes a trap.`
  ],
  edgeCases: [
    `Newer JavaScript has Object.groupBy and Map.groupBy. TypeScript ships types for them since 5.4 (course only, not usable in this site's code).`
  ],
  subsections: [
    {
      heading: `1.1 Totals and counts per group`,
      level: `beginner`,
      paragraphs: [
        `Often you do not need the groups, only a number for each. A tally helper saves the intermediate arrays: it adds up while walking through the list. A default for the amount callback turns the same function into a counter.`,
        `The default () => 1 fits, because a function that ignores its parameters is assignable to one that offers some.`
      ],
      analogy: `The conductor on the night bus does not draw up a passenger list per stop. He presses a clicker, and at the terminus the dial shows the number.`,
      wrongCode: `function tally<Item, Key>(
  items: readonly Item[],
  keyOf: (item: Item) => Key,
  amountOf: (item: Item) => number = () => 1,
): Map<Key, number> {
  const totals = new Map<Key, number>();
  for (const item of items) totals.set(keyOf(item), totals.get(keyOf(item)) + amountOf(item));
  return totals;
}`,
      compilerError: `index.ts(7,53): error TS2532: Object is possibly 'undefined'.`,
      code: `function tally<Item, Key>(
  items: readonly Item[],
  keyOf: (item: Item) => Key,
  amountOf: (item: Item) => number = () => 1,
): Map<Key, number> {
  const totals = new Map<Key, number>();
  for (const item of items) {
    const key = keyOf(item);
    totals.set(key, (totals.get(key) ?? 0) + amountOf(item));
  }
  return totals;
}

const tips = [{ day: "Fri", cents: 350 }, { day: "Sat", cents: 500 }, { day: "Fri", cents: 120 }];
console.log(tally(tips, (tip) => tip.day));
console.log(tally(tips, (tip) => tip.day, (tip) => tip.cents).get("Fri"));`,
      compilerResult: `No errors.`,
      output: `Map(2) { 'Fri' => 2, 'Sat' => 1 }
470`,
      note: `One function with a sensible default beats two functions with nearly the same name, as long as the call without the default still reads clearly.`
    },
    {
      heading: `1.2 Pluck by name or by function`,
      level: `intermediate`,
      paragraphs: [
        `Reading one field from every element comes up everywhere. A selector can be a property name, which is short, or a function, which can calculate something. An overload pair offers both and gives an exact result type in each case.`,
        `The implementation signature is not visible to callers. It only has to be wide enough for both forms.`
      ],
      analogy: `In a self-service restaurant you take a tray and point at dish number four. If you want something special, you explain it to the cook. Both work at the same counter.`,
      wrongCode: `function pluck<Row, Key extends keyof Row>(rows: readonly Row[], key: Key): Row[Key][] {
  return rows.map((row) => row[key]);
}

const riders = [{ name: "Ana", bike: "cargo" }];
pluck(riders, (rider) => rider.name.length);`,
      compilerError: `index.ts(6,15): error TS2345: Argument of type '(rider: any) => any' is not assignable to parameter of type '"name" | "bike"'.
index.ts(6,16): error TS7006: Parameter 'rider' implicitly has an 'any' type.`,
      code: `function pluck<Row, Key extends keyof Row>(rows: readonly Row[], key: Key): Row[Key][];
function pluck<Row, Value>(rows: readonly Row[], read: (row: Row) => Value): Value[];
function pluck<Row>(rows: readonly Row[], selector: keyof Row | ((row: Row) => unknown)): unknown[] {
  return typeof selector === "function" ? rows.map(selector) : rows.map((row) => row[selector]);
}

const riders = [{ name: "Ana", bike: "cargo" }, { name: "Bo", bike: "fixie" }];
const names = pluck(riders, "name");
const initials = pluck(riders, (rider) => rider.name[0].toLowerCase());

console.log(names.join(), initials.join(""));`,
      compilerResult: `No errors.`,
      output: `Ana,Bo ab`,
      note: `unknown in the implementation is hidden behind the overloads. Callers see string[] in both cases.`
    }
  ]
};
