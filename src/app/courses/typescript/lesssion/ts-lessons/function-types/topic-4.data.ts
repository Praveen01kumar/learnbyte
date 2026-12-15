import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `4. Function overloads`,
  level: `intermediate`,
  paragraphs: [
    `Some functions behave differently depending on what you hand them. One title in, one slug out. A list of titles in, a list of slugs out. If you write a single signature that takes string | string[] and returns string | string[], you lose the link between input and output, and every caller has to narrow the result themselves even though they know exactly what they passed. Overloads fix that: you publish several call shapes for one function, and each shape has its own result type.`,
    `Under the hood, a function with overloads is a list of bodiless signatures followed by exactly one implementation. Callers only ever see the overload signatures; the implementation signature is private. When you call the function, the checker walks the overload list from top to bottom, checks the argument count first and then the argument types, and picks the first signature that fits. If none does, you get TS2769, No overload matches this call, followed by one explanation per overload. In the emitted JavaScript only the implementation remains. The overload lines are erased like any other type.`,
    `The syntax is easy to forget because it looks odd: repeat the function name for each signature, end each with a semicolon instead of a body, and put the real function last, directly after the signatures with nothing in between. The implementation has to be general enough to cover every overload, which is why its parameters are usually unions.`
  ],
  analogy: `A hotel has two desks side by side: one for guests with a booking and one for walk-ins. Each guest is sent to the right desk by the sign above it. Behind the scenes there is one back office that handles both kinds of paperwork, but guests never see that door.`,
  code: `function makeSlug(title: string): string;
function makeSlug(titles: string[]): string[];
function makeSlug(input: string | string[]): string | string[] {
  if (typeof input === "string") {
    return input.trim().toLowerCase().split(" ").join("-");
  }
  return input.map((title) => makeSlug(title));
}

console.log(makeSlug("  Quarterly Tax Report "));
console.log(makeSlug(["Home Page", "About Us"]));`,
  compilerResult: `No errors. makeSlug("...") has type string and makeSlug([...]) has type string[], with no narrowing needed by the caller.`,
  emittedJs: `"use strict";
function makeSlug(input) {
    if (typeof input === "string") {
        return input.trim().toLowerCase().split(" ").join("-");
    }
    return input.map((title) => makeSlug(title));
}
console.log(makeSlug("  Quarterly Tax Report "));
console.log(makeSlug(["Home Page", "About Us"]));`,
  output: `quarterly-tax-report
[ 'home-page', 'about-us' ]`,
  wrongCode: `function makeSlug(title: string): string;
function makeSlug(titles: string[]): string[];
function makeSlug(input: string | string[]): string | string[] {
  return Array.isArray(input) ? input.map((t) => t.toLowerCase()) : input.toLowerCase();
}

makeSlug(42);`,
  compilerError: `index.ts(7,10): error TS2769: No overload matches this call.
  Overload 1 of 2, '(title: string): string', gave the following error.
    Argument of type 'number' is not assignable to parameter of type 'string'.
  Overload 2 of 2, '(titles: string[]): string[]', gave the following error.
    Argument of type 'number' is not assignable to parameter of type 'string[]'.`,
  note: `Read a TS2769 message from the bottom up when you have many overloads: the last paragraph is usually the one closest to what you meant.`,
  mistakes: [
    `Expecting the implementation signature to be callable. It is not. If a call only fits the implementation, TypeScript still says no overload matches.`,
    `Declaring overloads that differ only in return type. The checker picks by arguments, so the second one can never be chosen.`,
    `Using overloads for something a union parameter or a generic expresses more simply. More signatures mean longer error messages and more to keep in sync.`,
    `Trying to overload an arrow function stored in a const. Overloads need function declarations, methods, or an interface with several call signatures.`
  ],
  edgeCases: [
    `Signatures with string literal parameter types are treated as specialised and are tried before the general ones, even if you wrote them later. Relying on this is fragile; order them yourself.`,
    `Each overload can declare its own this parameter. This is useful for functions that behave differently when bound to different receivers, and it is checked per overload.`,
    `Performance note: every call walks the list until something fits. Five short overloads are fine. A dozen overloads with generics and large unions make both the checker and the error messages slow and hard to read.`
  ],
  subsections: [
    {
      heading: `4.1 Overload signatures and the hidden implementation`,
      level: `intermediate`,
      paragraphs: [
        `Overloads can differ in more than one parameter type. They can differ in how many parameters they take, and in what each position means. A slug builder might accept just a title, or a year, a month and a title for archived pages. Each overload is a promise to the caller, and the implementation must be able to keep every one of them.`,
        `The implementation signature is invisible from outside. If a call matches the implementation but not any overload, it is rejected. For arity problems tsc reports TS2575, No overload expects 2 arguments, but overloads do exist that expect either 1 or 3 arguments, which is more helpful than the generic TS2769. Treat it as proof that the public contract lives in the overloads.`,
        `Document each overload separately. A JSDoc comment above each signature appears in the editor's hover and signature help, so the person calling the function sees the right description for the shape they are typing. Comments on the implementation do not show up for callers.`
      ],
      analogy: `A conference organiser prints two forms: a short one for local attendees and a long one with passport details for international guests. The staff behind the scenes have a combined spreadsheet, but attendees never see it, and handing over half of the long form gets turned away.`,
      code: `/** Slug for a bare title, like "tax-summary". */
function archiveSlug(title: string): string;
/** Slug prefixed with year and month, like "2026-12-tax-summary". */
function archiveSlug(year: number, month: number, title: string): string;
function archiveSlug(first: string | number, month?: number, title?: string): string {
  const raw = typeof first === "string" ? first : title ?? "";
  const base = raw.trim().toLowerCase().split(" ").join("-");
  if (typeof first === "string") {
    return base;
  }
  return first + "-" + String(month).padStart(2, "0") + "-" + base;
}

console.log(archiveSlug("Tax Summary"));
console.log(archiveSlug(2026, 12, "Tax Summary"));`,
      compilerResult: `No errors. The implementation signature (first: string | number, month?: number, title?: string) is not offered to callers.`,
      output: `tax-summary
2026-12-tax-summary`,
      wrongCode: `function archiveSlug(title: string): string;
function archiveSlug(year: number, month: number, title: string): string;
function archiveSlug(first: string | number, month?: number, title?: string): string {
  return String(first) + String(month) + String(title);
}

archiveSlug(2026, 12);`,
      compilerError: `index.ts(7,1): error TS2575: No overload expects 2 arguments, but overloads do exist that expect either 1 or 3 arguments.`,
      note: `The implementation accepts (2026, 12) happily, and still the call fails. That is the whole point of keeping the implementation signature private.`
    },
    {
      heading: `4.2 Order matters: how overload resolution picks a signature`,
      level: `intermediate`,
      paragraphs: [
        `Resolution is a top-to-bottom scan. For each candidate the compiler checks whether the number of arguments fits, then whether each argument type is assignable to the parameter type, and the first full match wins. Nothing later is considered. So when two signatures could both accept the same argument, the more specific one has to come first, or it will never be reached.`,
        `The classic bug is a broad overload at the top. Suppose the first signature takes a plain Notice and a later one takes the more specific UrgentNotice. An urgent notice is also a Notice, so it matches on the first line, and the narrow signature, with its more precise result type, is dead code. Nothing warns you. The wrong result type quietly flows through your program until some assignment complains, often far from the cause.`,
        `A rule of thumb: sort overloads from narrowest parameter type to broadest. If you also want a catch-all, put it last, and be sure you really want callers to reach it.`
      ],
      analogy: `A sorting machine at the post office with slots for "express", "parcel" and "everything else". If the "everything else" slot is placed first on the belt, nothing ever reaches express, because every package fits the first opening it meets.`,
      code: `interface Notice {
  text: string;
}
interface UrgentNotice extends Notice {
  escalateTo: string;
}

function route(notice: UrgentNotice): "pager";
function route(notice: Notice): "inbox";
function route(notice: Notice | UrgentNotice): "pager" | "inbox" {
  return "escalateTo" in notice ? "pager" : "inbox";
}

const outage: UrgentNotice = { text: "Database down", escalateTo: "ops" };
const target: "pager" = route(outage);
console.log(target, route({ text: "Newsletter" }));`,
      compilerResult: `No errors. route(outage) resolves to the first overload, so its type is "pager"; the plain notice falls through to the second.`,
      output: `pager inbox`,
      wrongCode: `interface Notice {
  text: string;
}
interface UrgentNotice extends Notice {
  escalateTo: string;
}

function route(notice: Notice): "inbox";
function route(notice: UrgentNotice): "pager";
function route(notice: Notice | UrgentNotice): "pager" | "inbox" {
  return "escalateTo" in notice ? "pager" : "inbox";
}

const outage: UrgentNotice = { text: "Database down", escalateTo: "ops" };
const target: "pager" = route(outage);`,
      compilerError: `index.ts(15,7): error TS2322: Type '"inbox"' is not assignable to type '"pager"'.`,
      note: `At runtime route(outage) still returns "pager". Only the static type is wrong, which is exactly why this bug survives code review.`
    },
    {
      heading: `4.3 The compatible implementation rule (TS2394)`,
      level: `advanced`,
      paragraphs: [
        `Every overload signature has to be compatible with the implementation signature. The check is loose and works in both directions: the implementation parameters must be able to accept what the overload promises, and the return types only have to be related in one direction or the other. If the implementation is too narrow, the compiler stops with TS2394, This overload signature is not compatible with its implementation signature.`,
        `The message does not tell you which parameter is at fault, so look for the usual culprits. The implementation takes string where an overload takes string | string[]. The implementation has a required parameter where an overload has an optional one. Or the implementation returns string while an overload promises string[]. The fix is almost always to widen the implementation to a union of everything the overloads accept.`,
        `Notice that the implementation is allowed to be sloppier than the overloads in its return type, since it only has to be assignable in one direction. That freedom is a trap: inside the body you can return the wrong kind of value for an overload and the compiler will not stop you. Overload signatures are promises that the body verifies only loosely.`
      ],
      analogy: `A translator is booked for English and French. If the contract for the French session is signed but the translator only holds an English qualification, the agency spots it when filing the paperwork, not when the French delegate turns up.`,
      code: `function shorten(slug: string, max: number): string;
function shorten(slugs: string[], max: number): string[];
function shorten(input: string | string[], max: number): string | string[] {
  if (typeof input === "string") {
    return input.slice(0, max);
  }
  return input.map((slug) => slug.slice(0, max));
}

console.log(shorten("quarterly-report", 9));
console.log(shorten(["home-page", "about-us-team"], 5));`,
      compilerResult: `No errors. The implementation widens its parameter to string | string[] to cover both overloads.`,
      output: `quarterly
[ 'home-', 'about' ]`,
      wrongCode: `function shorten(slug: string, max: number): string;
function shorten(slugs: string[], max: number): string[];
function shorten(input: string, max: number): string {
  return input.slice(0, max);
}`,
      compilerError: `index.ts(2,10): error TS2394: This overload signature is not compatible with its implementation signature.`,
      note: `The error is reported on the incompatible overload, not on the implementation. Look at the line number to find which promise cannot be kept.`
    },
    {
      heading: `4.4 When a union or a generic beats overloads`,
      level: `intermediate`,
      paragraphs: [
        `Overloads shine when the result type depends on which shape of argument you passed. When it does not, they get in the way. If every overload returns the same type and only the parameter differs, a single signature with a union parameter does the same job with less code, and it handles a caller who passes a union value. Overloads cannot do that, because the compiler resolves a call against one signature at a time and never combines their parameter types.`,
        `Generics are the second alternative. If the output type is simply the input type, or some element of it, a type parameter says so in one line. Where the result type is a function of the input in a more complicated way, conditional types, which you will meet later in the course, can replace a stack of overloads. A function that really has three unrelated modes remains a fair use of overloads.`,
        `A last practical point. Arrow functions assigned to a const cannot have overloads. If you need them, write a function declaration or give the variable an interface with several call signatures.`
      ],
      analogy: `A bakery with a separate queue for each kind of bread would be absurd if every queue sold the same loaf for the same price. One queue that accepts both card and cash does the job. Separate queues are justified only when they sell different things.`,
      code: `function totalLength(input: string | string[]): number {
  const list = typeof input === "string" ? [input] : input;
  return list.reduce((sum, slug) => sum + slug.length, 0);
}

const single = "tax";
const many = ["tax", "gst"];
const either = many.length > 1 ? single : many;

console.log(totalLength(single), totalLength(many), totalLength(either));`,
      compilerResult: `No errors. The call with either, whose type is string | string[], compiles because the parameter itself is a union.`,
      output: `3 6 3`,
      wrongCode: `function slugLength(slug: string): number;
function slugLength(slugs: string[]): number;
function slugLength(input: string | string[]): number {
  return typeof input === "string" ? input.length : input.length;
}

const pick = Math.random() > 0.5 ? "tax" : ["tax", "gst"];
slugLength(pick);`,
      compilerError: `index.ts(8,12): error TS2769: No overload matches this call.
  Overload 1 of 2, '(slug: string): number', gave the following error.
    Argument of type 'string[] | "tax"' is not assignable to parameter of type 'string'.
      Type 'string[]' is not assignable to type 'string'.
  Overload 2 of 2, '(slugs: string[]): number', gave the following error.
    Argument of type 'string[] | "tax"' is not assignable to parameter of type 'string[]'.
      Type 'string' is not assignable to type 'string[]'.`,
      note: `A good test: if every overload returns the same type, you probably want one union parameter instead.`
    }
  ]
};
