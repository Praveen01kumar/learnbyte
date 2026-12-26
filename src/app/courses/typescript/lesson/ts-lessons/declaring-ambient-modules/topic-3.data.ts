import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `3. Wildcard modules`,
  level: `intermediate`,
  paragraphs: [
    `A name may contain one asterisk, which matches any text. declare module "*.svg" describes every import that ends in .svg. This is how projects with a bundler give types to images, style sheets and text files.`,
    `The bundler decides what such an import contains. One turns an image into a URL, another into a component. The declaration has to state what your bundler does, and the compiler cannot check it. Most tools therefore ship a file with matching declarations, and you only write your own for special cases.`,
    `A pattern is weaker than anything exact. The compiler asks ambient modules with the full name first, then looks for a real file with types, and only then tries the patterns.`
  ],
  analogy: `The sign "Parcels: counter 3" saves the post office from hanging up one sign per parcel. If a parcel carries its own instructions, those count.`,
  tsconfig: `{
  "compilerOptions": {
    "module": "commonjs",
    "esModuleInterop": true,
    "strict": true
  }
}`,
  wrongCode: `// file: types/assets.d.ts
declare module "*.svg" {
  const url: string;
  export default url;
}
// file: index.ts
import logo from "./logo.svg";

const width: number = logo.width;
console.log(width);`,
  compilerError: `index.ts(3,28): error TS2339: Property 'width' does not exist on type 'string'.`,
  code: `// file: logo.svg
module.exports = "/assets/logo.3f2a.svg";
// file: types/assets.d.ts
declare module "*.svg" {
  const url: string;
  export default url;
}
// file: index.ts
import logo from "./logo.svg";

const header = \`<img src="\${logo}" alt="Bakery logo">\`;
console.log(header);`,
  compilerResult: `No errors.`,
  output: `<img src="/assets/logo.3f2a.svg" alt="Bakery logo">`,
  note: `No bundler runs in this example. The file logo.svg contains what a bundler would put in its place, so that node can execute the result.`,
  mistakes: [
    `Expecting the wildcard to prove that the file exists. "./lgoo.svg" matches the pattern just as well.`,
    `Declaring "*" on its own to silence all missing modules. Every typo in every package name then compiles.`
  ],
  edgeCases: [
    `Only one asterisk is meaningful in a pattern. For more complicated families, write several patterns.`
  ],
  subsections: [
    {
      heading: `3.1 Typing data files with a pattern`,
      level: `intermediate`,
      paragraphs: [
        `If a loader converts a file format into data, the pattern can describe the general form of that data. For CSV that might be a list of records with string values. The individual columns stay unknown, since the declaration covers all CSV files at once.`,
        `So keep the general type honest and convert at the place where you know the particular file.`
      ],
      analogy: `The delivery note says "crate of fruit". For the jam you still open the crate and check that it is plums.`,
      wrongCode: `// file: types/tables.d.ts
declare module "*.csv" {
  const rows: ReadonlyArray<Record<string, string>>;
  export default rows;
}
// file: index.ts
import harvest from "./harvest.csv";

const total: number = harvest.reduce((sum, row) => sum + row.kilos, 0);
console.log(total);`,
      compilerError: `index.ts(3,7): error TS2322: Type 'Record<string, string>' is not assignable to type 'number'.
index.ts(3,52): error TS2769: No overload matches this call.
  Overload 1 of 3, '(callbackfn: (previousValue: Record<string, string>, currentValue: Record<string, string>, currentIndex: number, array: readonly Record<string, string>[]) => Record<string, string>, initialValue: Record<...>): Record<...>', gave the following error.
    Type 'string' is not assignable to type 'Record<string, string>'.
  Overload 2 of 3, '(callbackfn: (previousValue: number, currentValue: Record<string, string>, currentIndex: number, array: readonly Record<string, string>[]) => number, initialValue: number): number', gave the following error.
    Type 'string' is not assignable to type 'number'.`,
      code: `// file: harvest.csv
module.exports = [{ fruit: "plum", kilos: "120" }, { fruit: "quince", kilos: "35" }];
// file: types/tables.d.ts
declare module "*.csv" {
  const rows: ReadonlyArray<Record<string, string>>;
  export default rows;
}
// file: index.ts
import harvest from "./harvest.csv";

const total = harvest.reduce((sum, row) => sum + Number(row.kilos), 0);
console.log(\`\${harvest.length} kinds, \${total} kg\`);`,
      compilerResult: `No errors.`,
      output: `2 kinds, 155 kg`,
      note: `A type with exact column names in the wildcard would be a promise for every CSV file in the project. Do not make it.`
    },
    {
      heading: `3.2 Patterns, prefixes and which one wins`,
      level: `advanced`,
      paragraphs: [
        `The asterisk can stand at the end or in the middle, so you can describe all subpaths of a package or all names with a prefix such as virtual:. If several patterns match, the one with the longest text before the asterisk is chosen. A declaration with the full name beats them all.`,
        `This gives you a general rule with exceptions, without touching the general rule.`
      ],
      analogy: `"Dogs on a lead" applies in the whole park. On the meadow by the lake a second sign says "dogs may run free". Nobody is confused, because the nearer sign counts.`,
      wrongCode: `// file: types/icon-shelf.d.ts
declare module "icon-shelf/*" {
  const glyph: string;
  export default glyph;
}
declare module "icon-shelf/count" {
  const count: number;
  export default count;
}
// file: index.ts
import count from "icon-shelf/count";
console.log(count.toUpperCase());`,
      compilerError: `index.ts(2,19): error TS2339: Property 'toUpperCase' does not exist on type 'number'.`,
      code: `// file: node_modules/icon-shelf/package.json
{ "name": "icon-shelf", "version": "1.0.0", "type": "module", "exports": { "./*": "./*.js" } }
// file: node_modules/icon-shelf/kettle.js
export default "[_]D";
// file: node_modules/icon-shelf/count.js
export default 1;
// file: types/icon-shelf.d.ts
declare module "icon-shelf/*" {
  const glyph: string;
  export default glyph;
}
declare module "icon-shelf/count" {
  const count: number;
  export default count;
}
// file: index.ts
import kettle from "icon-shelf/kettle";
import count from "icon-shelf/count";

console.log(kettle.padEnd(6, "."), count.toFixed(1));`,
      compilerResult: `No errors.`,
      output: `[_]D.. 1.0`,
      note: `With such a pattern, importing icon-shelf/ketle compiles as well. If the list of icons is short, separate declarations catch the typo.`
    }
  ]
};
