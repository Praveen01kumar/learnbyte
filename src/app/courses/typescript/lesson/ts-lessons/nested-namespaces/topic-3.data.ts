import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `3. How the compiler looks up a name`,
  level: `intermediate`,
  paragraphs: [
    `When you write a bare name inside a nested namespace, the compiler searches from the inside out: the current block, then the enclosing namespace, then the next one, and finally the file and the global scope. The first match wins, and the search stops there.`,
    `That is why short paths work inside the tree. From a function in Farm.Dairy you can write Dairy.milk or just milk, and both arrive at the same function.`,
    `It also explains the nasty cases. If an inner level uses a name that exists further out, the outer one is hidden. The compiler does not warn you about it. From its point of view you made a choice.`
  ],
  analogy: `Call for Maria in your kitchen and your sister answers. The famous Maria on television has the same name, but your sister is nearer.`,
  wrongCode: `namespace Farm {
  export const unit = "litres";

  export namespace Dairy {
    export const unit = 4;
    export const heading: string = unit;
  }
}`,
  compilerError: `index.ts(6,18): error TS2322: Type 'number' is not assignable to type 'string'.`,
  code: `namespace Farm {
  export const unit = "litres";

  export namespace Dairy {
    const tanks = 4;
    export const heading = \`\${tanks} tanks, measured in \${unit}\`;
  }

  export namespace Eggs {
    const unit = "dozen";
    export const heading = \`measured in \${unit}\`;
  }
}

console.log(Farm.Dairy.heading);
console.log(Farm.Eggs.heading);`,
  compilerResult: `No errors.`,
  output: `4 tanks, measured in litres
measured in dozen`,
  note: `In the wrong version the message complains about number and string, although you were thinking of the outer unit. Whenever a type error looks absurd, check which declaration your editor jumps to.`,
  mistakes: [
    `Reusing generic names such as unit, name or list on several levels of one tree.`,
    `Assuming that the outer value is overwritten. It is hidden inside that block, nothing more.`
  ],
  edgeCases: [
    `Lookup happens entirely at compile time. The depth of the tree does not slow a bare name down when the program runs.`
  ],
  subsections: [
    {
      heading: `3.1 Reaching past a hidden name`,
      level: `intermediate`,
      paragraphs: [
        `When an inner name hides the one you need, write a longer path. Starting from the root namespace always works, provided the root itself is not hidden as well.`,
        `This gives you a practical rule for naming: never call a child the same as its root. A path like Radio.Studio.Radio makes the root unreachable from inside the leaf.`
      ],
      analogy: `If two colleagues are called Jonas, you say "Jonas from accounting". The addition is longer, and nobody has to guess.`,
      wrongCode: `namespace Radio {
  export const frequency = 98.5;
  export namespace Studio {
    export namespace Radio {
      export const onAir = Radio.frequency > 0;
    }
  }
}`,
      compilerError: `index.ts(5,34): error TS2339: Property 'frequency' does not exist on type 'typeof Radio'.`,
      code: `namespace Radio {
  export const frequency = 98.5;

  export namespace Studio {
    const frequency = "twice a day";
    export function describe(): string {
      return \`On \${Radio.frequency} MHz, news \${frequency}\`;
    }
  }
}

console.log(Radio.Studio.describe());`,
      compilerResult: `No errors.`,
      output: `On 98.5 MHz, news twice a day`,
      note: `A long path is a fine answer for one or two places. If you need it everywhere, rename one of the two members.`
    },
    {
      heading: `3.2 A child that hides a global`,
      level: `advanced`,
      paragraphs: [
        `A namespace called Date, Map, Promise or Error is legal, and inside its parent it hides the built-in object of that name. The symptom is a message claiming that something you have used a thousand times cannot be constructed.`,
        `The global object is still there. Reach it through globalThis, or better, give the child a name that describes your domain, such as Calendar.`
      ],
      analogy: `A cafe names its loyalty programme "Money". From then on, every conversation at the till about money needs an extra sentence.`,
      wrongCode: `namespace Clinic {
  export namespace Date {
    export const openOn = ["Mon", "Thu"];
  }

  export function year(iso: string): number {
    return new Date(iso).getUTCFullYear();
  }
}`,
      compilerError: `index.ts(7,16): error TS2351: This expression is not constructable.
  Type 'typeof Date' has no construct signatures.`,
      code: `namespace Clinic {
  export namespace Date {
    export const openOn = ["Mon", "Thu"];
  }

  export function year(iso: string): number {
    return new globalThis.Date(iso).getUTCFullYear();
  }
}

console.log(Clinic.year("2024-02-29T09:00:00Z"));
console.log(Clinic.Date.openOn.join(" and "));`,
      compilerResult: `No errors.`,
      output: `2024
Mon and Thu`,
      note: `The namespace does no harm outside Clinic. Only code within the braces of the parent loses the short name.`
    }
  ]
};
