import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `4. One namespace in several files`,
  level: `advanced`,
  paragraphs: [
    `In a project without modules, a namespace can grow over many files. Each file opens the block again with the same name and adds members. The checker sees one container, and at runtime the Name || (Name = {}) trick makes the pieces land on one object.`,
    `This works only for script files, meaning files with no top-level import or export. All scripts share one global scope in the checker, mirroring what script tags do on a page. Add an export to one of them and it becomes a module, with a private namespace that merely has the same name.`,
    `Two things are then up to you. The compiler has to know about every file, and the resulting scripts have to run in the right order. A module system does both for you. Here you do it with reference comments and either several script tags or a single bundled file.`
  ],
  analogy: `Three people write one cookbook on loose sheets. The binder with the title on the cover makes it a book, and somebody has to put the sheets in order, or dessert comes before the shopping list.`,
  tsconfig: `{
  "compilerOptions": {
    "target": "ES2022",
    "module": "none",
    "moduleDetection": "auto",
    "outFile": "bundle.js",
    "strict": true
  }
}`,
  wrongCode: `// file: index.ts
console.log(Ferry.fare(3));
// file: fares.ts
namespace Ferry {
  export function fare(zones: number): number {
    return 2 + zones * 1.5;
  }
}
export {};`,
  compilerError: `index.ts(1,13): error TS2304: Cannot find name 'Ferry'.`,
  code: `// file: index.ts
/// <reference path="fares.ts" />
/// <reference path="timetable.ts" />
console.log(Ferry.fare(3), Ferry.departures("Skagen").join(" "));
// file: fares.ts
namespace Ferry {
  export function fare(zones: number): number {
    return 2 + zones * 1.5;
  }
}
// file: timetable.ts
namespace Ferry {
  export function departures(port: string): string[] {
    return [\`\${port} 08:10\`, \`\${port} 12:40\`];
  }
}`,
  compilerResult: `No errors. One bundle.js comes out, with both Ferry blocks placed before the code that uses them.`,
  emittedJs: `"use strict";
var Ferry;
(function (Ferry) {
    function fare(zones) {
        return 2 + zones * 1.5;
    }
    Ferry.fare = fare;
})(Ferry || (Ferry = {}));
var Ferry;
(function (Ferry) {
    function departures(port) {
        return [\`\${port} 08:10\`, \`\${port} 12:40\`];
    }
    Ferry.departures = departures;
})(Ferry || (Ferry = {}));
/// <reference path="fares.ts" />
/// <reference path="timetable.ts" />
console.log(Ferry.fare(3), Ferry.departures("Skagen").join(" "));`,
  output: `6.5 Skagen 08:10 Skagen 12:40`,
  note: `In a browser without outFile you list the compiled files as script tags in the same order: fares, timetable, index.`,
  mistakes: [
    `Adding a single export to one file of the set. It silently leaves the shared scope and its members disappear for everybody else.`,
    `Relying on the alphabetical order in which files happen to be found. It works until somebody renames a file.`
  ],
  edgeCases: [
    `outFile only combines files when module is none, amd or system. It is no replacement for a bundler, and TypeScript 6.0 dropped the option, so treat it as knowledge for maintaining old builds.`
  ],
  subsections: [
    {
      heading: `4.1 Script files share one scope`,
      level: `intermediate`,
      paragraphs: [
        `Before you split anything, know what you are sharing. Two scripts that both declare a top-level constant with the same name conflict, although neither mentions the other. Sharing names is the default there, not the exception.`,
        `This is the problem a namespace was invented for. Wrap each file's constants in a container and only the container names have to be unique.`
      ],
      analogy: `In an open-plan office everybody hears everybody. Two people called Alex need nicknames. Give each team a room with a door and both can simply be Alex.`,
      tsconfig: `{
  "compilerOptions": {
    "strict": true,
    "module": "commonjs",
    "moduleDetection": "auto"
  }
}`,
      wrongCode: `// file: canoe.ts
const capacity = 2;
// file: index.ts
const capacity = 48;
console.log(capacity);`,
      compilerError: `canoe.ts(1,7): error TS2451: Cannot redeclare block-scoped variable 'capacity'.
index.ts(1,7): error TS2451: Cannot redeclare block-scoped variable 'capacity'.`,
      code: `// file: canoe.ts
namespace Canoe {
  export const capacity = 2;
}
// file: index.ts
namespace Bus {
  export const capacity = 48;
}

console.log(Bus.capacity);`,
      compilerResult: `No errors.`,
      output: `48`,
      note: `The error is reported in both files. If you see TS2451 pointing at a file you never touched, one of the two is a script by accident. Adding export {} makes it a module.`
    },
    {
      heading: `4.2 Reference comments decide the order`,
      level: `advanced`,
      paragraphs: [
        `A line such as /// <reference path="rates.ts" /> at the very top of a file tells the compiler two things: include that file in the program, and place it before this one when a single output file is produced. It is a comment, so it has no effect on JavaScript and none at all below the first statement.`,
        `Leave it out and the files are combined in the order the compiler received them. Type checking still succeeds, since the checker does not care about order. The failure waits for runtime.`
      ],
      analogy: `An orchestra score lists every part. The musicians can all be present and in tune, and it still goes wrong if the second movement is played first.`,
      wrongCode: `// file: index.ts
console.log(Customs.duty(200));
// file: rates.ts
namespace Customs {
  export const duty = (value: number): number => value * 0.12;
}`,
      compilerError: `No compiler error. At runtime:
TypeError: Cannot read properties of undefined (reading 'duty')`,
      code: `// file: index.ts
/// <reference path="rates.ts" />
console.log(Customs.duty(200));
// file: rates.ts
namespace Customs {
  export const duty = (value: number): number => value * 0.12;
}`,
      compilerResult: `No errors.`,
      output: `24`,
      note: `Each file should reference what it uses directly. If file C needs B and B needs A, the compiler follows the chain and sorts all three.`
    }
  ]
};
