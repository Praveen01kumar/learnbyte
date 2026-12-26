import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `5. Locking objects at runtime`,
  level: `intermediate`,
  paragraphs: [
    `A readonly modifier exists only for the compiler. If an object must not change while the program runs, even through code without types, JavaScript has three levels of locks. preventExtensions forbids new properties. seal also forbids deleting. freeze forbids changing values as well.`,
    `In modules and classes, a forbidden write throws a TypeError, because that code runs in strict mode. In old sloppy scripts it is ignored without a sound, which is worse.`,
    `Of the three, only freeze is reflected in the type: it returns Readonly<T>. The others return T, and the compiler goes on allowing what the runtime will refuse. It also narrows literals a bit: Object.freeze({ size: 3 }) has a property of type 3, not number.`
  ],
  analogy: `A museum can rope off a table so nobody adds anything, screw the objects down so nobody removes them, or put everything under glass. "Please do not touch" on a sign is the readonly keyword.`,
  wrongCode: `const tariff = Object.freeze({ zone: 1, cents: 280 });
tariff.cents = 300;`,
  compilerError: `index.ts(2,8): error TS2540: Cannot assign to 'cents' because it is a read-only property.`,
  code: `interface Tariff {
  zone: number;
  cents: number;
}

const tariff: Tariff = { zone: 1, cents: 280 };
const locked: Tariff = Object.freeze(tariff);

try {
  locked.cents = 300;
} catch (error) {
  console.log(error instanceof Error ? error.message : "failed");
}
console.log(tariff.cents, locked === tariff, Object.isFrozen(tariff));`,
  compilerResult: `No errors. It compiles because the annotation Tariff drops the readonly information that freeze returned.`,
  output: `Cannot assign to read only property 'cents' of object '#<Object>'
280 true true`,
  note: `freeze does not make a copy. The object you pass in is the one that gets locked, for everybody who has a reference to it.`,
  mistakes: [
    `Freezing an object that a caller handed to you. Their next write fails far away from your code.`,
    `Annotating the result with the mutable interface, as above. Let the type be inferred, or write Readonly<Tariff>.`
  ],
  edgeCases: [
    `Freezing is permanent. There is no unfreeze; make a copy with a spread if you need a changeable version.`
  ],
  subsections: [
    {
      heading: `5.1 Freezing nested data`,
      level: `advanced`,
      paragraphs: [
        `Like the copies earlier, freeze works on one level. A frozen object that contains an array has a fixed reference to a perfectly changeable array. The type Readonly<T> has the same limit, so at least the two agree.`,
        `For configuration that is really constant, walk through the values and freeze each object you find. A recursive type can describe the result. Alternatively, as const gives you deep readonly at compile time without any runtime cost, and is enough if only typed code touches the object.`
      ],
      analogy: `Locking the front door does not lock the drawers inside. If the cleaning crew has a key to the house, you may care about both.`,
      wrongCode: `const limits = Object.freeze({ upload: 10, formats: ["png", "webp"] });
limits.formats.push("exe");
console.log(limits.formats.join(", "));
(limits as { upload: number }).upload = 9000;`,
      compilerError: `No compiler error. At runtime:
png, webp, exe
TypeError: Cannot assign to read only property 'upload' of object '#<Object>'`,
      code: `type DeepReadonly<T> = T extends object ? { readonly [Key in keyof T]: DeepReadonly<T[Key]> } : T;

function deepFreeze<T extends object>(value: T): DeepReadonly<T> {
  Object.freeze(value);
  const parts: unknown[] = Object.values(value);
  for (const part of parts) {
    if (typeof part === "object" && part !== null && !Object.isFrozen(part)) deepFreeze(part);
  }
  return value as DeepReadonly<T>;
}

const limits = deepFreeze({ upload: 10, formats: ["png", "webp"] });
console.log(limits.formats.join(", "), Object.isFrozen(limits.formats));

try {
  (limits.formats as string[]).push("exe");
} catch (error) {
  console.log(error instanceof TypeError);
}`,
      compilerResult: `No errors.`,
      output: `png, webp true
true`,
      note: `unknown is used here because the helper has to walk through values of any type. Freezing the outer object before looking inside, together with the isFrozen check, stops the recursion when objects refer to each other in a circle.`
    },
    {
      heading: `5.2 Seal and preventExtensions`,
      level: `intermediate`,
      paragraphs: [
        `Sealing suits objects with a fixed set of fields whose values keep changing, such as a counter record. A typo in a dynamic key then fails immediately instead of creating a new property.`,
        `TypeScript already covers the static part of this. For the parts it cannot see, for instance keys built at runtime or plain JavaScript code, the seal is a cheap second guard.`
      ],
      analogy: `A form with printed fields can be filled in and corrected as often as you like. What you cannot do is add a field to it by hand.`,
      wrongCode: `const visits = Object.seal({ monday: 0, tuesday: 0 });
visits.wednesday = 1;`,
      compilerError: `index.ts(2,8): error TS2339: Property 'wednesday' does not exist on type '{ monday: number; tuesday: number; }'.`,
      code: `const visits: Record<string, number> = Object.seal({ monday: 0, tuesday: 0 });

function register(day: string): string {
  try {
    visits[day] += 1;
    return \`\${day}: \${visits[day]}\`;
  } catch (error) {
    return error instanceof Error ? error.message : "failed";
  }
}

console.log(register("monday"));
console.log(register("monday"));
console.log(register("wendesday"));
console.log(Object.isSealed(visits), Object.isFrozen(visits));`,
      compilerResult: `No errors.`,
      output: `monday: 1
monday: 2
Cannot add property wendesday, object is not extensible
true false`,
      note: `The Record type accepts every string, so the compiler had no chance to notice the misspelt day. The seal did.`
    }
  ]
};
