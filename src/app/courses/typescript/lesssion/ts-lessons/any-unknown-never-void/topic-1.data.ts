import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `1. any: the escape hatch that switches the checker off`,
  level: `beginner`,
  paragraphs: [
    `Every other type in TypeScript is a promise. When you write number, you promise the checker that the value is a number, and the checker holds you to it everywhere that value travels. The type any is the one type that makes no promise at all. A value typed any can be called, indexed, added to a string, passed where a number is expected, assigned to a boolean variable, and the compiler says nothing. It is not "a type that could be anything" in the way a union is. It is a flag that tells the checker to stop looking.`,
    `Internally the checker treats any as a special case in almost every rule. Assignability: any is assignable to every type (the single exception is never) and every type is assignable to any. Property access: reading a property of any gives you any back, without asking whether the property exists. Calls: calling an any value is allowed with whatever arguments you pass, and the result is any. Because each of those results is again any, the effect keeps spreading until something with a real type stops it. That spreading is the main reason any is dangerous, and we will watch it happen in this topic.`,
    `Nothing about any survives into JavaScript. The emitted file is the same as it would be with a perfect annotation, and the runtime has no idea you opted out. So the trade is simple: you get freedom now, and you pay for it later with a TypeError in production instead of a red squiggle in your editor. The rest of this topic is about recognising where any comes from, how far it travels, and the few situations where it is the right tool. In this lesson, and only here, the snippets use any and unknown on purpose; every use is labelled with a comment.`
  ],
  analogy: `Picture a building with a security door at every room. A value typed number has a badge that opens the number room and nothing else. A value typed any is given the master key: every door opens, nobody checks the badge, and if it walks into the wrong room you find out when something breaks.`,
  code: `// any is allowed in this lesson only, and every use is labelled
let lastEntry: any = { level: "info", text: "service started" };
console.log(lastEntry.text.toUpperCase());

lastEntry = 404;
lastEntry = "disk almost full";
const lineLength: number = lastEntry; // accepted: any is assignable to everything
console.log(typeof lineLength, lastEntry.length);`,
  compilerResult: `No errors.`,
  output: `SERVICE STARTED
string 16`,
  note: `any is not the same as "I will figure out the type later". It stays any until you change it, and the compiler never reminds you.`,
  mistakes: [
    `Reaching for any the moment a red squiggle appears, instead of reading the message. Most of the time the message tells you exactly which property or type is missing.`,
    `Believing that a variable annotated with a real type is safe when it was filled from an any source. The annotation checks later uses, not the value that went in.`,
    `Treating any as a synonym for unknown. They sit at the same place in the hierarchy but behave in opposite ways, which topic 2 spells out.`
  ],
  edgeCases: [
    `any is the one type that is assignable to everything except never. That is why a never-typed variable is still a hard wall, and why viaAny in topic 5 fails when you try to put an any value into never.`,
    `any in a union swallows the union: string | any is just any. If a function returns "string | any" you get no autocomplete, so check what a library returns before you trust its declared union.`,
    `Performance: any is slightly cheaper for the checker than a deep generic type, but that is never a reason to use it. Type-checking cost comes from huge unions and recursive conditional types, not from annotations.`
  ],
  subsections: [
    {
      heading: `1.1 Explicit any, implicit any and noImplicitAny`,
      level: `beginner`,
      paragraphs: [
        `There are two ways to end up with any. Explicit: you write ": any" yourself, which is a visible decision that a reviewer or a linter can find. Implicit: you leave out an annotation in a place where the compiler cannot infer anything, so it quietly falls back to any. The flag that controls the second case is noImplicitAny, and it is switched on by "strict": true. With it on, the compiler refuses to guess.`,
        `The classic message is TS7006: Parameter 'level' implicitly has an 'any' type. You meet it whenever a function parameter has no annotation and no contextual type to borrow from. There are cousins: TS7031 for a destructured binding element, TS7034 and TS7005 for a variable declared without a type and without an initial value that is read from a place where TypeScript cannot work out its type, and TS7016 when you import a package that ships no type declarations. They all say the same thing in different words: the compiler had to give up and was about to choose any for you.`,
        `Contextual typing is the reason you do not see the error everywhere. A callback passed to array.map already has a parameter type, so you do not need to annotate it. The error shows up only at the boundary, in your own function signatures. That is also where you want annotations anyway, because a signature is documentation.`
      ],
      analogy: `A form with a blank "occupation" field is not the same as a field that says "not applicable". The first is an oversight that someone should fix. The second is a decision. noImplicitAny forces every blank to become a decision.`,
      wrongCode: `function formatEntry(level, text) {
  return \`[\${level}] \${text}\`;
}
console.log(formatEntry("warn", "queue is growing"));`,
      compilerError: `index.ts(1,22): error TS7006: Parameter 'level' implicitly has an 'any' type.
index.ts(1,29): error TS7006: Parameter 'text' implicitly has an 'any' type.`,
      code: `function formatEntry(level: string, text: string): string {
  return \`[\${level}] \${text}\`;
}

// explicit any: the compiler accepts it, and a search for ": any" finds it later
function formatLoose(level: string, extra: any): string {
  return \`[\${level}] \${extra}\`;
}

console.log(formatEntry("warn", "queue is growing"));
console.log(formatLoose("info", { retries: 2 }));`,
      compilerResult: `No errors. Emitted JavaScript is identical to the source minus the annotations.`,
      emittedJs: `function formatEntry(level, text) {
    return \`[\${level}] \${text}\`;
}
// explicit any: the compiler accepts it, and a search for ": any" finds it later
function formatLoose(level, extra) {
    return \`[\${level}] \${extra}\`;
}
console.log(formatEntry("warn", "queue is growing"));
console.log(formatLoose("info", { retries: 2 }));`,
      output: `[warn] queue is growing
[info] [object Object]`,
      note: `Turning noImplicitAny off to silence a migration is fine as a temporary measure. Leaving it off means every future parameter you forget to annotate becomes any without a sound.`
    },
    {
      heading: `1.2 Where any sneaks in without you typing it`,
      level: `beginner`,
      paragraphs: [
        `Most any values in a real project were never written by a person. JSON.parse returns any, because the compiler cannot know what a string contains. The json() method on a fetch response returns Promise<any> for the same reason. Object.create returns any. A new Map() with no type arguments is a Map<any, any>. The catch variable of a try/catch was any until TypeScript 4.4, and it still is any in a project that has switched off useUnknownInCatchVariables.`,
        `Two other sources are easy to miss. The built-in type Function describes "some callable thing", and calling it returns any with no argument checking, which is why linters ban it. And an import from a package that has no declaration file gives you an any-typed module under noImplicitAny off, or error TS7016 with it on. The fix for the second is to install the matching types package or write a small declaration file.`,
        `The practical habit is to look at the hover text of anything that arrives from outside your program: a network response, a config file, a message queue, local storage, a message from another window. If the hover says any, decide on the spot whether to convert it to unknown (topic 2) or to validate it. Do it at the boundary, once, and the rest of the code stays typed.`
      ],
      analogy: `Think of mail arriving at a front desk. Anything delivered by a courier is unopened until someone checks the sender and the contents. Treating every parcel as "already inspected" because it came in through the front door is how a wrong item ends up on a customer's desk.`,
      code: `// any is allowed here: this block shows where it comes from
const settings = JSON.parse('{"retries": 3, "endpoint": "https://logs.example.test"}');
const shared = Object.create(null);
const callback: Function = (text: string) => text.trim();

shared.flushedAt = 1700000000;
console.log(settings.retries + 1, shared.flushedAt);
console.log(callback("  padded  ", "ignored", 42));`,
      compilerResult: `No errors. settings, shared and the result of callback(...) are all typed any here.`,
      output: `4 1700000000
padded`,
      note: `Any-returning built-ins to remember: JSON.parse, the json() method of a fetch response, Object.create, Reflect.get, a new Map() with no type arguments, and calls through the Function type. Memorise those and you have found most of them.`
    },
    {
      heading: `1.3 Contagion, any[] and the runtime TypeError`,
      level: `intermediate`,
      paragraphs: [
        `The result of any expression that touches an any value is usually any as well. reply.user.id is any when reply is any. Adding a number to it gives any, not number. Putting it in an array makes any[]. And any[] is its own trap: every element you read out comes back as any, so one loose array can fill a whole module with unchecked values. A single "any" at the top of a data pipeline is enough to turn the rest of the pipeline into guesswork.`,
        `The next step is the silent lie. You can annotate a variable with a type that is plainly wrong, assign an any value to it, and the compiler accepts it, because any is assignable to string just as readily as to number. In the snippet below, label is declared as a string and holds the number 12. Every later line that trusts the annotation, such as label.toUpperCase(), compiles and then crashes.`,
        `Finally, the part that hurts: nothing is wrong until it runs. The try block shows a real runtime message, "Cannot read properties of undefined (reading 'balance')". With a typed reply the compiler would have refused to build that line with error TS2339. With any, the same mistake becomes a production incident that the support team reports to you with a screenshot.`
      ],
      analogy: `Say a restaurant writes "vegetarian" on a plate without checking the kitchen. Everyone downstream trusts the label, and the first person to find out the label was wrong is the customer eating the dish.`,
      code: `// any is allowed here: this block shows how it spreads
const reply: any = JSON.parse('{"user": {"id": 7}}');
const total = reply.user.id + 5;   // any, because reply is any
const label: string = total;       // accepted, even though 12 is a number
const batch: any[] = [reply, total];

console.log(label, typeof label);
try {
  console.log(batch[0].account.balance.toFixed(2));
} catch (problem) {
  console.log((problem as Error).message);
}`,
      compilerResult: `No errors. label is typed string but holds a number at run time; batch[0] is typed any, so the crash is not reported by the compiler.`,
      output: `12 number
Cannot read properties of undefined (reading 'balance')`,
      note: `Wrapping the unknown source in a function that returns a real type, without actually checking anything, only moves the lie to a better-looking place. That is what a bare "as" cast does as well.`
    },
    {
      heading: `1.4 Legitimate uses, @ts-ignore and @ts-expect-error`,
      level: `intermediate`,
      paragraphs: [
        `Sometimes any is the correct tool. You are migrating a large JavaScript codebase and want the build green today, with a plan to tighten it module by module. You are writing a test double, where a stand-in object only needs the two methods the test touches and building the full interface would bury the test. Or you are writing genuinely dynamic code, such as a generic deep-clone helper, where no type could describe the input. In each case the rule is: keep the any small, label it, and do not let it escape into the public types of the module.`,
        `When one line produces an error that you cannot or will not fix now, TypeScript has two comment directives. The older, // @ts-ignore, silences whatever error is on the next line, and it stays silent forever, even if the underlying problem is fixed or the line stops erroring. The newer, // @ts-expect-error (TypeScript 3.9), also silences the error, but if the next line has no error at all it reports TS2578: Unused '@ts-expect-error' directive. That gives you a self-cleaning suppression, so prefer it every time.`,
        `Linters add a second line of defence. The typescript-eslint rule no-explicit-any flags every ": any" you write, and the "no-unsafe" family of rules (no-unsafe-assignment, no-unsafe-member-access, no-unsafe-call, no-unsafe-return and no-unsafe-argument) flags the places where an any value is used even though you never typed the word. With that set on, the contagion from the previous subtopic becomes a lint error rather than a code review argument. A reasonable policy is "no any without a comment explaining why".`
      ],
      analogy: `A scaffold on a building is useful while the wall is being repaired. A scaffold that nobody removes becomes part of the structure. @ts-expect-error is a scaffold with a built-in reminder to take it down.`,
      wrongCode: `// @ts-expect-error
const retryDelay: number = 250;
console.log(retryDelay);`,
      compilerError: `index.ts(1,1): error TS2578: Unused '@ts-expect-error' directive.`,
      code: `const rawDelay: string = "250";
// @ts-expect-error  the legacy scheduler wants a number; fix this when it is upgraded
const retryDelay: number = rawDelay;
console.log(retryDelay, typeof retryDelay);`,
      compilerResult: `No errors. With @ts-expect-error in place, the assignment is accepted; if rawDelay were changed to a number, tsc would report TS2578 on the comment.`,
      output: `250 string`,
      note: `@ts-expect-error is for tests and migrations. Using it to dodge a type that is just awkward trains the whole team to ignore the compiler.`
    }
  ]
};
