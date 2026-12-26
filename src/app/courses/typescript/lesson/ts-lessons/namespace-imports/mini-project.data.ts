import { TypeScriptMiniProject } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptMiniProject = {
  title: `A command line for a plant diary`,
  description: [
    `A small tool reads lines such as "water basil 2" and calls the matching function. The commands live in one module, each as an exported function of the same shape, and index.ts imports that module as a namespace. The set of commands, the help text and the type of a valid command name are all derived from it.`,
    `A second namespace import is type-only and comes from the module with the data types. Compare the two in your mind: one is an object the program works with, the other exists only for the checker.`,
    `To see the benefit, add an exported function repot to commands.ts. You do not have to touch index.ts, and help lists it. Then export a constant from the same file and watch the contract check fail.`
  ],
  code: `// file: diary.ts
export interface Entry {
  plant: string;
  action: string;
  amount: number;
}

export interface Diary {
  entries: Entry[];
}

export type Command = (diary: Diary, plant: string, amount: number) => string;
// file: commands.ts
import type * as model from "./diary.js";

export function water(diary: model.Diary, plant: string, amount: number): string {
  diary.entries.push({ plant, action: "water", amount });
  return \`\${plant} got \${amount} dl\`;
}

export function feed(diary: model.Diary, plant: string, amount: number): string {
  if (amount > 5) return \`\${amount} ml is too much for \${plant}\`;
  diary.entries.push({ plant, action: "feed", amount });
  return \`\${plant} fed with \${amount} ml\`;
}

export function history(diary: model.Diary, plant: string): string {
  const own = diary.entries.filter((entry) => entry.plant === plant);
  return own.map((entry) => \`\${entry.action} \${entry.amount}\`).join(", ") || "no entries";
}
// file: index.ts
import type * as model from "./diary.js";
import * as commands from "./commands.js";

type CommandName = keyof typeof commands;

const checked: Record<CommandName, model.Command> = commands;

function isCommand(text: string): text is CommandName {
  return Object.hasOwn(commands, text);
}

function execute(diary: model.Diary, line: string): string {
  const [name = "", plant = "", amount = "0"] = line.split(" ");
  if (!isCommand(name)) {
    return \`unknown "\${name}", try: \${Object.keys(commands).join(", ")}\`;
  }
  return checked[name](diary, plant, Number(amount));
}

const diary: model.Diary = { entries: [] };
const lines = ["water basil 2", "feed basil 3", "feed fern 9", "sing fern", "history basil", "history fern"];
for (const line of lines) {
  console.log(execute(diary, line));
}`,
  compilerResult: `No errors.`,
  output: `basil got 2 dl
basil fed with 3 ml
9 ml is too much for fern
unknown "sing", try: feed, history, water
water 2, feed 3
no entries`
};
