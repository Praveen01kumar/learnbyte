import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `2. The export that is named default`,
  level: `beginner`,
  paragraphs: [
    `Take the special syntax away and what remains is an export with the name default. You can treat it like any other name as long as you stay inside braces and rename it, because the bare word is reserved.`,
    `The same applies on the exporting side. An export list may contain something as default. The result is the same kind of entry as export default something, with one subtle difference in how later changes are seen. The next topic deals with that.`,
    `Knowing this helps in two everyday places. Import lines with default as inside braces stop looking like magic, and the object you get from import() has a property called default for exactly this reason.`
  ],
  analogy: `The person at the front desk has a normal name like everyone in the building. On the phone list the entry says "reception", and you call that when you do not know the name.`,
  wrongCode: `// file: greenhouse.ts
export default (celsius: number): boolean => celsius > 24;
// file: index.ts
import { default } from "./greenhouse.js";
console.log(default(26));`,
  compilerError: `index.ts(1,10): error TS1003: Identifier expected.
index.ts(2,13): error TS1135: Argument expression expected.`,
  code: `// file: greenhouse.ts
const shouldVent = (celsius: number): boolean => celsius > 24;
const shouldWater = (moisture: number): boolean => moisture < 30;

export { shouldVent as default, shouldWater };
// file: index.ts
import { default as vent, shouldWater } from "./greenhouse.js";
import ventAgain from "./greenhouse.js";

console.log(vent(26), shouldWater(45));
console.log(vent === ventAgain);`,
  compilerResult: `No errors.`,
  output: `true false
true`,
  note: `Use the short form in normal code. The version with default as earns its place in export lists and in files that pass exports along.`,
  mistakes: [
    `Looking for a variable called default at runtime. It is a property name in the module's export table, nothing you can refer to on its own.`,
    `Thinking that a default export and a named export of the same function are two functions. They are two entries for one value.`
  ],
  edgeCases: [
    `A module may export the same function as default and by name. It is legal and common in published packages, and in an application it only gives people a choice they do not need.`
  ],
  subsections: [
    {
      heading: `2.1 Exporting a type as default`,
      level: `intermediate`,
      paragraphs: [
        `An interface can be exported with export default in one step. A type alias needs two: declare it, then export default its name. Either way nothing is emitted for it.`,
        `With verbatimModuleSyntax the second form is rejected, because export default followed by a name is supposed to refer to a value. That is one more nudge toward exporting types by name.`
      ],
      analogy: `You may hand in a blueprint as the main item of your application. But if the form says "bring one finished piece", a blueprint will not be accepted.`,
      wrongCode: `// file: lamp.ts
type Lamp = { watts: number; dimmable: boolean };
export default Lamp;
// file: index.ts
import type Lamp from "./lamp.js";
const desk: Lamp = { watts: 6, dimmable: true };
console.log(desk.watts);`,
      compilerError: `lamp.ts(2,16): error TS1284: An 'export default' must reference a value when 'verbatimModuleSyntax' is enabled, but 'Lamp' only refers to a type.`,
      code: `// file: lamp.ts
export default interface Lamp {
  watts: number;
  dimmable: boolean;
}
// file: index.ts
import type Lamp from "./lamp.js";

const desk: Lamp = { watts: 6, dimmable: true };
console.log(\`\${desk.watts} W, dimmable: \${desk.dimmable}\`);`,
      compilerResult: `No errors.`,
      emittedJs: `const desk = { watts: 6, dimmable: true };
console.log(\`\${desk.watts} W, dimmable: \${desk.dimmable}\`);`,
      output: `6 W, dimmable: true`,
      note: `A file of types with one of them as default makes readers wonder why that one is special. Name them all.`
    },
    {
      heading: `2.2 One name for a type and a value`,
      level: `intermediate`,
      paragraphs: [
        `A class is both a type and a value, so a default-exported class can be used in both roles through one import. You can get the same effect with an interface and a function of the same name: export default the shared name, and both travel together.`,
        `This pattern appears in libraries that want callers to write Tent(4) without new, while Tent also works in annotations.`
      ],
      analogy: `"Orange" is a colour and a fruit. People tell from the sentence which one you mean, and so does the compiler.`,
      wrongCode: `// file: tent.ts
interface Tent { readonly sleeps: number }
function Tent(sleeps: number): Tent {
  return { sleeps };
}
export default Tent;
// file: index.ts
import Tent from "./tent.js";
const family: Tent = Tent("four");
console.log(family.sleeps);`,
      compilerError: `index.ts(2,27): error TS2345: Argument of type 'string' is not assignable to parameter of type 'number'.`,
      code: `// file: tent.ts
interface Tent {
  readonly sleeps: number;
  readonly poles: number;
}

function Tent(sleeps: number): Tent {
  return { sleeps, poles: Math.ceil(sleeps / 2) + 1 };
}

export default Tent;
// file: index.ts
import Tent from "./tent.js";

const family: Tent = Tent(4);
console.log(family);`,
      compilerResult: `No errors.`,
      output: `{ sleeps: 4, poles: 3 }`,
      note: `Convenient for a public library, confusing in an application. A plain function createTent and a type Tent are easier to explain to a new colleague.`
    }
  ]
};
