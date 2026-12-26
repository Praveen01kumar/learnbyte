import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `2. Typical places where people reach for it`,
  level: `beginner`,
  paragraphs: [
    `A handful of situations produce nearly all exclamation marks: looking something up in a Map, searching an array, querying the page for an element, and reading the groups of a regular expression. All these APIs return a value or nothing, and in all of them you often know that there is a hit.`,
    `Ask yourself how you know. If the answer stands in the lines directly above, there is usually a way of writing it that the compiler understands too. If the answer is "the data is always like this", you are relying on something outside the program, and a check is due.`
  ],
  analogy: `"The key is under the mat, it is always there" is fine for the house you live in. For a flat you are renting out to strangers, you look before you send somebody there.`,
  wrongCode: `const members = [{ id: 4, name: "Oona" }, { id: 9, name: "Rafael" }];

function nameOf(id: number): string {
  return members.find((member) => member.id === id).name;
}`,
  compilerError: `index.ts(4,10): error TS2532: Object is possibly 'undefined'.`,
  code: `const members = [{ id: 4, name: "Oona" }, { id: 9, name: "Rafael" }];

function nameOf(id: number): string {
  return members.find((member) => member.id === id)?.name ?? \`member \${id}\`;
}

console.log(nameOf(9));
console.log(nameOf(10));`,
  compilerResult: `No errors.`,
  output: `Rafael
member 10`,
  note: `The fallback text is a decision, not a technicality. Somebody has to decide what a user sees for an unknown id, and the mark merely postpones that.`,
  mistakes: [
    `Adding the mark since "it has never been undefined so far" in development data with three records.`,
    `Repeating the same mark on ten lines. If the value is needed ten times, check it once and keep it in a const.`
  ],
  edgeCases: [
    `An index access such as list[0] is typed without undefined by default. With noUncheckedIndexedAccess enabled it does include undefined, and the number of tempting places grows.`
  ],
  subsections: [
    {
      heading: `2.1 Map lookups after has`,
      level: `beginner`,
      paragraphs: [
        `You ask the map with has whether the key is there, then you call get, and TypeScript still says possibly undefined. The two calls are unrelated for the compiler. It does not know that has says something about get.`,
        `Turn the order around: call get once and test the result. It is shorter, it does one lookup, and there is nothing to assert. The case that remains is a map that stores undefined on purpose, and that is rare.`
      ],
      analogy: `Asking "do you have size 38?" and afterwards "may I see it?" are two trips to the storeroom. Say "may I see it in 38?", and either you get the shoe or you do not.`,
      wrongCode: `const depots = new Map([["north", 12]]);

function wagons(depot: string): number {
  if (depots.has(depot)) {
    return depots.get(depot);
  }
  return 0;
}`,
      compilerError: `index.ts(5,5): error TS2322: Type 'number | undefined' is not assignable to type 'number'.
  Type 'undefined' is not assignable to type 'number'.`,
      code: `const depots = new Map([["north", 12]]);

function wagons(depot: string): number {
  return depots.get(depot) ?? 0;
}

function addWagon(depot: string): number {
  const next = wagons(depot) + 1;
  depots.set(depot, next);
  return next;
}

console.log(addWagon("north"));
console.log(addWagon("harbour"));`,
      compilerResult: `No errors.`,
      output: `13
1`,
      note: `Counting and grouping almost always follow this pattern: read with a default, change, write back.`
    },
    {
      heading: `2.2 Elements on a page`,
      level: `intermediate`,
      paragraphs: [
        `document.querySelector returns an element or null. In a small script you know your HTML, and a mark seems harmless. Half a year later a designer renames a class, and the page dies with "Cannot read properties of null", without saying which selector was the culprit.`,
        `A tiny helper that throws with the selector in its message turns that into a five-second fix. The example uses a stand-in for the page, so you can run it in Node.`
      ],
      analogy: `The stage hand calls "spotlight 3 is missing" before the show. That helps more than an actor standing in the dark and guessing.`,
      wrongCode: `const page = {
  querySelector(selector: string): { textContent: string } | null {
    return selector === "#total" ? { textContent: "19.90" } : null;
  },
};

const total = page.querySelector("#order-total")!;
console.log(total.textContent);`,
      compilerError: `No compiler error. At runtime:
TypeError: Cannot read properties of null (reading 'textContent')`,
      code: `const page = {
  querySelector(selector: string): { textContent: string } | null {
    return selector === "#total" ? { textContent: "19.90" } : null;
  },
};

function mustFind(selector: string): { textContent: string } {
  const element = page.querySelector(selector);
  if (element === null) throw new Error(\`No element matches \${selector}\`);
  return element;
}

console.log(mustFind("#total").textContent);
try {
  mustFind("#order-total");
} catch (error) {
  console.log(error instanceof Error ? error.message : "failed");
}`,
      compilerResult: `No errors.`,
      output: `19.90
No element matches #order-total`,
      note: `The helper has the same convenient return type as the mark. In a real page, write it once with a type parameter for the element.`
    },
    {
      heading: `2.3 Regular expression groups`,
      level: `intermediate`,
      paragraphs: [
        `match returns null if nothing fits, and a group can be undefined if it is optional in the pattern. The library types only tell you half of that: single groups are typed as string, although an optional one may be missing.`,
        `Therefore a mark after match(...) hides the first problem and leaves the second one unmentioned. Take the result apart, test what you need, and give defaults for optional parts.`
      ],
      analogy: `A form can be missing altogether, or it can be there with an empty field. Someone who only checks whether the form exists will be surprised by the field.`,
      wrongCode: `function hours(text: string): number {
  return Number(text.match(/(\\d+)h/)[1]);
}`,
      compilerError: `index.ts(2,17): error TS2531: Object is possibly 'null'.`,
      code: `function minutes(text: string): number | undefined {
  const match = /^(\\d+)h(?:(\\d+)m)?$/.exec(text);
  if (match === null) return undefined;
  const [, hourText, minuteText = "0"] = match;
  return Number(hourText) * 60 + Number(minuteText);
}

console.log(minutes("2h15m"));
console.log(minutes("3h"));
console.log(minutes("soon"));`,
      compilerResult: `No errors.`,
      output: `135
180
undefined`,
      note: `The default in the destructuring pattern catches the optional second group. Without it, "3h" would lead to NaN.`
    }
  ]
};
