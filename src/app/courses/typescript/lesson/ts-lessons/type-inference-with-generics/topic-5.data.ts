import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `5. Keeping an argument out of inference`,
  level: `advanced`,
  paragraphs: [
    `Sometimes a parameter should be checked against T but must not help to determine it. Take a list of allowed values and a default from that list. Both mention T, so both supply candidates. A mistyped default simply becomes another member of the union, and the error you wanted disappears.`,
    `TypeScript 5.4 introduced the intrinsic NoInfer<T> for this (course only, not usable in this site's code). In older versions you use the fact that some positions count as evidence of lower rank or none at all. The intersection T & {} is the shortest variant: the compiler prefers candidates from a bare T, and the check afterwards uses the full type.`,
    `Which position gets protected is your decision as author. Ask which argument is the source of truth and which one has to follow.`
  ],
  analogy: `In a vote on the restaurant, the guest from out of town may say whether he likes the choice. He is not on the list of those who propose one.`,
  wrongCode: `function choice<Option extends string>(options: Option[], initial: Option & {}): Option {
  return options.includes(initial) ? initial : options[0];
}

choice(["list", "grid", "map"], "gird");`,
  compilerError: `index.ts(5,33): error TS2345: Argument of type '"gird"' is not assignable to parameter of type '"list" | "grid" | "map"'.`,
  code: `function looseChoice<Option extends string>(options: Option[], initial: Option): string {
  return \`\${options.includes(initial) ? "found" : "not found"}: \${initial}\`;
}

function choice<Option extends string>(options: Option[], initial: Option & {}): string {
  return \`\${options.includes(initial) ? "found" : "not found"}: \${initial}\`;
}

console.log(looseChoice(["list", "grid", "map"], "gird"));
console.log(choice(["list", "grid", "map"], "grid"));`,
  compilerResult: `No errors. looseChoice accepted the typo: Option became the union of all four strings.`,
  output: `not found: gird
found: grid`,
  note: `Test such signatures with a call that has to fail. A missing error is easy to overlook.`,
  mistakes: [
    `Relying on both arguments sharing T. That alone does not force the second to be one of the first.`,
    `Blocking every position. Then there is no candidate left and T falls back to its constraint.`
  ],
  edgeCases: [
    `The protection works per position. The same T can be open in one parameter and closed in another.`
  ],
  subsections: [
    {
      heading: `5.1 A second parameter with a bound`,
      level: `advanced`,
      paragraphs: [
        `The most widely understood alternative needs no trick. Introduce another type parameter that is bounded by the first: Initial extends Option. The options alone determine Option, the initial value determines Initial, and the constraint compares the two.`,
        `As a benefit, you learn the exact type of the second argument and can use it in the return type. The price is one more name in the signature.`
      ],
      analogy: `The landlord decides which rooms there are. The tenant chooses one of them. If he asks for the tower room, the answer is that there is no tower.`,
      wrongCode: `function tabs<Name extends string, Active extends Name>(names: Name[], active: Active) {
  return { names, active };
}

tabs(["orders", "returns"], "refunds");`,
      compilerError: `index.ts(5,29): error TS2345: Argument of type '"refunds"' is not assignable to parameter of type '"orders" | "returns"'.`,
      code: `function tabs<Name extends string, Active extends Name>(names: Name[], active: Active) {
  return { names, active, others: names.filter((name) => name !== active) };
}

const view = tabs(["orders", "returns", "stock"], "returns");
const exact: "returns" = view.active;

console.log(exact, view.others);`,
      compilerResult: `No errors.`,
      output: `returns [ 'orders', 'stock' ]`,
      note: `Use this form if a colleague who does not know the T & {} trick has to maintain the code.`
    },
    {
      heading: `5.2 A conditional type as a shield`,
      level: `advanced`,
      paragraphs: [
        `Many libraries wrote a deferred conditional type for the same purpose. While T is unknown, the compiler cannot resolve it and therefore finds no candidate in it. After T is settled, it collapses to T.`,
        `You will come across it under names like NoInfer in older code bases. If you define it yourself, choose another name than the later built-in, to avoid confusion after an upgrade.`
      ],
      analogy: `A sealed envelope with the instruction "open after the election" cannot influence the result, even if it is lying on the table in plain view.`,
      wrongCode: `type Settled<T> = [T][T extends unknown ? 0 : never];

function lookup<Key extends string>(table: Record<Key, number>, key: Settled<Key>): number {
  return table[key];
}

lookup({ small: 250, large: 500 }, "medium");`,
      compilerError: `index.ts(7,36): error TS2345: Argument of type '"medium"' is not assignable to parameter of type '"small" | "large"'.`,
      code: `type Settled<T> = [T][T extends unknown ? 0 : never];

function lookup<Key extends string>(table: Record<Key, number>, key: Settled<Key>): number {
  return table[key];
}

const grams = { small: 250, large: 500 };
console.log(lookup(grams, "large") - lookup(grams, "small"));`,
      compilerResult: `No errors.`,
      output: `250`,
      note: `Read the type as "element 0 of the tuple [T]". The condition is always true, it just delays the evaluation.`
    }
  ]
};
