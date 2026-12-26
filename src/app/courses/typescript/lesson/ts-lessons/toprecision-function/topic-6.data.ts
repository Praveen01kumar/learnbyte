import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `6. Choosing between the formatting methods`,
  level: `advanced`,
  paragraphs: [
    `Three number methods return rounded text, and choosing is easy when you ask what must stay constant. toFixed keeps the decimals constant. toPrecision keeps the meaningful digits constant and sometimes changes notation. toExponential always uses exponent form, which makes columns of scientific values comparable.`,
    `For readers outside your team there is a fourth option. Intl.NumberFormat has maximumSignificantDigits, which rounds like toPrecision, never switches to an exponent, and uses the separators of a locale. It is slower to set up and much friendlier to look at.`,
    `In a typed codebase the choice belongs in one function with a union of styles. Call sites then state what they want, and a new style forces you to update every switch that lists them.`
  ],
  analogy: `A kitchen has a bread knife, a paring knife and a cleaver. All three cut. Nobody who cooks daily needs to think about which one to pick up.`,
  wrongCode: `type NumberStyle = "decimals" | "significant" | "scientific";

function format(value: number, style: NumberStyle): string {
  switch (style) {
    case "decimals":
      return value.toFixed(2);
    case "significant":
      return value.toPrecision(3);
  }
}`,
  compilerError: `index.ts(3,53): error TS2366: Function lacks ending return statement and return type does not include 'undefined'.`,
  code: `type NumberStyle = "decimals" | "significant" | "scientific";

function format(value: number, style: NumberStyle): string {
  switch (style) {
    case "decimals":
      return value.toFixed(2);
    case "significant":
      return value.toPrecision(3);
    case "scientific":
      return value.toExponential(2);
  }
}

const styles: NumberStyle[] = ["decimals", "significant", "scientific"];
for (const distance of [0.05271, 384.4, 149597.87]) {
  console.log(styles.map((style) => format(distance, style).padEnd(10)).join(" "));
}`,
  compilerResult: `No errors.`,
  output: `0.05       0.0527     5.27e-2   
384.40     384        3.84e+2   
149597.87  1.50e+5    1.50e+5`,
  note: `The error on the incomplete version is about a missing return. The compiler noticed that "scientific" leaves the switch without a value.`,
  mistakes: [
    `Passing the result of toPrecision to code that expects plain digits, such as a CSS width or a barcode. Exponent form can break both.`,
    `Mixing methods in one table column. Readers compare the length of numbers without noticing it, and 1.50e+5 next to 384.40 looks small.`
  ],
  edgeCases: [
    `Ties behave as in toFixed: the stored binary value decides, and for an exact tie the larger candidate wins, so (2.5).toPrecision(1) gives 3.`
  ],
  subsections: [
    {
      heading: `6.1 The locale-aware alternative`,
      level: `intermediate`,
      paragraphs: [
        `With maximumSignificantDigits set to 2, the value 28476 becomes 28,000 in English and 28.000 in German. The zeros at the end look like known digits, so you lose the honesty of the exponent. General readers accept that without a second thought.`,
        `Set minimumSignificantDigits as well to keep padding zeros. As with other Intl options, both are typed as number, and values outside 1 to 21 fail at runtime.`
      ],
      analogy: `An engineer's drawing and the poster for the open day show the same bridge. Only one of them needs tolerances.`,
      code: `const attendance: number[] = [28476, 912.7, 3.14159];

for (const value of attendance) {
  const forReaders = value.toLocaleString("en-US", { maximumSignificantDigits: 2 });
  const padded = value.toLocaleString("en-US", {
    minimumSignificantDigits: 5,
    maximumSignificantDigits: 5,
  });
  console.log(value.toPrecision(2).padEnd(8), forReaders.padEnd(8), padded);
}`,
      compilerResult: `No errors.`,
      output: `2.8e+4   28,000   28,476
9.1e+2   910      912.70
3.1      3.1      3.1416`,
      note: `When significant digits are given, fraction digit options are ignored by default. Do not set both and expect a mix.`
    },
    {
      heading: `6.2 Rounding every number in a typed record`,
      level: `advanced`,
      paragraphs: [
        `Reports often need a whole object rounded, not a single value. A mapped type can describe the result precisely: fields holding numbers become strings, all others stay as they are. The function walks through the entries and rounds what is a number.`,
        `The body needs one assertion, because the compiler cannot follow a loop that builds a mapped type key by key. The signature is what callers see, and it is exact.`
      ],
      analogy: `A proofreader is told to underline all figures in a letter and leave the words alone. The letter comes back with the same sentences in the same order.`,
      wrongCode: `type Rounded<T> = { [K in keyof T]: T[K] extends number ? string : T[K] };

interface StarFacts {
  name: string;
  lightYears: number;
}

const star: Rounded<StarFacts> = { name: "Sirius", lightYears: 8.6 };`,
      compilerError: `index.ts(8,52): error TS2322: Type 'number' is not assignable to type 'string'.`,
      code: `type Rounded<T> = { [K in keyof T]: T[K] extends number ? string : T[K] };

function roundFields<T extends object>(source: T, digits: number): Rounded<T> {
  const entries = Object.entries(source).map(([key, value]) => [
    key,
    typeof value === "number" ? value.toPrecision(digits) : value,
  ]);
  return Object.fromEntries(entries) as Rounded<T>;
}

const sirius = roundFields({ name: "Sirius", lightYears: 8.611, solarMasses: 2.063 }, 2);
console.log(sirius.name, sirius.lightYears.padStart(5), sirius.solarMasses.padStart(5));`,
      compilerResult: `No errors.`,
      output: `Sirius   8.6   2.1`,
      note: `padStart works on the last line because the type says these fields are strings now. Forget the conversion and you would notice at compile time.`
    }
  ]
};
