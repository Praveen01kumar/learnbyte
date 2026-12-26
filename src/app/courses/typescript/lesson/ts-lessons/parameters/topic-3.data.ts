import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `3. Named settings: an options object as the last parameter`,
  level: `intermediate`,
  paragraphs: [
    `Beyond two optional values, positions stop working. An options object gives every value a name, lets the caller choose any subset in any order, and can grow without breaking old calls. You describe it with an interface whose properties are optional, and destructure it in the parameter list with defaults.`,
    `The line looks busy the first time. Read it in three parts: the pattern with its defaults, the type after the colon, and = {} at the end. The last part is what allows a call with no object at all. Without it, a missing argument would mean destructuring undefined, and TypeScript insists that the argument is passed.`,
    `Required things stay in front as normal parameters, or become required properties if there are several.`
  ],
  analogy: `Ordering at a sandwich bar works by name: "with olives, no onions". Nobody wants to order "yes, no, no, yes, 2, no".`,
  wrongCode: `interface ResizeOptions {
  width?: number;
  quality?: number;
  keepRatio?: boolean;
}

function resize(file: string, { width = 800, quality = 80 }: ResizeOptions): string {
  return \`\${file}: \${width}px, q\${quality}\`;
}

resize("beach.jpg");`,
  compilerError: `index.ts(11,1): error TS2554: Expected 2 arguments, but got 1.`,
  code: `interface ResizeOptions {
  width?: number;
  quality?: number;
  keepRatio?: boolean;
}

function resize(
  file: string,
  { width = 800, quality = 80, keepRatio = true }: ResizeOptions = {},
): string {
  return \`\${file}: \${width}px, q\${quality}\${keepRatio ? "" : ", stretched"}\`;
}

console.log(resize("beach.jpg"));
console.log(resize("beach.jpg", { quality: 60 }));
console.log(resize("beach.jpg", { keepRatio: false, width: 320 }));`,
  compilerResult: `No errors.`,
  output: `beach.jpg: 800px, q80
beach.jpg: 800px, q60
beach.jpg: 320px, q80, stretched`,
  note: `Misspelled option names are caught as well, since an object literal is checked for unknown properties. With positions you would have no names to misspell, and nothing to check.`,
  mistakes: [
    `Putting the defaults in the interface as comments only. They drift away from the code. The destructuring pattern is the single place that counts.`,
    `Writing the type inside the pattern: { width: number = 800 }. This renames width to number.`
  ],
  edgeCases: [
    `Each call with options creates a small object. That matters only in very hot code, such as a function called for each pixel.`
  ],
  subsections: [
    {
      heading: `3.1 Required and optional options together`,
      level: `intermediate`,
      paragraphs: [
        `An options object can contain required properties. Then the = {} at the end has to go, because an empty object would not satisfy the type, and the compiler tells you so.`,
        `This form is a good replacement for functions with many required parameters. The defaults still work for the optional ones.`
      ],
      analogy: `On the registration form for a race the name and the category must be filled in, the T-shirt size is up to you. An entirely blank form is not accepted, however politely you hand it over.`,
      wrongCode: `interface RaceEntry {
  runner: string;
  distanceKm: number;
  shirt?: "S" | "M" | "L";
}

function register({ runner, distanceKm, shirt = "M" }: RaceEntry = {}): string {
  return \`\${runner}, \${distanceKm} km, shirt \${shirt}\`;
}`,
      compilerError: `index.ts(7,19): error TS2739: Type '{}' is missing the following properties from type 'RaceEntry': runner, distanceKm`,
      code: `interface RaceEntry {
  runner: string;
  distanceKm: number;
  shirt?: "S" | "M" | "L";
}

function register({ runner, distanceKm, shirt = "M" }: RaceEntry): string {
  return \`\${runner}, \${distanceKm} km, shirt \${shirt}\`;
}

console.log(register({ runner: "Amina", distanceKm: 10 }));
console.log(register({ distanceKm: 21.1, runner: "Joost", shirt: "L" }));`,
      compilerResult: `No errors.`,
      output: `Amina, 10 km, shirt M
Joost, 21.1 km, shirt L`,
      note: `Export the interface together with the function. Callers who build the object step by step will need its name.`
    },
    {
      heading: `3.2 Nested defaults`,
      level: `advanced`,
      paragraphs: [
        `Options sometimes contain options. Each level needs its own default, otherwise a caller who leaves out the inner object causes a crash, or rather a compiler error, since TypeScript sees that the inner object may be missing.`,
        `Two levels in a parameter list are about the limit for readability. Beyond that, take the object as a whole, name it options, and build the complete settings in the first lines of the body.`
      ],
      analogy: `If you order "the usual" for the picnic, somebody has to know the usual drinks as well as the usual food. A usual without details in one of them leaves you thirsty.`,
      wrongCode: `interface ChartOptions {
  title?: string;
  axis?: { min?: number; max?: number };
}

function axisLabel({ axis: { min = 0, max = 100 } }: ChartOptions = {}): string {
  return \`\${min}..\${max}\`;
}`,
      compilerError: `index.ts(6,30): error TS2339: Property 'min' does not exist on type '{ min?: number | undefined; max?: number | undefined; } | undefined'.
index.ts(6,39): error TS2339: Property 'max' does not exist on type '{ min?: number | undefined; max?: number | undefined; } | undefined'.`,
      code: `interface ChartOptions {
  title?: string;
  axis?: { min?: number; max?: number };
}

function chartHeader({
  title = "Untitled",
  axis: { min = 0, max = 100 } = {},
}: ChartOptions = {}): string {
  return \`\${title} [\${min}..\${max}]\`;
}

console.log(chartHeader());
console.log(chartHeader({ title: "Humidity" }));
console.log(chartHeader({ axis: { max: 60 } }));`,
      compilerResult: `No errors.`,
      output: `Untitled [0..100]
Humidity [0..100]
Untitled [0..60]`,
      note: `Merging with spread, { ...defaults, ...options }, is an alternative with a trap: an explicit undefined in options overwrites the default. The destructuring version does not have that problem.`
    }
  ]
};
