import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `4. verbatimModuleSyntax and isolatedModules`,
  level: `intermediate`,
  paragraphs: [
    `Two compiler options deal with the gap between tsc and tools that see a single file. isolatedModules, the older one, reports code that such a tool could mistranslate. verbatimModuleSyntax arrived in TypeScript 5.0 and goes further: it replaces the guessing by a simple rule.`,
    `The rule is short. Whatever has the word type is removed. Whatever does not have it stays, exactly as written. No analysis of how you use the names, no surprise when an import you wanted for its side effect vanishes.`,
    `The price is that you must be honest. Import an interface without the word type and you get TS1484. In exchange, you can look at a line and know whether it exists at runtime.`
  ],
  analogy: `A moving company offers two services. In the first they look at each box and decide whether you still need it. In the second you put a red sticker on what should be thrown away, and everything else arrives.`,
  tsconfig: `{
  "compilerOptions": {
    "module": "NodeNext",
    "verbatimModuleSyntax": true,
    "strict": true
  }
}`,
  wrongCode: `// file: recipe.ts
export interface Recipe { title: string; serves: number }
export const scale = (recipe: Recipe, guests: number): number => guests / recipe.serves;
// file: index.ts
import { Recipe, scale } from "./recipe.js";
const soup: Recipe = { title: "Leek soup", serves: 4 };
console.log(scale(soup, 10));`,
  compilerError: `index.ts(1,10): error TS1484: 'Recipe' is a type and must be imported using a type-only import when 'verbatimModuleSyntax' is enabled.`,
  code: `// file: recipe.ts
export interface Recipe {
  title: string;
  serves: number;
}

export const scale = (recipe: Recipe, guests: number): number => guests / recipe.serves;
// file: index.ts
import { scale, type Recipe } from "./recipe.js";

const soup: Recipe = { title: "Leek soup", serves: 4 };
console.log(\`\${soup.title}: multiply by \${scale(soup, 10)}\`);`,
  compilerResult: `No errors.`,
  emittedJs: `import { scale } from "./recipe.js";
const soup = { title: "Leek soup", serves: 4 };
console.log(\`\${soup.title}: multiply by \${scale(soup, 10)}\`);`,
  output: `Leek soup: multiply by 2.5`,
  note: `Turn this on in new projects. Converting later is mostly mechanical, since the compiler lists every line that needs the word type.`,
  mistakes: [
    `Setting importsNotUsedAsValues or preserveValueImports in a new project. Both older options are deprecated in 5.0 in favour of verbatimModuleSyntax.`,
    `Believing isolatedModules makes tsc compile each file alone. tsc still checks the whole program. The option only forbids constructs that a one-file tool cannot handle.`
  ],
  edgeCases: [
    `verbatimModuleSyntax gives you the isolatedModules guarantees for imports and exports, so you do not have to add those rules a second time.`
  ],
  subsections: [
    {
      heading: `4.1 What a one-file compiler cannot know`,
      level: `intermediate`,
      paragraphs: [
        `Imagine a tool that reads index.ts and nothing else. It sees an import of Coupon and an export of Coupon. Is Coupon a class that must be passed along, or an interface that must be dropped? The answer is in another file it never opens. If it guesses wrong, the output exports something that does not exist, and node or the bundler fails.`,
        `With isolatedModules on, tsc reports the ambiguous line as TS1205 and you settle it with the word type.`
      ],
      analogy: `A translator gets page seven of a contract and finds "the Party". Person or celebration? Page one says so, but page one is not on the desk.`,
      wrongCode: `// file: coupon.ts
export interface Coupon { code: string; percent: number }
// file: index.ts
import { Coupon } from "./coupon.js";
const spring: Coupon = { code: "SPRING", percent: 15 };
console.log(spring.code);
export { Coupon };`,
      compilerError: `index.ts(4,10): error TS1205: Re-exporting a type when 'isolatedModules' is enabled requires using 'export type'.`,
      code: `// file: coupon.ts
export interface Coupon {
  code: string;
  percent: number;
}
// file: index.ts
import type { Coupon } from "./coupon.js";

const spring: Coupon = { code: "SPRING", percent: 15 };
console.log(spring.code);
export type { Coupon };`,
      compilerResult: `No errors.`,
      emittedJs: `const spring = { code: "SPRING", percent: 15 };
console.log(spring.code);`,
      output: `SPRING`,
      note: `If your project is built by Vite, esbuild, swc or Babel, isolatedModules belongs in the tsconfig. Those tools do not type-check, so nobody else will warn you.`
    },
    {
      heading: `4.2 An inline type can leave an empty import`,
      level: `advanced`,
      paragraphs: [
        `Here is the detail that separates the two forms. Under verbatimModuleSyntax, import type { X } disappears as a whole. But import { type X } loses only the name. The statement itself has no word type in front, so it stays, as an import with empty braces, and that still loads the module.`,
        `The code runs correctly in both cases. If the imported file is large or has side effects, you may wonder why it loads at all.`
      ],
      analogy: `You cancel every dish of a dinner reservation. The table is still booked, and the restaurant still expects you at eight.`,
      wrongCode: `// file: heavy-chart.ts
export interface ChartOptions { width: number }
console.log("loading 40 chart modules...");
// file: index.ts
import { type ChartOptions } from "./heavy-chart.js";
const options: ChartOptions = { width: 320 };
console.log("page ready", options.width);`,
      compilerError: `No compiler error. At runtime:
loading 40 chart modules...
page ready 320`,
      code: `// file: heavy-map.ts
export interface MapOptions {
  zoom: number;
}
console.log("loading map tiles...");
// file: index.ts
import type { MapOptions } from "./heavy-map.js";

const options: MapOptions = { zoom: 12 };
console.log("page ready", options.zoom);`,
      compilerResult: `No errors.`,
      emittedJs: `const options = { zoom: 12 };
console.log("page ready", options.zoom);`,
      output: `page ready 12`,
      note: `Rule of thumb: when every name in the braces is a type, move the word type in front of the braces.`
    }
  ]
};
