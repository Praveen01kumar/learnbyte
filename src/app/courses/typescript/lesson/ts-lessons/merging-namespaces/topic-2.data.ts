import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `2. Giving a function properties`,
  level: `intermediate`,
  paragraphs: [
    `Declare a function, then a namespace with the same name, and the exports of the namespace become properties of the function. The result can be called and can be read from, just like many JavaScript libraries.`,
    `At runtime this is unspectacular. Functions are objects. The namespace wrapper receives the function in place of an empty object and assigns to it. In the emitted code you will notice that the var line is missing, since the name exists already.`,
    `Typical uses are default settings, a version string, variants of the main function, and the types of its parameters.`
  ],
  analogy: `A kettle has one job, and still there is a small plate on the bottom with voltage, capacity and serial number. The plate belongs to the kettle, you do not buy it separately.`,
  wrongCode: `function roast(grams: number): string {
  return \`\${grams} g at \${roast.defaultCelsius} C\`;
}

namespace roast {
  const defaultCelsius = 205;
}`,
  compilerError: `index.ts(2,33): error TS2339: Property 'defaultCelsius' does not exist on type 'typeof roast'.`,
  code: `function roast(grams: number, options: roast.Options = {}): string {
  const celsius = options.celsius ?? roast.defaultCelsius;
  return \`\${grams} g at \${celsius} C\`;
}

namespace roast {
  export interface Options {
    celsius?: number;
  }
  export const defaultCelsius = 205;
}

console.log(roast(250));
console.log(roast(250, { celsius: 190 }));`,
  compilerResult: `No errors. The interface Options travels with the function and leaves nothing in the output.`,
  emittedJs: `function roast(grams, options = {}) {
    const celsius = options.celsius ?? roast.defaultCelsius;
    return \`\${grams} g at \${celsius} C\`;
}
(function (roast) {
    roast.defaultCelsius = 205;
})(roast || (roast = {}));
console.log(roast(250));
console.log(roast(250, { celsius: 190 }));`,
  output: `250 g at 205 C
250 g at 190 C`,
  note: `The function body may use members that are filled in further down, because the body runs only when you call it.`,
  mistakes: [
    `Forgetting that namespace members need export here too. Without it, the function gains nothing.`,
    `Changing exported defaults from anywhere in the program. A let in the namespace is a global variable with a nicer address.`
  ],
  edgeCases: [
    `Arrow functions stored in a const cannot be merged with a namespace that contains values. Only a function declaration can.`
  ],
  subsections: [
    {
      heading: `2.1 The function has to come first`,
      level: `intermediate`,
      paragraphs: [
        `If the namespace stands above the function, you get TS2434. The rule protects you from strange output. Function declarations are hoisted, so this order might even work for them, but for classes it could not, and the language uses one rule for both.`,
        `Type-only namespaces are exempt. They produce no code, so there is no order to get wrong.`
      ],
      analogy: `You can hang a number plate on a car once there is a car. Holding the plate in mid-air and hoping that someone parks behind it is not a procedure.`,
      wrongCode: `namespace whistle {
  export const loudest = 116;
}

function whistle(times: number): string {
  return "tweet ".repeat(times).trim();
}`,
      compilerError: `index.ts(1,11): error TS2434: A namespace declaration cannot be located prior to a class or function with which it is merged.`,
      code: `namespace whistle {
  export type Mood = "happy" | "angry";
}

function whistle(mood: whistle.Mood): string {
  return mood === "happy" ? "tweet tweet" : "TWEEEET";
}

console.log(whistle("happy"));
console.log(whistle("angry"));`,
      compilerResult: `No errors.`,
      output: `tweet tweet
TWEEEET`,
      note: `Both declarations also have to be in the same file. TypeScript reports TS2433 if you try to spread the pair over two scripts.`
    },
    {
      heading: `2.2 Assigning properties directly`,
      level: `intermediate`,
      paragraphs: [
        `For the simple case there is a shorter way. Since TypeScript 3.1 you can assign a property to a function right after its declaration, in the same scope, and the checker adds it to the type of the function. It works for a function stored in a const too.`,
        `The direct form looks like ordinary JavaScript and works with any tool. What it cannot do is carry types. If you want roast.Options, you still need the namespace, and it may then be a type-only one.`
      ],
      analogy: `Sticking a note on the parcel is quicker than printing a label. For the address of the sender alone, a note is enough.`,
      wrongCode: `function ringBell(times: number): string {
  return "ding ".repeat(times).trim();
}

console.log(ringBell.maker);`,
      compilerError: `index.ts(5,22): error TS2339: Property 'maker' does not exist on type '(times: number) => string'.`,
      code: `const tapGlass = (times: number): string => "ting ".repeat(times).trim();

tapGlass.maker = "Okafor & Sons";
tapGlass.once = (): string => tapGlass(1);

console.log(tapGlass(3));
console.log(tapGlass.once(), "by", tapGlass.maker);`,
      compilerResult: `No errors.`,
      output: `ting ting ting
ting by Okafor & Sons`,
      note: `The assignment only counts in the scope where the function was declared. Doing it later from another file remains an error.`
    },
    {
      heading: `2.3 Property names a function already has`,
      level: `advanced`,
      paragraphs: [
        `Every JavaScript function comes with name and length, and both are read-only. A namespace that exports a constant called name compiles, then fails as soon as the file is loaded, because the wrapper tries to write to a protected property.`,
        `This one bites people with domain words. A function country with a member name feels completely natural.`
      ],
      analogy: `You may put up any sign on your house, except in the spot where the city has already screwed on the house number.`,
      wrongCode: `function country(code: string): string {
  return code.toUpperCase();
}

namespace country {
  export const name = "Portugal";
}

console.log(country("pt"), country.name);`,
      compilerError: `No compiler error. At runtime:
TypeError: Cannot assign to read only property 'name' of function 'function country(code) {`,
      code: `function country(code: string): string {
  return code.toUpperCase();
}

namespace country {
  export const fullName = "Portugal";
}

console.log(country("pt"), country.fullName);
console.log(country.name, country.length);`,
      compilerResult: `No errors.`,
      output: `PT Portugal
country 1`,
      note: `Classes are functions too, so the same limit applies when you merge a namespace with a class.`
    }
  ]
};
