import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `2. Linking several parameters`,
  level: `beginner`,
  paragraphs: [
    `A second type parameter is justified when a second, independent type enters the function. Combining an array of artists with an array of start times needs two, because neither determines the other. Merging two arrays of the same kind needs one.`,
    `The choice of one or two is a statement about your function. Sharing a parameter says these values must agree. Separate parameters say they may differ. Get it wrong in one direction and valid calls are refused, get it wrong in the other and mistakes slip through.`,
    `When you are unsure, write down two calls that should work and one that should not. The signature that sorts them correctly is the one you want.`
  ],
  analogy: `A dance class pairs people up. "Everyone brings a partner" and "everyone brings a partner of the same height" lead to different door policies, and the sign outside should say which one applies.`,
  wrongCode: `function zip<First, Second>(firsts: First[], seconds: Second[]): [First, Second][] {
  return firsts.map((first, index) => [first, seconds[index]]);
}

const slots = zip(["Marisol", "The Lanterns"], [19, 21]);
for (const [act, hour] of slots) {
  console.log(act.toFixed(0), hour);
}`,
  compilerError: `index.ts(7,19): error TS2551: Property 'toFixed' does not exist on type 'string'. Did you mean 'fixed'?`,
  code: `function zip<First, Second>(firsts: First[], seconds: Second[]): [First, Second][] {
  const length = Math.min(firsts.length, seconds.length);
  return firsts.slice(0, length).map((first, index) => [first, seconds[index]]);
}

const slots = zip(["Marisol", "The Lanterns", "Late Act"], [19, 21]);
for (const [act, hour] of slots) {
  console.log(\`\${hour}:00 \${act.toUpperCase()}\`);
}`,
  compilerResult: `No errors.`,
  output: `19:00 MARISOL
21:00 THE LANTERNS`,
  note: `The version with Math.min matters at runtime. Without it a missing partner would be undefined while the type claims it is a number.`,
  mistakes: [
    `Using one type parameter for two unrelated things and then wondering why a mixed call is refused.`,
    `Returning (First | Second)[] where a tuple is meant. The union forgets which position holds what.`
  ],
  edgeCases: [
    `Without the written return type, the arrow function returning [first, seconds[index]] is inferred as an array of a union and not as a tuple. The annotation is what makes it a pair.`
  ],
  subsections: [
    {
      heading: `2.1 A fallback of another type`,
      level: `beginner`,
      paragraphs: [
        `Lookups often take a value to use when nothing is found. Should the fallback have the same type as the elements? Sometimes yes. Often you want to pass null or a message instead, and then the fallback deserves its own parameter. The result is a union of both.`,
        `The union is honest about both outcomes. Whoever calls the function with null has to deal with null afterwards, and whoever passes a string as fallback for strings gets a plain string back.`
      ],
      analogy: `A waiter told "the sole, or whatever is fresh" brings a fish either way. Told "the sole, or the bill", he may come back with a piece of paper, and you should be ready for that.`,
      wrongCode: `function pickOr<Dish, Fallback>(dishes: Dish[], index: number, fallback: Fallback): Dish | Fallback {
  return index < dishes.length ? dishes[index] : fallback;
}

const supper = pickOr(["risotto", "goulash"], 4, null);
console.log(supper.length);`,
      compilerError: `index.ts(6,13): error TS18047: 'supper' is possibly 'null'.`,
      code: `function pickOr<Dish, Fallback>(dishes: Dish[], index: number, fallback: Fallback): Dish | Fallback {
  return index < dishes.length ? dishes[index] : fallback;
}

const supper = pickOr(["risotto", "goulash"], 4, null);
const lunch = pickOr(["risotto", "goulash"], 1, "leftovers");

console.log(supper === null ? "kitchen closed" : supper);
console.log(lunch.toUpperCase());`,
      compilerResult: `No errors.`,
      output: `kitchen closed
GOULASH`,
      note: `In the second call both parameters become string, and string | string is simply string. No check is needed there, and the compiler knows it.`
    },
    {
      heading: `2.2 Returning two lists at once`,
      level: `intermediate`,
      paragraphs: [
        `Splitting a list by a test is a classic helper. The simple version returns two arrays of the same element type. A better one accepts a type predicate, so the first array gets the narrow type and the second gets whatever remains.`,
        `Exclude<Whole, Part> removes the matched members from a union. If the element type is not a union, nothing can be removed and the second list keeps the full type.`
      ],
      analogy: `Sorting the post into "bills" and "everything else" gives you two piles. You know precisely what is in the first pile, and about the second you know at least that no bill is in it.`,
      wrongCode: `function split<Whole, Part extends Whole>(
  all: Whole[],
  isPart: (item: Whole) => item is Part,
): [Part[], Exclude<Whole, Part>[]] {
  return [all.filter(isPart), all.filter((item) => !isPart(item))];
}`,
      compilerError: `index.ts(5,31): error TS2322: Type 'Whole[]' is not assignable to type 'Exclude<Whole, Part>[]'.
  Type 'Whole' is not assignable to type 'Exclude<Whole, Part>'.`,
      code: `function split<Whole, Part extends Whole>(
  all: Whole[],
  isPart: (item: Whole) => item is Part,
): [Part[], Exclude<Whole, Part>[]] {
  const matching: Part[] = [];
  const rest: Exclude<Whole, Part>[] = [];
  for (const item of all) {
    if (isPart(item)) matching.push(item);
    else rest.push(item as Exclude<Whole, Part>);
  }
  return [matching, rest];
}

const readings: (number | string)[] = [12.5, "sensor offline", 13.1, "low battery"];
const [degrees, messages] = split(readings, (item): item is number => typeof item === "number");

console.log(degrees.map((value) => value.toFixed(1)));
console.log(messages.map((text) => text.toUpperCase()));`,
      compilerResult: `No errors.`,
      output: `[ '12.5', '13.1' ]
[ 'SENSOR OFFLINE', 'LOW BATTERY' ]`,
      note: `The single assertion is honest here: the else branch proves it, but the checker cannot connect a failed predicate with Exclude for a type it does not know yet. Keep such casts inside the helper, so callers never need one.`
    }
  ]
};
