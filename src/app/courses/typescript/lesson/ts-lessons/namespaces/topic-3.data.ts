import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `3. Import aliases for namespace members`,
  level: `intermediate`,
  paragraphs: [
    `Typing the same prefix forty times gets old. TypeScript has a dedicated statement for giving a member a short local name: import, the new name, an equals sign, and the dotted path. No quotes and no from, because nothing is loaded. It points at something that is already in scope.`,
    `Why not simply write a const? For a value a const works. But a const holds a value and nothing else, while an alias carries every meaning of the name along. Alias a class and you can both construct it and use it as a type. Alias an interface, which has no value at all, and it still works.`,
    `When the alias refers to a value and you use it as one, the compiler emits a var that copies the member. When you use it only as a type, it emits nothing.`
  ],
  analogy: `Colleagues call the "Interdepartmental Procurement Coordination Office" simply Procurement. The office has not moved and there is still only one, the short name just saves breath.`,
  wrongCode: `namespace Orchard {
  export interface Tree {
    variety: string;
    kilos: number;
  }
}

const Tree = Orchard.Tree;`,
  compilerError: `index.ts(8,14): error TS2708: Cannot use namespace 'Orchard' as a value.`,
  code: `namespace Orchard {
  export interface Tree {
    variety: string;
    kilos: number;
  }
  export class Basket {
    private kilos = 0;
    add(tree: Tree): this {
      this.kilos += tree.kilos;
      return this;
    }
    weigh(): string {
      return \`\${this.kilos} kg\`;
    }
  }
}

import Tree = Orchard.Tree;
import Basket = Orchard.Basket;

const old: Tree = { variety: "Boskoop", kilos: 85 };
const basket: Basket = new Basket().add(old).add({ variety: "Elstar", kilos: 40 });
console.log(basket.weigh());`,
  compilerResult: `No errors.`,
  emittedJs: `var Orchard;
(function (Orchard) {
    class Basket {
        kilos = 0;
        add(tree) {
            this.kilos += tree.kilos;
            return this;
        }
        weigh() {
            return \`\${this.kilos} kg\`;
        }
    }
    Orchard.Basket = Basket;
})(Orchard || (Orchard = {}));
var Basket = Orchard.Basket;
const old = { variety: "Boskoop", kilos: 85 };
const basket = new Basket().add(old).add({ variety: "Elstar", kilos: 40 });
console.log(basket.weigh());`,
  output: `125 kg`,
  note: `Compare the two aliases in the emitted code. Basket became a variable, Tree is gone.`,
  mistakes: [
    `Writing quotes around the path. With quotes and require it is a different statement that loads a CommonJS module.`,
    `Creating an alias that is just as long as the original, or a one-letter alias that nobody can decode a month later.`
  ],
  edgeCases: [
    `An alias of this kind does not turn a script into a module. Only a top-level import from a file or an export does that.`
  ],
  subsections: [
    {
      heading: `3.1 You cannot assign to an alias`,
      level: `intermediate`,
      paragraphs: [
        `An alias counts as an import, and imports are read-only bindings. Even if the member behind it was declared with let, assigning through the short name is an error. Use the full path when you really mean to change the member.`,
        `Reading has a catch too. The emitted var is filled once, so an alias of a changing number is a snapshot, exactly like a destructured copy.`
      ],
      analogy: `A nickname in your phone lets you call a friend. Editing the nickname does not change the name in his passport.`,
      wrongCode: `namespace Dimmer {
  export let level = 30;
}

import level = Dimmer.level;
level = 80;`,
      compilerError: `index.ts(6,1): error TS2632: Cannot assign to 'level' because it is an import.`,
      code: `namespace Dimmer {
  export let level = 30;
  export function describe(): string {
    return level > 50 ? "bright" : "cosy";
  }
}

import describe = Dimmer.describe;

console.log(describe());
Dimmer.level = 80;
console.log(describe());`,
      compilerResult: `No errors.`,
      output: `cosy
bright`,
      note: `Alias functions, classes and types. Leave mutable variables behind their full name, where a reader can see that they may change.`
    },
    {
      heading: `3.2 Exporting an alias to publish a short name`,
      level: `intermediate`,
      paragraphs: [
        `An alias can itself be exported, from a module or from another namespace. That gives you a small public surface in front of a larger container: callers see the two names you chose, not the internal grouping.`,
        `It is handy in the middle of a migration. The old namespace stays where it is, and new code already imports names from a file.`
      ],
      analogy: `A museum with ten thousand objects in storage puts twenty in the entrance hall. Visitors see a tidy selection, the archive behind it is organised for the staff.`,
      wrongCode: `// file: archive.ts
namespace Archive {
  export const boxes = 312;
}

import boxes = Archive.boxes;
export const label = "archive";
// file: index.ts
import { boxes } from "./archive.js";
console.log(boxes);`,
      compilerError: `index.ts(1,10): error TS2459: Module '"./archive.js"' declares 'boxes' locally, but it is not exported.`,
      code: `// file: archive.ts
namespace Archive {
  export interface Box {
    shelf: string;
    year: number;
  }
  export function oldest(boxes: Box[]): number {
    return Math.min(...boxes.map((box) => box.year));
  }
}

export import oldest = Archive.oldest;
export import Box = Archive.Box;
// file: index.ts
import { oldest, type Box } from "./archive.js";

const boxes: Box[] = [
  { shelf: "R3", year: 1961 },
  { shelf: "B1", year: 1934 },
];
console.log(oldest(boxes));`,
      compilerResult: `No errors.`,
      output: `1934`,
      note: `The order of the words is export import, which looks like a typo the first time you see it. In the wrong version the alias exists, but only inside its own file.`
    }
  ]
};
