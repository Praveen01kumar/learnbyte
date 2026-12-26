import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `2. Order decides which signature wins`,
  level: `intermediate`,
  paragraphs: [
    `Since the first match is taken, the order of the list is part of its meaning. The rule is short: specific before general. A signature for a few literal names comes before the one for string. A signature for a subclass comes before the one for its parent. A catch-all goes last.`,
    `Get it wrong and there is no error at the declaration. The general signature simply answers every call, and the specific one below it is dead text. You notice when a result has a wider type than you expected, perhaps weeks later and in another file.`,
    `TypeScript does not search for the best fit, as some languages do. It makes no ranking. It takes the first one that works, which is easier to predict once you know it. There is one odd exception. A signature whose parameter is typed as exactly one string literal is tried before the others, wherever it stands. Make that a union of two literals and the exception is gone, so do not build on it.`
  ],
  analogy: `Sorting post into slots by reading labels from left to right: if the first slot says "letters" and the second "letters with a red stamp", the second one stays empty for ever.`,
  wrongCode: `function cue(name: string): string;
function cue(name: "blackout" | "strobe"): number;
function cue(name: string): string | number {
  return name === "blackout" || name === "strobe" ? name.length : \`cue \${name}\`;
}

const seconds: number = cue("blackout");`,
  compilerError: `index.ts(7,7): error TS2322: Type 'string' is not assignable to type 'number'.`,
  code: `function cue(name: "blackout" | "strobe"): number;
function cue(name: string): string;
function cue(name: string): string | number {
  return name === "blackout" || name === "strobe" ? name.length : \`cue \${name}\`;
}

const seconds: number = cue("blackout");
const label: string = cue("sunrise");
console.log(seconds, label);`,
  compilerResult: `No errors.`,
  output: `8 cue sunrise`,
  note: `Test the order by hovering over one call of each form in your editor. If two forms show the same signature, one of them is unreachable.`,
  mistakes: [
    `Appending a new, more specific signature at the end because that makes the smallest diff.`,
    `Believing that the compiler warns about unreachable signatures. It does not.`
  ],
  edgeCases: [
    `A variable of type string that happens to contain "blackout" takes the string signature and is typed string, while the body returns a number. The types are only right when the literal is visible at the call.`
  ],
  subsections: [
    {
      heading: `2.1 Overlap between a general and a special object`,
      level: `advanced`,
      paragraphs: [
        `Object parameters overlap more easily than you would think, because extra properties are allowed when the value comes from a variable. If signature one asks for { id } and signature two for { id, serial }, then anything that fits the second one also fits the first.`,
        `So the order rule applies to shapes as well: the type with more required members goes first.`
      ],
      analogy: `A guard told "let in anyone with a badge" before "send those with a badge and a toolbox to the workshop" will never send anyone to the workshop.`,
      wrongCode: `interface Asset {
  id: number;
}
interface Machine extends Asset {
  serial: string;
}

function inspect(item: Asset): "visual";
function inspect(item: Machine): "full";
function inspect(item: Asset | Machine): "visual" | "full" {
  return "serial" in item ? "full" : "visual";
}

const press: Machine = { id: 8, serial: "PR-08" };
const level: "full" = inspect(press);`,
      compilerError: `index.ts(15,7): error TS2322: Type '"visual"' is not assignable to type '"full"'.`,
      code: `interface Asset {
  id: number;
}
interface Machine extends Asset {
  serial: string;
}

function inspect(item: Machine): "full";
function inspect(item: Asset): "visual";
function inspect(item: Asset | Machine): "visual" | "full" {
  return "serial" in item ? "full" : "visual";
}

const press: Machine = { id: 8, serial: "PR-08" };
const level: "full" = inspect(press);
console.log(level, inspect({ id: 9 }));`,
      compilerResult: `No errors.`,
      output: `full visual`,
      note: `If such overlaps confuse you while writing, give the shapes a tag field and take one discriminated union as the parameter.`
    },
    {
      heading: `2.2 What happens with any and with unions`,
      level: `advanced`,
      paragraphs: [
        `An argument of type any fits every signature. The compiler then usually settles on the first one (a signature that takes unknown is preferred if there is one), so data straight from JSON.parse gets a precise and possibly wrong result type. Nothing hints at it.`,
        `Unions go the other way. A union argument has to fit one signature completely. The compiler does not split string | number and try both halves separately.`
      ],
      analogy: `A form that ticks "yes" to every question gets sorted onto the first pile. A form that says "either A or B" gets handed back at the counter.`,
      wrongCode: `function dose(weight: number): number;
function dose(label: string): string;
function dose(input: number | string): number | string {
  return typeof input === "number" ? input * 0.5 : \`see leaflet for \${input}\`;
}

function show(entry: number | string): string {
  return String(dose(entry));
}`,
      compilerError: `index.ts(8,22): error TS2769: No overload matches this call.
  Overload 1 of 2, '(weight: number): number', gave the following error.
    Argument of type 'string | number' is not assignable to parameter of type 'number'.
      Type 'string' is not assignable to type 'number'.
  Overload 2 of 2, '(label: string): string', gave the following error.
    Argument of type 'string | number' is not assignable to parameter of type 'string'.
      Type 'number' is not assignable to type 'string'.`,
      code: `function dose(weight: number): number;
function dose(label: string): string;
function dose(input: number | string): number | string;
function dose(input: number | string): number | string {
  return typeof input === "number" ? input * 0.5 : \`see leaflet for \${input}\`;
}

function show(entry: number | string): string {
  return String(dose(entry));
}

console.log(show(12));
console.log(show("kittens"));
console.log(dose(30).toFixed(1));`,
      compilerResult: `No errors. The third signature repeats the implementation signature on purpose, to make it callable for union arguments.`,
      output: `6
see leaflet for kittens
15.0`,
      note: `Repeating the wide form as the last overload is the usual escape for callers with a union. Precise calls still get the precise types.`
    }
  ]
};
