import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `1. Two blocks, one namespace`,
  level: `beginner`,
  paragraphs: [
    `The simplest case is a namespace declared twice. The exported members of both blocks end up in one container. Callers cannot tell in which block a member was written.`,
    `Internally the compiler binds both declarations to the same symbol. While reading the file it meets the name, creates a symbol and an export table, and on the second declaration it finds the symbol and adds to the table. A set of flags on each symbol says which other kinds of declarations may join. Two namespaces are always compatible.`,
    `Inside the second block you may use exported members of the first by their bare names. It feels as if the blocks were one, with an exception that the first subsection is about.`
  ],
  analogy: `Two people fill in the same guest list, one at the front door and one at the garden gate. In the evening there is a single list, and nobody asks which entrance a guest used.`,
  wrongCode: `namespace Trail {
  export const lengthKm = 14;
}

namespace Trail {
  export const lengthKm = 9;
}`,
  compilerError: `index.ts(2,16): error TS2451: Cannot redeclare block-scoped variable 'lengthKm'.
index.ts(6,16): error TS2451: Cannot redeclare block-scoped variable 'lengthKm'.`,
  code: `namespace Trail {
  export const lengthKm = 14;
}

namespace Trail {
  export function hours(speedKmh: number): string {
    return \`\${(lengthKm / speedKmh).toFixed(1)} h\`;
  }
}

console.log(Trail.hours(4));
console.log(Object.keys(Trail));`,
  compilerResult: `No errors.`,
  output: `3.5 h
[ 'lengthKm', 'hours' ]`,
  note: `Merging combines, it never overrides. If both blocks export the same constant, you get an error on each of them.`,
  mistakes: [
    `Trying to replace a member of an existing namespace by declaring it again.`,
    `Splitting a namespace within a single file for no reason. Readers will miss the second half.`
  ],
  edgeCases: [
    `Blocks merge only if they live in the same scope. Two modules that each declare a namespace Trail have two separate containers.`
  ],
  subsections: [
    {
      heading: `1.1 Private members stay in their own block`,
      level: `intermediate`,
      paragraphs: [
        `A member without export belongs to the block in which it was written. Not to the namespace, to the block. The other half cannot see it, although it carries the same name and sits ten lines below.`,
        `The compiled code shows why. Each block becomes its own function, and a local variable of one function is out of reach for another.`
      ],
      analogy: `Two shifts share one workshop. The tools on the wall belong to both. The sandwich in the morning shift's lunchbox does not.`,
      wrongCode: `namespace Quarry {
  const secretDepth = 80;
}

namespace Quarry {
  export function depth(): number {
    return secretDepth;
  }
}`,
      compilerError: `index.ts(7,12): error TS2304: Cannot find name 'secretDepth'.`,
      code: `namespace Quarry {
  const blastsPerDay = 3;
  export const schedule = \`\${blastsPerDay} blasts a day\`;
}

namespace Quarry {
  const warning = "wear a helmet";
  export function sign(): string {
    return \`\${schedule}, \${warning}\`;
  }
}

console.log(Quarry.sign());`,
      compilerResult: `No errors.`,
      emittedJs: `var Quarry;
(function (Quarry) {
    const blastsPerDay = 3;
    Quarry.schedule = \`\${blastsPerDay} blasts a day\`;
})(Quarry || (Quarry = {}));
(function (Quarry) {
    const warning = "wear a helmet";
    function sign() {
        return \`\${Quarry.schedule}, \${warning}\`;
    }
    Quarry.sign = sign;
})(Quarry || (Quarry = {}));
console.log(Quarry.sign());`,
      output: `3 blasts a day, wear a helmet`,
      note: `In the output, schedule inside sign was rewritten to Quarry.schedule. The compiler replaces the bare name with a property read whenever the member comes from another block.`
    },
    {
      heading: `1.2 What happens when both blocks use one name`,
      level: `intermediate`,
      paragraphs: [
        `For exported members with equal names the usual merging rules apply once more, one level down. Two interfaces combine their properties. Two nested namespaces combine as well. Constants, classes and type aliases do not, and neither do two functions with bodies.`,
        `That last case surprises people who expect overloads. Overloads belong to one implementation and have to be written together.`
      ],
      analogy: `Two families bring salad to a party, and it goes into one bowl. Two families bring a birthday cake with different names on it, and somebody has to have a conversation.`,
      wrongCode: `namespace Beehive {
  export function inspect(frame: number): string {
    return \`frame \${frame}\`;
  }
}

namespace Beehive {
  export function inspect(name: string): string {
    return \`hive \${name}\`;
  }
}`,
      compilerError: `index.ts(2,19): error TS2393: Duplicate function implementation.
index.ts(8,19): error TS2393: Duplicate function implementation.`,
      code: `namespace Beehive {
  export interface Colony {
    queen: string;
  }
}

namespace Beehive {
  export interface Colony {
    frames: number;
  }
  export function describe(colony: Colony): string {
    return \`\${colony.queen} rules over \${colony.frames} frames\`;
  }
}

console.log(Beehive.describe({ queen: "Isolde", frames: 11 }));`,
      compilerResult: `No errors.`,
      output: `Isolde rules over 11 frames`,
      note: `After the merge, Colony requires both properties everywhere, also in code written before the second block existed. Adding a required property this way can break callers far away.`
    }
  ]
};
