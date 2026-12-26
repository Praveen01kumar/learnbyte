import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `3. What leaks into the public types`,
  level: `intermediate`,
  paragraphs: [
    `A declaration has to be complete. When an exported function returns something, the .d.ts must be able to spell the type of it. Whatever is needed for this gets pulled in: interfaces you never exported, types of your dependencies, the shape of internal objects.`,
    `Often tsc manages it silently, which is the leak you should worry about. Sometimes it cannot find a way to write the type down and reports an error from the 4000 range. These errors appear only with declaration switched on. A project can live for years without them, until the day somebody turns it into a library.`,
    `The two errors below come up most. TS4060 says that a return type uses a name which nobody outside can see. TS4094 says that an anonymous class with private members was exported, and the syntax of declarations has no way to write that.`
  ],
  analogy: `You post a photo of your new desk. The desk is what you wanted to show. Behind it you can also see the calendar with all your appointments.`,
  wrongCode: `export function planSeams(width: number) {
  interface Seam {
    at: number;
  }
  const seams: Seam[] = [{ at: width / 2 }];
  return seams;
}

export const makeCutter = () =>
  class {
    private blade = 45;
    cut(): number {
      return this.blade;
    }
  };`,
  compilerError: `index.ts(1,17): error TS4060: Return type of exported function has or is using private name 'Seam'.
index.ts(9,14): error TS4094: Property 'blade' of exported class expression may not be private or protected.`,
  code: `export interface Seam {
  at: number;
}

export interface Cutter {
  cut(): number;
}

class RotaryCutter implements Cutter {
  private blade = 45;
  cut(): number {
    return this.blade;
  }
}

export function planSeams(width: number): Seam[] {
  return [{ at: width / 2 }];
}

export function makeCutter(): Cutter {
  return new RotaryCutter();
}

console.log(planSeams(90)[0]?.at, makeCutter().cut());`,
  compilerResult: `No errors.`,
  emittedJs: `// index.d.ts
export interface Seam {
    at: number;
}
export interface Cutter {
    cut(): number;
}
export declare function planSeams(width: number): Seam[];
export declare function makeCutter(): Cutter;`,
  output: `45 45`,
  note: `RotaryCutter is absent from the declaration. Returning an interface you defined keeps the class private, and you can replace it later without telling anyone.`,
  mistakes: [
    `Switching declaration off to get rid of a 4000 error in a library. The error points at something users could not have named either.`,
    `Exporting internal types one after another until the errors stop. Annotate the public function with a small public type instead.`
  ],
  edgeCases: [
    `A non-exported interface can still appear in the .d.ts, without the export keyword. Users see it in tooltips and cannot import it, which is irritating when they want to write a function that takes it.`
  ],
  subsections: [
    {
      heading: `3.1 Types of your dependencies`,
      level: `advanced`,
      paragraphs: [
        `When your function returns an object that came from another package, that package becomes part of your public contract. If it publishes a new major version, your types change with it. And your users need its types installed, or they get errors in your .d.ts, or any without a message when skipLibCheck is on.`,
        `There is a second problem, TS2742. It appears when the inferred type lives in a package you do not depend on directly, only through somebody else. The compiler would have to write a path into the innards of node_modules, and it refuses. The remedy is the same in both cases: describe the part you need with a type of your own.`
      ],
      analogy: `You recommend a restaurant because of its bread. The bread comes from a baker across town. When the baker retires, people complain to you.`,
      wrongCode: `// file: node_modules/pattern-hub/package.json
{ "name": "pattern-hub", "version": "2.0.0", "type": "module", "types": "index.d.ts" }
// file: node_modules/pattern-hub/index.d.ts
import { Stencil } from "stencil-core";
export declare function loadStencil(name: string): Stencil;
// file: node_modules/pattern-hub/node_modules/stencil-core/package.json
{ "name": "stencil-core", "version": "1.0.0", "type": "module", "types": "index.d.ts" }
// file: node_modules/pattern-hub/node_modules/stencil-core/index.d.ts
export interface Stencil { name: string; points: number[] }
// file: index.ts
import { loadStencil } from "pattern-hub";

export const star = loadStencil("star");`,
      compilerError: `index.ts(3,14): error TS2742: The inferred type of 'star' cannot be named without a reference to 'pattern-hub/node_modules/stencil-core'. This is likely not portable. A type annotation is necessary.`,
      code: `// file: node_modules/pattern-hub/package.json
{ "name": "pattern-hub", "version": "2.0.0", "type": "module", "main": "index.js", "types": "index.d.ts" }
// file: node_modules/pattern-hub/index.js
export const loadStencil = (name) => ({ name, points: [0, 5, 9] });
// file: node_modules/pattern-hub/index.d.ts
export declare function loadStencil(name: string): { name: string; points: number[] };
// file: index.ts
import { loadStencil } from "pattern-hub";

export interface QuiltStencil {
  readonly name: string;
  readonly points: readonly number[];
}

export function starStencil(): QuiltStencil {
  return loadStencil("star");
}

console.log(starStencil().points.length);`,
      compilerResult: `No errors.`,
      emittedJs: `// index.d.ts
export interface QuiltStencil {
    readonly name: string;
    readonly points: readonly number[];
}
export declare function starStencil(): QuiltStencil;`,
      output: `3`,
      note: `Search your generated .d.ts files for import lines. Each one is a package your users depend on, whether you intended it or not.`
    },
    {
      heading: `3.2 Marking parts as internal`,
      level: `intermediate`,
      paragraphs: [
        `Some exports are needed by your other packages and are not meant for the public. Put a documentation comment with @internal above them and set stripInternal. The compiler then leaves them out of the .d.ts. The JavaScript still exports them.`,
        `In the output, resetCounter is gone from the declaration and works at runtime. This is a hint, not a lock. A JavaScript user can call the function, and so can anybody who writes a declaration for it. A real lock is an export map that does not list the file, which you will see in the next topic.`
      ],
      analogy: `The staff entrance has no sign. That is enough to keep visitors out, and everybody who works there knows the door.`,
      code: `let stitches = 0;

export function stitch(times: number): number {
  stitches += times;
  return stitches;
}

/** @internal used by the test suite */
export function resetCounter(): void {
  stitches = 0;
}

export interface MachineState {
  speed: number;
  /** @internal */
  motorTicks: number;
}

stitch(40);
resetCounter();
const state: MachineState = { speed: 3, motorTicks: 9000 };
console.log(stitch(5), state.speed);`,
      compilerResult: `No errors.`,
      emittedJs: `// index.d.ts
export declare function stitch(times: number): number;
export interface MachineState {
    speed: number;
}`,
      output: `5 3`,
      note: `Be careful with members of an interface. Here users can create a MachineState without motorTicks, and your code might read it. Stripping is safe for things users receive, less so for things they build.`
    }
  ]
};
