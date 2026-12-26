import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `4. Const type parameters`,
  level: `advanced`,
  paragraphs: [
    `Since TypeScript 5.0 a type parameter can carry the word const: function define<const T>(value: T). A literal in the call is then inferred as if the caller had written as const. Names, values, order and length are kept, with readonly on every level.`,
    `For configuration helpers this is a real relief. The caller writes a normal object, and the function receives its exact type. Forgetting as const is no longer possible.`,
    `The modifier only affects inference. It does not make the parameter unchangeable within the function, and it does not reject arguments that are less precise. If somebody passes a variable of type string[], T is string[].`
  ],
  analogy: `A good photographer sets the camera to the highest resolution before the guests arrive. Nobody has to ask for it, and a blurred old print that someone brings along does not get any sharper.`,
  wrongCode: `function defineStages<T extends { id: string }>(stages: T[]): T[] {
  return stages;
}

const stages = defineStages([{ id: "barn" }, { id: "meadow" }]);
type StageId = (typeof stages)[number]["id"];
const opening: Record<StageId, string> = { barn: "18:00", meadow: "20:00" };
const wrongKey: "barn" | "meadow" = stages[0].id;`,
  compilerError: `index.ts(8,7): error TS2322: Type 'string' is not assignable to type '"barn" | "meadow"'.`,
  code: `function defineStages<const T extends readonly { id: string }[]>(stages: T): T {
  return stages;
}

const stages = defineStages([{ id: "barn" }, { id: "meadow" }]);
type StageId = (typeof stages)[number]["id"];
const opening: Record<StageId, string> = { barn: "18:00", meadow: "20:00" };

const first: "barn" = stages[0].id;
console.log(first, opening[first]);
console.log(stages.map((stage) => stage.id).join(", "));`,
  compilerResult: `No errors.`,
  output: `barn 18:00
barn, meadow`,
  note: `In the wrong version StageId is string. The Record is accepted without a word, and only the last line shows that the names are lost.`,
  mistakes: [
    `Adding const to all type parameters. Callers then get long readonly types where string would have been fine.`,
    `Assuming that const checks something. It influences inference, nothing else.`
  ],
  edgeCases: [
    `Standard build tools need a parser that knows the syntax. An older transpiler reports a syntax error at the word const.`
  ],
  subsections: [
    {
      heading: `4.1 The constraint has to allow readonly`,
      level: `advanced`,
      paragraphs: [
        `There is a trap in this feature that gives no error. A const type parameter infers a readonly tuple. If the constraint asks for a changeable array, string[], the readonly tuple does not fit, and the compiler falls back to the ordinary inference. You get string[], and the word const has no effect.`,
        `Write the constraint as readonly string[]. Changeable arrays are accepted by it as well, so you lose nothing.`
      ],
      analogy: `You order a picture frame that must be easy to open, and complain that it does not seal the picture. The shop took the second wish as less important and said nothing.`,
      wrongCode: `function defineSteps<const T extends string[]>(steps: T): T {
  return steps;
}

const steps = defineSteps(["weigh", "knead", "bake"]);
const second: "knead" = steps[1];`,
      compilerError: `index.ts(6,7): error TS2322: Type 'string' is not assignable to type '"knead"'.`,
      code: `function defineSteps<const T extends readonly string[]>(steps: T): T {
  return steps;
}

const steps = defineSteps(["weigh", "knead", "bake"]);
const second: "knead" = steps[1];
const howMany: 3 = steps.length;

console.log(second, howMany);`,
      compilerResult: `No errors.`,
      output: `knead 3`,
      note: `Whenever a const type parameter seems to do nothing, check the constraint for a missing readonly first.`
    },
    {
      heading: `4.2 Variables passed from outside`,
      level: `advanced`,
      paragraphs: [
        `The precise type can only be derived from a literal that stands in the call itself. Put it into a variable first, and it has been widened before the function sees it. This is the same rule as for contextual typing: the call has no influence on earlier declarations.`,
        `If a variable is needed, it gets the as const. The two mechanisms work well together, since the type of the variable is then already as precise as the parameter wants it.`
      ],
      analogy: `An interpreter can translate every nuance he hears. If you give him a summary by someone else, the nuances are gone, however good he is.`,
      wrongCode: `function rotate<const T extends readonly string[]>(crew: T): T[number] {
  return crew[crew.length - 1];
}

const names = ["Runa", "Teo"];
const next: "Runa" | "Teo" = rotate(names);`,
      compilerError: `index.ts(6,7): error TS2322: Type 'string' is not assignable to type '"Runa" | "Teo"'.`,
      code: `function rotate<const T extends readonly string[]>(crew: T): T[number] {
  return crew[crew.length - 1];
}

const names = ["Runa", "Teo"] as const;
const next: "Runa" | "Teo" = rotate(names);
const direct: "Bo" | "Siri" = rotate(["Bo", "Siri"]);

console.log(next, direct);`,
      compilerResult: `No errors.`,
      output: `Teo Siri`,
      note: `Data that is read at run time never has literal types. For it you need a check, not a better inference.`
    }
  ]
};
