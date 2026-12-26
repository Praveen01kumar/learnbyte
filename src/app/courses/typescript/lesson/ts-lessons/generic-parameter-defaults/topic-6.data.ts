import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `6. Defaults inside type-level code`,
  level: `advanced`,
  paragraphs: [
    `In types that compute something, defaults take on another task. They are the initial values of local variables. A recursive type may carry a counter or an intermediate result as an additional parameter. Its default is the starting state, and callers never mention it.`,
    `A second use is to store a calculated type under a name, so that it does not have to be written several times: Keys = keyof Source. Because defaults may refer to earlier parameters, this works in the parameter list itself.`,
    `Both are technically open to misuse. Anyone can pass a different argument for the internal parameter. Libraries therefore often hide such types behind an alias with only the public parameters.`
  ],
  analogy: `On a score sheet the column for the running total starts at zero. Nobody announces this before the game. If somebody pencils in 50 at the start, though, the sheet will happily go on adding.`,
  wrongCode: `type Repeat<Item, Length extends number, Built extends Item[] = []> = Built["length"] extends Length
  ? Built
  : Repeat<Item, Length, [...Built, Item]>;

const stereo: Repeat<number, 2> = [-12, -9, -14];`,
  compilerError: `index.ts(5,7): error TS2322: Type '[number, number, number]' is not assignable to type '[number, number]'.
  Source has 3 element(s) but target allows only 2.`,
  code: `type Repeat<Item, Length extends number, Built extends Item[] = []> = Built["length"] extends Length
  ? Built
  : Repeat<Item, Length, [...Built, Item]>;

const stereo: Repeat<number, 2> = [-12, -9];
const surround: Repeat<number, 6> = [-12, -9, -14, -20, -18, -18];

const [left, right] = stereo;
console.log(Math.max(left, right), stereo.length);
console.log(surround.reduce((sum, level) => sum + level, 0) / surround.length);`,
  compilerResult: `No errors.`,
  output: `-9 2
-15.166666666666666`,
  note: `Built starts as an empty tuple and grows by one element per round. When its length equals the requested one, the recursion ends.`,
  mistakes: [
    `Documenting internal parameters as if they were options. Name them clearly, or hide them behind an alias.`,
    `Writing a calculated default and then relying on it in a function body. Callers may override it, so the body cannot assume the relationship.`
  ],
  edgeCases: [
    `Recursion in types has limits. Repeat with a length of 1500 ends with TS2589 in version 5.0.`
  ],
  subsections: [
    {
      heading: `6.1 A single options type instead of five defaults`,
      level: `advanced`,
      paragraphs: [
        `If a type has many adjustable parts, positions become a nuisance. Whoever wants to set the fourth has to repeat three defaults. An alternative is a single parameter that is an object type with named members. Its default provides the standard for all, and missing members are filled in with a conditional type.`,
        `The use then reads like a configuration, with names in place of positions. The declaration becomes more complex, so this is only worthwhile from about three options onwards.`
      ],
      analogy: `Ordering by "number 4, but second item large and the fifth without onions" is prone to error. Once you say "drink: large, burger: no onions", the order of the items does not matter.`,
      wrongCode: `interface PlayerShape {
  source: string;
  position: number;
}
type Setting<Options, Name extends keyof PlayerShape> = Options extends Record<Name, infer Chosen> ? Chosen : PlayerShape[Name];

interface Player<Options extends Partial<Record<keyof PlayerShape, unknown>> = {}> {
  source: Setting<Options, "source">;
  position: Setting<Options, "position">;
}

const live: Player<{ position: "live" }> = { source: "studio-1", position: 0 };`,
      compilerError: `index.ts(12,66): error TS2322: Type 'number' is not assignable to type '"live"'.`,
      code: `interface PlayerShape {
  source: string;
  position: number;
}
type Setting<Options, Name extends keyof PlayerShape> = Options extends Record<Name, infer Chosen> ? Chosen : PlayerShape[Name];

interface Player<Options extends Partial<Record<keyof PlayerShape, unknown>> = {}> {
  source: Setting<Options, "source">;
  position: Setting<Options, "position">;
}

const normal: Player = { source: "pilot.mp3", position: 95 };
const live: Player<{ position: "live" }> = { source: "studio-1", position: "live" };

console.log(normal.source.split(".")[0], normal.position + 5);
console.log(live.source, live.position.toUpperCase());`,
      compilerResult: `No errors.`,
      output: `pilot 100
studio-1 LIVE`,
      note: `Only position was named, source kept its standard type. With positional parameters it would have been the second argument, and you would have had to repeat the first.`
    },
    {
      heading: `6.2 Defaults and generic functions with callbacks`,
      level: `advanced`,
      paragraphs: [
        `In a function, a default can describe what happens when an optional callback is missing. Without a conversion function the output equals the input. This is exactly what Output = Input says, and the call without the callback gets the right type.`,
        `The implementation remains the weak spot. In its body the compiler does not know that a missing callback means the default was used. The clean solution is an overload pair, whose first signature has no second parameter at all.`
      ],
      analogy: `If you hand in a photo without a frame, you get back the photo. With a frame you get back a framed picture. The shop has two price lists for this and not one with a footnote.`,
      wrongCode: `function readAll<Input, Output = Input>(inputs: Input[], convert?: (input: Input) => Output): Output[] {
  return convert === undefined ? inputs : inputs.map(convert);
}`,
      compilerError: `index.ts(2,3): error TS2322: Type 'Input[] | Output[]' is not assignable to type 'Output[]'.
  Type 'Input[]' is not assignable to type 'Output[]'.
    Type 'Input' is not assignable to type 'Output'.
      'Output' could be instantiated with an arbitrary type which could be unrelated to 'Input'.`,
      code: `function readAll<Input>(inputs: readonly Input[]): Input[];
function readAll<Input, Output>(inputs: readonly Input[], convert: (input: Input) => Output): Output[];
function readAll<Input, Output>(inputs: readonly Input[], convert?: (input: Input) => Output): (Input | Output)[] {
  return convert === undefined ? [...inputs] : inputs.map((input) => convert(input));
}

const takes = readAll(["take 1", "take 2"]);
const numbers = readAll(takes, (take) => Number(take.split(" ")[1]));

console.log(takes[1].toUpperCase());
console.log(numbers[0] + numbers[1]);`,
      compilerResult: `No errors.`,
      output: `TAKE 2
3`,
      note: `The compiler is right to refuse the first version: a caller could write readAll<string, number>(["a"]) without a callback, and would get strings typed as numbers.`
    }
  ]
};
