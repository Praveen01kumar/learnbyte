import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `3. Built-in classes: Date, Map, Set and friends`,
  level: `intermediate`,
  paragraphs: [
    `The standard library is full of constructors, and each of them can go on the right side: Date, Map, Set, RegExp, Promise, URL, typed arrays. This is the natural follow-up when typeof has told you "object" and nothing more.`,
    `What you get depends on what the checker knew before. If the left side is a union containing Map<string, number>, narrowing picks that member and the type arguments stay. If the left side is unknown, the type arguments cannot be known, and you receive Map<any, any>. The any values then flow into your code unchecked, so treat them as unknown.`
  ],
  analogy: `A museum label can tell you that a box is a jewellery box. Whether there are rings or buttons inside is something the label maker did not look at.`,
  wrongCode: `function hoursOpen(schedule: Map<string, number> | number[]): number {
  if (schedule instanceof Map) {
    return schedule.reduce((sum, hours) => sum + hours, 0);
  }
  return schedule.length;
}`,
  compilerError: `index.ts(3,21): error TS2339: Property 'reduce' does not exist on type 'Map<string, number>'.
index.ts(3,29): error TS7006: Parameter 'sum' implicitly has an 'any' type.
index.ts(3,34): error TS7006: Parameter 'hours' implicitly has an 'any' type.`,
  code: `function hoursOpen(schedule: Map<string, number> | number[]): number {
  const hours = schedule instanceof Map ? [...schedule.values()] : schedule;
  return hours.reduce((sum, value) => sum + value, 0);
}

function kind(value: unknown): string {
  if (value instanceof Date) return "date " + value.toISOString().slice(0, 10);
  if (value instanceof Set) return \`set of \${value.size}\`;
  if (value instanceof RegExp) return \`pattern \${value.source}\`;
  return "something else";
}

console.log(hoursOpen(new Map([["mon", 8], ["sat", 5]])), hoursOpen([7, 7]));
console.log(kind(new Date(Date.UTC(2025, 0, 6))), "/", kind(new Set("aab")), "/", kind(/\\d+/));`,
  compilerResult: `No errors.`,
  output: `13 14
date 2025-01-06 / set of 2 / pattern \\d+`,
  note: `For arrays use Array.isArray and not instanceof Array. It also works for arrays created in another window or context.`,
  mistakes: [
    `Trusting the elements of a Map that was narrowed from unknown. The compiler lets you do anything with them, since they are any.`,
    `Testing a string with instanceof String. A string is a primitive and the answer is false. TypeScript rejects it when the left side is known to be primitive.`
  ],
  edgeCases: [
    `A Date that could not be parsed is still an instance of Date. Test Number.isNaN(date.getTime()) when the input may be bad.`
  ],
  subsections: [
    {
      heading: `3.1 Date or string`,
      level: `beginner`,
      paragraphs: [
        `Dates arrive as Date objects from your own code and as ISO strings from JSON. A function that accepts both should turn them into one form straight away. The check runs once and the rest of the function has a Date.`,
        `Do not forget the invalid date. new Date("soon") does not throw. It gives you an object whose time is NaN, and calling toISOString on it throws a RangeError much later.`
      ],
      analogy: `A museum accepts bookings by letter or in person. Either way the clerk writes the same line in the same book, and a letter with an unreadable day is sent back at once.`,
      wrongCode: `function isoDay(day: Date | string): string {
  const date = day instanceof Date ? day : new Date(day);
  return date.toISOString().slice(0, 10);
}

console.log(isoDay("soon"));`,
      compilerError: `No compiler error. At runtime:
RangeError: Invalid time value`,
      code: `function isoDay(day: Date | string): string {
  const date = day instanceof Date ? day : new Date(day);
  if (Number.isNaN(date.getTime())) {
    return \`not a date: \${day}\`;
  }
  return date.toISOString().slice(0, 10);
}

console.log(isoDay(new Date(Date.UTC(2025, 10, 3))));
console.log(isoDay("2025-11-04T08:00:00Z"));
console.log(isoDay("soon"));`,
      compilerResult: `No errors.`,
      output: `2025-11-03
2025-11-04
not a date: soon`,
      note: `instanceof proves which constructor made the object. It does not prove that the object is in a usable state.`
    },
    {
      heading: `3.2 Collections with their own type arguments`,
      level: `intermediate`,
      paragraphs: [
        `Type arguments do not exist at runtime. You may write value instanceof Map<string, number>, and the compiler accepts the syntax, but the part in angle brackets is erased and tests nothing. If two members of a union differ only in their type arguments, instanceof cannot separate them, and you end up with both.`,
        `Either look at an element, or wrap the collections in objects with a tag. The second option also survives an empty collection, which has no element to look at.`
      ],
      analogy: `Two identical suitcases stand in the hall, one with summer clothes and one with winter clothes. Checking "is it a suitcase" gets you nowhere. A tag on the handle does.`,
      wrongCode: `function first(data: Set<string> | Set<number>): string {
  if (data instanceof Set<string>) {
    return [...data][0].toUpperCase();
  }
  return "number set";
}`,
      compilerError: `index.ts(3,25): error TS2339: Property 'toUpperCase' does not exist on type 'string | number'.
  Property 'toUpperCase' does not exist on type 'number'.`,
      code: `type Index =
  | { by: "name"; keys: Set<string> }
  | { by: "id"; keys: Set<number> };

function preview(index: Index): string {
  if (index.by === "name") {
    return [...index.keys].map((name) => name.toUpperCase()).join(",");
  }
  return [...index.keys].map((id) => id.toFixed(0).padStart(3, "0")).join(",");
}

console.log(preview({ by: "name", keys: new Set(["elm", "oak"]) }));
console.log(preview({ by: "id", keys: new Set([4, 17]) }));
console.log(preview({ by: "id", keys: new Set() }) === "");`,
      compilerResult: `No errors.`,
      output: `ELM,OAK
004,017
true`,
      note: `The same applies to your own generic classes. Narrowing unknown with a generic class fills every type parameter with any.`
    }
  ]
};
