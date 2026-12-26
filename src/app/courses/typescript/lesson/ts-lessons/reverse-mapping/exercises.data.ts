import { TypeScriptExercise } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptExercise[] = [
  {
    title: `Print a legend`,
    task: `Declare a numeric enum MapSymbol with Church = 10, Bridge = 20 and Ferry = 30. Print one line for each member in the form 10 = Church, using only the enum object.`,
    hint: `Filter Object.values for numbers and look up every name with brackets.`,
    solution: `enum MapSymbol {
  Church = 10,
  Bridge = 20,
  Ferry = 30,
}

for (const entry of Object.values(MapSymbol)) {
  if (typeof entry === "number") {
    console.log(\`\${entry} = \${MapSymbol[entry]}\`);
  }
}`,
    expectedOutput: `10 = Church
20 = Bridge
30 = Ferry`
  },
  {
    title: `Find lost names`,
    task: `Write lostNames(source) for a numeric enum object. It returns the names that do not come back from a reverse lookup because a later member has the same value. Test it with an enum in which Post = 2 and Mail = 2.`,
    hint: `For a name that survived, source[source[name]] is the same name again.`,
    solution: `function lostNames(source: Record<string, string | number>): string[] {
  return Object.entries(source)
    .filter(([name, value]) => typeof value === "number" && source[value] !== name)
    .map(([name]) => name);
}

enum Delivery {
  Pickup = 1,
  Post = 2,
  Mail = 2,
}

console.log(lostNames(Delivery));`,
    expectedOutput: `[ 'Post' ]`
  },
  {
    title: `Labels with a fallback`,
    task: `Given a string enum Allergen with Nuts = "N", Gluten = "G" and Lactose = "L", write decode(codes) that turns text such as "NGX" into names. Unknown letters appear as a question mark followed by the letter.`,
    hint: `Build a Map from value to name once, and spread the text into letters.`,
    solution: `enum Allergen {
  Nuts = "N",
  Gluten = "G",
  Lactose = "L",
}

const allergenNames = new Map<string, string>(
  Object.entries(Allergen).map(([name, code]) => [code, name]),
);

function decode(codes: string): string {
  return [...codes].map((code) => allergenNames.get(code) ?? \`?\${code}\`).join(", ");
}

console.log(decode("NGX"));
console.log(decode("L"));`,
    expectedOutput: `Nuts, Gluten, ?X
Lactose`
  }
];
