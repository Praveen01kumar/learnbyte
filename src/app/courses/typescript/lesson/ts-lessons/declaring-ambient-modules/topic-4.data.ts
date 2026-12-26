import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `4. Module augmentation: adding to types that exist`,
  level: `advanced`,
  paragraphs: [
    `Now the other meaning. If the file is a module, so if it has a top-level import or export, declare module "name" does not create anything. It opens an existing module and merges your block into it. Interfaces with the same name grow, and everybody who imports them sees the new members.`,
    `Libraries that expect to be extended build on this. They export an interface that is nearly empty, you add your fields, and the functions of the library know them from then on. Web frameworks use it for the request object, translation libraries for the list of message keys.`,
    `The mechanism is purely additive. You can add members to an interface. You cannot remove any, and you cannot change the type of one that exists. Repeating a property with another type gives TS2717.`
  ],
  analogy: `A club form has a page for "further remarks". You may add to it, and every reader of the form sees it. Crossing out the printed questions is not provided for.`,
  wrongCode: `// file: courier.ts
export interface CourierOptions {
  city: string;
}
// file: express.ts
import "./courier.js";
declare module "./courier.js" {
  interface CourierOptions {
    city: number;
    express?: boolean;
  }
}
// file: index.ts
import "./express.js";`,
  compilerError: `express.ts(4,5): error TS2717: Subsequent property declarations must have the same type.  Property 'city' must be of type 'string', but here has type 'number'.`,
  code: `// file: courier.ts
export interface CourierOptions {
  city: string;
}
export function describeJob(options: CourierOptions): string {
  return Object.entries(options).map(([key, value]) => \`\${key}=\${value}\`).join(", ");
}
// file: express.ts
import "./courier.js";

declare module "./courier.js" {
  interface CourierOptions {
    express?: boolean;
  }
}
// file: index.ts
import "./express.js";
import { describeJob } from "./courier.js";

console.log(describeJob({ city: "Ghent", express: true }));
console.log(describeJob({ city: "Bruges" }));`,
  compilerResult: `No errors.`,
  output: `city=Ghent, express=true
city=Bruges`,
  note: `Relative names are allowed in an augmentation. The path is resolved from the file that contains it, so it has to be written as an import there would be.`,
  mistakes: [
    `Adding required members to an interface whose objects the library creates. The library knows nothing about them, and the type claims they are there.`,
    `Trying to augment a type alias. Aliases do not merge, so you get a duplicate identifier error.`
  ],
  edgeCases: [
    `An augmentation applies to the whole program once its file is included. You cannot switch it on for one importer only.`
  ],
  subsections: [
    {
      heading: `4.1 Extending a package you installed`,
      level: `advanced`,
      paragraphs: [
        `The package tiny-gate below has its own types, with a request that knows only a path. Your middleware adds a user name. The augmentation file imports the package, which makes it a module, and then adds the field.`,
        `Make the field optional. Requests that did not pass through your middleware do not have it, and the compiler should remind you.`
      ],
      analogy: `The hotel's guest card has fields for name and room. The spa sticks on a label with the treatment time. Cards of guests who never went to the spa have no label.`,
      wrongCode: `// file: node_modules/tiny-gate/package.json
{ "name": "tiny-gate", "version": "1.0.0", "type": "module", "main": "index.js", "types": "index.d.ts" }
// file: node_modules/tiny-gate/index.d.ts
export interface GateRequest { path: string }
export declare function visit(path: string, step: (request: GateRequest) => string): string;
// file: types/tiny-gate.d.ts
declare module "tiny-gate" {
  interface GateRequest {
    userName?: string;
  }
}
// file: index.ts
import { visit } from "tiny-gate";
console.log(visit("/shed", (request) => request.path));`,
      compilerError: `index.ts(1,10): error TS2305: Module '"tiny-gate"' has no exported member 'visit'.
index.ts(2,29): error TS7006: Parameter 'request' implicitly has an 'any' type.`,
      code: `// file: node_modules/tiny-gate/package.json
{ "name": "tiny-gate", "version": "1.0.0", "type": "module", "main": "index.js", "types": "index.d.ts" }
// file: node_modules/tiny-gate/index.js
export const visit = (path, step) => step({ path });
// file: node_modules/tiny-gate/index.d.ts
export interface GateRequest { path: string }
export declare function visit(path: string, step: (request: GateRequest) => string): string;
// file: types/tiny-gate.d.ts
import "tiny-gate";

declare module "tiny-gate" {
  interface GateRequest {
    userName?: string;
  }
}
// file: index.ts
import { visit, type GateRequest } from "tiny-gate";

function signIn(request: GateRequest): string {
  if (request.path.startsWith("/staff")) request.userName = "Marit";
  return \`\${request.path} for \${request.userName ?? "a visitor"}\`;
}

console.log(visit("/staff/keys", signIn));
console.log(visit("/shop", signIn));`,
      compilerResult: `No errors.`,
      output: `/staff/keys for Marit
/shop for a visitor`,
      note: `The wrong version lacks the import at the top. It is a global file, so it replaces the package's description by its own, and suddenly visit does not exist any more.`
    },
    {
      heading: `4.2 New behaviour needs new code`,
      level: `advanced`,
      paragraphs: [
        `Types describe, they do not implement. If you add a method to a class by augmentation, you also have to put it on the prototype, and the file that does so has to be loaded. Declaration and implementation in one file, imported by the entry file, is the arrangement that works.`,
        `There is a trap in the same corner. An augmentation may also contain a completely new export, and the compiler accepts it. The real module does not have it, so the import fails when the program is linked.`
      ],
      analogy: `A new line on the menu does not teach the cook the dish. Somebody has to go into the kitchen first, and only then does the menu get printed.`,
      wrongCode: `// file: playlist.ts
export class Playlist {
  readonly songs: string[] = [];
}
// file: shuffle.ts
import "./playlist.js";
declare module "./playlist.js" {
  interface Playlist {
    reversed(): string[];
  }
}
// file: index.ts
import "./shuffle.js";
import { Playlist } from "./playlist.js";
const evening = new Playlist();
evening.songs.push("Low Tide", "Paper Boats");
console.log(evening.reversed());`,
      compilerError: `No compiler error. At runtime:
TypeError: evening.reversed is not a function`,
      code: `// file: playlist.ts
export class Playlist {
  readonly songs: string[] = [];
}
// file: reversed.ts
import { Playlist } from "./playlist.js";

declare module "./playlist.js" {
  interface Playlist {
    reversed(): string[];
  }
}
Playlist.prototype.reversed = function (): string[] {
  return [...this.songs].reverse();
};
// file: index.ts
import "./reversed.js";
import { Playlist } from "./playlist.js";

const evening = new Playlist();
evening.songs.push("Low Tide", "Paper Boats");
console.log(evening.reversed());`,
      compilerResult: `No errors.`,
      output: `[ 'Paper Boats', 'Low Tide' ]`,
      note: `For your own classes, simply write the method into the class. The pattern is for plugins and for code you cannot edit.`
    },
    {
      heading: `4.3 When the name of the module does not match`,
      level: `advanced`,
      paragraphs: [
        `An augmentation needs a target. If the compiler cannot resolve the name, it reports TS2664 and says that the module cannot be found. Usually it is a typo, a missing installation, or an ambient declaration written into a normal .ts file.`,
        `The last case is worth recognising. You want to create a module, but you are in a file that is a module itself, so the compiler assumes that you want to extend one.`
      ],
      analogy: `You bring a new shelf for a cupboard. If there is no cupboard in the room, a shelf is not the solution, whatever its quality.`,
      wrongCode: `// file: index.ts
declare module "sundial-kit" {
  export function hourAt(degrees: number): number;
}

console.log("where does this module come from?");`,
      compilerError: `index.ts(1,16): error TS2664: Invalid module name in augmentation, module 'sundial-kit' cannot be found.`,
      code: `// file: node_modules/sundial-kit/package.json
{ "name": "sundial-kit", "version": "1.0.0", "type": "module", "main": "index.js" }
// file: node_modules/sundial-kit/index.js
export const hourAt = (degrees) => 6 + degrees / 15;
// file: types/sundial-kit.d.ts
declare module "sundial-kit" {
  export function hourAt(degrees: number): number;
}
// file: index.ts
import { hourAt } from "sundial-kit";

console.log(hourAt(0), hourAt(90));`,
      compilerResult: `No errors.`,
      output: `6 12`,
      note: `Creating belongs in a .d.ts without top-level imports. Extending belongs in a file with one. If you remember a single sentence of this lesson, take this one.`
    }
  ]
};
