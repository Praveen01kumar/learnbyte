import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `3. void: functions that finish without a useful result`,
  level: `intermediate`,
  paragraphs: [
    `void is the return type you give to a function that does its work and hands nothing back: write a log line, push to an array, update a counter, send a request and ignore the reply. It does not mean "empty" or "null". It means "the caller should not use whatever comes out of this call". At run time such a function returns undefined, as every JavaScript function does when it reaches the end without a return statement.`,
    `The compiler uses void in two different ways, and mixing them up is the source of most confusion. On a function declaration with an explicit : void annotation, the body is not allowed to return a value; return text.length is error TS2322: Type 'number' is not assignable to type 'void'. On a function type used as a callback, () => void means "I will ignore your return value", so any function can be passed, including ones that return numbers or promises. The first is a rule about what you write. The second is a rule about what the caller promises not to look at.`,
    `Nothing of void survives compilation. The emitted JavaScript for writeLine below has no trace of the annotation, and the function is a plain function with no return statement. What you keep at run time is the behaviour: calling it prints, and the result is undefined. We use that last line to show the point, because console.log(result) prints undefined even though the type of result is void.`
  ],
  analogy: `When you drop a letter into a postbox you get no receipt. The postbox's "return type" is void: the action happened, and you are not meant to expect anything handed back. If someone does hand you something, you are free to ignore it, but you should not build a plan on it.`,
  wrongCode: `function writeLine(text: string): void {
  console.log(text);
  return text.length;
}`,
  compilerError: `index.ts(3,3): error TS2322: Type 'number' is not assignable to type 'void'.`,
  code: `function writeLine(text: string): void {
  console.log(\`[audit] \${text}\`);
}

const result = writeLine("user signed in");
console.log(result);`,
  compilerResult: `No errors.`,
  emittedJs: `function writeLine(text) {
    console.log(\`[audit] \${text}\`);
}
const result = writeLine("user signed in");
console.log(result);`,
  output: `[audit] user signed in
undefined`,
  note: `void is about intent, not about values. A function typed () => void may well return a number at run time; the type says nobody should rely on it.`,
  mistakes: [
    `Annotating a function as : void and then returning a value from it by habit, for example "return console.log(x)". Drop the return, or change the return type.`,
    `Using void as a variable type. let flag: void accepts only undefined, so it is useless outside generics and callback types.`,
    `Passing an async function to something that expects () => void and assuming errors will be handled. The returned promise is ignored, so a rejection becomes an unhandled rejection.`
  ],
  edgeCases: [
    `A function declared with this: void in its parameter list promises that it does not touch this. It is rare, but it is the only place where void appears in a parameter position by itself.`,
    `For a function whose return type is exactly undefined, TypeScript 5.1 stopped requiring a return statement. On the repo compiler (5.0.4) you still need return undefined, so write it explicitly in code that must build here.`,
    `Performance: a void function is not faster than one that returns a value. The annotation exists only for the checker, and the engine has no concept of it.`
  ],
  subsections: [
    {
      heading: `3.1 void versus undefined`,
      level: `beginner`,
      paragraphs: [
        `The two are close relatives but not identical twins. undefined is a value, and its type is undefined. void is a type for "no result you may use". The assignability rules are one-directional: undefined can be assigned to void, but void cannot be assigned to undefined. So a variable typed void can receive either undefined or the result of a void function, but a variable typed undefined cannot receive the result of a void function.`,
        `The error you see for the second case is TS2322: Type 'void' is not assignable to type 'undefined'. It looks pedantic until you realise that void is the compiler's way of marking "this might not be undefined, but you must not rely on it". Because a () => void callback may secretly return a number, it would be unsafe to treat the result as undefined.`,
        `In practice you pick by the direction of the type. A function you write that really returns nothing is void. A function that returns undefined as a meaningful answer ("no entry found") has a return type of T | undefined. Use undefined in a union when callers are expected to look at the result, and void when they are not.`
      ],
      analogy: `A cashier who says "nothing for you" has given you an answer: nothing. A cashier who gives you a sealed bag and tells you not to open it has given you something you are not supposed to use. undefined is the first. void is the second.`,
      wrongCode: `function flushQueue(): void {}
const flushedAt: undefined = flushQueue();`,
      compilerError: `index.ts(2,7): error TS2322: Type 'void' is not assignable to type 'undefined'.`,
      code: `function flushQueue(): void {}
function lastFlush(): undefined {
  return undefined;
}

const voidSlot: void = undefined;
const fromVoid: void = flushQueue();
const fromUndefined: void = lastFlush(); // undefined is assignable to void
console.log(voidSlot, fromVoid, fromUndefined);`,
      compilerResult: `No errors. void accepts undefined and void results; undefined rejects void.`,
      output: `undefined undefined undefined`,
      note: `When you write a lookup function that can fail, return T | undefined, not void. void tells the caller there is nothing to check.`
    },
    {
      heading: `3.2 Callback types: why () => void accepts functions that return values`,
      level: `intermediate`,
      paragraphs: [
        `Here is the rule that surprises everyone once. If a parameter or variable has the type () => void, a function that returns a number is assignable to it. The compiler allows this because of substitutability: the code holding a () => void value will not use the result, so whatever the function returns cannot cause a type error. That is why [1, 2, 3].forEach(n => total += n) compiles even though the arrow function returns a number, and why you can push to an array inside a callback with a short arrow body.`,
        `The flip side is that the result of a void-typed call is off limits. Writing if (listener()) triggers TS1345: An expression of type 'void' cannot be tested for truthiness. The compiler stops you from branching on a value that its own type says is meaningless. If you do need the answer, the callback type should say so: use () => boolean for a gate or () => Promise<void> for something you will await.`,
        `Be careful with promises here. An async function has the return type Promise<void> or Promise<T>, and it fits into a () => void slot without complaint. The caller ignores the promise, so a thrown error inside it becomes an unhandled rejection that the runtime reports later and far from the cause. The typescript-eslint rule no-misused-promises catches that mistake. When you design an API that takes callbacks, decide whether you will await the result, and if you will, type it as returning a promise.`
      ],
      analogy: `Imagine a fire alarm that rings a bell in every room. The alarm does not care whether the room's bell function also returns the time of day. It rings and moves on. The wiring accepts any bell, because the alarm will never use what the bell says back.`,
      wrongCode: `type Listener = () => void;

const listener: Listener = () => true;
if (listener()) {
  console.log("listener said yes");
}`,
      compilerError: `index.ts(4,5): error TS1345: An expression of type 'void' cannot be tested for truthiness.`,
      code: `type Listener = () => void;
type Gate = () => boolean;

const fired: string[] = [];
const listeners: Listener[] = [
  () => { fired.push("audit"); },
  () => fired.push("metrics"), // returns a number, still accepted as () => void
];
for (const run of listeners) run();

const isOpen: Gate = () => fired.length === 2;
if (isOpen()) console.log(fired.join(" > "));
console.log([10, 20].forEach((n) => n * 2));`,
      compilerResult: `No errors. Both listeners are accepted as Listener; the Gate type is used where the result matters.`,
      output: `audit > metrics
undefined`,
      note: `forEach is declared with a () => void callback. That is why returning a value from it compiles, and also why returning false from it does not stop the loop.`
    },
    {
      heading: `3.3 void in generics, Promise<void> and async functions`,
      level: `intermediate`,
      paragraphs: [
        `void is a normal type argument. A generic function whose return type is T will infer T as void when you pass it a callback that returns nothing. In the snippet below, wrapResult(() => console.log("...")) infers T = void and returns undefined at run time. That is perfectly fine, and it is how things like Promise<void> come to exist.`,
        `An async function that returns no value has the return type Promise<void>. When you await it, the result is undefined, which the checker types as void. That is the shape you want for "flush the buffer", "send the email" or "save the entry": the caller waits for completion but gets nothing back. Returning a value from such a function fails with the same TS2322 as before, reported at the return statement: Type 'number' is not assignable to type 'void'.`,
        `Since TypeScript 4.1 the resolve callback of new Promise<T> requires an argument unless T is void (or includes it), so new Promise<void>((resolve) => resolve()) is the idiomatic way to wrap a callback API that signals completion only. Without the <void> type argument the promise is typed Promise<unknown>, and resolve() fails with TS2794: Expected 1 arguments, but got 0. Did you forget to include 'void' in your type argument to 'Promise'?`
      ],
      analogy: `A delivery person who rings the bell and leaves has completed the delivery without handing you anything. The meaningful part is that they arrived. Promise<void> is that moment of arrival.`,
      wrongCode: `async function saveEntry(text: string): Promise<void> {
  console.log("saving", text);
  return text.length;
}`,
      compilerError: `index.ts(3,3): error TS2322: Type 'number' is not assignable to type 'void'.`,
      code: `async function flushBuffer(entries: string[]): Promise<void> {
  console.log(\`flushing \${entries.length} entries\`);
}

function wrapResult<T>(work: () => T): T {
  return work();
}

async function runShutdown(): Promise<void> {
  const done = await flushBuffer(["a", "b"]);
  console.log(done);
  const viaGeneric = wrapResult(() => console.log("side effect only"));
  console.log(viaGeneric);
}
runShutdown();`,
      compilerResult: `No errors. wrapResult infers T as void; awaiting flushBuffer yields undefined.`,
      output: `flushing 2 entries
undefined
side effect only
undefined`,
      note: `Leave the type argument off new Promise() and you get Promise<unknown>. Add <void> when the promise only signals completion.`
    },
    {
      heading: `3.4 return;, falling off the end, noImplicitReturns and the void operator`,
      level: `intermediate`,
      paragraphs: [
        `A bare return; and falling off the end of a function do exactly the same thing at run time: the function gives back undefined. The checker is more fussy. In a function that has a return statement with a value somewhere and falls off the end somewhere else, the paths disagree, and with noImplicitReturns switched on you get TS7030: Not all code paths return a value. The flag is not part of strict, so you have to turn it on yourself, and it is worth doing.`,
        `The fix is to make the empty path explicit: return undefined. It costs one line and makes the function honest about its signature, string | undefined. Functions whose return type is void or any are exempt, because "no value" is already a legal answer for them.`,
        `The last item on this list is the void operator, which is JavaScript, not TypeScript. void expression evaluates the expression and then yields undefined. You see it in three places: void 0 as a guaranteed undefined in old code, void somePromise() to say "I know I am not awaiting this" (and satisfy a no-floating-promises lint rule), and an arrow function body such as () => void save() that must not return the result of save(). The type of a void expression is undefined.`
      ],
      analogy: `Suppose a clerk is told to hand each customer a ticket. If the clerk forgets on some days, the customers have no way to tell whether the ticket machine broke or the clerk was careless. Writing "no ticket today" on a slip makes every path a clear answer.`,
      tsconfig: `{
  "compilerOptions": {
    "strict": true,
    "noImplicitReturns": true
  }
}`,
      wrongCode: `function levelLabel(code: number): string | undefined {
  if (code >= 500) {
    return "error";
  }
  if (code >= 400) {
    return "warning";
  }
}`,
      compilerError: `index.ts(1,36): error TS7030: Not all code paths return a value.`,
      code: `function levelLabel(code: number): string | undefined {
  if (code >= 500) return "error";
  if (code >= 400) return "warning";
  return undefined;
}

const pending = void levelLabel(200);
const labels = [500, 404, 200].map(levelLabel);
console.log(labels, pending, void 0 === undefined);`,
      compilerResult: `No errors. With noImplicitReturns on, levelLabel needs the explicit return undefined; void levelLabel(200) is typed undefined.`,
      emittedJs: `function levelLabel(code) {
    if (code >= 500)
        return "error";
    if (code >= 400)
        return "warning";
    return undefined;
}
const pending = void levelLabel(200);
const labels = [500, 404, 200].map(levelLabel);
console.log(labels, pending, void 0 === undefined);`,
      output: `[ 'error', 'warning', undefined ] undefined true`,
      note: `noImplicitReturns also catches the classic mistake of a branch that forgets its return in the middle of a long if/else chain.`
    }
  ]
};
