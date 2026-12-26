import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `1. What Required<Type> changes`,
  level: `beginner`,
  paragraphs: [
    `Given a type with optional properties, Required returns the same properties without the question marks. A value that leaves one out no longer fits, and reading a property gives you the plain type with no undefined attached.`,
    `Properties that were already required come through unchanged. So do readonly markers. The utility has one job, and it is the mirror image of what Partial does.`,
    `Assignability runs one way. A complete value can be passed to anything that accepts the optional version. Going from the optional version to the complete one is rejected, because the checker has no evidence that the missing parts were filled.`
  ],
  analogy: `A rental tent is listed as "poles, sheet, and pegs if you ask for them". The checklist at the campsite says poles, sheet, pegs. Same tent, but by the time you are standing in the rain nothing on the list is a maybe.`,
  wrongCode: `interface TentKit {
  sheet: string;
  pegs?: number;
  lamp?: string;
}

const packed: Required<TentKit> = { sheet: "3-person", pegs: 12 };`,
  compilerError: `index.ts(7,7): error TS2741: Property 'lamp' is missing in type '{ sheet: string; pegs: number; }' but required in type 'Required<TentKit>'.`,
  code: `interface TentKit {
  sheet: string;
  pegs?: number;
  lamp?: string;
}

const requested: TentKit = { sheet: "3-person" };
const packed: Required<TentKit> = { sheet: "3-person", pegs: 12, lamp: "gas" };
const stillAKit: TentKit = packed;

console.log(requested.pegs?.toFixed(0) ?? "no pegs requested");
console.log(packed.pegs.toFixed(0), packed.lamp.toUpperCase());
console.log(Object.keys(stillAKit).length);`,
  compilerResult: `No errors.`,
  output: `no pegs requested
12 GAS
3`,
  note: `Compare the two reads of pegs. The optional version needs ?. and a fallback, the packed version is used directly.`,
  mistakes: [
    `Annotating a value as Required to make errors go away while the value is still incomplete. The error only moves to the line where you create it, and that is where the work belongs.`,
    `Expecting Required to fill in defaults. It is a type and does nothing when the program runs.`
  ],
  edgeCases: [
    `On a type that has no optional properties, Required changes nothing. That makes it safe to apply inside generic helpers.`
  ],
  subsections: [
    {
      heading: `1.1 null and undefined that Required leaves alone`,
      level: `beginner`,
      paragraphs: [
        `Only the question mark is the target. If a property is declared as string | null, null is one of its legitimate values and stays. The same goes for a property without a question mark whose type mentions undefined: it was never optional, so there is nothing to remove.`,
        `This catches people whose data comes from a database, where empty columns arrive as null. Required does not help there. A mapped type with NonNullable does.`
      ],
      analogy: `A form where every box must be filled in still accepts "none" in the box for allergies. Compulsory is about the box, not about what you may write in it.`,
      wrongCode: `interface CourierStop {
  address: string;
  note?: string;
  signedBy: string | null;
}

const stop: Required<CourierStop> = { address: "Dock 4", note: "ring twice", signedBy: null };
console.log(stop.note.length);
console.log(stop.signedBy.length);`,
      compilerError: `index.ts(9,13): error TS18047: 'stop.signedBy' is possibly 'null'.`,
      code: `interface CourierStop {
  address: string;
  note?: string;
  signedBy: string | null;
}

type Delivered = { [K in keyof CourierStop]-?: NonNullable<CourierStop[K]> };

const planned: Required<CourierStop> = { address: "Dock 4", note: "", signedBy: null };
const delivered: Delivered = { address: "Dock 4", note: "", signedBy: "M. Okafor" };

console.log(planned.signedBy ?? "not signed yet");
console.log(delivered.signedBy.toUpperCase());`,
      compilerResult: `No errors.`,
      output: `not signed yet
M. OKAFOR`,
      note: `An empty string satisfies Required perfectly well. If "" counts as missing in your data, that is a runtime rule and needs a runtime check.`
    },
    {
      heading: `1.2 One level and no further`,
      level: `beginner`,
      paragraphs: [
        `Required works on the properties of the type you give it. When a property holds another object, that object keeps its own optional members. Many people discover this through an error about undefined on a value they were sure was complete.`,
        `You can wrap the inner type as well, or use a recursive helper, which comes near the end of the lesson. For one nested section, writing it out is usually clearer.`
      ],
      analogy: `The inspector signs off that all rooms of a flat are present. Whether each room has a light bulb is another inspection.`,
      wrongCode: `interface StageCue {
  scene: number;
  light?: { colour: string; fadeSeconds?: number };
}

function run(cue: Required<StageCue>): number {
  return cue.light.fadeSeconds + 1;
}`,
      compilerError: `index.ts(7,10): error TS18048: 'cue.light.fadeSeconds' is possibly 'undefined'.`,
      code: `interface Light {
  colour: string;
  fadeSeconds?: number;
}

interface StageCue {
  scene: number;
  light?: Light;
}

type ReadyCue = Required<Omit<StageCue, "light">> & { light: Required<Light> };

function run(cue: ReadyCue): string {
  return \`scene \${cue.scene}: \${cue.light.colour} in \${cue.light.fadeSeconds + 1}s\`;
}

console.log(run({ scene: 2, light: { colour: "amber", fadeSeconds: 3 } }));`,
      compilerResult: `No errors.`,
      output: `scene 2: amber in 4s`,
      note: `Giving the nested object its own interface pays off here. You can only wrap Light in Required because it has a name.`
    }
  ]
};
