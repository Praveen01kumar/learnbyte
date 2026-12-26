import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `1. Named exports: what a file offers`,
  level: `beginner`,
  paragraphs: [
    `Put export in front of a top-level declaration and other files can use it under its name. This works for const, let, function, class, enum, interface and type. A module can have as many named exports as it likes, and each is independent of the others.`,
    `The name is part of the contract. An importer has to ask for exactly that name, so the editor can complete it, find every use of it, and rename it across the project. When the spelling is off, the compiler knows all the real names and suggests the closest.`,
    `Behind the scenes an export adds an entry to the module's export table. The entry points at the variable, not at a copy of the value. For types there is an entry as well, but it lives only in the checker and never reaches the JavaScript.`
  ],
  analogy: `A market stall has goods on the counter and stock in the van. Customers point at what is on the counter and call it by the name on the tag. The van is nobody's business.`,
  wrongCode: `// file: podcast.ts
export const episodeTitle = "Bees in the city";
export function episodeLength(seconds: number): string {
  return \`\${Math.round(seconds / 60)} min\`;
}
// file: index.ts
import { episodeTitel, episodeLength } from "./podcast.js";
console.log(episodeTitel, episodeLength(1500));`,
  compilerError: `index.ts(1,10): error TS2724: '"./podcast.js"' has no exported member named 'episodeTitel'. Did you mean 'episodeTitle'?`,
  code: `// file: podcast.ts
export const episodeTitle = "Bees in the city";

export function episodeLength(seconds: number): string {
  return \`\${Math.round(seconds / 60)} min\`;
}

export class Chapter {
  constructor(readonly name: string, readonly startsAt: number) {}
}
// file: index.ts
import { episodeTitle, episodeLength, Chapter } from "./podcast.js";

const intro = new Chapter("Welcome", 0);
console.log(\`\${episodeTitle} (\${episodeLength(1500)})\`);
console.log(intro.name, intro.startsAt);`,
  compilerResult: `No errors.`,
  output: `Bees in the city (25 min)
Welcome 0`,
  note: `The suggestion in TS2724 compares spelling only. If it proposes a name that has nothing to do with what you want, you probably have the wrong file.`,
  mistakes: [
    `Writing export { episodeTitle: "text" } as if it were an object. The braces are a list of names, and there are no values or colons in it.`,
    `Exporting things "in case someone needs them". Every export is a promise you have to keep when you change the file.`
  ],
  edgeCases: [
    `Export only works at the top level of a module. Inside a function or an if block it is a syntax error, because the set of exports has to be known before any code runs.`
  ],
  subsections: [
    {
      heading: `1.1 One export list at the end`,
      level: `beginner`,
      paragraphs: [
        `You can also declare everything normally and write a single export { ... } statement. Some teams like it at the bottom of the file, since it answers "what is public here" in one place. The result is identical. Position does not matter either, the list may come before the declarations it names.`,
        `Mixing the two styles for the same name is not allowed. A name can be exported once.`
      ],
      analogy: `A concert programme on the last page lists every piece that was played. It changes nothing about the music, it only saves you from flipping through the booklet.`,
      wrongCode: `// file: index.ts
export const tempo = 96;
const key = "D minor";
export { tempo, key };`,
      compilerError: `index.ts(1,14): error TS2323: Cannot redeclare exported variable 'tempo'.
index.ts(3,10): error TS2323: Cannot redeclare exported variable 'tempo'.
index.ts(3,10): error TS2484: Export declaration conflicts with exported declaration of 'tempo'.`,
      code: `// file: score.ts
const tempo = 96;
const key = "D minor";
const rehearsalNotes = ["oboe enters late"];

function describeScore(): string {
  return \`\${key} at \${tempo} bpm, \${rehearsalNotes.length} private note\`;
}

export { key, describeScore };
// file: index.ts
import { key, describeScore } from "./score.js";

console.log(key);
console.log(describeScore());`,
      compilerResult: `No errors.`,
      output: `D minor
D minor at 96 bpm, 1 private note`,
      note: `Pick one style per project. Jumping between inline exports and lists in the same file makes people miss exports when they review.`
    },
    {
      heading: `1.2 Exporting interfaces and type aliases`,
      level: `beginner`,
      paragraphs: [
        `Types are exported the same way as values. If a function takes a Membership, export the Membership type next to it, otherwise callers have to describe the shape again by hand or dig it out with helper types.`,
        `An exported type adds nothing to the output. That sounds like trivia until you look at the emitted file and find that a module full of interfaces is an empty module.`
      ],
      analogy: `A shop that sells picture frames should also tell you the size of the frame. The size is not a product, yet without it you cannot buy a fitting print elsewhere.`,
      wrongCode: `// file: gym.ts
interface Membership {
  holder: string;
  visitsLeft: number;
}
export function checkIn(member: Membership): number {
  return member.visitsLeft - 1;
}
// file: index.ts
import { checkIn, Membership } from "./gym.js";
const pass: Membership = { holder: "Rosa", visitsLeft: 8 };
console.log(checkIn(pass));`,
      compilerError: `index.ts(1,19): error TS2459: Module '"./gym.js"' declares 'Membership' locally, but it is not exported.`,
      code: `// file: gym.ts
export interface Membership {
  holder: string;
  visitsLeft: number;
}

export type Plan = "monthly" | "ten-visits";

export function checkIn(member: Membership): Membership {
  return { ...member, visitsLeft: member.visitsLeft - 1 };
}
// file: index.ts
import { checkIn, type Membership, type Plan } from "./gym.js";

const plan: Plan = "ten-visits";
const pass: Membership = { holder: "Rosa", visitsLeft: 8 };
console.log(plan, checkIn(pass));`,
      compilerResult: `No errors.`,
      output: `ten-visits { holder: 'Rosa', visitsLeft: 7 }`,
      note: `Export every type that appears in the signature of an exported function. Your callers will need it the first time they store an argument in a variable.`
    }
  ]
};
