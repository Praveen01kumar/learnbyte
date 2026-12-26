import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `3. Currency, percent and units`,
  level: `intermediate`,
  paragraphs: [
    `The style option switches the meaning of the number. With "currency" the formatter adds a symbol or code and uses the usual number of decimals for that currency. With "percent" it multiplies by one hundred and adds the sign. With "unit" it appends a unit such as km or litre in the spelling of the language.`,
    `Currency style needs a second option, currency, with a three-letter ISO code. The two belong together, yet the type declares both as optional and independent. Forget the code and it is Node, not tsc, that complains.`,
    `You can close that hole with a small function that demands the code as an argument. From then on it is impossible to ask for money without saying which money.`
  ],
  analogy: `A price tag that says 40 and nothing else is useless at an airport. The number only means something together with the sign next to it.`,
  wrongCode: `const roomRate = 129.5;
console.log(roomRate.toLocaleString("en-US", { style: "currency" }));`,
  compilerError: `No compiler error. At runtime:
TypeError: Currency code is required with currency style.`,
  code: `type CurrencyCode = "EUR" | "USD" | "JPY";

function money(amount: number, currency: CurrencyCode, locale: string): string {
  return amount.toLocaleString(locale, { style: "currency", currency });
}

console.log(money(1129.5, "USD", "en-US"));
console.log(money(1129.5, "EUR", "de-DE"));
console.log(money(1129.5, "JPY", "en-US"));`,
  compilerResult: `No errors. Yen has no smaller unit, so the formatter rounds to whole yen without being told.`,
  output: `$1,129.50
1.129,50 €
¥1,130`,
  note: `Locale and currency are separate decisions. A German reading about a price in dollars should see the dollar amount with German separators.`,
  mistakes: [
    `Picking the currency from the user's locale. The price is in the currency you charge, whoever looks at it. Changing the symbol does not convert the amount.`,
    `Passing 25 to the percent style for twenty-five percent. It prints 2,500%, since the style expects the fraction 0.25.`
  ],
  edgeCases: [
    `In the 5.0 declarations style is a plain string, so "curency" compiles and throws a RangeError at runtime. Later compiler versions declare it more strictly.`
  ],
  subsections: [
    {
      heading: `3.1 Signs, codes and accounting style`,
      level: `intermediate`,
      paragraphs: [
        `Three smaller options polish financial output. currencyDisplay chooses between symbol, code and the full name. signDisplay decides when a plus or minus is shown. currencySign set to "accounting" writes negative amounts in parentheses where a locale has that custom.`,
        `Showing the code is useful whenever several dollar currencies appear side by side. The symbol alone leaves room for expensive misunderstandings.`
      ],
      analogy: `A bookkeeper circles losses in red. On a black and white printout the brackets do the same job.`,
      code: `const balances: number[] = [420, -75.5, 0];
const ledger: Intl.NumberFormatOptions = {
  style: "currency",
  currency: "CAD",
  currencyDisplay: "code",
};

for (const balance of balances) {
  console.log(
    balance.toLocaleString("en-US", ledger).replace("\\u00a0", " "),
    "|",
    balance.toLocaleString("en-US", { ...ledger, currencyDisplay: "symbol", currencySign: "accounting" }),
    "|",
    balance.toLocaleString("en-US", { signDisplay: "exceptZero" }),
  );
}`,
      compilerResult: `No errors.`,
      output: `CAD 420.00 | CA$420.00 | +420
-CAD 75.50 | (CA$75.50) | -75.5
CAD 0.00 | CA$0.00 | 0`,
      note: `Spreading a base object and overriding one key keeps variants consistent. The base stays the single place where the currency is written.`
    },
    {
      heading: `3.2 Percentages and measuring units`,
      level: `intermediate`,
      paragraphs: [
        `Percent style rounds to whole percent unless you raise maximumFractionDigits. That default hides small changes: a conversion rate moving from 2.1 to 2.4 percent would print as 2% both times.`,
        `Units take an identifier from a fixed list, such as kilometer, liter or celsius, and compounds with -per-. The option is typed as string, so an invalid name such as "mph" is found only when the code runs.`
      ],
      analogy: `On a hiking map the legend decides whether 12 means kilometres or miles. The formatter prints that legend right behind the number.`,
      wrongCode: `const windSpeed = 38;
console.log(windSpeed.toLocaleString("en-US", { style: "unit", unit: "mph" }));`,
      compilerError: `No compiler error. At runtime:
RangeError: Invalid unit argument for Number.prototype.toLocaleString() 'mph'`,
      code: `const occupancy = 0.8472;
console.log(occupancy.toLocaleString("en-US", { style: "percent" }));
console.log(occupancy.toLocaleString("en-US", { style: "percent", maximumFractionDigits: 1 }));

const wind = 38;
const speed: Intl.NumberFormatOptions = { style: "unit", unit: "kilometer-per-hour" };
console.log(wind.toLocaleString("en-US", speed));
console.log(wind.toLocaleString("en-US", { ...speed, unitDisplay: "long" }));`,
      compilerResult: `No errors.`,
      output: `85%
84.7%
38 km/h
38 kilometers per hour`,
      note: `The formatter labels a number, it never converts one. Passing kilometres with the unit mile gives a confident and wrong answer.`
    }
  ]
};
