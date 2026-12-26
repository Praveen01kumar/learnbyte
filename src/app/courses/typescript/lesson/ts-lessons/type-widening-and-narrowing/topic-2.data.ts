import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `2. Widening in objects, arrays and return values`,
  level: `intermediate`,
  paragraphs: [
    `Declaring an object with const freezes the variable, not its contents. You may still write aquarium.light = "off", so TypeScript treats every property as a changeable place and widens it. The same applies to array elements.`,
    `This is where most people meet widening for the first time. They build an options object, pass it to a function that wants "get" | "post", and get told that string does not fit. The value is right in front of them, and the compiler seems blind.`,
    `It is not blind. It gave the property the type that permits the changes JavaScript permits.`
  ],
  analogy: `You own the house with the number 7 on it for good. The furniture inside may be moved at any time, so the insurance describes it as "one sofa", not as "the grey sofa by the window".`,
  wrongCode: `interface PumpCommand {
  mode: "eco" | "boost";
  minutes: number;
}

function run(command: PumpCommand): string {
  return \`\${command.mode} for \${command.minutes} min\`;
}

const evening = { mode: "eco", minutes: 40 };
console.log(run(evening));`,
  compilerError: `index.ts(11,17): error TS2345: Argument of type '{ mode: string; minutes: number; }' is not assignable to parameter of type 'PumpCommand'.
  Types of property 'mode' are incompatible.
    Type 'string' is not assignable to type '"eco" | "boost"'.`,
  code: `interface PumpCommand {
  mode: "eco" | "boost";
  minutes: number;
}

function run(command: PumpCommand): string {
  return \`\${command.mode} for \${command.minutes} min\`;
}

const evening: PumpCommand = { mode: "eco", minutes: 40 };
console.log(run(evening));
console.log(run({ mode: "boost", minutes: 5 }));`,
  compilerResult: `No errors. In the second call the literal is checked directly against PumpCommand, so it never widens.`,
  output: `eco for 40 min
boost for 5 min`,
  note: `Annotate the object where it is created. as const and satisfies are alternatives with their own strengths, covered in the lesson on literal inference.`,
  mistakes: [
    `Repairing the call with as PumpCommand. It silences this error together with every real one in the object.`,
    `Expecting const to protect properties. It only stops you from pointing the variable at another object.`
  ],
  edgeCases: [
    `A place with a known expected type prevents widening. That is why an inline argument works and the same object in a variable does not.`
  ],
  subsections: [
    {
      heading: `2.1 Arrays widen their elements`,
      level: `intermediate`,
      paragraphs: [
        `A const array of two words is a string[], since push accepts any word later. A union of the original words would refuse perfectly normal use.`,
        `If the list is meant to be fixed, say so with an annotation. The readonly form fits a list of allowed values, and the compiler will then guard its elements too.`
      ],
      analogy: `A shopping list starts with "bread, salt". Nobody concludes that you may only ever buy bread and salt.`,
      wrongCode: `type Spice = "cumin" | "mace" | "sumac";

const favourites = ["cumin", "sumac"];
const best: Spice = favourites[0];`,
      compilerError: `index.ts(4,7): error TS2322: Type 'string' is not assignable to type 'Spice'.`,
      code: `type Spice = "cumin" | "mace" | "sumac";

const favourites: readonly Spice[] = ["cumin", "sumac"];

function isFavourite(spice: Spice): boolean {
  return favourites.includes(spice);
}

console.log(isFavourite("sumac"), isFavourite("mace"));`,
      compilerResult: `No errors.`,
      output: `true false`,
      note: `Hover over an array variable before you blame the function you pass it to. string[] in the tooltip answers the question at once.`
    },
    {
      heading: `2.2 What a function returns`,
      level: `intermediate`,
      paragraphs: [
        `Without a return annotation the compiler collects all returned expressions. One single literal is widened, so a function that always returns "idle" has the return type string. As soon as there are different literals, the union is kept.`,
        `That leads to a strange effect. You simplify a function by deleting a branch, and code far away stops compiling because the return type jumped from a union to string. A return annotation prevents it.`
      ],
      analogy: `Ask someone who gives "yes" and "no" as answers and you know the options. Ask someone who has only ever said "yes" and you cannot tell whether that is a rule or a coincidence.`,
      wrongCode: `function washerState() {
  return "idle";
}

const shown: "idle" | "spinning" = washerState();`,
      compilerError: `index.ts(5,7): error TS2322: Type 'string' is not assignable to type '"idle" | "spinning"'.`,
      code: `function dryerState(minutesLeft: number) {
  return minutesLeft > 0 ? "tumbling" : "done";
}

const shown: "tumbling" | "done" = dryerState(12);

function kettleState(): "cold" | "boiling" {
  return "cold";
}

const kettle: "cold" | "boiling" = kettleState();
console.log(shown, kettle);`,
      compilerResult: `No errors.`,
      output: `tumbling cold`,
      note: `Exported functions deserve a written return type. The inferred one is a by-product of the body, and callers should not depend on by-products.`
    }
  ]
};
