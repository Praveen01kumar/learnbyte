import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `4. Read structure out of strings`,
  level: `advanced`,
  paragraphs: [
    `Within a template literal type, infer captures parts of a string. The pattern \${infer Unit}:\${infer Rest}, written between backticks, splits at the first colon. A hole followed by fixed text takes as little as possible, the last hole takes what is left. If two holes stand next to each other without text between them, the first receives exactly one character.`,
    `This works for literal types only. If the input is of type string, the compiler has no characters to look at, and a pattern with a separator does not match.`,
    `Used in moderation it gives APIs that look like magic from outside: the string "/lakes/:lakeId" determines which parameters a handler receives. The larger the strings and the more recursion, the slower the editor gets.`
  ],
  analogy: `An experienced sorter reads "NL-3011-AB" and sees country, area and street. Nobody told her in three separate fields.`,
  wrongCode: `type SplitOnce<Text> = Text extends \`\${infer Left}=\${infer Right}\` ? { key: Left; value: Right } : never;

const option: SplitOnce<"roast=dark"> = { key: "roast", value: "light" };`,
  compilerError: `index.ts(3,57): error TS2322: Type '"light"' is not assignable to type '"dark"'.`,
  code: `type SplitOnce<Text> = Text extends \`\${infer Left}=\${infer Right}\` ? { key: Left; value: Right } : never;

function splitOnce<Text extends \`\${string}=\${string}\`>(text: Text): SplitOnce<Text> {
  const at = text.indexOf("=");
  return { key: text.slice(0, at), value: text.slice(at + 1) } as SplitOnce<Text>;
}

const option = splitOnce("roast=dark");
const key: "roast" = option.key;
console.log(key, option.value);
console.log(splitOnce("formula=a=b").value);`,
  compilerResult: `No errors.`,
  output: `roast dark
a=b`,
  note: `Compare the runtime code with the pattern: both cut at the first equals sign. Had the function used split("=")[1], the last line would print a and the type would claim a=b.`,
  mistakes: [
    `Expecting results for a variable of type string.`,
    `Forgetting that whitespace is part of the string. "a = b" gives "a " and " b".`
  ],
  edgeCases: [
    `Unions of string literals distribute, so one call can process several texts and return the union of the results.`
  ],
  subsections: [
    {
      heading: `4.1 Collect every match with recursion`,
      level: `advanced`,
      paragraphs: [
        `A pattern finds the first occurrence. For all of them, apply the alias again to the rest and join the results with a union. Here the parameters of a route are collected, each beginning with a colon and ending at the next slash.`,
        `There are two cases per step: a parameter with something after it, and one at the end of the string. The order is important, since the second pattern would also match the first case and swallow the slash.`
      ],
      analogy: `Go along a hedge and pick the berries. After each berry you look at the remaining hedge, not at the whole one again.`,
      wrongCode: `type RouteParams<Path> =
  Path extends \`\${string}:\${infer Name}/\${infer Rest}\` ? Name | RouteParams<Rest> :
  Path extends \`\${string}:\${infer Name}\` ? Name :
  never;

const values: Record<RouteParams<"/lakes/:lakeId/catches/:day">, string> = { lakeId: "12" };`,
      compilerError: `index.ts(6,7): error TS2741: Property 'day' is missing in type '{ lakeId: string; }' but required in type 'Record<"lakeId" | "day", string>'.`,
      code: `type RouteParams<Path> =
  Path extends \`\${string}:\${infer Name}/\${infer Rest}\` ? Name | RouteParams<Rest> :
  Path extends \`\${string}:\${infer Name}\` ? Name :
  never;

function buildPath<Path extends string>(path: Path, values: Record<RouteParams<Path>, string | number>): string {
  const lookup: Record<string, string | number> = values;
  return path.replace(/:(\\w+)/g, (_match, name: string) => encodeURIComponent(lookup[name]));
}

console.log(buildPath("/lakes/:lakeId/catches/:day", { lakeId: 12, day: "2024-06-01" }));
console.log(buildPath("/lakes/:lakeId", { lakeId: "Upper Tarn" }));`,
      compilerResult: `No errors.`,
      output: `/lakes/12/catches/2024-06-01
/lakes/Upper%20Tarn`,
      note: `Rename a parameter in the path and the call reports the old name in the values object. That is the profit from all the machinery.`
    },
    {
      heading: `4.2 Numbers out of strings`,
      level: `advanced`,
      paragraphs: [
        `A captured part is a string literal, "42" and not 42. Since TypeScript 4.8 a constraint can convert it: infer Amount extends number inside a template turns "42" into the numeric literal 42.`,
        `The conversion is exact only if the text is the normal spelling of the number. "042" does match, but the result is number, because 42 written back would be a different text.`
      ],
      analogy: `The price tag says "12" in ink. The till has to turn that into an amount before it can add anything.`,
      wrongCode: `type Amount<Text> = Text extends \`\${infer Value extends number}\${"ml" | "cl"}\` ? Value : never;

const glass: Amount<"25cl"> = "25";`,
      compilerError: `index.ts(3,7): error TS2322: Type '"25"' is not assignable to type '25'.`,
      code: `type Amount<Text> = Text extends \`\${infer Value extends number}\${"ml" | "cl"}\` ? Value : never;

function amountOf<Text extends \`\${number}\${"ml" | "cl"}\`>(text: Text): Amount<Text> {
  return Number.parseInt(text, 10) as Amount<Text>;
}

const glass: 25 = amountOf("25cl");
const bottle = amountOf("750ml");
const padded: Amount<"025cl"> = 25;
console.log(glass + bottle, padded);`,
      compilerResult: `No errors.`,
      output: `775 25`,
      note: `padded has type number, so any number could be assigned there. For user input you need a runtime check in any case.`
    }
  ]
};
