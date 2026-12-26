import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `5. Working with long paths`,
  level: `intermediate`,
  paragraphs: [
    `Deep trees are readable in the declaration and tiring in the code that uses them. Two techniques help. An import alias can stand for a complete branch, not only for a single function, so one line at the top replaces three segments everywhere below. And a parent can re-export a favourite from deep inside, giving callers a shortcut.`,
    `An alias to a branch keeps its types and its values together. That is where it beats a const, which would give you the functions but leave the interfaces behind.`
  ],
  analogy: `Regular visitors of a huge department store use the side entrance next to the shoes. The building is as large as ever, they have simply stopped walking through perfume.`,
  wrongCode: `namespace Shipyard.Dock.Crane {
  export interface Load {
    tonnes: number;
  }
  export const limit = 40;
}

const Crane = Shipyard.Dock.Crane;
const steel: Crane.Load = { tonnes: 12 };`,
  compilerError: `index.ts(9,14): error TS2503: Cannot find namespace 'Crane'.`,
  code: `namespace Shipyard.Dock.Crane {
  export interface Load {
    tonnes: number;
  }
  export const limit = 40;
  export function trips(loads: Load[]): number {
    const total = loads.reduce((sum, load) => sum + load.tonnes, 0);
    return Math.ceil(total / limit);
  }
}

import Crane = Shipyard.Dock.Crane;

const cargo: Crane.Load[] = [{ tonnes: 35 }, { tonnes: 22 }];
console.log(Crane.trips(cargo));`,
  compilerResult: `No errors.`,
  output: `2`,
  note: `The error in the wrong version is TS2503, "Cannot find namespace". Your const is a value, and a type path needs a namespace on its left side.`,
  mistakes: [
    `Defining the same alias with different short names in every file. Agree on one.`,
    `Aliasing a leaf called format or parse without its parent. Out of context the short name tells nobody what it formats.`
  ],
  edgeCases: [
    `You can only alias what is exported. A path through a private level fails in an alias just as it does in a call.`
  ],
  subsections: [
    {
      heading: `5.1 Aliases inside the tree`,
      level: `intermediate`,
      paragraphs: [
        `An alias may also stand inside a namespace. There it is private by default and helps a branch that often uses a distant cousin. With export in front, it becomes a shortcut that callers can use as well.`,
        `Many large declaration files use the exported form to offer one type under two paths.`
      ],
      analogy: `An office on the fourth floor keeps a direct line to the warehouse. With a little sign on the phone, visitors may use it too.`,
      code: `namespace Vineyard {
  export namespace Cellar.Barrels {
    export interface Barrel {
      grape: string;
      litres: number;
    }
    export const standard = 225;
  }

  import Barrels = Cellar.Barrels;
  export import Barrel = Cellar.Barrels.Barrel;

  export function fill(grape: string): Barrel {
    return { grape, litres: Barrels.standard };
  }
}

const merlot: Vineyard.Barrel = Vineyard.fill("Merlot");
console.log(\`\${merlot.grape}: \${merlot.litres} l\`);
console.log("Barrels" in Vineyard);`,
      compilerResult: `No errors.`,
      output: `Merlot: 225 l
false`,
      note: `Barrels without export stays internal, as the last line shows. The exported Barrel is a type, so it leaves no property behind either.`
    },
    {
      heading: `5.2 Nested trees in declaration files`,
      level: `advanced`,
      paragraphs: [
        `You will read more nested namespaces than you write, because typings for older global libraries describe objects with sub-objects that way. In a declaration file every level is ambient and members count as exported without the keyword.`,
        `To use such typings, translate the path in the documentation of the library one to one. chart.axis.format becomes Chart.Axis.format in the types only if the author named it so, which is why jumping to the definition is faster than guessing.`
      ],
      analogy: `The map in the lobby of a hospital shows wings, floors and rooms. You did not build the place, but the drawing lets you say precisely where you want to go.`,
      wrongCode: `// file: gauges.d.ts
declare namespace Gauges {
  namespace Dial {
    interface Options {
      max: number;
    }
  }
}
// file: index.ts
const options: Gauges.Dial.Options = { max: 120, min: 0 };`,
      compilerError: `index.ts(1,50): error TS2322: Type '{ max: number; min: number; }' is not assignable to type 'Options'.
  Object literal may only specify known properties, and 'min' does not exist in type 'Options'.`,
      code: `// file: gauges.d.ts
declare namespace Gauges {
  namespace Dial {
    interface Options {
      max: number;
    }
    function draw(value: number, options: Options): string;
  }
}
// file: index.ts
Object.assign(globalThis, {
  Gauges: {
    Dial: {
      draw: (value: number, options: { max: number }) =>
        "#".repeat(Math.round((value / options.max) * 10)).padEnd(10, "."),
    },
  },
});

const options: Gauges.Dial.Options = { max: 120 };
console.log(Gauges.Dial.draw(84, options));`,
      compilerResult: `No errors.`,
      output: `#######...`,
      note: `The object passed to globalThis stands in for the script that would normally create the library. In a real project you would only have the declaration.`
    }
  ]
};
