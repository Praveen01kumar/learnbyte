import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `5. Where TypeScript stops protecting you`,
  level: `advanced`,
  paragraphs: [
    `The type system is unsound by design. In plain words: there are programs that compile cleanly and still hold a value of the wrong type. The designers accepted that because a fully sound checker would reject a great deal of ordinary JavaScript.`,
    `Three gaps are worth knowing from day one. Data from outside, such as JSON, forms and databases, has whatever shape it has, whatever type you wrote. Assertions with as tell the compiler to believe you. And reading an array by index is typed as if the element were always there.`,
    `Knowing the gaps does not make the tool less useful. It tells you where to put runtime checks: at the edges of the program, once, so that the inside can rely on the types.`
  ],
  analogy: `A guest list at the door keeps strangers out, provided somebody compares the names. If the doorman waves people through because they say they are on the list, the list itself is worth nothing.`,
  wrongCode: `interface Forecast {
  city: string;
  highs: number[];
}

const forecast = JSON.parse('{"city":"Porto"}') as Forecast;
console.log(forecast.city);
console.log(forecast.highs.length);`,
  compilerError: `No compiler error. At runtime:
Porto
TypeError: Cannot read properties of undefined (reading 'length')`,
  code: `interface Forecast {
  city: string;
  highs: number[];
}

function parseForecast(text: string): Forecast {
  const data: unknown = JSON.parse(text);
  if (
    typeof data === "object" && data !== null &&
    "city" in data && typeof data.city === "string" &&
    "highs" in data && Array.isArray(data.highs) &&
    data.highs.every((high) => typeof high === "number")
  ) {
    return { city: data.city, highs: data.highs };
  }
  throw new Error("Forecast has the wrong shape");
}

console.log(parseForecast('{"city":"Porto","highs":[19,21]}').highs.length);
try {
  parseForecast('{"city":"Porto"}');
} catch (error) {
  console.log(error instanceof Error ? error.message : "failed");
}`,
  compilerResult: `No errors.`,
  output: `2
Forecast has the wrong shape`,
  note: `Validate where data enters. After that, plain types carry the guarantee through the rest of the code.`,
  mistakes: [
    `Writing as SomeType on a fetch or JSON.parse result and considering it validated. An assertion performs no check at runtime.`,
    `Dropping tests because the project uses TypeScript. A function that returns price - tax instead of price + tax has perfect types.`
  ],
  edgeCases: [
    `Array indexing gives T, not T | undefined, unless you enable noUncheckedIndexedAccess, which is not part of strict.`
  ],
  subsections: [
    {
      heading: `5.1 Reading past the end of an array`,
      level: `intermediate`,
      paragraphs: [
        `Take a list of three winners and read the fourth. TypeScript says the result is a string. JavaScript says undefined. The default is a compromise, since forcing a check on every indexed read in a loop would be tiring.`,
        `You can opt in to the stricter view with noUncheckedIndexedAccess. Every indexed read then includes undefined and you handle it like any other optional value.`
      ],
      analogy: `A hotel with twelve rooms will still let you ask for room 13 at the desk. The strict receptionist looks at the board first, the relaxed one hands you a key ring with nothing on it.`,
      tsconfig: `{
  "compilerOptions": {
    "strict": true,
    "noUncheckedIndexedAccess": true
  }
}`,
      wrongCode: `const podium = ["Aiko", "Bram", "Chidi"];
const fourth: string = podium[3];`,
      compilerError: `index.ts(2,7): error TS2322: Type 'string | undefined' is not assignable to type 'string'.
  Type 'undefined' is not assignable to type 'string'.`,
      code: `const podium = ["Aiko", "Bram", "Chidi"];

function placeName(place: number): string {
  const runner = podium[place - 1];
  return runner ?? "nobody";
}

console.log(placeName(1));
console.log(placeName(4));`,
      compilerResult: `No errors.`,
      output: `Aiko
nobody`,
      note: `Loops with for...of are unaffected, because they never produce a missing element. Prefer them and the option costs you very little.`
    },
    {
      heading: `5.2 Assertions can lie, checks cannot`,
      level: `advanced`,
      paragraphs: [
        `An assertion changes what the compiler thinks and nothing else. TypeScript blocks the most absurd ones, such as turning a number straight into a string, with TS2352. Anything where the two types overlap passes.`,
        `When you need the compiler to accept something, prefer code that proves it. A function returning value is SomeType runs a real test and informs the checker at the same moment, so the knowledge and the evidence stay together.`
      ],
      analogy: `Signing for a delivery without opening it is an assertion. Opening the box and ticking off the contents is a check. Both give you a signed slip, only one tells you whether the lamp is broken.`,
      wrongCode: `const tableNumber = 14;
const tableName = tableNumber as string;`,
      compilerError: `index.ts(2,19): error TS2352: Conversion of type 'number' to type 'string' may be a mistake because neither type sufficiently overlaps with the other. If this was intentional, convert the expression to 'unknown' first.`,
      code: `type Meal = "breakfast" | "lunch" | "dinner";
const meals: readonly string[] = ["breakfast", "lunch", "dinner"];

function isMeal(text: string): text is Meal {
  return meals.includes(text);
}

function serve(input: string): string {
  return isMeal(input) ? \`serving \${input}\` : \`"\${input}" is not on the plan\`;
}

console.log(serve("lunch"));
console.log(serve("brunch"));`,
      compilerResult: `No errors.`,
      output: `serving lunch
"brunch" is not on the plan`,
      note: `The compiler trusts the body of a type predicate function without verifying it. A wrong test there is as misleading as a wrong assertion, so keep them short.`
    }
  ]
};
