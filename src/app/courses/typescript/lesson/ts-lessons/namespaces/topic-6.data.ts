import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `6. Where a namespace still earns its place`,
  level: `advanced`,
  paragraphs: [
    `New application code rarely needs one. Two cases remain, and you will run into the first even if you never write a namespace yourself: describing a library that lives in a global variable, and attaching helper types to an interface, class or function of the same name.`,
    `What they share is that the namespace describes or groups types. There is little or no runtime code in it, so the usual objections about bundles and load order do not apply.`,
    `The example shows the second case. An interface and a type-only namespace carry one name, and importing that name brings the helpers along.`
  ],
  analogy: `Hardly anybody buys a fax machine today, yet some clinics and courts accept nothing else. Knowing how to send a fax is useful. Installing one at home is not.`,
  code: `interface Invitation {
  guest: string;
  table: Invitation.Table;
}

namespace Invitation {
  export type Table = "garden" | "hall";
  export type Draft = Partial<Invitation>;
}

function finish(draft: Invitation.Draft): Invitation {
  return { guest: draft.guest ?? "Guest of honour", table: draft.table ?? "hall" };
}

const card = finish({ guest: "Yusuf" });
console.log(card.guest, "sits in the", card.table);`,
  compilerResult: `No errors. Nothing is emitted for either the interface or the namespace.`,
  output: `Yusuf sits in the hall`,
  note: `This is the most defensible use of namespaces in modern code. The rules for sharing a name with a class or function are in the lesson on merging namespaces.`,
  mistakes: [
    `Writing a namespace with declare in a normal source file and expecting an object to exist at runtime. declare only promises that somebody else creates it.`,
    `Using a namespace to group constants when a plain object with as const would do the same without special syntax.`
  ],
  edgeCases: [
    `Many teams enable the no-namespace rule of typescript-eslint. By default it still allows namespaces in declaration files, and an option permits ambient ones elsewhere.`
  ],
  subsections: [
    {
      heading: `6.1 Describing a global library`,
      level: `advanced`,
      paragraphs: [
        `Suppose a legacy page loads a map widget that puts an object named SkiMap on the global scope. There is no package to import, so you describe the object with declare namespace. The members need no export keyword there: inside an ambient namespace they count as exported.`,
        `In the example the first file is the description and globalThis plays the role of the script tag by supplying the real object.`
      ],
      analogy: `The operating manual for a machine that was already bolted to the floor when you moved in. The manual creates no machine, it tells you which buttons exist.`,
      wrongCode: `// file: skimap.d.ts
declare namespace SkiMap {
  function openSlopes(resort: string): number;
}
// file: index.ts
const count: string = SkiMap.openSlopes("Vals");`,
      compilerError: `index.ts(1,7): error TS2322: Type 'number' is not assignable to type 'string'.`,
      code: `// file: skimap.d.ts
declare namespace SkiMap {
  interface Slope {
    name: string;
    open: boolean;
  }
  function slopes(resort: string): Slope[];
}
// file: index.ts
Object.assign(globalThis, {
  SkiMap: {
    slopes: (resort: string) => [
      { name: \`\${resort} North\`, open: true },
      { name: \`\${resort} Glacier\`, open: false },
    ],
  },
});

const open = SkiMap.slopes("Vals").filter((slope) => slope.open);
console.log(open.map((slope) => slope.name));`,
      compilerResult: `No errors.`,
      output: `[ 'Vals North' ]`,
      note: `A wrong declaration is worse than none, because the compiler believes it. Check the description against the real object once in the browser console.`
    },
    {
      heading: `6.2 Tools that compile one file at a time`,
      level: `advanced`,
      paragraphs: [
        `A namespace can be spread over files, and each piece may refer to exports of the others by their bare name. To emit correct code for one piece, a compiler needs to know the rest. Tools that translate files one by one, such as esbuild, swc or Babel, cannot know it.`,
        `The isolatedModules option warns you about code of this kind. With it switched on, a namespace that contains values may not stand in a script file. Newer runtimes raise the bar again: Node versions that run .ts files directly do it by stripping types, and a namespace with values cannot be stripped. TypeScript 5.8 added erasableSyntaxOnly to forbid such syntax completely. That option is course only, not usable in this site's code.`
      ],
      analogy: `Translators who each get one chapter of a novel do fine until a chapter relies on a pun from another one. Either they all read the whole book, or the author avoids that pun.`,
      tsconfig: `{
  "compilerOptions": {
    "strict": true,
    "module": "commonjs",
    "moduleDetection": "auto",
    "isolatedModules": true
  }
}`,
      wrongCode: `namespace LockerRoom {
  export const lockers = 64;
}

console.log(LockerRoom.lockers);`,
      compilerError: `index.ts(1,11): error TS1280: Namespaces are not allowed in global script files when 'isolatedModules' is enabled. If this file is not intended to be a global script, set 'moduleDetection' to 'force' or add an empty 'export {}' statement.`,
      code: `export {};

namespace LockerRoom {
  const lockers = 64;
  export function free(taken: number): number {
    return lockers - taken;
  }
}

console.log(LockerRoom.free(50));`,
      compilerResult: `No errors.`,
      output: `14`,
      note: `One export statement turns the script into a module, and the complaint is gone. The better long-term fix is to drop the namespace.`
    }
  ]
};
