import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `3. Why a void callback may return something`,
  level: `intermediate`,
  paragraphs: [
    `Now to the rule that puzzles everyone. A function type with return type void accepts functions with any return type. The type (n: number) => void describes a function you may call with a number and whose result you will ignore. A function that returns a number can be used in exactly that way, so it fits.`,
    `Ordinary assignability would not allow it, since number is not assignable to void. The checker has a special case: when it compares two function types and the target returns void, it skips the comparison of the return types.`,
    `The reason is practical. Without the exception, half of all short callbacks would need braces. (name) => names.add(name) returns the Set, and (line) => lines.push(line) returns the length. Nobody cares about these values, and the function receiving the callback has promised not to care either.`
  ],
  analogy: `A courier needs "someone to sign". He takes a signature from the owner, a guest or a painter who also happens to be a famous singer. Whatever else they can do, it is not his concern.`,
  wrongCode: `type Announce = (gate: string) => void;

const announce: Announce = (gate) => gate.length;
const letters: number = announce("C14");`,
  compilerError: `index.ts(4,7): error TS2322: Type 'void' is not assignable to type 'number'.`,
  code: `type Announce = (gate: string) => void;

const calls: string[] = [];
const record: Announce = (gate) => calls.push(gate);
const shout: Announce = (gate) => gate.toUpperCase();

for (const announce of [record, shout, record]) {
  announce("C14");
}
console.log(calls.length, calls.join(" "));`,
  compilerResult: `No errors. record returns a number and shout returns a string, and both are accepted as Announce.`,
  output: `2 C14 C14`,
  note: `In the wrong version the assignment of the arrow function is fine. Only the last line fails, because it reads a result that the type told you to ignore.`,
  mistakes: [
    `"Repairing" callbacks with braces or the void operator only to satisfy a rule that does not exist.`,
    `Assuming that a callback typed as void really returns undefined. It may return anything, so never compare its result.`
  ],
  edgeCases: [
    `The rule concerns function types only. A value of type number does not fit a variable of type void.`
  ],
  subsections: [
    {
      heading: `3.1 Your own annotation is stricter`,
      level: `intermediate`,
      paragraphs: [
        `Write the void in the function itself and the tolerance is gone. const add = (n: number): void => list.push(n) is an error, whereas const add: (n: number) => void = (n) => list.push(n) is not. In the first you make a statement about this very function: it returns nothing. The body contradicts the statement. In the second you state how the variable may be used.`,
        `Once you know which of the two you are writing, the errors stop being mysterious. A return type after the parameters checks the body. A type on the variable or parameter checks the use.`
      ],
      analogy: `If you sign "I will not bring gifts" and arrive with flowers, you broke your word. If the invitation says "gifts are not expected", the flowers are fine.`,
      wrongCode: `const stamps: number[] = [];

const collect = (value: number): void => stamps.push(value);`,
      compilerError: `index.ts(3,42): error TS2322: Type 'number' is not assignable to type 'void'.`,
      code: `const stamps: number[] = [];

const collectLoose: (value: number) => void = (value) => stamps.push(value);
const collectStrict = (value: number): void => {
  stamps.push(value);
};

collectLoose(45);
collectStrict(90);
console.log(stamps.reduce((sum, value) => sum + value, 0));`,
      compilerResult: `No errors.`,
      output: `135`,
      note: `For functions you export, the strict form is better. It keeps accidental results out of the API.`
    },
    {
      heading: `3.2 Where the tolerance ends`,
      level: `advanced`,
      paragraphs: [
        `The exception applies when the target's return type is precisely void. Join void with something else and normal rules are back. () => void | string does not accept a function returning a number, since number fits neither part. The same goes for () => void | Promise<void>, a popular type for hooks that may be async.`,
        `Promise<void> has no exception either. A function that returns Promise<number> cannot be used where () => Promise<void> is expected. The comparison reaches the type inside the promise, and there number meets void.`
      ],
      analogy: `"Bring anything or nothing" is one kind of invitation. "Bring nothing or a salad" is another, and with that one a cake is wrong.`,
      wrongCode: `type Hook = () => void | Promise<void>;

let started = 0;
const count: Hook = () => ++started;
const load: Hook = async () => 42;`,
      compilerError: `index.ts(4,27): error TS2322: Type 'number' is not assignable to type 'void | Promise<void>'.
index.ts(5,32): error TS2322: Type 'Promise<number>' is not assignable to type 'void | Promise<void>'.
  Type 'Promise<number>' is not assignable to type 'Promise<void>'.
    Type 'number' is not assignable to type 'void'.`,
      code: `type Hook = () => void | Promise<void>;

let started = 0;
const hooks: Hook[] = [
  () => {
    started += 1;
  },
  async () => {
    await Promise.resolve();
    started += 10;
  },
];

for (const hook of hooks) {
  await hook();
}
console.log("started:", started);`,
      compilerResult: `No errors.`,
      output: `started: 11`,
      note: `Awaiting a value that is not a promise is allowed, which is why one loop handles both kinds of hook.`
    }
  ]
};
