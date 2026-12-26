import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `2. number and Number are two types`,
  level: `beginner`,
  paragraphs: [
    `In TypeScript, number with a small letter is the primitive type. Number with a capital letter is an interface that describes the methods, and therefore also the wrapper objects. A primitive may be used where Number is asked for, since it offers all the methods. The reverse is refused.`,
    `The error message even gives advice: 'number' is a primitive, but 'Number' is a wrapper object. Prefer using 'number' when possible. Follow it. There is no situation in application code where an annotation should say Number.`,
    `Arithmetic shows why. The compiler rejects boxed + 1 with TS2365, though JavaScript would manage. Every operator would have to unwrap the object first, and code relying on that is hard to read.`
  ],
  analogy: `A recipe says "add an egg". Handing the cook a sealed carton that contains an egg is not what was meant, even though the egg is in there somewhere.`,
  wrongCode: `function addGuest(count: Number): number {
  return count + 1;
}`,
  compilerError: `index.ts(2,10): error TS2365: Operator '+' cannot be applied to types 'Number' and 'number'.`,
  code: `function addGuest(count: number): number {
  return count + 1;
}

const fromLegacyCode: Number = new Number(14);

console.log(addGuest(14));
console.log(addGuest(fromLegacyCode.valueOf()));`,
  compilerResult: `No errors.`,
  output: `15
15`,
  note: `Here valueOf earns its keep: an old library returns wrapper objects, and one call at the border turns them into primitives.`,
  mistakes: [
    `Annotating parameters with Number because other languages write types in capitals.`,
    `Using new Number(text) to convert a string. Leave out new and you get the primitive you wanted.`
  ],
  edgeCases: [
    `typescript-eslint offers rules against wrapper types in annotations and against new Number. Switch them on in older codebases.`
  ],
  subsections: [
    {
      heading: `2.1 Wrapper objects and equality`,
      level: `beginner`,
      paragraphs: [
        `Two wrapper objects are never equal to each other, neither with == nor with ===, because objects are compared by identity. A wrapper compared with a primitive is equal with == and not equal with ===. The compiler permits all of these comparisons, so nothing warns you.`,
        `Conditions are the second trap. An object is always truthy, even one that holds zero.`
      ],
      analogy: `Two sealed boxes with one chocolate each are two boxes. Asking "is this the same box?" gets a no, whatever is inside.`,
      wrongCode: `const seatsLeft = new Number(0);
if (seatsLeft) {
  console.log("still seats available");
}
console.log(new Number(5) === new Number(5));`,
      compilerError: `No compiler error. At runtime:
still seats available
false`,
      code: `const seatsLeft = new Number(0).valueOf();
if (seatsLeft > 0) {
  console.log("still seats available");
} else {
  console.log("sold out");
}

console.log(new Number(5).valueOf() === new Number(5).valueOf());`,
      compilerResult: `No errors.`,
      output: `sold out
true`,
      note: `Compare against a value, as in seatsLeft > 0, instead of relying on truthiness. That reads better and is safe with zero.`
    },
    {
      heading: `2.2 Unwrapping values of mixed origin`,
      level: `intermediate`,
      paragraphs: [
        `Data from an older module may contain both kinds. A small function at the boundary can accept Number, which covers primitives and wrappers, and return number. valueOf works for both without any test.`,
        `JSON is no help in finding wrappers. JSON.stringify writes them as ordinary numbers, so a logged object looks innocent.`
      ],
      analogy: `At the end of a costume party everybody takes off the mask. Those who came without one are finished sooner, but the instruction is the same for all.`,
      wrongCode: `const imported: Number[] = [8, new Number(3)];
const highest = Math.max(...imported);`,
      compilerError: `index.ts(2,26): error TS2345: Argument of type 'Number' is not assignable to parameter of type 'number'.
  'number' is a primitive, but 'Number' is a wrapper object. Prefer using 'number' when possible.`,
      code: `const imported: Number[] = [8, new Number(3), 11];

function toPrimitives(values: readonly Number[]): number[] {
  return values.map((value) => value.valueOf());
}

const clean = toPrimitives(imported);
console.log(Math.max(...clean));
console.log(imported.map((value) => typeof value).join(", "));
console.log(JSON.stringify(imported));`,
      compilerResult: `No errors.`,
      output: `11
number, object, number
[8,3,11]`,
      note: `This is the one place where writing Number in a signature makes sense: a function whose task is to get rid of it.`
    }
  ]
};
