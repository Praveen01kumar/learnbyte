import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `1. Matching arguments with parameters`,
  level: `beginner`,
  paragraphs: [
    `Inference is a comparison of two types side by side: the parameter type with its blanks, and the type of the argument. The compiler walks through both structures at the same time. Wherever it meets a T on the parameter side, it writes down what stands in the same spot on the argument side. This is called a candidate for T.`,
    `For a parameter of type T that is trivial, the whole argument is the candidate. For T[] it is the element type, for Promise<T> the resolved type, for (value: T) => void the parameter of the function. The deeper the T, the more structure has to match before a candidate is found.`,
    `Afterwards the compiler substitutes the chosen type and checks all arguments again, in the usual way. This second step produces the errors you read. Inference itself never complains, it merely delivers a type.`
  ],
  analogy: `Lay a stencil over a printed form and look through the holes. What you see in the hole marked "name" is the name. If the form has a different layout, you see something odd in the hole, or nothing.`,
  wrongCode: `function onlyResults<Row>(reply: { page: number; results: Row[] }): Row[] {
  return reply.results;
}

const hives = onlyResults({ page: 1, results: [{ hive: "Linden", frames: 10 }] });
console.log(hives[0].queen);`,
  compilerError: `index.ts(6,22): error TS2339: Property 'queen' does not exist on type '{ hive: string; frames: number; }'.`,
  code: `function onlyResults<Row>(reply: { page: number; results: Row[] }): Row[] {
  return reply.results;
}

const hives = onlyResults({
  page: 1,
  results: [{ hive: "Linden", frames: 10 }, { hive: "Meadow", frames: 8 }],
});

console.log(hives.map((entry) => entry.hive).join(", "));
console.log(hives.reduce((sum, entry) => sum + entry.frames, 0));`,
  compilerResult: `No errors. Row was found two levels deep, as the element type of the property results.`,
  output: `Linden, Meadow
18`,
  note: `Hover over the function name in the call, not in the declaration. Your editor shows the signature with the inferred types filled in.`,
  mistakes: [
    `Assuming that the body of the function influences inference. Only the signature and the arguments of the call count.`,
    `Reading the error first and the inferred type never. The error is a consequence, the inferred T is the cause.`
  ],
  edgeCases: [
    `Each call is inferred on its own. What T was in the line above has no effect.`
  ],
  subsections: [
    {
      heading: `1.1 Places where a T can be found`,
      level: `beginner`,
      paragraphs: [
        `Object types, arrays, tuples, functions, promises, maps and index signatures can all be looked through. For Record<string, Value> the compiler gathers the types of all properties. If they differ, you get a union.`,
        `Unions in the parameter are matched too. For Value | null and an argument of type number | null, the null on both sides cancels out and number remains for Value. That is how helpers get rid of missing values without any cast.`
      ],
      analogy: `A customs officer opens the suitcase, then the washbag, then the box in the washbag. The question remains the same throughout: is this what I am looking for?`,
      wrongCode: `function required<Value>(value: Value | null | undefined, name: string): Value {
  if (value === null || value === undefined) throw new Error(\`\${name} is missing\`);
  return value;
}

const yields = new Map([["Linden", 18.5]]);
required(yields.get("Linden"), "Linden").toUpperCase();`,
      compilerError: `index.ts(7,42): error TS2339: Property 'toUpperCase' does not exist on type 'number'.`,
      code: `function required<Value>(value: Value | null | undefined, name: string): Value {
  if (value === null || value === undefined) throw new Error(\`\${name} is missing\`);
  return value;
}

function highest<Name extends string>(table: Record<Name, number>): number {
  return Math.max(...Object.values<number>(table));
}

const yields = new Map([["Linden", 18.5]]);
console.log(required(yields.get("Linden"), "Linden").toFixed(2));
console.log(highest({ spring: 7, summer: 21 }));`,
      compilerResult: `No errors.`,
      output: `18.50
21`,
      note: `required is typed so well because the union contains the parts to be removed. With value: Value the undefined would have become part of Value.`
    },
    {
      heading: `1.2 When there is no evidence`,
      level: `intermediate`,
      paragraphs: [
        `If no argument mentions the type parameter, there are no candidates. Then the constraint is used if there is one, a default takes precedence over that, and otherwise the result is unknown. An empty array is a special case: its elements have type never, so T becomes never.`,
        `unknown and never are therefore the two typical signs that the compiler had nothing to go on. Give it something: a typed variable, an argument that carries the type, or the type argument in the call.`
      ],
      analogy: `A detective without a single clue does not make up a culprit. She writes "unknown" in the file, and it stays there until somebody brings evidence.`,
      wrongCode: `function emptyShelf<Jar>(): Jar[] {
  return [];
}

const honey = emptyShelf();
honey.push("acacia");
console.log(honey[0].length);`,
      compilerError: `index.ts(7,13): error TS2571: Object is of type 'unknown'.`,
      code: `function emptyShelf<Jar>(): Jar[] {
  return [];
}

const honey: string[] = emptyShelf();
honey.push("acacia");

const weights = emptyShelf<number>();
weights.push(500, 250);

console.log(honey[0].length);
console.log(weights[0] - weights[1]);`,
      compilerResult: `No errors.`,
      output: `6
250`,
      note: `push("acacia") is accepted in the first version, since unknown[] takes everything. The trouble starts on reading, one line further down.`
    }
  ]
};
