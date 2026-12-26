import { TypeScriptExercise } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptExercise[] = [
  {
    title: `Swap a pair`,
    task: `Write swap(pair) that takes a tuple of two values and returns them in reverse order with the correct types. Test it with a street name and a house number, and use a string method on one half and arithmetic on the other.`,
    hint: `You need two type parameters. The input is [First, Second] and the output is the other way round.`,
    solution: `function swap<First, Second>(pair: [First, Second]): [Second, First] {
  return [pair[1], pair[0]];
}

const [houseNumber, street] = swap(["Elm Lane", 41]);
console.log(houseNumber + 1, street.toLowerCase());`,
    expectedOutput: `42 elm lane`
  },
  {
    title: `Remove the needless generic`,
    task: `A colleague wrote function badgeText<Name extends string, Level extends number>(name: Name, level: Level): string. Rewrite it without type parameters. Then write promote(member), which returns the same member with a level one higher, and decide whether that one needs a type parameter if members may have other fields.`,
    hint: `promote has to give back all the fields that came in. Returning { ...member, level: member.level + 1 } with an inferred return type keeps them.`,
    solution: `function badgeText(name: string, level: number): string {
  return \`\${name} [\${level}]\`;
}

function promote<Member extends { level: number }>(member: Member) {
  return { ...member, level: member.level + 1 };
}

const judoka = promote({ name: "Sanne", level: 2, dojo: "Kawa" });
console.log(badgeText(judoka.name, judoka.level), judoka.dojo);`,
    expectedOutput: `Sanne [3] Kawa`
  },
  {
    title: `One frame, two contents`,
    task: `Define a generic type Ranked with a rank number and a value of a type chosen by the user. Write rankAll(values) that turns an array into an array of Ranked, starting at 1. Use it for band names and for prices, and call a method on a value from each.`,
    hint: `map gives you the index as second argument. The type parameter of rankAll is also the argument for Ranked.`,
    solution: `type Ranked<Value> = { rank: number; value: Value };

function rankAll<Value>(values: Value[]): Ranked<Value>[] {
  return values.map((value, index) => ({ rank: index + 1, value }));
}

for (const { rank, value } of rankAll(["Low Tide", "Paper Moths"])) {
  console.log(rank, value.toUpperCase());
}
for (const { rank, value } of rankAll([19.5, 24])) {
  console.log(rank, value.toFixed(2));
}`,
    expectedOutput: `1 LOW TIDE
2 PAPER MOTHS
1 19.50
2 24.00`
  },
  {
    title: `Read a list you do not trust`,
    task: `Write readList(raw, isItem) that parses JSON text and returns only the elements that pass a type predicate. The element type must follow from the predicate, without a written type argument. Return an empty list when the JSON is not an array.`,
    hint: `Type the parsed value as unknown and check Array.isArray first. The result of Array.isArray is an any array, so assign it to unknown[] before filtering.`,
    solution: `function readList<T>(raw: string, isItem: (value: unknown) => value is T): T[] {
  const data: unknown = JSON.parse(raw);
  if (!Array.isArray(data)) return [];
  const values: unknown[] = data;
  return values.filter(isItem);
}

const isText = (value: unknown): value is string => typeof value === "string";

const toppings = readList('["basil", 4, "capers", null]', isText);
console.log(toppings.map((topping) => topping.toUpperCase()).join(", "));
console.log(readList('{"basil": 1}', isText).length);`,
    expectedOutput: `BASIL, CAPERS
0`
  }
];
