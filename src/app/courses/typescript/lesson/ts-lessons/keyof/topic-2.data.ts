import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `2. What keyof returns for other types`,
  level: `intermediate`,
  paragraphs: [
    `Object types with named properties are the simple case. For an index signature with string keys the result is string | number, which surprises many people. The reason is JavaScript: obj[5] and obj["5"] reach the same property, so numeric keys are valid wherever string keys are.`,
    `Arrays and primitives have keys as well, namely everything that is accessible on them: "length", "push", number and so on. That is rarely what you were after, and mostly a sign that a [number] or a typeof is missing.`,
    `At the edges, keyof unknown is never, because nothing is known to exist, and keyof any is string | number | symbol. The latter has a name in the standard library, PropertyKey, and is the constraint that Record puts on its keys.`
  ],
  analogy: `Ask three buildings for a list of their rooms. The office hands you a list of names. The car park says "any number you like". The empty plot has nothing to offer.`,
  wrongCode: `interface Glossary {
  [term: string]: string;
}

const term: keyof Glossary = "ebb";
const shouting: string = term;

function show(key: keyof Glossary): string {
  return key.toUpperCase();
}`,
  compilerError: `index.ts(9,14): error TS2339: Property 'toUpperCase' does not exist on type 'string | number'.
  Property 'toUpperCase' does not exist on type 'number'.`,
  code: `interface Glossary {
  [term: string]: string;
}

function show(glossary: Glossary, key: keyof Glossary): string {
  const name = String(key);
  return \`\${name.toUpperCase()}: \${glossary[key] ?? "not explained"}\`;
}

const tideTerms: Glossary = { ebb: "falling water", 12: "hours between tides, roughly" };
console.log(show(tideTerms, "ebb"));
console.log(show(tideTerms, 12));
console.log(show(tideTerms, "neap"));`,
  compilerResult: `No errors.`,
  output: `EBB: falling water
12: hours between tides, roughly
NEAP: not explained`,
  note: `For dictionaries write string as the key type and forget keyof. It has nothing to tell you there.`,
  mistakes: [
    `Using keyof on an array type and receiving a union full of method names.`,
    `Assuming that keys are always strings. A generic K extends keyof T may also be a number or a symbol.`
  ],
  edgeCases: [
    `The old option keyofStringsOnly restored the behaviour from before TypeScript 2.9. It is deprecated in 5.0, so do not reach for it.`
  ],
  subsections: [
    {
      heading: `2.1 When only string keys will do`,
      level: `intermediate`,
      paragraphs: [
        `In a generic function keyof T is string | number | symbol as far as the compiler knows. Template literals, toUpperCase and many library functions want a string. The message then mentions number and symbol, although all your objects have ordinary names.`,
        `Intersect with string to say that you only accept string keys: K extends keyof T & string, or Extract<keyof T, string>. Callers with ordinary objects notice nothing.`
      ],
      analogy: `The post office accepts letters with a written address. A sketch of the house might be found too, but the sorting machine cannot read it.`,
      wrongCode: `function cssVariable<T>(theme: T, key: keyof T): string {
  return "--" + key.toLowerCase();
}`,
      compilerError: `index.ts(2,21): error TS2339: Property 'toLowerCase' does not exist on type 'string | number | symbol'.
  Property 'toLowerCase' does not exist on type 'number'.`,
      code: `function cssVariable<T extends Record<string, string | number>>(theme: T, key: keyof T & string): string {
  return \`--\${key.toLowerCase()}: \${theme[key]};\`;
}

const theme = { accentColor: "teal", gapPx: 12 };
console.log(cssVariable(theme, "accentColor"));
console.log(cssVariable(theme, "gapPx"));`,
      compilerResult: `No errors.`,
      output: `--accentcolor: teal;
--gappx: 12;`,
      note: `String(key) is the alternative if you want to accept every kind of key and just need text for a message.`
    },
    {
      heading: `2.2 Classes show only their public side`,
      level: `intermediate`,
      paragraphs: [
        `For a class, keyof lists the public members: fields, accessors and methods. private, protected and #private names are missing, so a generic helper cannot touch them by accident.`,
        `To get the static members you need the type of the class itself, keyof typeof Turnstile. The name Turnstile alone refers to an instance.`
      ],
      analogy: `The door plate of a doctor's practice names the doctors and the opening hours. The alarm code is not on it.`,
      wrongCode: `class Turnstile {
  static readonly maker = "Gantry";
  label = "North";
  private passes = 0;
  push(): number {
    return ++this.passes;
  }
}

const watched: keyof Turnstile = "passes";`,
      compilerError: `index.ts(10,7): error TS2322: Type '"passes"' is not assignable to type 'keyof Turnstile'.`,
      code: `class Turnstile {
  static readonly maker = "Gantry";
  label = "North";
  private passes = 0;
  push(): number {
    return ++this.passes;
  }
}

const instanceKeys: (keyof Turnstile)[] = ["label", "push"];
const staticKey: keyof typeof Turnstile = "maker";

const gate = new Turnstile();
gate.push();
console.log(instanceKeys.map((key) => typeof gate[key]));
console.log(Turnstile[staticKey], gate.push());`,
      compilerResult: `No errors.`,
      output: `[ 'string', 'function' ]
Gantry 2`,
      note: `typeof Turnstile also contains "prototype", as every class has that static property.`
    }
  ]
};
