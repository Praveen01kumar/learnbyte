import { TypeScriptExercise } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptExercise[] = [
  {
    title: `Component names to folder names`,
    task: `From the union "SearchBox" | "PriceTag" | "Footer" derive the folder names with a small first letter and write a function that returns the import path for a component, such as ./searchBox/index.js.`,
    hint: `Give the function a parameter C extends ComponentName and the return type ./ plus Uncapitalize<C> plus /index.js as a template literal type.`,
    solution: `type ComponentName = "SearchBox" | "PriceTag" | "Footer";

function importPath<C extends ComponentName>(name: C): \`./\${Uncapitalize<C>}/index.js\` {
  const folder = (name.charAt(0).toLowerCase() + name.slice(1)) as Uncapitalize<C>;
  return \`./\${folder}/index.js\`;
}

const path: "./searchBox/index.js" = importPath("SearchBox");
console.log(path);
console.log(importPath("Footer"));`,
    expectedOutput: `./searchBox/index.js
./footer/index.js`
  },
  {
    title: `Setters back to a patch type`,
    task: `Given an interface with setTitle(value: string), setPages(value: number) and save(), build a type PatchOf that contains title and pages as optional properties with the type of the argument. Write one valid patch and print it.`,
    hint: `Strip set in the as clause and infer the parameter type with (value: infer V) => void. Add a question mark behind the key bracket.`,
    solution: `interface Draft {
  setTitle(value: string): void;
  setPages(value: number): void;
  save(): void;
}

type PatchOf<T> = {
  [K in keyof T as K extends \`set\${infer Rest}\` ? Uncapitalize<Rest> : never]?:
    T[K] extends (value: infer Value) => void ? Value : never;
};

const patch: PatchOf<Draft> = { pages: 212 };
console.log(patch, patch.title ?? "title unchanged");`,
    expectedOutput: `{ pages: 212 } title unchanged`
  },
  {
    title: `Safe prefix stripping`,
    task: `Write a type StripHas that accepts names like hasLift and returns lift, but rejects hash and has. Add a function that does the same and returns undefined for rejected names.`,
    hint: `After matching has, compare the remainder with its own uncapitalised form.`,
    solution: `type StripHas<Name extends string> = Name extends \`has\${infer Rest}\`
  ? Rest extends Uncapitalize<Rest>
    ? undefined
    : Uncapitalize<Rest>
  : undefined;

function stripHas<N extends string>(name: N): StripHas<N> {
  const match = /^has([A-Z].*)$/.exec(name);
  const field = match ? match[1].charAt(0).toLowerCase() + match[1].slice(1) : undefined;
  return field as StripHas<N>;
}

const lift: "lift" = stripHas("hasLift");
const hash: undefined = stripHas("hash");
const bare: undefined = stripHas("has");
console.log(lift, hash, bare);`,
    expectedOutput: `lift undefined undefined`
  },
  {
    title: `Group methods by what they act on`,
    task: `For the names "openDoor", "closeDoor", "openWindow" and "lockSafe", produce a type that maps each object (door, window, safe) to the union of verbs that apply to it. Print a table that satisfies the type.`,
    hint: `Use a mapped type over the names, with the subject as the key in the as clause and the verb as the value. Equal keys merge into a union. To get the verb, match a second time with the known subject at the end.`,
    solution: `type Verb = "open" | "close" | "lock";
type MethodName = "openDoor" | "closeDoor" | "openWindow" | "lockSafe";

type VerbsBySubject = {
  [M in MethodName as M extends \`\${Verb}\${infer Subject}\` ? Uncapitalize<Subject> : never]:
    M extends \`\${Verb}\${infer Subject}\` ? (M extends \`\${infer V}\${Subject}\` ? V : never) : never;
};

const preferred: VerbsBySubject = { door: "close", window: "open", safe: "lock" };

for (const [subject, verb] of Object.entries(preferred)) {
  console.log(\`\${verb} the \${subject}\`);
}`,
    expectedOutput: `close the door
open the window
lock the safe`
  }
];
