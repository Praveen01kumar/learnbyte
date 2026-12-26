import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `6. Designing an API around a callable`,
  level: `advanced`,
  paragraphs: [
    `When is a callable with properties a good design? When one action is used in nine out of ten cases and the others are close relatives of it. t("key") for translating, t.has for checking, t.withLocale for a variant. The main action stays short, and the rest is where people look for it: behind the dot.`,
    `If there is no clear main action, take a plain object or a class. store("load") and store.save next to each other only leaves readers wondering what calling store itself does.`,
    `Factories fit well with this. A function creates the callable, keeps the state in its closure and returns something typed by an interface. The interface is the documentation, and tests can replace the callable with any other value that satisfies it.`
  ],
  analogy: `A light switch does one thing when you press it, and there is a small wheel beside it for the brightness. Nobody needs a manual. A panel with twelve equal buttons needs one.`,
  wrongCode: `interface Translate {
  (key: string): string;
  readonly locale: string;
  withLocale(locale: string): Translate;
}

declare const t: Translate;
t.locale = "fr";`,
  compilerError: `index.ts(8,3): error TS2540: Cannot assign to 'locale' because it is a read-only property.`,
  code: `interface Translate {
  (key: string): string;
  readonly locale: string;
  has(key: string): boolean;
  withLocale(locale: string): Translate;
}

const texts: Record<string, Record<string, string>> = {
  en: { empty: "Your basket is empty", pay: "Pay now" },
  fr: { empty: "Votre panier est vide" },
};

function createTranslate(locale: string): Translate {
  const table = texts[locale] ?? {};
  return Object.assign((key: string) => table[key] ?? \`[\${key}]\`, {
    locale,
    has: (key: string) => key in table,
    withLocale: createTranslate,
  });
}

const t = createTranslate("en");
const fr = t.withLocale("fr");
console.log(t("empty"), "/", fr("empty"));
console.log(fr.locale, fr.has("pay"), fr("pay"));`,
  compilerResult: `No errors.`,
  output: `Your basket is empty / Votre panier est vide
fr false [pay]`,
  note: `readonly in the interface stops assignments through this type. At runtime the property can be written, because Object.assign creates normal properties.`,
  mistakes: [
    `Hanging a dozen unrelated helpers on one function because it is convenient to import.`,
    `Storing request-specific state on a module-level function. Two parallel requests then share it.`
  ],
  edgeCases: [
    `Creating a callable object per call costs a closure and the property copies. Create it once and reuse it, for example per locale.`
  ],
  subsections: [
    {
      heading: `6.1 Tagged templates are calls too`,
      level: `advanced`,
      paragraphs: [
        `A function that is used as a template tag needs a call signature with a TemplateStringsArray first and the values after it. With a typed rest parameter you control what may be interpolated. That is a neat way of preventing an object from ending up as [object Object] in a text.`
      ],
      analogy: `A form letter has gaps, and next to each gap it says what may be entered: a name, a date. A clerk who writes a shopping list into the date field gets the letter back.`,
      wrongCode: `interface Sentence {
  (parts: TemplateStringsArray, ...values: (string | number)[]): string;
}

declare const say: Sentence;
say\`Table \${{ number: 4 }} is ready\`;`,
      compilerError: `index.ts(6,13): error TS2345: Argument of type '{ number: number; }' is not assignable to parameter of type 'string | number'.`,
      code: `interface Sentence {
  (parts: TemplateStringsArray, ...values: (string | number)[]): string;
  separator: string;
}

const say: Sentence = Object.assign(
  (parts: TemplateStringsArray, ...values: (string | number)[]) =>
    parts.reduce((text, part, index) => {
      const value = values[index - 1];
      const shown = typeof value === "number" ? value.toLocaleString("en-US") : \`<\${value}>\`;
      return text + shown + part;
    }),
  { separator: " | " },
);

const lines = [say\`Table \${4} is ready\`, say\`\${"Pilar"} owes \${12500} points\`];
console.log(lines.join(say.separator));`,
      compilerResult: `No errors.`,
      output: `Table 4 is ready | <Pilar> owes 12,500 points`,
      note: `The first element of parts is the text before the first gap, so there is always one more part than there are values.`
    },
    {
      heading: `6.2 Swapping a callable in tests`,
      level: `advanced`,
      paragraphs: [
        `Code that receives its callable as a parameter can be tested with a fake. The interface tells you exactly what the fake must offer, and an incomplete one does not compile. If the consumer uses only the call, narrow the parameter to that: accept (key: string) => string, not the full Translate. The fake then is a one-line arrow.`,
        `Asking for no more than you use is good advice for all parameters, and with callables it saves the most typing.`
      ],
      analogy: `For a rehearsal you do not need the real orchestra. Someone at the piano is enough, provided the singer needs only the melody.`,
      wrongCode: `interface Clock {
  (): string;
  zone: string;
}

const header = (clock: Clock): string => \`\${clock()} (\${clock.zone})\`;
console.log(header(() => "12:00"));`,
      compilerError: `index.ts(7,20): error TS2345: Argument of type '() => string' is not assignable to parameter of type 'Clock'.
  Property 'zone' is missing in type '() => string' but required in type 'Clock'.`,
      code: `interface Clock {
  (): string;
  zone: string;
}

const header = (clock: Clock): string => \`\${clock()} (\${clock.zone})\`;
const stamp = (now: () => string, text: string): string => \`\${now()} \${text}\`;

const fakeClock: Clock = Object.assign(() => "12:00", { zone: "UTC" });

console.log(header(fakeClock));
console.log(stamp(fakeClock, "gate opened"));
console.log(stamp(() => "07:45", "gate closed"));`,
      compilerResult: `No errors.`,
      output: `12:00 (UTC)
12:00 gate opened
07:45 gate closed`,
      note: `stamp accepts the full clock as well as a bare arrow. A smaller parameter type makes a function usable in more places.`
    }
  ]
};
