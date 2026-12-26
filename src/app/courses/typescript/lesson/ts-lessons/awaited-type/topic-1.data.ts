import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `1. What Awaited gives you`,
  level: `beginner`,
  paragraphs: [
    `Awaited<T> takes a type and returns the type of the expression await x, where x is a T. It is the type-level twin of the await keyword. The keyword works on a value while the program runs, the utility works on a type while the program compiles, and both follow the same rules.`,
    `You need it when there is no value to await at that place. A parameter annotation, an interface field, the element type of an array: these are type positions, and await is not allowed there. Awaited is.`,
    `Inside an async function you usually do not need it at all. Write const x = await load() and the compiler infers the type of x by exactly this logic.`
  ],
  analogy: `A ticket from the dry cleaner is not a jacket, it stands for one. Awaited reads the ticket and tells you "jacket", so that you can already pick a hanger of the right width.`,
  wrongCode: `type Pending = Promise<{ jacket: string }>;

const ready: Pending = { jacket: "grey wool" };`,
  compilerError: `index.ts(3,26): error TS2322: Type '{ jacket: string; }' is not assignable to type 'Pending'.
  Object literal may only specify known properties, and 'jacket' does not exist in type 'Promise<{ jacket: string; }>'.`,
  code: `type Pending = Promise<{ jacket: string }>;
type Ready = Awaited<Pending>;

function hang(item: Ready): string {
  return \`hanging up the \${item.jacket} jacket\`;
}

const order: Pending = Promise.resolve({ jacket: "grey wool" });
console.log(hang(await order));`,
  compilerResult: `No errors. Ready is { jacket: string; }, so hang works with the finished value and knows nothing about promises.`,
  output: `hanging up the grey wool jacket`,
  note: `Functions that process a result should take the result and not the promise. They become easier to test, since you can call them with a plain object.`,
  mistakes: [
    `Writing await Pending in a type annotation. await is an operator for values.`,
    `Expecting Awaited to wait for anything. It has no runtime part and cannot turn asynchronous code into synchronous code.`
  ],
  edgeCases: [
    `Awaited<any> is any and Awaited<unknown> is unknown. What the compiler does not know about the input, it does not know about the output.`
  ],
  subsections: [
    {
      heading: `1.1 Types that are not promises pass through`,
      level: `beginner`,
      paragraphs: [
        `JavaScript lets you await a plain number, and you get the number. Awaited mirrors that. Awaited<number> is number, Awaited<string[]> is string[]. No error, no wrapping.`,
        `This makes the utility safe in generic code, where you do not know whether a caller hands you a promise. A union is handled member by member, so number | Promise<number> collapses to number.`
      ],
      analogy: `A letter opener works on envelopes. Hand it a postcard and it simply gives you the postcard back, because there is nothing to open.`,
      wrongCode: `type Level = Awaited<number | Promise<number>>;

const battery: Level = "full";`,
      compilerError: `index.ts(3,7): error TS2322: Type 'string' is not assignable to type 'number'.`,
      code: `type Level = Awaited<number | Promise<number>>;

const cached = new Map<string, number>([["phone", 81]]);

function readLevel(device: string): number | Promise<number> {
  return cached.get(device) ?? Promise.resolve(device.length);
}

const levels: Level[] = [];
for (const device of ["phone", "headset"]) {
  levels.push(await readLevel(device));
}
console.log(levels);`,
      compilerResult: `No errors.`,
      output: `[ 81, 7 ]`,
      note: `A function that is sometimes synchronous and sometimes not is awkward for callers who forget to await. Prefer always returning a promise unless the fast path matters.`
    },
    {
      heading: `1.2 Nested promises collapse completely`,
      level: `beginner`,
      paragraphs: [
        `At runtime a promise never fulfils with another promise. Resolve one with a second promise and the outer one adopts the inner one. await therefore always gives you the final value, however many layers the types claim.`,
        `Awaited is recursive for that reason. Promise<Promise<boolean>> becomes boolean, not Promise<boolean>. Many home-made helpers peeled off only one layer.`
      ],
      analogy: `A gift in a box inside a box. JavaScript never hands you the inner box, it hands you the gift. The type has to say the same.`,
      wrongCode: `type OneLayer<T> = T extends Promise<infer Inner> ? Inner : T;
type Nested = Promise<Promise<boolean>>;

const inner: OneLayer<Nested> = true;`,
      compilerError: `index.ts(4,7): error TS2322: Type 'boolean' is not assignable to type 'Promise<boolean>'.`,
      code: `type Nested = Promise<Promise<boolean>>;
type Final = Awaited<Nested>;

const answer: Final = true;

async function askTwice(): Promise<boolean> {
  const outer = new Promise<Promise<boolean>>((resolve) => {
    resolve(Promise.resolve(answer));
  });
  return await outer;
}

console.log(await askTwice());`,
      compilerResult: `No errors.`,
      output: `true`,
      note: `If you meet a helper like OneLayer in an older codebase, replace it with Awaited. It is a drop-in improvement in nearly every case.`
    }
  ]
};
