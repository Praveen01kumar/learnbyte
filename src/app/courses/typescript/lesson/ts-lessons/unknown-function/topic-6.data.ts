import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `6. Calling a function you know nothing about`,
  level: `advanced`,
  paragraphs: [
    `One case is left: the unknown value is itself a function. A plugin exports a hook, a config file contains a callback, a module was loaded dynamically. After typeof value === "function" TypeScript gives you the type Function.`,
    `That type is weaker than it looks. You may call it with any arguments, and the result is any. The test tells you that a call is possible, but nothing about parameters or results, and JavaScript offers no way to find out.`,
    `So treat it as a boundary. Call it, put the result into an unknown variable, and check that like any other foreign data.`
  ],
  analogy: `A machine without a label has a start button. You may press it. What comes out, you catch in a bucket and not in your hand.`,
  wrongCode: `function runHook(hook: unknown): number {
  return hook(3);
}`,
  compilerError: `index.ts(2,10): error TS18046: 'hook' is of type 'unknown'.`,
  code: `function runHook(hook: unknown, stock: number): number {
  if (typeof hook !== "function") return stock;
  const result: unknown = hook(stock);
  if (typeof result !== "number" || Number.isNaN(result)) {
    throw new TypeError(\`Hook returned \${typeof result}, expected number\`);
  }
  return result;
}

console.log(runHook((stock: number) => stock * 2, 21));
console.log(runHook("not a function", 21));
try {
  runHook(() => "plenty", 21);
} catch (error) {
  console.log(error instanceof Error ? error.message : "failed");
}`,
  compilerResult: `No errors.`,
  output: `42
21
Hook returned string, expected number`,
  note: `The annotation : unknown on result is the important part. Without it the variable is any, and all later checks are voluntary.`,
  mistakes: [
    `Asserting the function to a precise type directly after the typeof test. The parameters and the result are still guesses.`,
    `Using Function as a parameter type in your own API. Write the signature you intend to call.`
  ],
  edgeCases: [
    `Classes also pass typeof value === "function", and calling one without new throws a TypeError. Wrap foreign calls in try if you cannot rule that out.`
  ],
  subsections: [
    {
      heading: `6.1 Checking a plugin before use`,
      level: `advanced`,
      paragraphs: [
        `A plugin is an object with some properties and at least one function. Check the shape once when registering it, and wrap the foreign function in one of yours with an exact signature. The rest of the application sees only the wrapped version.`,
        `The wrapper is also the right place for a fallback if the plugin throws. A broken add-on should not take down the program.`
      ],
      analogy: `A guest musician may join the orchestra after an audition. In the concert the conductor deals with "second violin", not with the stranger from this morning.`,
      code: `interface Filter {
  name: string;
  apply(text: string): string;
}

function toFilter(plugin: unknown): Filter | undefined {
  if (typeof plugin !== "object" || plugin === null) return undefined;
  if (!("name" in plugin) || typeof plugin.name !== "string") return undefined;
  if (!("apply" in plugin) || typeof plugin.apply !== "function") return undefined;
  const { name, apply } = plugin;
  return {
    name,
    apply(text) {
      try {
        const result: unknown = apply(text);
        return typeof result === "string" ? result : text;
      } catch {
        return text;
      }
    },
  };
}

const loaded: unknown[] = [
  { name: "trim", apply: (text: string) => text.trim() },
  { name: "broken", apply: () => { throw new Error("oops"); } },
  { name: "useless" },
];
const filters = loaded.flatMap((plugin) => toFilter(plugin) ?? []);
console.log(filters.map((filter) => filter.name));
console.log(filters.reduce((text, filter) => filter.apply(text), "  fog at sea  "));`,
      compilerResult: `No errors.`,
      output: `[ 'trim', 'broken' ]
fog at sea`,
      note: `Taking apply out of its object loses this. If plugins may be class instances, call it with apply.call(plugin, text).`
    },
    {
      heading: `6.2 Running a task without knowing its result`,
      level: `intermediate`,
      paragraphs: [
        `Sometimes you start functions whose results do not interest you: tasks at shutdown, tests, listeners. Their type is () => unknown. Every function without required parameters fits, whether it returns a number, a promise or nothing.`,
        `Compare this with () => void. It accepts the same functions, but void tells the reader to ignore the result, while unknown says that there may be something in it and that you might look, for example to see whether it is a promise.`
      ],
      analogy: `"Tell me when you are done" is a different instruction from "bring me what you find". With the first one, a note on the desk is as good as a nod.`,
      wrongCode: `function lengthOf(task: () => unknown): number {
  return task().length;
}`,
      compilerError: `index.ts(2,10): error TS2571: Object is of type 'unknown'.`,
      code: `async function runAll(tasks: Record<string, () => unknown>): Promise<string[]> {
  const report: string[] = [];
  for (const [name, task] of Object.entries(tasks)) {
    const result = task();
    if (result instanceof Promise) {
      const settled: unknown = await result;
      report.push(\`\${name}: async \${String(settled)}\`);
    } else {
      report.push(\`\${name}: \${typeof result}\`);
    }
  }
  return report;
}

const report = await runAll({
  closeWindows: () => {},
  countLamps: () => 14,
  saveLog: async () => "saved",
});
console.log(report.join("\\n"));`,
      compilerResult: `No errors.`,
      output: `closeWindows: undefined
countLamps: number
saveLog: async saved`,
      note: `await result alone would give any here, because instanceof Promise narrows to Promise<any>. The annotation on settled closes that hole.`
    }
  ]
};
