import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `2. What the false branch promises`,
  level: `intermediate`,
  paragraphs: [
    `A predicate works in both directions. If it returns true, the value has the type. If it returns false, the compiler concludes that the value does not have the type and removes it from the union. The second half is easy to forget when you write the function.`,
    `Trouble starts with guards that test more than the type. Imagine isLongTitle, declared as value is string, which also demands a minimum length. A short string returns false, and the compiler then believes that it is not a string at all.`,
    `There are three ways out: return boolean when you test a condition and not a type, give the special values a type of their own, or accept that callers must not use the else branch. The first two are better.`
  ],
  analogy: `A sign at the ride says "you must be 1.40 m". Somebody who is refused is a visitor of 1.30 m, still very much a visitor. A guard that says "not a visitor" would have them removed from the park.`,
  wrongCode: `function isLongTitle(value: string | number): value is string {
  return typeof value === "string" && value.length > 10;
}

function shelfText(value: string | number): string {
  if (isLongTitle(value)) {
    return value.slice(0, 10);
  }
  return value.padEnd(10, ".");
}`,
  compilerError: `index.ts(9,16): error TS2339: Property 'padEnd' does not exist on type 'number'.`,
  code: `function isTitle(value: string | number): value is string {
  return typeof value === "string";
}

function shelfText(value: string | number): string {
  if (!isTitle(value)) {
    return \`no. \${value.toFixed(0)}\`;
  }
  return value.length > 10 ? value.slice(0, 10) : value.padEnd(10, ".");
}

console.log(shelfText("A Winter in Turku"));
console.log(shelfText("Moss"));
console.log(shelfText(88));`,
  compilerResult: `No errors.`,
  output: `A Winter i
Moss......
no. 88`,
  note: `The wrong version is stopped by luck, as number has no padEnd. With toString() it would have compiled and done something odd.`,
  mistakes: [
    `Putting business rules, such as "is not expired", into a predicate for a structural type.`,
    `Using the else branch of a guard without checking that the guard is true for every value of the type.`
  ],
  edgeCases: [
    `When the parameter type is unknown, the false branch stays unknown. There is no union to remove anything from, so an overly strict guard does less damage there.`
  ],
  subsections: [
    {
      heading: `2.1 Validated strings with a brand`,
      level: `intermediate`,
      paragraphs: [
        `Sometimes the additional condition is the entire point: an address that has been checked, an id with the right format. Then give the checked value a type of its own. A brand, an intersection of string with a property that exists only in types, does that.`,
        `Now both branches tell the truth. A false answer means "not a valid plate number", and the value stays a string.`
      ],
      analogy: `Drinking water and rain water look the same in a glass. The label "tested" turns one into something you would serve, and the untested glass is still water.`,
      wrongCode: `type PlateNumber = string & { readonly __brand: "PlateNumber" };

function park(plate: PlateNumber): string {
  return \`\${plate} parked\`;
}

park("KA 1234");`,
      compilerError: `index.ts(7,6): error TS2345: Argument of type 'string' is not assignable to parameter of type 'PlateNumber'.
  Type 'string' is not assignable to type '{ readonly __brand: "PlateNumber"; }'.`,
      code: `type PlateNumber = string & { readonly __brand: "PlateNumber" };

function isPlateNumber(text: string): text is PlateNumber {
  return /^[A-Z]{2} \\d{4}$/.test(text);
}

function park(plate: PlateNumber): string {
  return \`\${plate} parked\`;
}

for (const text of ["KA 1234", "ka1234"]) {
  console.log(isPlateNumber(text) ? park(text) : \`"\${text}" needs a second look\`);
}`,
      compilerResult: `No errors.`,
      output: `KA 1234 parked
"ka1234" needs a second look`,
      note: `Everything that takes a PlateNumber can skip validation, since there is no way to get one except through the guard, or through a cast that stands out in review.`
    },
    {
      heading: `2.2 Removing undefined with a generic guard`,
      level: `beginner`,
      paragraphs: [
        `One guard ends up in nearly every codebase: a function that removes null and undefined. Written generically, it works for every element type. Pass it to filter and the missing entries disappear from both the array and its type.`,
        `The predicate mentions T, the same type parameter as the argument. The compiler works out T from the call and leaves out the empty part.`
      ],
      analogy: `A teacher collects drawings from a list of pupils, some of whom were ill. After the gaps have been removed, the pile contains drawings only, whatever the drawings show.`,
      wrongCode: `const speeds: (number | null)[] = [42, null, 51];
const top = Math.max(...speeds.filter((speed) => speed !== null));`,
      compilerError: `index.ts(2,22): error TS2345: Argument of type 'number | null' is not assignable to parameter of type 'number'.
  Type 'null' is not assignable to type 'number'.`,
      code: `function isPresent<T>(value: T | null | undefined): value is T {
  return value !== null && value !== undefined;
}

const speeds: (number | null)[] = [42, null, 0, 51];
const names: (string | undefined)[] = ["Ravn", undefined, ""];

console.log(Math.max(...speeds.filter(isPresent)));
console.log(speeds.filter(isPresent).length, names.filter(isPresent).length);`,
      compilerResult: `No errors.`,
      output: `51
3 2`,
      note: `It keeps 0 and "" because it compares with null and undefined only. That is the difference from filter(Boolean).`
    }
  ]
};
