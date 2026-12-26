import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `5. Loading modules on demand with import()`,
  level: `advanced`,
  paragraphs: [
    `The import statement loads everything before your code starts. Sometimes that is wasteful. A PDF generator used by one button in a hundred should not delay the other ninety-nine. Written like a function call, import("./pdf.js") loads the module when the line runs and returns a promise for it.`,
    `TypeScript types that promise precisely as long as the path is a string literal. It resolves the module during checking, as for a static import, and the awaited value is an object with one property per export. Autocomplete works, a wrong argument is an error.`,
    `What you get is the module object, not a particular export. Destructure it to pick names. Later calls with the same path do not load the file again, they give you the module that is already there.`
  ],
  analogy: `A hotel does not keep an interpreter for every language in the lobby. When a guest needs one the desk makes a call, and somebody arrives in a few minutes.`,
  wrongCode: `// file: export-pdf.ts
export function renderPdf(title: string, pages: number): string {
  return \`%PDF \${title} [\${pages}]\`;
}
// file: index.ts
const { renderPdf } = await import("./export-pdf.js");
console.log(renderPdf("Annual report", "12"));`,
  compilerError: `index.ts(2,40): error TS2345: Argument of type 'string' is not assignable to parameter of type 'number'.`,
  code: `// file: export-pdf.ts
console.log("pdf module loaded");

export function renderPdf(title: string, pages: number): string {
  return \`%PDF \${title} [\${pages}]\`;
}
// file: index.ts
async function onExportClick(title: string): Promise<string> {
  const { renderPdf } = await import("./export-pdf.js");
  return renderPdf(title, 12);
}

console.log("app started");
console.log(await onExportClick("Annual report"));
console.log(await onExportClick("Budget"));`,
  compilerResult: `No errors.`,
  output: `app started
pdf module loaded
%PDF Annual report [12]
%PDF Budget [12]`,
  note: `The load message is printed after "app started" and only once, although the function ran twice.`,
  mistakes: [
    `Forgetting await. import() returns a promise, and picking an export from the promise itself gives an error.`,
    `Converting all imports to import() for speed. Each one adds waiting and an extra path for failure. Use it for large parts that are often not needed.`
  ],
  edgeCases: [
    `Bundlers split the output at import() calls, so each becomes a separate file that the browser fetches later. In a Node service the gain is a shorter start, not less download.`
  ],
  subsections: [
    {
      heading: `5.1 Naming the type of a lazy module`,
      level: `advanced`,
      paragraphs: [
        `Two type-level forms help when the loaded thing has to be stored. typeof import("./x.js") is the type of the whole module object, and import("./x.js").Name reaches a single exported type. Both live in type positions only and load nothing.`,
        `They are handy for a cache variable: you want to declare it before the module exists, and you do not want a static import just for the type.`
      ],
      analogy: `You can describe the piano that will be delivered on Friday, its size and weight, and clear the right space for it. Describing it does not bring it any sooner.`,
      wrongCode: `// file: spellcheck.ts
export interface Finding { word: string; position: number }
export const check = (text: string): Finding[] =>
  text.includes("teh") ? [{ word: "teh", position: text.indexOf("teh") }] : [];
// file: index.ts
type Finding = import("./spellcheck.js").Finding;
const first: Finding = { word: "teh", pos: 4 };
console.log(first);`,
      compilerError: `index.ts(2,39): error TS2322: Type '{ word: string; pos: number; }' is not assignable to type 'Finding'.
  Object literal may only specify known properties, and 'pos' does not exist in type 'Finding'.`,
      code: `// file: spellcheck.ts
export interface Finding {
  word: string;
  position: number;
}

export const check = (text: string): Finding[] =>
  text.includes("teh") ? [{ word: "teh", position: text.indexOf("teh") }] : [];
// file: index.ts
type Spellcheck = typeof import("./spellcheck.js");
type Finding = import("./spellcheck.js").Finding;

let loaded: Spellcheck | undefined;

async function findTypos(text: string): Promise<Finding[]> {
  loaded ??= await import("./spellcheck.js");
  return loaded.check(text);
}

console.log(loaded === undefined);
console.log(await findTypos("fix teh door"));
console.log(loaded === undefined);`,
      compilerResult: `No errors.`,
      emittedJs: `let loaded;
async function findTypos(text) {
    loaded ??= await import("./spellcheck.js");
    return loaded.check(text);
}
console.log(loaded === undefined);
console.log(await findTypos("fix teh door"));
console.log(loaded === undefined);`,
      output: `true
[ { word: 'teh', position: 4 } ]
false`,
      note: `In ordinary code prefer an import type line at the top. The inline form is for the cases where you want the reference right where it is used.`
    },
    {
      heading: `5.2 When the path is not a literal`,
      level: `advanced`,
      paragraphs: [
        `Pass a variable to import() and the compiler has nothing to resolve. The result becomes a promise of any, and every check downstream is off. A misspelled function name compiles and fails when it is called.`,
        `Do not build the path from user input or string pieces. List the choices in an object of loader functions. Each literal path is checked, bundlers can see it, and the keys become a union type for free.`
      ],
      analogy: `"Bring me whatever is in the box I am thinking of" is hard to check in advance. A menu with three numbered dishes is easy.`,
      wrongCode: `// file: lang-nl.ts
export const greeting = (guest: string): string => \`Welkom \${guest}\`;
// file: index.ts
const language: string = "nl";
const pack = await import(\`./lang-\${language}.js\`);
console.log(pack.greeting("Joost"));
console.log(pack.farewell("Joost"));`,
      compilerError: `No compiler error. At runtime:
Welkom Joost
TypeError: pack.farewell is not a function`,
      code: `// file: lang-fi.ts
export const greeting = (guest: string): string => \`Tervetuloa \${guest}\`;
// file: lang-pt.ts
export const greeting = (guest: string): string => \`Bem-vindo \${guest}\`;
// file: index.ts
const loaders = {
  fi: () => import("./lang-fi.js"),
  pt: () => import("./lang-pt.js"),
};

type Language = keyof typeof loaders;

async function welcome(language: Language, guest: string): Promise<string> {
  const pack = await loaders[language]();
  return pack.greeting(guest);
}

console.log(await welcome("fi", "Aino"));
console.log(await welcome("pt", "Duarte"));`,
      compilerResult: `No errors.`,
      output: `Tervetuloa Aino
Bem-vindo Duarte`,
      note: `Add a third language and Language grows by itself. Forget the greeting export in the new file and pack.greeting stops compiling.`
    }
  ]
};
