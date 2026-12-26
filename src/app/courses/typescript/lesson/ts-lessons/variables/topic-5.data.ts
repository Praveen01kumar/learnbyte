import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `5. const, readonly and as const compared`,
  level: `intermediate`,
  paragraphs: [
    `Three tools sound alike and answer different questions. const asks whether a name can be reassigned. readonly asks whether a property or an array can be changed through this type. as const asks the compiler to take a literal at its word: the narrowest types, everything inside readonly.`,
    `Two of them exist only while compiling. After the build const is still const, while readonly and as const have vanished. If you need protection that holds at runtime, against untyped callers for instance, Object.freeze is the tool, and it only covers the top level.`,
    `This lesson stays with variables. Readonly members of objects and classes are covered in the lesson on optional and readonly properties.`
  ],
  analogy: `A museum can fix the sign to the wall, put the vase behind glass, or photograph the whole room for the catalogue. Three kinds of "do not touch", each for another purpose.`,
  diagram: `                     stops reassigning    stops changing    exists at
                     the name             the contents      runtime
const x = ...        yes                  no                yes
readonly / T[]       no                   yes (by type)     no
as const             no                   yes (by type)     no
Object.freeze        no                   top level only    yes`,
  wrongCode: `const lanes = ["left", "middle", "right"] as const;
lanes[0] = "bus only";

let limits: readonly number[] = [30, 50];
limits = [30, 60];
limits.push(80);`,
  compilerError: `index.ts(2,7): error TS2540: Cannot assign to '0' because it is a read-only property.
index.ts(6,8): error TS2339: Property 'push' does not exist on type 'readonly number[]'.`,
  code: `const lanes = ["left", "middle", "right"] as const;
type Lane = (typeof lanes)[number];

let limits: readonly number[] = [30, 50];
limits = [...limits, 80];

function closeLane(lane: Lane): string {
  return \`\${lane} lane closed, limits \${limits.join("/")}\`;
}

console.log(closeLane("middle"));`,
  compilerResult: `No errors.`,
  emittedJs: `const lanes = ["left", "middle", "right"];
let limits = [30, 50];
limits = [...limits, 80];
function closeLane(lane) {
    return \`\${lane} lane closed, limits \${limits.join("/")}\`;
}
console.log(closeLane("middle"));`,
  output: `middle lane closed, limits 30/50/80`,
  note: `Notice that limits = [30, 60] in the wrong version is not reported. let allows a new array, readonly forbids changing the old one.`,
  mistakes: [
    `Freezing a nested object once and trusting it all the way down. The inner objects stay mutable.`,
    `Sprinkling as const over everything. It helps for fixed lists and lookup tables, and gets in the way for data you intend to change.`
  ],
  edgeCases: [
    `readonly costs nothing at runtime, while Object.freeze is a real call on a real object. In a hot loop that creates many objects, prefer the type.`
  ],
  subsections: [
    {
      heading: `5.1 const gives a literal type, let gives a general one`,
      level: `beginner`,
      paragraphs: [
        `The keyword also influences the inferred type. const size = "M" has the type "M", because the value can never be another string. let size = "M" has the type string, because the compiler expects you to change it. This is called widening, and it explains a puzzling error: a string that is obviously one of the allowed words gets rejected.`,
        `Use const, or annotate the let with the union you mean. The lesson on widening and narrowing covers the finer points.`
      ],
      analogy: `A photograph of a shop window shows one coat, and always will. Standing in front of the window you can only say that there is some coat in it, since they redecorate on Mondays.`,
      wrongCode: `type ShirtSize = "S" | "M" | "L";

function pack(size: ShirtSize): string {
  return \`packed \${size}\`;
}

let chosen = "M";
pack(chosen);`,
      compilerError: `index.ts(8,6): error TS2345: Argument of type 'string' is not assignable to parameter of type 'ShirtSize'.`,
      code: `type ShirtSize = "S" | "M" | "L";

function pack(size: ShirtSize): string {
  return \`packed \${size}\`;
}

const standard = "M";
let chosen: ShirtSize = "S";
console.log(pack(standard));
chosen = "L";
console.log(pack(chosen));`,
      compilerResult: `No errors.`,
      output: `packed M
packed L`,
      note: `Hover over the variable in your editor. Seeing "M" or string there answers the question faster than any rule.`
    },
    {
      heading: `5.2 Freezing for real`,
      level: `intermediate`,
      paragraphs: [
        `TypeScript knows about Object.freeze and returns a readonly version of the type, so a direct assignment is caught during compilation. Untyped code, or an assertion, can still try. In an ES module, which always runs in strict mode, the attempt then throws a TypeError. In an old sloppy script it is ignored in silence.`,
        `For configuration that is shared by the entire program this belt and braces approach is worth one extra call.`
      ],
      analogy: `A sign saying "please do not lean on the fence" stops the polite visitors. The concrete footing takes care of the others.`,
      wrongCode: `const radio = Object.freeze({ frequency: 98.4, preset: { slot: 1 } });
radio.frequency = 101.2;`,
      compilerError: `index.ts(2,7): error TS2540: Cannot assign to 'frequency' because it is a read-only property.`,
      code: `const radio = Object.freeze({ frequency: 98.4, preset: { slot: 1 } });

radio.preset.slot = 3;
console.log("inner object still changes:", radio.preset.slot);

try {
  (radio as { frequency: number }).frequency = 101.2;
} catch (error) {
  console.log(error instanceof TypeError ? "write rejected" : "other error");
}
console.log("frequency:", radio.frequency);`,
      compilerResult: `No errors.`,
      output: `inner object still changes: 3
write rejected
frequency: 98.4`,
      note: `TypeScript allows casting the readonly away without a word. That is a known soft spot, and a good reason to search for such casts in reviews.`
    }
  ]
};
