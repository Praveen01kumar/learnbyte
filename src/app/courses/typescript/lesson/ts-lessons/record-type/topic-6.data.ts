import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `6. Records that keep precise value types`,
  level: `advanced`,
  paragraphs: [
    `Record gives all keys the same value type. Often that is a feature. Sometimes it erases something you wanted to keep. Annotate a theme object as Record<string, string | number> and each read is string | number, although you can see in the source that radius is a number.`,
    `Since TypeScript 4.9 the satisfies operator solves it. You write the object, add satisfies Record<K, V>, and the compiler checks keys and values against the Record but leaves the variable with its own, narrower type. Think of the annotation as replacing the type and of satisfies as testing it.`,
    `The other direction exists too. When the value type depends on the key, Record is the wrong tool and a mapped type is the right one, because there the value type can mention the key.`
  ],
  analogy: `A customs form can be handled two ways. One officer relabels every parcel as "goods". The other compares each parcel with the rules, nods, and leaves your labels as they were.`,
  wrongCode: `const theme: Record<string, string | number> = {
  accent: "#0a7d55",
  radius: 6,
};

console.log(theme.radius * 2);`,
  compilerError: `index.ts(6,13): error TS2362: The left-hand side of an arithmetic operation must be of type 'any', 'number', 'bigint' or an enum type.`,
  code: `type ThemeKey = "accent" | "radius" | "shadow";

const theme = {
  accent: "#0a7d55",
  radius: 6,
  shadow: "none",
} satisfies Record<ThemeKey, string | number>;

console.log(theme.radius * 2);
console.log(theme.accent.slice(1).toUpperCase());`,
  compilerResult: `No errors. radius stays number and accent stays string, and leaving out shadow would still be an error.`,
  output: `12
0A7D55`,
  note: `Good default for constant tables: satisfies when you read individual entries by name, an annotation when you look up by a variable key.`,
  mistakes: [
    `Writing as const satisfies Record<...> with mutable arrays in the value type. as const makes the arrays readonly, so the Record has to say readonly string[] too.`,
    `Reaching for any in the value type because the handlers differ. A mapped type keeps each one precise.`
  ],
  edgeCases: [
    `satisfies produces no JavaScript. It is a check and disappears with the other types.`
  ],
  subsections: [
    {
      heading: `6.1 Handler tables where each key has its own payload`,
      level: `advanced`,
      paragraphs: [
        `Suppose you have a map from message names to payload types and want one handler per name. Record<keyof Messages, (payload: ...) => void> has only one place for the payload, so you end up with a union and narrowing in every handler. A mapped type over the same keys looks up the payload for each key individually.`,
        `It is the definition of Record with one change: the value type on the right mentions K.`
      ],
      analogy: `In a workshop every machine has its own manual on a string. A single thick manual for "all machines" would be complete as well, and nobody would find the page.`,
      wrongCode: `interface Messages {
  join: { nick: string };
  roll: { sides: number };
}

const handlers: Record<keyof Messages, (payload: Messages[keyof Messages]) => string> = {
  join: (payload) => \`\${payload.nick} joined\`,
  roll: (payload) => \`rolling d\${payload.sides}\`,
};`,
      compilerError: `index.ts(7,33): error TS2339: Property 'nick' does not exist on type '{ nick: string; } | { sides: number; }'.
  Property 'nick' does not exist on type '{ sides: number; }'.
index.ts(8,42): error TS2339: Property 'sides' does not exist on type '{ nick: string; } | { sides: number; }'.
  Property 'sides' does not exist on type '{ nick: string; }'.`,
      code: `interface Messages {
  join: { nick: string };
  roll: { sides: number };
}

type Handlers = { [K in keyof Messages]: (payload: Messages[K]) => string };

const handlers: Handlers = {
  join: (payload) => \`\${payload.nick} joined\`,
  roll: (payload) => \`rolling d\${payload.sides}\`,
};

function dispatch<K extends keyof Messages>(name: K, payload: Messages[K]): string {
  return handlers[name](payload);
}

console.log(dispatch("join", { nick: "vex" }));
console.log(dispatch("roll", { sides: 20 }));`,
      compilerResult: `No errors.`,
      output: `vex joined
rolling d20`,
      note: `The generic K in dispatch ties the name to its payload. With two separate unions as parameters, "join" with { sides: 20 } would compile.`
    },
    {
      heading: `6.2 Nested records and generated keys`,
      level: `advanced`,
      paragraphs: [
        `A Record can be the value of another Record, and that gives you a two-dimensional table: prices by zone and weight class, translations by language and key. Both levels are checked for completeness.`,
        `Keys can also be produced by a template literal type. The compiler multiplies the unions, so two languages and three sections yield six required keys. That is wonderful up to a point. Three unions of thirty members are 27,000 properties, and your editor will feel it.`
      ],
      analogy: `A chessboard is a table of rows, and each row is a table of squares. Writing "e4" is the other way to do it: one flat list of 64 names, generated from two short alphabets.`,
      wrongCode: `type Lang = "en" | "nl";
type Key = "save" | "cancel";

const texts: Record<Lang, Record<Key, string>> = {
  en: { save: "Save", cancel: "Cancel" },
  nl: { save: "Opslaan" },
};`,
      compilerError: `index.ts(6,3): error TS2741: Property 'cancel' is missing in type '{ save: string; }' but required in type 'Record<Key, string>'.`,
      code: `type Lang = "en" | "nl";
type Key = "save" | "cancel";

const texts: Record<Lang, Record<Key, string>> = {
  en: { save: "Save", cancel: "Cancel" },
  nl: { save: "Opslaan", cancel: "Annuleren" },
};

const flat: Record<\`\${Lang}.\${Key}\`, string> = {
  "en.save": texts.en.save,
  "en.cancel": texts.en.cancel,
  "nl.save": texts.nl.save,
  "nl.cancel": texts.nl.cancel,
};

const lang: Lang = "nl";
console.log(texts[lang].cancel);
console.log(flat[\`\${lang}.save\`]);`,
      compilerResult: `No errors.`,
      output: `Annuleren
Opslaan`,
      note: `Prefer the nested form when you usually need a whole row, for example all texts of one language.`
    }
  ]
};
