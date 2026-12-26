import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `6. How the definitions work, and writing your own`,
  level: `advanced`,
  paragraphs: [
    `Parameters, InstanceType and ThisParameterType are conditional types with an infer in the interesting place. Parameters asks "is this a function with some argument list P?" and returns P. InstanceType asks the same about something you can call with new and returns the result. NonNullable is the odd one with its plain intersection.`,
    `Knowing this, you can write the variant that is missing. A FirstArgument type, a LastArgument type, or a version that returns something else for functions without parameters: all of them are one or two lines, and you do not have to fight with index positions.`,
    `Put the constraint on the type parameter only if a non-function should be an error. The library does that. Without a constraint you can choose a result for the mismatch, which is what you want when mapping over an object that contains both functions and data.`
  ],
  analogy: `Once you have watched a locksmith open the display lock, you are not a locksmith, but you can fix your own garden gate.`,
  wrongCode: `type LastArgument<F extends (...args: never[]) => unknown> =
  Parameters<F> extends [...unknown[], infer Last] ? Last : never;

declare function engrave(text: string, depth: number, font: "serif" | "sans"): void;

const font: LastArgument<typeof engrave> = "gothic";`,
  compilerError: `index.ts(6,7): error TS2322: Type '"gothic"' is not assignable to type '"serif" | "sans"'.`,
  code: `type LastArgument<F extends (...args: never[]) => unknown> =
  Parameters<F> extends [...unknown[], infer Last] ? Last : never;
type MethodArguments<T> = {
  [Name in keyof T]: T[Name] extends (...args: infer Args) => unknown ? Args : "not a method";
};

function engrave(text: string, depth: number, font: "serif" | "sans"): string {
  return \`\${text}/\${depth}/\${font}\`;
}

const workshop = { engrave, owner: "Pilar" };
const overview: MethodArguments<typeof workshop> = { engrave: ["Finn", 2, "sans"], owner: "not a method" };
const font: LastArgument<typeof engrave> = "serif";

console.log(engrave("Finn", 2, font), overview.engrave.length, overview.owner);`,
  compilerResult: `No errors.`,
  output: `Finn/2/serif 3 not a method`,
  note: `LastArgument returns never if the last parameter is optional, because an optional element does not match a required one. Test your helpers with such a case before others rely on them.`,
  mistakes: [
    `Rebuilding Parameters under a new name in every project. Use the library version and write only what it does not offer.`,
    `Forgetting the special inputs. any, never and unions behave differently from what the simple example suggests.`
  ],
  edgeCases: [
    `These types are resolved once per distinct input and then cached. They are cheap. Slow builds come from recursion and from large unions.`
  ],
  subsections: [
    {
      heading: `6.1 Unusual inputs and what comes out`,
      level: `advanced`,
      paragraphs: [
        `The broad type Function is refused, because it has no call signature that could be read. A union of functions gives a union of tuples, since the conditional type handles each member separately. That is correct, but it also means that you cannot spread such a tuple into the union of functions: the compiler does not know which pair belongs together.`,
        `In the version this site uses, 5.0, there is one more trap. A function with a readonly rest parameter gives never. The infer in the library version stands for a mutable array, so the pattern does not match. Writing the infer with a readonly constraint solves it.`
      ],
      analogy: `A coin sorter works for years with euro coins. Then somebody puts in a foreign coin, and it does not stop and complain, the coin simply falls through to the return slot.`,
      wrongCode: `function announce(...stops: readonly string[]): string {
  return stops.join(", ");
}

type StopArgs = Parameters<typeof announce>;
const line4: StopArgs = ["Quay", "Mill"];`,
      compilerError: `index.ts(6,7): error TS2322: Type 'string[]' is not assignable to type 'never'.`,
      code: `type AnyParameters<F> = F extends (...args: infer Args extends readonly unknown[]) => unknown ? Args : never;

function announce(...stops: readonly string[]): string {
  return stops.join(", ");
}

const line4: AnyParameters<typeof announce> = ["Quay", "Mill"];
console.log(announce(...line4));

type Signal = ((lamp: "red" | "green") => void) | ((sound: "horn", seconds: number) => void);
const signals: Parameters<Signal>[] = [["green"], ["horn", 3]];
console.log(signals.map((args) => args.length));`,
      compilerResult: `No errors.`,
      output: `Quay, Mill
[ 1, 2 ]`,
      note: `never as a result is easy to overlook, because the alias itself produces no error. If an assignment complains about never, hover over the helper first.`
    },
    {
      heading: `6.2 Keeping an argument out of the inference`,
      level: `advanced`,
      paragraphs: [
        `Sometimes a type parameter occurs in two parameters, and the second should only be checked. A list of options and a default is the classic example. TypeScript collects candidates from both places, so a wrong default is not reported, it simply becomes part of the union.`,
        `TypeScript 5.4 has a built-in type for this, NoInfer<T>. It is course only and not usable in this site's code, because Angular 16 stops before 5.2. With 5.0 you give the default its own type parameter that extends the first one. The list then decides alone, and the default has to be one of its members.`
      ],
      analogy: `The choir decides on a key, and the pianist follows. If you let the pianist vote too, you end up in a key nobody can sing.`,
      wrongCode: `function dropdown<Option extends string, Initial extends Option>(options: Option[], initial: Initial): string {
  return options.map((option) => (option === initial ? \`[\${option}]\` : option)).join(" ");
}

dropdown(["matte", "glossy"], "mate");`,
      compilerError: `index.ts(5,31): error TS2345: Argument of type '"mate"' is not assignable to parameter of type '"matte" | "glossy"'.`,
      code: `function tooRelaxed<Option extends string>(options: Option[], initial: Option): string {
  return options.map((option) => (option === initial ? \`[\${option}]\` : option)).join(" ");
}

function dropdown<Option extends string, Initial extends Option>(options: Option[], initial: Initial): string {
  return tooRelaxed<Option>(options, initial);
}

console.log(tooRelaxed(["matte", "glossy"], "mate"));
console.log(dropdown(["matte", "glossy"], "matte"));`,
      compilerResult: `No errors. The first call compiles with the typo, because Option is inferred as a union of all three words.`,
      output: `matte glossy
[matte] glossy`,
      note: `Look at the first line of the output: no option is marked. A mistake like that is found by a user, not by a test that only checks for exceptions.`
    }
  ]
};
