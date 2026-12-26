import { TypeScriptExercise } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptExercise[] = [
  {
    title: `Export and import a default function`,
    task: `Write a module whose default export is a named function countVowels(text). Import it in index.ts under the same name and print the result for "Aurora" and "rhythm".`,
    hint: `A global regular expression with the i flag, and match can return null.`,
    solution: `// file: vowels.ts
export default function countVowels(text: string): number {
  return text.match(/[aeiou]/gi)?.length ?? 0;
}
// file: index.ts
import countVowels from "./vowels.js";

console.log(countVowels("Aurora"));
console.log(countVowels("rhythm"));`,
    expectedOutput: `4
0`
  },
  {
    title: `Repair a stale default`,
    task: `A module has let level = 1 and a function levelUp that increases it. It uses export default level, and the game always shows level 1. Change the module in two ways that both work and show both in one program: a live default and a function that returns the value.`,
    hint: `An export list with as default links to the variable. A function reads it at the time of the call.`,
    solution: `// file: player.ts
let level = 1;

export function levelUp(): void {
  level += 1;
}

export function currentLevel(): number {
  return level;
}

export { level as default };
// file: index.ts
import level, { levelUp, currentLevel } from "./player.js";

levelUp();
levelUp();
console.log(level);
console.log(currentLevel());`,
    expectedOutput: `3
3`
  },
  {
    title: `A checked translation file`,
    task: `Define an interface Messages with title: string and buttons, a record from "save" | "cancel" to string. Create two language files that export an object as default and are checked where they are written. Print the save button of each language.`,
    hint: `satisfies goes behind the object literal, before the semicolon.`,
    solution: `// file: messages.ts
export interface Messages {
  title: string;
  buttons: Record<"save" | "cancel", string>;
}
// file: it.ts
import type { Messages } from "./messages.js";
export default { title: "Profilo", buttons: { save: "Salva", cancel: "Annulla" } } satisfies Messages;
// file: sv.ts
import type { Messages } from "./messages.js";
export default { title: "Profil", buttons: { save: "Spara", cancel: "Avbryt" } } satisfies Messages;
// file: index.ts
import italian from "./it.js";
import swedish from "./sv.js";

for (const messages of [italian, swedish]) {
  console.log(\`\${messages.title}: \${messages.buttons.save}\`);
}`,
    expectedOutput: `Profilo: Salva
Profil: Spara`
  }
];
