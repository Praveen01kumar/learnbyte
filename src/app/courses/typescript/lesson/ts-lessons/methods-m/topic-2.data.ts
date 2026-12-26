import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `2. Calling methods on primitive values`,
  level: `beginner`,
  paragraphs: [
    `Strings and numbers are primitives, not objects. They have no properties of their own. Yet "abc".toUpperCase() works, because JavaScript looks the method up on String.prototype for the duration of the call and hands it your primitive as this. You can think of a temporary wrapper object that is thrown away right after.`,
    `TypeScript mirrors that with a lookup of its own. For a value of type string it searches the interface String, for number the interface Number, for boolean the interface Boolean. That explains the odd fact that hovering over a method of a lowercase string shows an uppercase String.`,
    `Since primitives cannot change, none of these methods modifies the value. They all return something new, and ignoring the result is always a mistake.`
  ],
  analogy: `You ask a passer-by to photograph you with your camera. For one minute she is your photographer. She hands the camera back and walks on, and you still own no photographer.`,
  wrongCode: `let callSign = "  delta-7 ";
callSign.trim();
callSign.toUpperCase();
console.log(\`[\${callSign}]\`);`,
  compilerError: `No compiler error. At runtime:
[  delta-7 ]`,
  code: `const rawCallSign = "  delta-7 ";
const callSign = rawCallSign.trim().toUpperCase();
console.log(\`[\${callSign}]\`);

const frequency = 98.456;
console.log(frequency.toFixed(1), (104).toString().length, true.toString());`,
  compilerResult: `No errors.`,
  output: `[DELTA-7]
98.5 3 true`,
  note: `The compiler does not warn about an unused result here. Some linters do, for the methods they know.`,
  mistakes: [
    `Calling a method on a number literal with a single dot, as in 104.toString(). The dot is read as part of the number. Use parentheses.`,
    `Setting a property on a primitive and expecting it to stay. There is nothing for it to stay on.`
  ],
  edgeCases: [
    `The temporary wrapper is an idea, not a cost to worry about. Engines call these methods without really creating an object.`
  ],
  subsections: [
    {
      heading: `2.1 string and String are different types`,
      level: `beginner`,
      paragraphs: [
        `The uppercase interfaces describe wrapper objects and their methods. Your own code should use the lowercase primitive types in every annotation. A string fits where a String is wanted, but not the other way round, and the mismatch causes confusing messages.`,
        `Wrapper objects made with new are worse than useless. Two of them with equal content are not equal, and even new Boolean(false) counts as true in a condition.`
      ],
      analogy: `A letter and a letter in an envelope carry the same message. Try to feed the envelope into the scanner and it jams.`,
      wrongCode: `function announce(name: String): string {
  const text: string = name;
  return "Next up: " + text;
}`,
      compilerError: `index.ts(2,9): error TS2322: Type 'String' is not assignable to type 'string'.
  'string' is a primitive, but 'String' is a wrapper object. Prefer using 'string' when possible.`,
      code: `function announce(name: string): string {
  return "Next up: " + name;
}

const wrapped = new String("Mira");
const alsoWrapped = new String("Mira");

console.log(announce("Mira"));
console.log(typeof wrapped, wrapped === alsoWrapped, wrapped.valueOf() === alsoWrapped.valueOf());`,
      compilerResult: `No errors.`,
      output: `Next up: Mira
object false true`,
      note: `Calling String(value) without new is fine and common. It converts to a primitive.`
    },
    {
      heading: `2.2 Values without methods`,
      level: `beginner`,
      paragraphs: [
        `null and undefined have no wrapper and no methods. Any call on them throws. Under strictNullChecks a value that might be one of them must be narrowed before you can write the dot, and this prevents the best known error in JavaScript.`,
        `You have three tools: an if that returns early, the optional call with ?., and ?? to supply a replacement. The optional call adds undefined to the result type, so the question is moved along, not solved.`
      ],
      analogy: `Ringing the bell of an empty plot of land is impossible. There is no door. First check that someone built a house.`,
      wrongCode: `const listeners = new Map([["evening", "Tariq"]]);
console.log(listeners.get("morning").toUpperCase());`,
      compilerError: `index.ts(2,13): error TS2532: Object is possibly 'undefined'.`,
      code: `const listeners = new Map([["evening", "Tariq"]]);

function hostOf(show: string): string {
  const host = listeners.get(show);
  return host?.toUpperCase() ?? "no host yet";
}

console.log(hostOf("evening"));
console.log(hostOf("morning"));`,
      compilerResult: `No errors.`,
      output: `TARIQ
no host yet`,
      note: `If you find yourself writing ?. on every line, the undefined came in too early. Handle it once at the source.`
    }
  ]
};
