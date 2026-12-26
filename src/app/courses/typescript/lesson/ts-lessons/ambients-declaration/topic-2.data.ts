import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `2. Ambient classes and namespaces`,
  level: `intermediate`,
  paragraphs: [
    `A class from a foreign script is described with declare class. You list the constructor, the properties and the methods, all without bodies. The name is then a value and a type, exactly like a normal class, so you can construct it, extend it and use it after instanceof.`,
    `A library that puts one object with many members into the global scope is described with declare namespace. Inside it, everything is ambient already, and you do not repeat the word declare for each member. Everything is also visible from outside, even without export.`,
    `You need not describe a library completely. List what you use. A short, correct description is worth more than a long one that somebody guessed.`
  ],
  analogy: `A sketch of a rented flat for the furniture company shows doors, windows and the narrow staircase. It leaves out the wiring, since nobody asked and you do not know.`,
  wrongCode: `declare class Winch {
  constructor(maxMetres: number);
  pull(metres: number): number {
    return metres;
  }
}`,
  compilerError: `index.ts(3,32): error TS1183: An implementation cannot be declared in ambient contexts.`,
  code: `// file: winch.js
globalThis.Winch = class {
  constructor(maxMetres) {
    this.maxMetres = maxMetres;
    this.out = 0;
  }
  pull(metres) {
    this.out = Math.min(this.out + metres, this.maxMetres);
    return this.out;
  }
};
// file: index.ts
import "./winch.js";

declare class Winch {
  constructor(maxMetres: number);
  readonly out: number;
  pull(metres: number): number;
}

class LoggingWinch extends Winch {
  override pull(metres: number): number {
    const result = super.pull(metres);
    console.log(\`pulled \${metres}, cable out \${result}\`);
    return result;
  }
}

const winch = new LoggingWinch(50);
winch.pull(30);
winch.pull(30);
console.log(winch instanceof Winch, winch.out);`,
  compilerResult: `No errors.`,
  output: `pulled 30, cable out 30
pulled 30, cable out 50
true 50`,
  note: `out is writable in the JavaScript class. The declaration says readonly because callers should not touch it. You are allowed to be stricter than reality.`,
  mistakes: [
    `Copying method bodies into a declaration. The compiler answers with TS1183, since an implementation cannot be declared in an ambient context.`,
    `Describing members you never tested. A wrong type in a declaration is worse than a missing one.`
  ],
  edgeCases: [
    `Private members in an ambient class are written without a type, for example private raw. They only reserve the name.`
  ],
  subsections: [
    {
      heading: `2.1 A function with properties`,
      level: `intermediate`,
      paragraphs: [
        `Many older libraries are a function that also carries properties: call it, or read its version. Write a declare function and a declare namespace with the same name. TypeScript merges the two into one symbol.`,
        `Types that belong to the library can sit in the namespace as well, so nothing leaks into the global scope.`
      ],
      analogy: `A Swiss army knife is a knife first. The other tools fold out of the same handle.`,
      wrongCode: `declare function gauge(bar: number): string;
declare namespace gauge {
  const version: string;
}

console.log(gauge.versoin);`,
      compilerError: `index.ts(6,19): error TS2551: Property 'versoin' does not exist on type 'typeof gauge'. Did you mean 'version'?`,
      code: `// file: gauge.js
globalThis.gauge = Object.assign(
  (bar, options = {}) => \`\${options.label ?? "pressure"}: \${bar} bar\`,
  { version: "1.4", units: { psiPerBar: 14.5 } },
);
// file: index.ts
import "./gauge.js";

declare function gauge(bar: number, options?: gauge.Options): string;
declare namespace gauge {
  interface Options {
    label?: string;
  }
  const version: string;
  namespace units {
    const psiPerBar: number;
  }
}

const options: gauge.Options = { label: "tyre" };
console.log(gauge(2.5, options));
console.log(gauge.version, gauge.units.psiPerBar * 2);`,
      compilerResult: `No errors.`,
      output: `tyre: 2.5 bar
1.4 29`,
      note: `Nested namespaces describe nested objects. If the nested part is plain data, an object type on a const does the same with fewer words.`
    },
    {
      heading: `2.2 Ambient enums and their trap`,
      level: `advanced`,
      paragraphs: [
        `declare enum says that an enum object exists at runtime. Reading a member produces a property access on that object, so the object has to be there.`,
        `declare const enum is different. Its members are inserted as numbers during compilation, and no object is needed. That is tempting, but the numbers are frozen into your build. If the library changes them in the next version, your code continues with the old ones. Tools that compile single files cannot do the insertion at all.`
      ],
      analogy: `One friend looks up the bus number every morning. The other learned it by heart years ago and is standing at the stop of a line that no longer exists.`,
      wrongCode: `declare enum Priority {
  Low,
  High = 5,
}

const chosen = Priority.High;
console.log(chosen);`,
      compilerError: `No compiler error. At runtime:
ReferenceError: Priority is not defined`,
      code: `// file: priority.js
globalThis.Priority = { Low: 0, High: 5 };
// file: index.ts
import "./priority.js";

declare enum Priority {
  Low,
  High = 5,
}
declare const enum Margin {
  Small = 4,
  Large = 16,
}

console.log(Priority.High);
console.log(Margin.Large);`,
      compilerResult: `No errors.`,
      emittedJs: `import "./priority.js";
console.log(Priority.High);
console.log(16 /* Margin.Large */);`,
      output: `5
16`,
      note: `Compare the two console.log lines in the emitted code. One reads an object, the other contains the number itself.`
    }
  ]
};
