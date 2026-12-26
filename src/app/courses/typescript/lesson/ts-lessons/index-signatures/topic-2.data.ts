import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `2. Fixed properties next to an index signature`,
  level: `intermediate`,
  paragraphs: [
    `An interface may contain both: some named properties and a signature for the rest. There is one rule. Every named property must fit the signature, because the signature claims to speak for all string keys. If it promises numbers, a named string property breaks the promise and you get TS2411.`,
    `People try to escape by widening the signature to string | number. It compiles, and now every dynamic lookup gives you the union, which has to be narrowed each time. The named properties keep their exact types, only the unknown ones get blurry.`,
    `Usually the better answer is to separate the two. Put the dictionary into its own property. The fixed part stays precise, and keys from the data cannot collide with your own names.`
  ],
  analogy: `In a guest house the register has fixed fields at the top, name and date, and free lines for remarks below. Writing remarks between the fixed fields works for a week, until a guest is called "Date".`,
  wrongCode: `interface Survey {
  [question: string]: number;
  title: string;
  answered: number;
}`,
  compilerError: `index.ts(3,3): error TS2411: Property 'title' of type 'string' is not assignable to 'string' index type 'number'.`,
  code: `interface Survey {
  title: string;
  answered: number;
  scores: { [question: string]: number };
}

function average(survey: Survey): string {
  const values = Object.values(survey.scores);
  const sum = values.reduce((total, value) => total + value, 0);
  return \`\${survey.title}: \${(sum / values.length).toFixed(1)} from \${survey.answered} guests\`;
}

const survey: Survey = {
  title: "Summer camp",
  answered: 31,
  scores: { food: 3, beds: 4, title: 5 },
};
console.log(average(survey));
console.log(survey.title, survey.scores.title);`,
  compilerResult: `No errors.`,
  output: `Summer camp: 4.0 from 31 guests
Summer camp 5`,
  note: `Here a question happens to be called "title", and nothing breaks, because it lives one level down.`,
  mistakes: [
    `Widening the value type to a big union just to fit one named property in.`,
    `Adding an index signature to an ordinary interface to silence an error about an unknown property. Afterwards no typo is ever reported.`
  ],
  edgeCases: [
    `The value type unknown is compatible with every named property. That suits objects of which you know a few fields and want to keep the rest untouched.`
  ],
  subsections: [
    {
      heading: `2.1 Known fields plus unknown extras`,
      level: `intermediate`,
      paragraphs: [
        `Configuration files and API responses sometimes have a stable core and a tail of extras that you only pass on. A signature with unknown expresses exactly that. The named fields stay precise and usable, while each extra has to be checked before use.`,
        `Be aware of the cost: excess property checks are gone for this type. Write colour as color and the compiler files it under "extras".`
      ],
      analogy: `A customs form has numbered boxes and at the bottom "other goods, please describe". The officer reads the boxes at once, and looks closely at whatever is in the last field.`,
      wrongCode: `interface ThemeFile {
  name: string;
  [extra: string]: unknown;
}

const theme: ThemeFile = { name: "Dusk", accent: "#d08770" };
console.log(theme.accent.toUpperCase());`,
      compilerError: `index.ts(7,13): error TS18046: 'theme.accent' is of type 'unknown'.`,
      code: `interface ThemeFile {
  name: string;
  spacing?: number;
  [extra: string]: unknown;
}

const theme: ThemeFile = { name: "Dusk", accent: "#d08770", spacnig: 12 };

function text(file: ThemeFile, key: string): string {
  const value = file[key];
  return typeof value === "string" ? value.toUpperCase() : \`\${key} is not text\`;
}

console.log(theme.name, theme.spacing);
console.log(text(theme, "accent"));
console.log(text(theme, "spacnig"));`,
      compilerResult: `No errors.`,
      output: `Dusk undefined
#D08770
spacnig is not text`,
      note: `Did you see the typo in spacnig? The compiler did not either, and spacing is undefined. That is the price in one line.`
    },
    {
      heading: `2.2 Making uncertain access visible`,
      level: `intermediate`,
      paragraphs: [
        `With a signature in place, theme.name and theme.anything look the same, although one is guaranteed and the other a guess. The option noPropertyAccessFromIndexSignature (4.2) separates them. The dot is then reserved for declared properties, and keys that come from the signature need square brackets. Violations are TS4111.`,
        `It changes no types. It is a style rule enforced by the compiler, and a useful one in code that mixes both kinds.`
      ],
      analogy: `In some libraries you take novels from the shelf yourself and ask at the desk for anything from the cellar. The books are the same quality. The desk reminds you that the cellar might not have it.`,
      tsconfig: `{
  "compilerOptions": {
    "strict": true,
    "noPropertyAccessFromIndexSignature": true
  }
}`,
      wrongCode: `interface LaunchFlags {
  verbose: boolean;
  [flag: string]: boolean;
}

const flags: LaunchFlags = { verbose: true, dryRun: false };
console.log(flags.dryRn);`,
      compilerError: `index.ts(7,19): error TS4111: Property 'dryRn' comes from an index signature, so it must be accessed with ['dryRn'].`,
      code: `interface LaunchFlags {
  verbose: boolean;
  [flag: string]: boolean;
}

const flags: LaunchFlags = { verbose: true, dryRun: false };

function isOn(name: string): boolean {
  return flags[name] ?? false;
}

console.log(flags.verbose);
console.log(flags["dryRun"], isOn("colour"));`,
      compilerResult: `No errors.`,
      output: `true
false false`,
      note: `Angular's command line tool switches this option on in new strict projects, so TS4111 is a common sight there.`
    }
  ]
};
