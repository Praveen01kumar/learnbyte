import { TypeScriptMiniProject } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptMiniProject = {
  title: `Translation catalogue with fallback`,
  description: [
    `A small app has texts in several languages. Each language file is a plain object from JSON, some entries are missing, and the app falls back to English. A report lists what the translators still have to do.`,
    `The messages use a readonly index signature, since their keys come from files. The languages are a known set, so the catalogue of languages is a mapped type and not a signature. The counting of missing keys goes through a Map. noUncheckedIndexedAccess is on, and it forces the fallback to be written.`,
    `Remove one ?? from the code when it runs and look at the error. Then add a language to the union and see where the compiler wants more data.`
  ],
  code: `type Language = "en" | "nb" | "de";

interface Messages {
  readonly [key: string]: string;
}

type Catalogue = { readonly [language in Language]: Messages };

function isMessages(value: unknown): value is Messages {
  return (
    typeof value === "object" &&
    value !== null &&
    Object.values(value).every((entry) => typeof entry === "string")
  );
}

function parseMessages(json: string): Messages {
  const value: unknown = JSON.parse(json);
  if (!isMessages(value)) {
    throw new Error("a language file may only contain texts");
  }
  return value;
}

const catalogue: Catalogue = {
  en: parseMessages('{"hello":"Hello {name}","bye":"See you","late":"{minutes} min late"}'),
  nb: parseMessages('{"hello":"Hei {name}","bye":"Ha det"}'),
  de: parseMessages('{"hello":"Hallo {name}"}'),
};

function translate(
  language: Language,
  key: string,
  values: { readonly [name: string]: string | number } = {},
): string {
  const template = catalogue[language][key] ?? catalogue.en[key] ?? \`[\${key}]\`;
  return template.replace(/\\{(\\w+)\\}/g, (whole, name: string) => String(values[name] ?? whole));
}

function missingKeys(): Map<string, string[]> {
  const missing = new Map<string, string[]>();
  for (const [language, messages] of Object.entries(catalogue)) {
    const gaps = Object.keys(catalogue.en).filter((key) => !Object.hasOwn(messages, key));
    if (gaps.length > 0) {
      missing.set(language, gaps);
    }
  }
  return missing;
}

console.log(translate("nb", "hello", { name: "Tuva" }));
console.log(translate("de", "late", { minutes: 12 }));
console.log(translate("de", "hello"));
console.log(translate("en", "refund"));
for (const [language, keys] of missingKeys()) {
  console.log(\`\${language} still needs: \${keys.join(", ")}\`);
}
try {
  parseMessages('{"hello":42}');
} catch (error) {
  console.log(error instanceof Error ? error.message : "failed");
}`,
  compilerResult: `No errors.`,
  output: `Hei Tuva
12 min late
Hallo {name}
[refund]
nb still needs: late
de still needs: bye, late
a language file may only contain texts`
};
