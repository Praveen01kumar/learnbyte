import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `3. Function types and call signatures`,
  level: `intermediate`,
  paragraphs: [
    `In JavaScript a function is a value like any other. You can put it in a variable, push it into an array, hand it to another function, or return it from one. That means the type system needs a way to say "some function that takes this and gives back that" without writing the function itself. A function type does exactly that, and you will use it every time you accept a callback.`,
    `Internally, a function type is an object type that has at least one call signature: a parameter list and a return type with no body. When you assign one function to a slot of another function type, the checker compares the two signatures. Parameters are compared contravariantly under strictFunctionTypes, which is on in strict mode, and return types are compared covariantly. In plain words: the receiving function must accept at least everything the slot will pass in, and must hand back at least what the slot promises. A function that declares fewer parameters than the slot supplies is always acceptable, since it simply ignores the extras.`,
    `There are three spellings. A function type expression looks like (amount: number) => number. A call signature lives inside an interface or object type, written (amount: number): number, and is what you reach for when the function also carries properties. A construct signature is a call signature prefixed with new, and describes something you can use with the new keyword. Notice the colon inside an interface and the fat arrow in a type expression; mixing them up is a common syntax error.`
  ],
  analogy: `A power socket is a good picture. The socket does not care who made the plug, what colour it is, or what the pins are called; it only cares that the pins fit and that the voltage is right. A function type is the socket shape, and any function with a matching signature is a plug that fits.`,
  code: `type TaxRule = (amount: number) => number;

const gst: TaxRule = (amount) => amount * 0.18;
const exempt: TaxRule = () => 0;

function applyRule(amount: number, rule: TaxRule): number {
  return amount + rule(amount);
}

console.log(applyRule(1000, gst), applyRule(1000, exempt));`,
  compilerResult: `No errors. The parameter amount in the gst arrow is inferred as number from the TaxRule alias.`,
  output: `1180 1000`,
  wrongCode: `type TaxRule = (amount: number) => number;

const surcharge: TaxRule = (amount) => "18%";`,
  compilerError: `index.ts(3,40): error TS2322: Type 'string' is not assignable to type 'number'.`,
  note: `Writing type TaxRule = (amount: number): number with a colon is a syntax error. In a type expression the arrow separates parameters from the result.`,
  mistakes: [
    `Using a colon instead of an arrow in a function type expression. The parser stops with TS1005, '=>' expected.`,
    `Forgetting parentheses when a function type sits inside a union. () => void | null means a function returning void | null; you want (() => void) | null.`,
    `Typing a callback parameter as Function. It accepts any function and its result is any, so every check disappears. Write the signature you expect.`
  ],
  edgeCases: [
    `Parameter names in a function type are documentation only. (a: number) => string and (price: number) => string are the same type.`,
    `strictFunctionTypes applies to function type expressions and property syntax. Methods declared with method syntax, and constructors, are still compared bivariantly. Subtopic 3.3 shows the difference.`,
    `Performance note: a type alias for a callback is resolved once and reused. Spelling out the same long signature in twenty places costs nothing at runtime but makes refactors painful.`
  ],
  subsections: [
    {
      heading: `3.1 Function type expressions and type aliases`,
      level: `intermediate`,
      paragraphs: [
        `A function type expression is the quickest way to describe a callback parameter, a variable that stores a function, or an array of functions. Giving it a type alias name makes call sites readable and lets you reuse the type. Once a variable has a function type, the arrow function you assign to it gets its parameter types for free through contextual typing.`,
        `Assignability is more relaxed than people expect. A function with fewer parameters can be assigned to a slot that supplies more. Parameter names do not need to match. A function with more required parameters than the slot supplies is rejected, since nothing would provide the missing argument. This asymmetry is not an accident: it is the same rule that makes callbacks like forEach((item) => ...) work even though forEach also passes an index and the array.`,
        `If you find yourself writing the same signature three times, name it. If a callback has more than two or three parameters, consider turning them into one options object so that call sites stay readable.`
      ],
      analogy: `A shop notice board says "send your enquiry to this desk with your name and your message". A clerk who only needs the message can still sit at that desk and ignore the name. A clerk who also needs your passport number cannot, because the board never asks for one.`,
      code: `type NoticeHandler = (recipient: string, body: string) => void;

const printBoth: NoticeHandler = (to, text) => console.log("To " + to + ": " + text);
const recipientOnly: NoticeHandler = (recipient) => console.log("ping " + recipient);
const silent: NoticeHandler = () => console.log("notice received");

const handlers: NoticeHandler[] = [printBoth, recipientOnly, silent];

for (const handle of handlers) {
  handle("asha", "Invoice 204 is overdue");
}`,
      compilerResult: `No errors. recipientOnly and silent declare fewer parameters than NoticeHandler, which is allowed.`,
      output: `To asha: Invoice 204 is overdue
ping asha
notice received`,
      wrongCode: `type LogHandler = (message: string) => void;

const withLevel: LogHandler = (message: string, level: number) => console.log(message, level);`,
      compilerError: `index.ts(3,7): error TS2322: Type '(message: string, level: number) => void' is not assignable to type 'LogHandler'.`,
      note: `Check the arity from the slot's point of view. The slot supplies one argument, so a handler that demands two cannot be satisfied.`
    },
    {
      heading: `3.2 Call signatures, construct signatures and typeof`,
      level: `intermediate`,
      paragraphs: [
        `Sometimes a function type expression is not enough. A call signature written inside an interface lets you describe a function and, in the same breath, add properties to it. Even without properties, some teams prefer the interface form because it can be extended and shows up by name in error messages. The shape is the parameter list in parentheses, a colon, and the result type.`,
        `A construct signature starts with new and describes something that can be called with new: a class constructor, usually. It is how you write a parameter that says "give me a class, and I will build the instance". The compiler checks that the class you pass has a compatible constructor, and that new on it returns the instance type you promised.`,
        `You do not always have to write a signature by hand. If a function already exists, typeof gives you its type in a type position. That keeps a callback type in sync with the real function, so changing the original updates every place that mirrors it. The typeof operator only works on values; using a function name where a type is expected is TS2749, and the error message even suggests the fix.`
      ],
      analogy: `A vending machine has a coin slot and a product button. The interface is the sticker on the front that says "insert coins, press a number, collect snack". typeof is a photocopy of that sticker from a machine you already have, so the new machine always matches.`,
      code: `function slugify(title: string): string {
  return title.trim().toLowerCase().split(" ").join("-");
}

type Slugger = typeof slugify;

interface TitleCleaner {
  (raw: string): string;
}
const trimmer: TitleCleaner = (raw) => raw.trim();

class SlugReport {
  constructor(readonly slug: string) {}
}
interface ReportMaker {
  new (slug: string): SlugReport;
}

function makeReport(Maker: ReportMaker, title: string, clean: Slugger): SlugReport {
  return new Maker(clean(trimmer(title)));
}

console.log(makeReport(SlugReport, "  Annual Tax Summary ", slugify).slug);`,
      compilerResult: `No errors. Slugger is exactly (title: string) => string, read off the real function.`,
      output: `annual-tax-summary`,
      wrongCode: `function slugify(title: string): string {
  return title.trim().toLowerCase().split(" ").join("-");
}

type Slug = ReturnType<slugify>;`,
      compilerError: `index.ts(5,24): error TS2749: 'slugify' refers to a value, but is being used as a type here. Did you mean 'typeof slugify'?`,
      note: `Convention: the parameter that receives a class is capitalised (Maker) because you use it with new, just like a class name.`
    },
    {
      heading: `3.3 Assignability, contravariance and strictFunctionTypes`,
      level: `advanced`,
      paragraphs: [
        `Return types are easy: a function that returns something more specific than required is fine, because the caller gets at least what it asked for. Parameters go the other way. A function that accepts a broader type can stand in for one that accepts a narrower type, because it can handle everything the narrow one could. The reverse is unsafe, because the caller might pass a value the function cannot handle.`,
        `Since TypeScript 2.6, strictFunctionTypes enforces that direction. With the flag on, assigning a handler that only understands UrgentNotice to a slot that will deliver any Notice is an error. The message has three layers: the function types are not assignable, the parameters are incompatible, and finally the missing property. Read it from the bottom, because the last line is the actual cause.`,
        `The flag has an exception that surprises people. It only applies to function type expressions and property syntax. Members declared with method syntax, handle(n: Notice): void, are compared bivariantly, meaning either direction is accepted. This was kept on purpose so that common patterns, like arrays and DOM event handler interfaces, stay assignable. The cost is a hole: the compiler accepts code that crashes or misbehaves, as the output below shows.`
      ],
      analogy: `A taxi that is licensed for every passenger can do a school-run, but a school bus licensed only for children cannot run a general taxi rank. Swapping the specialist into the general slot is where the trouble starts, and method syntax is the loophole where the inspector looks the other way.`,
      code: `interface Notice {
  text: string;
}
interface UrgentNotice extends Notice {
  escalateTo: string;
}

const handleAny = (n: Notice): void => console.log("any: " + n.text);
const handleUrgent = (n: UrgentNotice): void => console.log("escalate to " + n.escalateTo);

// safe direction: a general handler fills a specific slot
const urgentSlot: (n: UrgentNotice) => void = handleAny;
urgentSlot({ text: "Server down", escalateTo: "ops" });

// method syntax is bivariant, so this compiles even though it is unsafe
interface MethodHandler {
  handle(n: Notice): void;
}
const viaMethod: MethodHandler = { handle: handleUrgent };
viaMethod.handle({ text: "plain" });`,
      compilerResult: `No errors. The same assignment through a property typed handle: (n: Notice) => void would be rejected.`,
      output: `any: Server down
escalate to undefined`,
      wrongCode: `interface Notice {
  text: string;
}
interface UrgentNotice extends Notice {
  escalateTo: string;
}

const handleUrgent = (n: UrgentNotice): void => console.log("escalate to " + n.escalateTo);

const generalSlot: (n: Notice) => void = handleUrgent;`,
      compilerError: `index.ts(10,7): error TS2322: Type '(n: UrgentNotice) => void' is not assignable to type '(n: Notice) => void'.
  Types of parameters 'n' and 'n' are incompatible.
    Property 'escalateTo' is missing in type 'Notice' but required in type 'UrgentNotice'.`,
      note: `If you are designing an interface for callbacks, prefer property syntax (handle: (n: Notice) => void) so the stricter check applies.`
    },
    {
      heading: `3.4 Callbacks that return void, and the Function type`,
      level: `intermediate`,
      paragraphs: [
        `When a callback type says it returns void, TypeScript lets you assign a function that returns something else. This looks wrong at first but it is deliberate. Array.prototype.forEach declares its callback as returning void, and people write forEach((x) => list.push(x)) all the time, where push returns a number. If the rule were strict, that harmless one-liner would fail to compile.`,
        `Two caveats keep the leniency in perspective. First, it only applies when the function is checked against a void function type. A function that you declare yourself with a void return annotation cannot return a value, and the compiler tells you so with TS2322. Second, the leniency means the caller must not use the result: the type stays void, though the runtime value is whatever the function produced. If you really need "returns nothing at all", the type to write is () => undefined, which does reject a function that returns a number.`,
        `Then there is the global Function type. It accepts any function at all and calling a value of that type gives you any. It is the type-checking equivalent of waving a callback through at a border crossing without looking. If you cannot spell out the parameters, either write a generic constraint, such as T extends (...args: never[]) => unknown, or fix the design.`
      ],
      analogy: `A courier is asked to deliver a letter and hand back nothing. If the recipient also thrusts a thank-you gift into the courier's hands, the courier does not refuse the delivery; they just do not count the gift as part of the job.`,
      code: `const sentLengths: number[] = [];
const queue = ["a1", "bb22", "ccc333"];

// push returns a number, but forEach's callback is typed to return void
queue.forEach((id) => sentLengths.push(id.length));

type Done = () => void;
const finish: Done = () => 42;

console.log(sentLengths);
console.log(typeof finish());`,
      compilerResult: `No errors. finish() has the static type void, although at runtime it returns 42.`,
      output: `[ 2, 4, 6 ]
number`,
      wrongCode: `function logLine(): void {
  return 5;
}

const exact: () => undefined = () => 5;`,
      compilerError: `index.ts(2,3): error TS2322: Type 'number' is not assignable to type 'void'.
index.ts(5,38): error TS2322: Type 'number' is not assignable to type 'undefined'.`,
      note: `Do not write a callback type as () => any "to be safe". Use () => void when you ignore the result, and a real type when you use it.`
    }
  ]
};
