import { TypeScriptExercise } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptExercise[] = [
  {
    title: `Bring back the types`,
    task: `The line const longer = (a, b) => (a.length >= b.length ? a : b); gives two errors. Fix it with a named function type and not with parameter annotations, then use it with reduce on a list of words.`,
    hint: `The type is (a: string, b: string) => string, and reduce accepts such a function as it is.`,
    solution: `type PickWord = (a: string, b: string) => string;

const longer: PickWord = (a, b) => (a.length >= b.length ? a : b);

console.log(["fern", "hydrangea", "moss"].reduce(longer));`,
    expectedOutput: `hydrangea`
  },
  {
    title: `A table of commands`,
    task: `Write a type Command with a description and a function run(args), where args is a list of strings and the result is text. Create a table with the commands add and shout, in which no parameter is annotated and the exact names remain known. Call both.`,
    hint: `satisfies Record<string, Command> gives context and keeps the keys.`,
    solution: `interface Command {
  description: string;
  run: (args: string[]) => string;
}

const commands = {
  add: {
    description: "adds numbers",
    run: (args) => String(args.reduce((sum, arg) => sum + Number(arg), 0)),
  },
  shout: {
    description: "writes in capitals",
    run: (args) => args.join(" ").toUpperCase(),
  },
} satisfies Record<string, Command>;

console.log(commands.add.run(["2", "5"]));
console.log(commands.shout.run(["mind", "the", "gap"]));`,
    expectedOutput: `7
MIND THE GAP`
  },
  {
    title: `groupInto with good context`,
    task: `Write groupInto(items, keyOf), which returns a Map from key to list of items. The callback has to know the item type, and the Map has to know the key type. Group a list of tools by the length of their name.`,
    hint: `Two type parameters, T for the items and K for the keys, with the data as the first argument.`,
    solution: `function groupInto<T, K>(items: T[], keyOf: (item: T) => K): Map<K, T[]> {
  const groups = new Map<K, T[]>();
  for (const item of items) {
    const key = keyOf(item);
    groups.set(key, [...(groups.get(key) ?? []), item]);
  }
  return groups;
}

const tools = ["rake", "hoe", "fork", "axe"];
const byLength = groupInto(tools, (tool) => tool.length);

console.log(byLength.get(4));
console.log(byLength.get(3));`,
    expectedOutput: `[ 'rake', 'fork' ]
[ 'hoe', 'axe' ]`
  }
];
