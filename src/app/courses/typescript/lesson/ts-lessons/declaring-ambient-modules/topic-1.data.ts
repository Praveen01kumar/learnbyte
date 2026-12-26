import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `1. A module described by its name`,
  level: `beginner`,
  paragraphs: [
    `When you import from a name that is not a relative path, the compiler first looks through the ambient modules it knows. If one has exactly this name, its declaration is used and no file is searched. Otherwise the normal search through node_modules begins.`,
    `Two errors lead you here. TS2307 says that the module cannot be found at all. That is common for virtual modules, which a bundler invents during the build. TS7016 says that the package was found, but contains only JavaScript, so its import would be any. The message even proposes the line declare module.`,
    `The declaration goes into a .d.ts file that belongs to your program. That file must not have an import or export at its top level. Remember this condition, half of all trouble with this feature comes from it.`
  ],
  analogy: `A new colleague starts on Monday and is not in the phone book yet. Reception writes a slip: name, department, what she can help with. From then on calls are put through, although the printed book has not changed.`,
  wrongCode: `import { stops } from "virtual:tram-stops";

console.log(stops.length);`,
  compilerError: `index.ts(1,23): error TS2307: Cannot find module 'virtual:tram-stops' or its corresponding type declarations.`,
  code: `// file: node_modules/tram-stops/package.json
{ "name": "tram-stops", "version": "1.0.0", "type": "module", "main": "index.js" }
// file: node_modules/tram-stops/index.js
export const stops = ["Depot", "Museum", "Harbour"];
export const minutesBetween = (from, to) => Math.abs(stops.indexOf(from) - stops.indexOf(to)) * 4;
// file: types/tram-stops.d.ts
declare module "tram-stops" {
  export const stops: readonly string[];
  export function minutesBetween(from: string, to: string): number;
}
// file: index.ts
import { stops, minutesBetween } from "tram-stops";

console.log(stops.length);
console.log(minutesBetween("Depot", "Harbour"));`,
  compilerResult: `No errors.`,
  output: `3
8`,
  note: `One file per package, named after the package, in a folder called types. When the package gets its own types some day, you delete exactly one file.`,
  mistakes: [
    `Forgetting that the declaration is only a description. If the package is not installed, tsc is content and node reports that it cannot be found.`,
    `Using a relative path as the name. An ambient module in a .d.ts cannot describe ./helper.js. Put a helper.d.ts next to the file instead.`
  ],
  edgeCases: [
    `Inside the block everything is ambient, so you do not write declare again. Names are visible to importers even without the word export, unless the block contains a separate export statement such as export {} or export default name.`
  ],
  subsections: [
    {
      heading: `1.1 The one-line version and its price`,
      level: `beginner`,
      paragraphs: [
        `declare module "name" followed by a semicolon, without a block, is called a shorthand ambient module. Every import from it is any. The error is gone, and so is all checking: misspelled names, wrong arguments and invented exports pass.`,
        `It has its place for the first hour of a migration. Leave a note next to it, because nothing in the editor will remind you.`
      ],
      analogy: `"I'll vouch for him" gets a stranger past the door in one second. Nobody has looked at his bag, and the sentence was yours.`,
      wrongCode: `// file: node_modules/kelvin-kit/package.json
{ "name": "kelvin-kit", "version": "1.0.0", "main": "index.js" }
// file: node_modules/kelvin-kit/index.js
module.exports = { toKelvin: (celsius) => celsius + 273.15 };
// file: types/kelvin-kit.d.ts
declare module "kelvin-kit";
// file: index.ts
import kelvin from "kelvin-kit";

console.log(kelvin.toKelvin("20"));
console.log(kelvin.fromKelvin(300));`,
      compilerError: `No compiler error. At runtime:
20273.15
TypeError: kelvin.fromKelvin is not a function`,
      code: `// file: node_modules/kelvin-kit/package.json
{ "name": "kelvin-kit", "version": "1.0.0", "main": "index.js" }
// file: node_modules/kelvin-kit/index.js
module.exports = { toKelvin: (celsius) => celsius + 273.15 };
// file: types/kelvin-kit.d.ts
declare module "kelvin-kit" {
  const kelvin: { toKelvin(celsius: number): number };
  export default kelvin;
}
// file: index.ts
import kelvin from "kelvin-kit";

console.log(kelvin.toKelvin(20));`,
      compilerResult: `No errors.`,
      output: `293.15`,
      note: `Look at the first line of the bad output. The string was glued to the number, and that kind of result travels far before anyone notices.`
    },
    {
      heading: `1.2 Packages that export a single function`,
      level: `intermediate`,
      paragraphs: [
        `Many older CommonJS packages assign a function to module.exports and hang a few properties on it. Inside an ambient module you express this with export =, together with a function and a namespace of the same name. The importer uses a default import, which NodeNext and esModuleInterop allow.`,
        `Check what the package really does before you write. Open its main file and look for module.exports or exports.something. The declaration has to follow that, not the example in the readme.`
      ],
      analogy: `Some tools come in a case with ten parts. Others are just the tool, with a small key taped to the handle. You describe what is in the box in front of you.`,
      wrongCode: `// file: types/crumb-trail.d.ts
declare module "crumb-trail" {
  function crumbTrail(...parts: string[]): string;
  export = crumbTrail;
}
// file: index.ts
import crumbTrail from "crumb-trail";
console.log(crumbTrail("Home", 42));`,
      compilerError: `index.ts(2,32): error TS2345: Argument of type 'number' is not assignable to parameter of type 'string'.`,
      code: `// file: node_modules/crumb-trail/package.json
{ "name": "crumb-trail", "version": "1.0.0", "main": "index.js" }
// file: node_modules/crumb-trail/index.js
module.exports = function crumbTrail(...parts) {
  return parts.join(module.exports.separator);
};
module.exports.separator = " > ";
// file: types/crumb-trail.d.ts
declare module "crumb-trail" {
  function crumbTrail(...parts: string[]): string;
  namespace crumbTrail {
    let separator: string;
  }
  export = crumbTrail;
}
// file: index.ts
import crumbTrail from "crumb-trail";

console.log(crumbTrail("Home", "Garden", "Rakes"));
crumbTrail.separator = " / ";
console.log(crumbTrail("Home", "Garden"));`,
      compilerResult: `No errors.`,
      output: `Home > Garden > Rakes
Home / Garden`,
      note: `separator is declared with let because the package reads it at every call. With const the assignment would be refused.`
    }
  ]
};
