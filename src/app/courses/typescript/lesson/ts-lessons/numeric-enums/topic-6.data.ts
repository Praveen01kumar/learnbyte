import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `6. Weighing numeric enums against the rest`,
  level: `advanced`,
  paragraphs: [
    `A numeric enum buys you order, compact storage and flags. It costs readability in logs and leaves the door open for arbitrary number values. When none of the three benefits applies, a string enum or a union of literals is the calmer choice.`,
    `There is one structural cost as well. Every numeric member writes two properties into the enum object, name to value and value to name. For normal sizes this does not matter. For a generated enum with thousands of entries it doubles the object, and const enum or a plain constant per value is worth considering.`
  ],
  analogy: `A binder with numbered tabs is quick to sort and quick to file. If nobody ever sorts it, names on the tabs would have served everyone better.`,
  code: `const enum Opcode {
  Push = 1,
  Add = 2,
}

function run(program: number[]): number {
  const stack: number[] = [];
  for (let at = 0; at < program.length; at++) {
    if (program[at] === Opcode.Push) stack.push(program[++at]);
    else if (program[at] === Opcode.Add) stack.push((stack.pop() ?? 0) + (stack.pop() ?? 0));
  }
  return stack[0];
}

console.log(run([Opcode.Push, 30, Opcode.Push, 12, Opcode.Add]));`,
  compilerResult: `No errors.`,
  emittedJs: `function run(program) {
    const stack = [];
    for (let at = 0; at < program.length; at++) {
        if (program[at] === 1 /* Opcode.Push */)
            stack.push(program[++at]);
        else if (program[at] === 2 /* Opcode.Add */)
            stack.push((stack.pop() ?? 0) + (stack.pop() ?? 0));
    }
    return stack[0];
}
console.log(run([1 /* Opcode.Push */, 30, 1 /* Opcode.Push */, 12, 2 /* Opcode.Add */]));`,
  output: `42`,
  note: `The emitted code compares with plain 1 and 2. The enum has left only comments behind.`,
  mistakes: [
    `Choosing numbers "for performance". Comparing two short strings is not what makes an application slow.`,
    `Exposing a numeric enum in a JSON API. The person reading { "status": 4 } has to find your source code first.`
  ],
  edgeCases: [
    `In declaration files, const enum members of a dependency are inlined at compile time. If the dependency changes a number, your compiled code keeps the old one until you rebuild.`
  ],
  subsections: [
    {
      heading: `6.1 A Set instead of flags`,
      level: `advanced`,
      paragraphs: [
        `Flags are compact and fast to compare, but they ask the reader to know bit operators. A Set of string literals expresses the same idea with has, add and delete, and it prints itself in a readable way.`,
        `Pick flags when the format demands a single number, or when you handle a very large amount of them. For a settings page with four checkboxes, take the Set.`
      ],
      analogy: `You can note who came to dinner as a pattern of dots known only to you. Or you write down the names.`,
      wrongCode: `type Topping = "olives" | "capers" | "chili";

const chosen = new Set<Topping>(["olives"]);
chosen.add("anchovies");`,
      compilerError: `index.ts(4,12): error TS2345: Argument of type '"anchovies"' is not assignable to parameter of type 'Topping'.`,
      code: `type Topping = "olives" | "capers" | "chili";

const chosen = new Set<Topping>(["olives", "chili"]);
chosen.delete("chili");
chosen.add("capers");

console.log(chosen.has("capers"), chosen.has("chili"));
console.log([...chosen].join(", "));`,
      compilerResult: `No errors.`,
      output: `true false
olives, capers`,
      note: `Sets keep insertion order, so the output is stable. Compare two Sets by content yourself, === only compares identity.`
    },
    {
      heading: `6.2 Translating to text at the border`,
      level: `advanced`,
      paragraphs: [
        `You do not have to choose one representation for everything. A common arrangement keeps the numeric enum inside, where order matters, and maps it to a string when data leaves the program.`,
        `A Record in each direction is enough, or one Record and a search. Being explicit has a second benefit: renaming a member in code no longer changes what your API sends.`
      ],
      analogy: `Kitchens work with table numbers, guests with names. The waiter translates, and neither side has to learn the other system.`,
      wrongCode: `enum Priority {
  Later = 1,
  Soon = 2,
  Now = 3,
}

const wireName: Record<Priority, string> = {
  [Priority.Later]: "later",
  [Priority.Now]: "now",
};`,
      compilerError: `index.ts(7,7): error TS2741: Property '[Priority.Soon]' is missing in type '{ 1: string; 3: string; }' but required in type 'Record<Priority, string>'.`,
      code: `enum Priority {
  Later = 1,
  Soon = 2,
  Now = 3,
}

const wireName = {
  [Priority.Later]: "later",
  [Priority.Soon]: "soon",
  [Priority.Now]: "now",
} satisfies Record<Priority, string>;

const task = { title: "Water the ferns", priority: Priority.Soon };
console.log(JSON.stringify(task));
console.log(JSON.stringify({ ...task, priority: wireName[task.priority] }));`,
      compilerResult: `No errors.`,
      output: `{"title":"Water the ferns","priority":2}
{"title":"Water the ferns","priority":"soon"}`,
      note: `satisfies, available from TypeScript 4.9, checks that no member is missing.`
    }
  ]
};
