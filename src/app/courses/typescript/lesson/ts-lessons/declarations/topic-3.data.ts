import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `3. Return types: written or inferred`,
  level: `beginner`,
  paragraphs: [
    `Leave the return type out and TypeScript collects the types of all return statements and joins them. That works well, and for small functions it is all you need. The result can still surprise you: what you get is what the body does today, not what you meant.`,
    `Write the type and the direction reverses. The annotation is now the goal, and each return statement is tested against it. A typo in a property, a forgotten branch, a string where a number belongs: all of it shows up in the function you are editing.`,
    `A sensible rule for teams is to annotate everything that is exported and anything with more than one return. Leave the rest to inference.`
  ],
  analogy: `You can bake and see what comes out, or decide on a birthday cake first and notice early that the eggs are missing.`,
  wrongCode: `interface Berth {
  number: number;
  lengthM: number;
}

function assignBerth(boatLengthM: number): Berth {
  return { number: 4, lenghtM: Math.ceil(boatLengthM) + 1 };
}`,
  compilerError: `index.ts(7,23): error TS2322: Type '{ number: number; lenghtM: number; }' is not assignable to type 'Berth'.
  Object literal may only specify known properties, but 'lenghtM' does not exist in type 'Berth'. Did you mean to write 'lengthM'?`,
  code: `interface Berth {
  number: number;
  lengthM: number;
}

function assignBerth(boatLengthM: number): Berth {
  const lengthM = Math.ceil(boatLengthM) + 1;
  return { number: lengthM > 10 ? 21 : 4, lengthM };
}

for (const boat of [7.4, 11.2]) {
  const berth = assignBerth(boat);
  console.log(\`\${boat} m -> berth \${berth.number}, \${berth.lengthM} m\`);
}`,
  compilerResult: `No errors.`,
  output: `7.4 m -> berth 4, 9 m
11.2 m -> berth 21, 13 m`,
  note: `Without the annotation, the misspelled property would have been accepted inside the function and reported wherever somebody reads lengthM.`,
  mistakes: [
    `Annotating a return type as any to stop an error. All callers now work without checks.`,
    `Annotating a wider type than you return, such as string for a function that returns "low" or "high". The callers lose the information.`
  ],
  edgeCases: [
    `A function without any return statement is inferred as void. The value you get at runtime is undefined, and TypeScript stops you from using it as anything else.`
  ],
  subsections: [
    {
      heading: `3.1 Recursive functions need the annotation`,
      level: `intermediate`,
      paragraphs: [
        `A recursive function calls itself in one of its return expressions. To infer the return type, the compiler would have to know the return type. It gives up and reports TS7023, even for something as plain as return n * factorial(n - 1).`,
        `The fix is one word. Write the return type, and the circle is broken, because the compiler can take the annotation for the inner call. Two functions that call each other have the same problem and the same cure.`
      ],
      analogy: `To write a dictionary entry for "recipe" you may use the word "recipe" only if the reader already knows what it means.`,
      wrongCode: `interface Folder {
  name: string;
  children: Folder[];
}

function depth(folder: Folder) {
  if (folder.children.length === 0) return 1;
  return 1 + Math.max(...folder.children.map((child) => depth(child)));
}`,
      compilerError: `index.ts(6,10): error TS7023: 'depth' implicitly has return type 'any' because it does not have a return type annotation and is referenced directly or indirectly in one of its return expressions.`,
      code: `interface Folder {
  name: string;
  children: Folder[];
}

function depth(folder: Folder): number {
  if (folder.children.length === 0) return 1;
  return 1 + Math.max(...folder.children.map((child) => depth(child)));
}

const archive: Folder = {
  name: "archive",
  children: [
    { name: "2029", children: [{ name: "invoices", children: [] }] },
    { name: "drafts", children: [] },
  ],
};

console.log("depth of archive:", depth(archive));
console.log("depth of drafts:", depth(archive.children[1]));`,
      compilerResult: `No errors.`,
      output: `depth of archive: 3
depth of drafts: 1`,
      note: `Types do not limit the recursion. A folder that contains itself would still overflow the stack, so guard against cycles when the data allows them.`
    },
    {
      heading: `3.2 Declarations for async and generator functions`,
      level: `intermediate`,
      paragraphs: [
        `Two modifiers change what a call gives back. async function returns a Promise of the result. function* returns a generator, an object that produces values one at a time. In both cases you write the return type as the caller sees it, so Promise<string> or Generator<number>.`,
        `Annotate an async function with a plain string and the compiler objects. There is no arrow version of a generator, so function* is one of the cases where the keyword function has no alternative besides a method.`
      ],
      analogy: `A bakery can hand you the loaf, or a ticket for a loaf at eleven, or a subscription that brings one roll each morning until you cancel.`,
      wrongCode: `async function loadMenu(day: string): string {
  return \`menu for \${day}\`;
}`,
      compilerError: `index.ts(1,39): error TS1064: The return type of an async function or method must be the global Promise<T> type. Did you mean to write 'Promise<string>'?`,
      code: `async function loadMenu(day: string): Promise<string> {
  return \`menu for \${day}\`;
}

function* tableNumbers(first: number, last: number): Generator<number> {
  for (let table = first; table <= last; table++) {
    if (table !== 13) yield table;
  }
}

console.log(await loadMenu("Friday"));
console.log([...tableNumbers(11, 15)].join(" "));`,
      compilerResult: `No errors.`,
      output: `menu for Friday
11 12 14 15`,
      note: `A generator does nothing until somebody asks for the first value. If the function starts with a check that throws, the error appears at the first step and not at the call.`
    }
  ]
};
