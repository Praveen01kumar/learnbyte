import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `4. Adding to the global scope from a module`,
  level: `intermediate`,
  paragraphs: [
    `Inside a module, a plain declare const is only visible in that module. To add something to the global scope, write a declare global block. Its content is merged with what is already global, for the entire program.`,
    `The block may contain var, const, function, interfaces and namespaces. It is only allowed in a module, or inside an ambient module. In a plain script you get TS2669, and there you do not need it, since every declaration is global already.`,
    `One detail about globalThis surprises nearly everybody. Only names declared with var or function are visible as properties of globalThis. Names declared with const, let or class are not. This mirrors the behaviour of real scripts. So if you want to write globalThis.requestCount, declare it with var.`
  ],
  analogy: `Anyone may sing in their own flat. To put something on the programme of the whole house you have to write it on the board downstairs, in the column meant for it.`,
  wrongCode: `declare global {
  const requestCount: number;
}

globalThis.requestCount = 1;`,
  compilerError: `index.ts(5,12): error TS2339: Property 'requestCount' does not exist on type 'typeof globalThis'.`,
  code: `declare global {
  var requestCount: number;
}

globalThis.requestCount = 0;

function handle(path: string): string {
  requestCount += 1;
  return \`\${path} is request \${globalThis.requestCount}\`;
}

console.log(handle("/menu"));
console.log(handle("/orders"));`,
  compilerResult: `No errors.`,
  output: `/menu is request 1
/orders is request 2`,
  note: `Linters often forbid var. In a declare global block it is the right word, so add an exception for that line.`,
  mistakes: [
    `Declaring a global and forgetting to assign it. declare global has no more effect at runtime than any other declaration.`,
    `Using globals to avoid passing arguments. The types make it look safe, while the order of initialisation is still up to you.`
  ],
  edgeCases: [
    `Augmentations apply to the whole program as soon as the file is part of it. It does not matter whether the file that uses the name imports the augmentation.`
  ],
  subsections: [
    {
      heading: `4.1 Extending interfaces that already exist`,
      level: `intermediate`,
      paragraphs: [
        `Interfaces with the same name merge, and that includes the built-in ones. You can add a member to Window, to Array or to the type of process.env. For the environment, the interface is called ProcessEnv and sits in the namespace NodeJS.`,
        `Describing the variables your program expects gives you completion and catches typos in the names. It does not check that they are set, so keep them optional.`
      ],
      analogy: `The city adds a field "bicycle parking" to the existing form for building permits. Nobody prints a new form, and nobody is forced to build a rack.`,
      wrongCode: `declare global {
  namespace NodeJS {
    interface ProcessEnv {
      KIOSK_PORT?: string;
    }
  }
}

const port: number = process.env.KIOSK_PORT;
console.log(port);`,
      compilerError: `index.ts(9,7): error TS2322: Type 'string | undefined' is not assignable to type 'number'.
  Type 'undefined' is not assignable to type 'number'.`,
      code: `declare global {
  namespace NodeJS {
    interface ProcessEnv {
      KIOSK_PORT?: string;
      KIOSK_MODE?: "demo" | "live";
    }
  }
}

process.env.KIOSK_PORT = "8088";

const port = Number(process.env.KIOSK_PORT ?? "3000");
const mode = process.env.KIOSK_MODE ?? "demo";
console.log(port + 1, mode);`,
      compilerResult: `No errors.`,
      output: `8089 demo`,
      note: `Environment variables are always strings. Declaring one as number compiles and is wrong, and then "8088" + 1 gives "80881".`
    },
    {
      heading: `4.2 Declaring an extra method on a global interface`,
      level: `advanced`,
      paragraphs: [
        `You can teach Array a new method in two steps. The interface tells the compiler, and an assignment to the prototype does the work. Both have to be there, and the file with the assignment has to be imported before the first use.`,
        `Should you? In an application almost never. Another library, or a later version of JavaScript, may use the same name with a different meaning. A plain function has none of these problems. You should still be able to read the pattern, because older codebases are full of it.`
      ],
      analogy: `You may write a new rule into the club's statutes. It binds the members who join next year, too, and they will ask what you were thinking.`,
      wrongCode: `interface Array<T> {
  everyOther(): T[];
}

console.log(["mon", "tue", "wed"].everyOther());`,
      compilerError: `index.ts(5,35): error TS2339: Property 'everyOther' does not exist on type 'string[]'.`,
      code: `// file: every-other.ts
declare global {
  interface Array<T> {
    everyOther(): T[];
  }
}

Object.defineProperty(Array.prototype, "everyOther", {
  value: function <T>(this: T[]): T[] {
    return this.filter((_, index) => index % 2 === 0);
  },
});
export {};
// file: index.ts
import "./every-other.js";

const shifts = ["mon", "tue", "wed", "thu", "fri"];
console.log(shifts.everyOther());
console.log(Object.keys(shifts).length);`,
      compilerResult: `No errors.`,
      output: `[ 'mon', 'wed', 'fri' ]
5`,
      note: `The wrong version declares a new local interface called Array in its own module and does not touch the global one. Without declare global, nothing is merged.`
    }
  ]
};
