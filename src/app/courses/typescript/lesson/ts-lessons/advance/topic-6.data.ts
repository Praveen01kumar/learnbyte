import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `6. Last stop: code the compiler cannot see`,
  level: `advanced`,
  paragraphs: [
    `Plenty of the code your program uses was not written in TypeScript: browser globals, an npm package in plain JavaScript, a constant injected by a build tool. The compiler needs a description or it will refuse the name. Such descriptions are ambient declarations. They start with declare, or live in a .d.ts file, and they produce no JavaScript.`,
    `When you import ./parcel-rates.js, the compiler looks for a source or declaration file next to it and takes the types from there, while Node loads the real script. The two files are linked by name only. If the description says a function returns a number and it returns a string, you find out at runtime, just as with a wrong type assertion.`,
    `The whole ecosystem works this way. The lib files that ship with TypeScript describe the built-in objects, and packages under @types do the same for libraries. Ambients Declaration goes through every form.`
  ],
  analogy: `A museum's audio guide describes rooms the narrator has visited. If the curator moves a painting without telling anyone, the guide goes on describing an empty wall in a confident voice.`,
  wrongCode: `const cost = parcelRates.quote(3);
console.log(cost);`,
  compilerError: `index.ts(1,14): error TS2304: Cannot find name 'parcelRates'.`,
  code: `// file: parcel-rates.js
export const currency = "EUR";
export function quote(kilos) {
  return 4 + kilos * 2;
}
// file: parcel-rates.d.ts
export declare const currency: string;
export declare function quote(kilos: number): number;
// file: index.ts
import { currency, quote } from "./parcel-rates.js";

const price: number = quote(3);
console.log(\`\${price.toFixed(2)} \${currency}\`);`,
  compilerResult: `No errors. The types come from parcel-rates.d.ts and the behaviour comes from parcel-rates.js.`,
  output: `10.00 EUR`,
  note: `Before writing your own declarations, look for an @types package. Someone has probably described the library already.`,
  mistakes: [
    `Using declare to silence "Cannot find name" for something that truly does not exist. The error moves from the compiler to the running program.`,
    `Putting working code in a .d.ts file. Declaration files hold descriptions only, and the compiler rejects implementations in them.`
  ],
  edgeCases: [
    `A top-level import or export turns a .d.ts file into a module. Its declarations then stop being global, which is a frequent reason for a global that was "working yesterday".`
  ],
  subsections: [
    {
      heading: `6.1 Adding to a type you do not own`,
      level: `advanced`,
      paragraphs: [
        `Two interfaces with the same name in the same scope become one with the members of both. Type aliases cannot do that. The feature looks odd until you need to add a property to a type that belongs to a library, such as a user on a request object, and then nothing else will do.`,
        `In your own code it is better avoided, since a reader who finds one half will not suspect the other.`
      ],
      analogy: `Two flatmates keep one shopping list on the fridge. Each adds lines when they think of something, and whoever goes to the shop buys all of it.`,
      wrongCode: `interface GreenhouseConfig {
  humidity: number;
}
interface GreenhouseConfig {
  lampHours: number;
}

const north: GreenhouseConfig = { humidity: 70 };`,
      compilerError: `index.ts(8,7): error TS2741: Property 'lampHours' is missing in type '{ humidity: number; }' but required in type 'GreenhouseConfig'.`,
      code: `interface GreenhouseConfig {
  humidity: number;
}
interface GreenhouseConfig {
  lampHours: number;
}

const south: GreenhouseConfig = { humidity: 65, lampHours: 9 };
console.log(Object.keys(south).join(" + "));`,
      compilerResult: `No errors.`,
      output: `humidity + lampHours`,
      note: `If a type has a member you cannot find in its file, search the project for a second declaration with that name.`
    },
    {
      heading: `6.2 Reading a dense library signature`,
      level: `advanced`,
      paragraphs: [
        `Library types look worse than they are, because several of the tools above share one line. Read them in a fixed order. First the type parameters and their constraints: what may vary, and within which limits? Then the parameters: where is each type parameter inferred from? The return type comes last, since it only makes sense once you know the rest.`,
        `Try it on the function below. T is any object and is inferred from source. K must be a key of T and is inferred from the names you list. The result maps exactly those keys to their original types. Three short sentences, and the line has no secrets left.`
      ],
      analogy: `A legal contract is easier when you read the definitions first, then the obligations, then the penalties. Starting in the middle is what makes it look like another language.`,
      wrongCode: `function select<T extends object, K extends keyof T>(source: T, ...keys: K[]): { [P in K]: T[P] } {
  return Object.fromEntries(keys.map((key) => [key, source[key]])) as { [P in K]: T[P] };
}

const flight = { code: "LB204", gate: "C7", crew: 6 };
select(flight, "code", "seat");`,
      compilerError: `index.ts(6,24): error TS2345: Argument of type '"seat"' is not assignable to parameter of type '"code" | "gate" | "crew"'.`,
      code: `function select<T extends object, K extends keyof T>(source: T, ...keys: K[]): { [P in K]: T[P] } {
  return Object.fromEntries(keys.map((key) => [key, source[key]])) as { [P in K]: T[P] };
}

const flight = { code: "LB204", gate: "C7", crew: 6 };
const boardLine = select(flight, "code", "gate");

console.log(boardLine.code, boardLine.gate);
console.log(Object.keys(boardLine).length);`,
      compilerResult: `No errors.`,
      output: `LB204 C7
2`,
      note: `Hover over the call in your editor. It shows the signature with the inferred types filled in, which is often all the explanation you need.`
    }
  ]
};
