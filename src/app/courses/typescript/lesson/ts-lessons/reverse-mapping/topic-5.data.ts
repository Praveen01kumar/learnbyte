import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `5. Reverse lookup for string enums`,
  level: `intermediate`,
  paragraphs: [
    `String enums have no generated way back, so you make one. The simplest version searches Object.entries for the pair whose value matches. For a few members and occasional use that is all you need.`,
    `If you look up often, build a Map once. The construction loops over all members, and every lookup after that is a single step. The Map has another advantage: get returns undefined in its type, so the unknown case cannot be forgotten.`,
    `Before you write either, ask who needs the name. If it is for the user interface, a Record with labels is better. The reverse lookup is for logs, developer tools, code generators and the like.`
  ],
  analogy: `Your phone shows who is calling because it searches the contacts by number. Nobody wrote a second address book for that, the phone built an index from the first one.`,
  wrongCode: `enum Dye {
  Madder = "#a52a2a",
  Woad = "#4b6a88",
}

const nameByHex = new Map(Object.entries(Dye).map(([name, hex]) => [hex, name] as const));
const woad: string = nameByHex.get(Dye.Woad);`,
  compilerError: `index.ts(7,7): error TS2322: Type 'string | undefined' is not assignable to type 'string'.
  Type 'undefined' is not assignable to type 'string'.`,
  code: `enum Dye {
  Madder = "#a52a2a",
  Woad = "#4b6a88",
}

const nameByHex = new Map<string, string>(Object.entries(Dye).map(([name, hex]) => [hex, name]));

for (const hex of ["#4b6a88", "#ffffff"]) {
  console.log(hex, nameByHex.get(hex) ?? "not one of our dyes");
}`,
  compilerResult: `No errors.`,
  output: `#4b6a88 Woad
#ffffff not one of our dyes`,
  note: `The keys are typed as string on purpose. That way you can also ask about colours that do not exist.`,
  mistakes: [
    `Rebuilding the Map inside the function that is called for each row.`,
    `Swapping an enum with duplicate values and losing one of the names without noticing.`
  ],
  edgeCases: [
    `Map keys are compared exactly. "#4B6A88" in capitals is a different key.`
  ],
  subsections: [
    {
      heading: `5.1 A small generic helper`,
      level: `advanced`,
      paragraphs: [
        `The search can be written once for all string enums. The constraint describes an object with string values, and the return type keyof T gives you the union of the names. The assertion within the helper is justified, because Object.keys returns the keys of precisely this object.`,
        `Pass a member as the second argument, not arbitrary text, and the helper can promise a result as long as the types were respected.`
      ],
      analogy: `A locksmith's machine finds the code for any key you put in, whether it is from your car or your garden shed. It was built once, not per customer.`,
      wrongCode: `function keyOf<T extends Record<string, string>>(source: T, value: T[keyof T]): keyof T | undefined {
  return (Object.keys(source) as (keyof T)[]).find((key) => source[key] === value);
}

enum Wood {
  Oak = "oak",
  Pine = "pine",
}

keyOf(Wood, "maple");`,
      compilerError: `index.ts(10,13): error TS2345: Argument of type '"maple"' is not assignable to parameter of type 'Wood'.`,
      code: `function keyOf<T extends Record<string, string>>(source: T, value: T[keyof T]): keyof T | undefined {
  return (Object.keys(source) as (keyof T)[]).find((key) => source[key] === value);
}

enum Wood {
  Oak = "oak",
  Pine = "pine",
}

const name: "Oak" | "Pine" | undefined = keyOf(Wood, Wood.Pine);
console.log(name);`,
      compilerResult: `No errors.`,
      output: `Pine`,
      note: `The result is a union of two names plus undefined, and no longer any string. A switch over it can be checked for completeness.`
    },
    {
      heading: `5.2 Inverting an enum on the type level`,
      level: `advanced`,
      paragraphs: [
        `With a mapped type you can calculate the exact inverse: for every member, its value becomes the key and its name becomes the value. Key remapping with as, available since TypeScript 4.1, does the job, and a template literal type turns the enum member into its plain text.`,
        `The function below returns an object with this type. If you then read inverse.wav, TypeScript knows the result is "Lossless". That is more precise than the built-in mapping of numeric enums, whose result is only string.`
      ],
      analogy: `An index at the end of a textbook turns "page to topic" into "topic to page". If it is generated from the book, there is no topic missing and no wrong page.`,
      wrongCode: `type Inverse<T extends Record<string, string>> = { [K in keyof T as \`\${T[K]}\`]: K };

enum Audio {
  Lossless = "wav",
  Small = "ogg",
}

const names: Inverse<typeof Audio> = { wav: "Lossless", ogg: "Tiny" };`,
      compilerError: `index.ts(8,57): error TS2322: Type '"Tiny"' is not assignable to type '"Small"'.`,
      code: `type Inverse<T extends Record<string, string>> = { [K in keyof T as \`\${T[K]}\`]: K };

function invert<T extends Record<string, string>>(source: T): Inverse<T> {
  const pairs = Object.entries(source).map(([name, value]) => [value, name]);
  return Object.fromEntries(pairs) as Inverse<T>;
}

enum Audio {
  Lossless = "wav",
  Small = "ogg",
}

const inverse = invert(Audio);
const lossless: "Lossless" = inverse.wav;
console.log(lossless, inverse.ogg);`,
      compilerResult: `No errors.`,
      output: `Lossless Small`,
      note: `Use a type like this in a library, where it is written once. In application code a Record written by hand is often the friendlier solution.`
    }
  ]
};
