import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `5. Types that can change without breaking users`,
  level: `advanced`,
  paragraphs: [
    `Your version number is a promise, and types are part of what it covers. A release that changes no JavaScript can still turn the build of a user red. So before each change, ask in which direction the type travels.`,
    `Input is what users hand to you: parameters, options. You may accept more. Making a required option optional or adding a member to an accepted union is safe. Output is what they receive: return values, event payloads. You may give more detail. Adding a property is fine, and so is narrowing string to a union.`,
    `The reverse directions break things. A new required option breaks every caller. A new member in a returned union breaks everyone who handles all the cases, as the wrong version shows. The runtime would have broken too, only later.`
  ],
  analogy: `A restaurant may start to accept another credit card, or add a free biscuit to the coffee. Refusing cash from tomorrow, or serving something that is no longer coffee, is a different conversation.`,
  wrongCode: `type SeamState = "open" | "sewn" | "pressed";

declare function seamState(id: number): SeamState;

function colourOf(id: number): string {
  const state = seamState(id);
  switch (state) {
    case "open":
      return "red";
    case "sewn":
      return "green";
    default: {
      const impossible: never = state;
      return impossible;
    }
  }
}`,
  compilerError: `index.ts(13,13): error TS2322: Type 'string' is not assignable to type 'never'.`,
  code: `interface SeamOptions {
  length: number;
  /** Added in 1.4. Default: "straight" */
  kind?: "straight" | "zigzag";
}

interface SeamReport {
  threadMetres: number;
  /** Added in 1.4 */
  minutes: number;
}

function sew(options: SeamOptions): SeamReport {
  const factor = options.kind === "zigzag" ? 3 : 1.5;
  return { threadMetres: options.length * factor, minutes: options.length * 2 };
}

const callFromVersion1 = sew({ length: 2 });
console.log(callFromVersion1.threadMetres);
console.log(sew({ length: 2, kind: "zigzag" }));`,
  compilerResult: `No errors.`,
  output: `3
{ threadMetres: 6, minutes: 4 }`,
  note: `If you expect a returned union to grow, say so in the documentation from the start, so that users write a default branch with real behaviour.`,
  mistakes: [
    `Tightening a parameter from string to a union in a patch release "because other values never worked". Callers that hold a plain string no longer compile.`,
    `Renaming an exported type without keeping the old name as an alias for one major version.`
  ],
  edgeCases: [
    `Adding a type parameter without a default breaks everybody who writes the type with explicit arguments. Give a new parameter a default and existing code stays valid.`
  ],
  subsections: [
    {
      heading: `5.1 Options objects and names worth exporting`,
      level: `intermediate`,
      paragraphs: [
        `Three choices make a public API easy to extend. Take one options object once a function needs more than two or three arguments, because a new optional property can be added at any time, and a new positional argument only at the end. Export the types of options and results by name. And do not expose clever helper types, which users will import and which you can then never change.`,
        `People will wrap your function. To do that, they need the name of its options type. Without it they fall back on Parameters with an index, which works, reads badly and tells you that something is missing from your exports.`
      ],
      analogy: `A paper form with a free field "remarks" can take whatever comes up next year. A form with eight fixed boxes has to be printed again.`,
      code: `export interface CutOptions {
  width: number;
  bias?: boolean;
}

export function cut(fabric: string, options: CutOptions): string {
  return \`\${fabric} \${options.width} cm\${options.bias ? ", on the bias" : ""}\`;
}

type Unnamed = Parameters<typeof cut>[1];

function cutTwice(fabric: string, options: CutOptions): string[] {
  return [cut(fabric, options), cut(fabric, options)];
}

const strip: Unnamed = { width: 6, bias: true };
console.log(cutTwice("silk", strip));`,
      compilerResult: `No errors.`,
      output: `[ 'silk 6 cm, on the bias', 'silk 6 cm, on the bias' ]`,
      note: `An interface suits public options well. Users can extend it, and it keeps its name in error messages.`
    },
    {
      heading: `5.2 Retiring a function without a shock`,
      level: `advanced`,
      paragraphs: [
        `When something has to go, the type system can help you to say so. A documentation comment with @deprecated makes editors draw a line through the name and show your text. It is not an error, so nothing breaks. Keep the old signature, let it call the new one, and remove it in the next major version.`,
        `With overloads you can retire a single way of calling a function. The comment on the first overload below concerns only calls with a plain number.`
      ],
      analogy: `A bus stop that moves gets a note four weeks ahead with an arrow to the new one. Taking the pole away overnight is cheaper and nobody will thank you.`,
      code: `export interface PressOptions {
  celsius: number;
  steam?: boolean;
}

/** @deprecated since 2.3, pass an options object: press({ celsius }) */
export function press(celsius: number): string;
export function press(options: PressOptions): string;
export function press(input: number | PressOptions): string {
  const { celsius, steam = false } = typeof input === "number" ? { celsius: input } : input;
  return \`pressed at \${celsius} C\${steam ? " with steam" : ""}\`;
}

console.log(press(150));
console.log(press({ celsius: 110, steam: true }));`,
      compilerResult: `No errors.`,
      emittedJs: `// index.d.ts
export interface PressOptions {
    celsius: number;
    steam?: boolean;
}
/** @deprecated since 2.3, pass an options object: press({ celsius }) */
export declare function press(celsius: number): string;
export declare function press(options: PressOptions): string;`,
      output: `pressed at 150 C
pressed at 110 C with steam`,
      note: `The implementation signature is not in the declaration. Only the two overloads are visible, and the @deprecated comment has travelled with the first.`
    }
  ]
};
