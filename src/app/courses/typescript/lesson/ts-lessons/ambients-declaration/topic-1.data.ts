import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `1. What the word declare does`,
  level: `beginner`,
  paragraphs: [
    `Put declare in front of const, let, var, function, class, enum or namespace and you get an ambient declaration. Ambient means that it describes the surroundings. There is a name and a type, but no value and no body.`,
    `In the output the line disappears. That is the point to remember: declare never creates, initialises or loads anything. If the real thing is missing when the program runs, you get an ordinary ReferenceError.`,
    `Since there is nothing to run, a value on the right side makes no sense. With a type annotation present, the compiler rejects an initialiser as TS1039. The only thing accepted is a literal value on a const without an annotation, which serves as a very precise type.`
  ],
  analogy: `A sign on the motorway says "Restaurant, 2 km". The sign does not cook. If the place closed last year you find out when you get there, hungry.`,
  wrongCode: `declare const buildNumber: number = 512;

console.log(buildNumber);`,
  compilerError: `index.ts(1,37): error TS1039: Initializers are not allowed in ambient contexts.`,
  code: `// file: build-info.js
globalThis.buildNumber = 512;
// file: index.ts
import "./build-info.js";

declare const buildNumber: number;

console.log(\`running build \${buildNumber}\`);
console.log(buildNumber + 1);`,
  compilerResult: `No errors.`,
  emittedJs: `import "./build-info.js";
console.log(\`running build \${buildNumber}\`);
console.log(buildNumber + 1);`,
  output: `running build 512
513`,
  note: `The plain JavaScript file stands for whatever creates the global in your project: a script tag, a bundler plugin, a host application.`,
  mistakes: [
    `Expecting declare to load the script that defines the name. Loading is your job.`,
    `Writing declare in front of your own TypeScript code to silence an error. If you own the code, export and import it.`
  ],
  edgeCases: [
    `declare in front of an interface or a type alias is allowed and changes nothing. Both are erased anyway.`
  ],
  subsections: [
    {
      heading: `1.1 Ambient variables: const, let or var`,
      level: `beginner`,
      paragraphs: [
        `Choose the keyword that matches reality. With declare const nobody can assign to the name, with declare let or var the compiler allows it. For most injected values const is right, because you only want to read them.`,
        `The type can be as rich as you like. A configuration object deserves an interface with readonly members.`
      ],
      analogy: `A thermometer in a shop window and a thermostat on your wall both show a temperature. Only one of them is yours to turn.`,
      wrongCode: `declare const shopSettings: { readonly currency: string; readonly maxItems: number };

shopSettings.maxItems = 99;`,
      compilerError: `index.ts(3,14): error TS2540: Cannot assign to 'maxItems' because it is a read-only property.`,
      code: `// file: settings.js
globalThis.shopSettings = { currency: "CHF", maxItems: 20 };
// file: index.ts
import "./settings.js";

interface ShopSettings {
  readonly currency: string;
  readonly maxItems: number;
}
declare const shopSettings: ShopSettings;

function canAdd(itemsInBasket: number): boolean {
  return itemsInBasket < shopSettings.maxItems;
}

console.log(shopSettings.currency, canAdd(19), canAdd(20));`,
      compilerResult: `No errors.`,
      output: `CHF true false`,
      note: `Keep the interface separate from the declare line. You can then reuse it in tests to build a fake settings object.`
    },
    {
      heading: `1.2 Ambient functions and overloads`,
      level: `beginner`,
      paragraphs: [
        `An ambient function is a signature with a semicolon where the body would be. If the real function behaves differently for different arguments, write several signatures. That is an overload set without an implementation, which is normal here since the implementation lives elsewhere.`,
        `Give the parameters real names. They show up in the editor and are the only documentation many people will ever read.`
      ],
      analogy: `The label on a vending machine lists what you can put in and what comes out. How it works inside is somebody else's concern.`,
      wrongCode: `declare function playTone(hertz: number): void;
declare function playTone(preset: "low" | "high"): void;

playTone("middle");`,
      compilerError: `index.ts(4,10): error TS2769: No overload matches this call.
  Overload 1 of 2, '(hertz: number): void', gave the following error.
    Argument of type 'string' is not assignable to parameter of type 'number'.
  Overload 2 of 2, '(preset: "low" | "high"): void', gave the following error.
    Argument of type '"middle"' is not assignable to parameter of type '"low" | "high"'.`,
      code: `// file: sound.js
globalThis.playTone = function (tone) {
  const hertz = typeof tone === "number" ? tone : { low: 220, high: 880 }[tone];
  return \`beep \${hertz}\`;
};
// file: index.ts
import "./sound.js";

declare function playTone(hertz: number): string;
declare function playTone(preset: "low" | "high"): string;

console.log(playTone(523));
console.log(playTone("high"));`,
      compilerResult: `No errors.`,
      output: `beep 523
beep 880`,
      note: `When a call fits none of the signatures, the message lists each overload and why it failed. Read the last one first, it is often the one you meant.`
    }
  ]
};
