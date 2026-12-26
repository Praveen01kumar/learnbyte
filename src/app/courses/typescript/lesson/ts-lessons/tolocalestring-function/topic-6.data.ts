import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `6. Reusing formatters with Intl`,
  level: `advanced`,
  paragraphs: [
    `Each toLocaleString call with a locale has to find or build a formatter. For a dozen values you will never notice. For a table with fifty thousand cells the construction can take far longer than the formatting, and the cure is to create one Intl.NumberFormat or Intl.DateTimeFormat and call its format method.`,
    `The formatter is an ordinary object with the settings frozen inside. Its format property is a getter that returns a function already tied to the formatter, so you can hand it straight to map without wrapping it.`,
    `Results are the same as with toLocaleString, since both use the same machinery. You gain speed, one place for the settings, and two additional abilities: resolvedOptions and formatToParts.`
  ],
  analogy: `A print shop sets up the press once and then runs a thousand cards. Setting it up again for every card would give the same cards, next week.`,
  code: `const euro = new Intl.NumberFormat("en-IE", { style: "currency", currency: "EUR" });
const invoiceTotals: number[] = [89.9, 1240, 15.25];

console.log(invoiceTotals.map(euro.format).join(" | "));

const settings = euro.resolvedOptions();
console.log(settings.locale, settings.currency, settings.maximumFractionDigits);`,
  compilerResult: `No errors.`,
  output: `€89.90 | €1,240.00 | €15.25
en-IE EUR 2`,
  note: `resolvedOptions tells you what the engine really uses after filling in defaults. It is the quickest answer to "why does it print two decimals?".`,
  mistakes: [
    `Creating the formatter inside the loop or inside a component's render method. That throws the benefit away.`,
    `Caching by locale only. The options are part of the key as well, otherwise prices suddenly appear as percentages.`
  ],
  edgeCases: [
    `Formatters are immutable. To change one setting you build a new one, usually by spreading a shared options object.`
  ],
  subsections: [
    {
      heading: `6.1 A typed formatter cache`,
      level: `advanced`,
      paragraphs: [
        `Applications with several locales need one formatter per combination. A Map with a text key handles that. Typing the presets as a union makes the set of formats closed: designers can see the complete list, and no component invents its own.`,
        `The const object with satisfies checks each preset, and keyof typeof presets gives you the union of names for free.`
      ],
      analogy: `A paint shop mixes a colour the first time somebody asks and then keeps the tin with a label. The second customer who wants it is served from the shelf.`,
      wrongCode: `const presets = {
  amount: { minimumFractionDigits: 2 },
  share: { style: "percent" },
} satisfies Record<string, Intl.NumberFormatOptions>;

const chosen: keyof typeof presets = "ratio";`,
      compilerError: `index.ts(6,7): error TS2322: Type '"ratio"' is not assignable to type '"amount" | "share"'.`,
      code: `const presets = {
  amount: { minimumFractionDigits: 2, maximumFractionDigits: 2 },
  share: { style: "percent", maximumFractionDigits: 1 },
  count: { maximumFractionDigits: 0 },
} satisfies Record<string, Intl.NumberFormatOptions>;

type Preset = keyof typeof presets;
const cache = new Map<string, Intl.NumberFormat>();

function formatter(locale: string, preset: Preset): Intl.NumberFormat {
  const key = \`\${locale}|\${preset}\`;
  let found = cache.get(key);
  if (found === undefined) {
    found = new Intl.NumberFormat(locale, presets[preset]);
    cache.set(key, found);
  }
  return found;
}

console.log(formatter("en-US", "amount").format(1450));
console.log(formatter("de-DE", "share").format(0.1275).replace("\\u00a0", " "));
console.log(formatter("en-US", "amount") === formatter("en-US", "amount"), cache.size);`,
      compilerResult: `No errors.`,
      output: `1,450.00
12,8 %
true 2`,
      note: `The number of keys is small and fixed, so this cache cannot grow without limit. Do not put raw user input into the key.`
    },
    {
      heading: `6.2 formatToParts and invisible spaces`,
      level: `advanced`,
      paragraphs: [
        `Sooner or later a test fails although expected and actual text look identical. The cause is usually a special space. Many locales put a non-breaking space between amount and symbol, and French groups thousands with a narrow one. They keep the amount on one line, and they are not equal to the space on your keyboard.`,
        `If you need to style the symbol or pull out the separator, do not cut the string with a regular expression. formatToParts returns a list of labelled pieces.`
      ],
      analogy: `Two glasses look equally full, one with water and one with gin. Looking harder does not help, you need a different test.`,
      wrongCode: `const total = (1234.5).toLocaleString("de-DE", { style: "currency", currency: "EUR" });
console.log(total);
console.log("same text?", total === "1.234,50 €");`,
      compilerError: `No compiler error. At runtime:
1.234,50 €
same text? false`,
      code: `const fare = new Intl.NumberFormat("de-DE", { style: "currency", currency: "EUR" });

for (const part of fare.formatToParts(1234.5)) {
  const codes = part.type === "literal" ? "U+" + part.value.charCodeAt(0).toString(16) : part.value;
  console.log(part.type.padEnd(9), codes);
}

const plain = fare.format(1234.5).replace(/\\s/g, " ");
console.log(plain === "1.234,50 €");`,
      compilerResult: `No errors.`,
      output: `integer   1
group     .
integer   234
decimal   ,
fraction  50
literal   U+a0
currency  €
true`,
      note: `In JavaScript regular expressions \\s matches the non-breaking spaces too, so one replace makes test output comparable.`
    }
  ]
};
