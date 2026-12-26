import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `6. Lookups in generic code`,
  level: `advanced`,
  paragraphs: [
    `When T and K are open type parameters, T[K] is not resolved. The compiler treats it as its own type and knows only what the constraints say. You may pass it on, store it and return it. You may not add it up or call a method, because for some T that would be wrong.`,
    `If the body has to do something with the value, say so in the constraint. Constraining T to a Record with K as its key and number as its value is the usual form: K is any string, and the object has a number under it.`,
    `This direction is often better than filtering keys by type. The compiler can check the body, and the caller sees an understandable error for a column that is not numeric.`
  ],
  analogy: `A courier may carry a sealed parcel anywhere. To put it in the fridge he has to be told that it contains food.`,
  wrongCode: `function sumColumn<T, K extends keyof T>(rows: T[], column: K): number {
  let total = 0;
  for (const row of rows) {
    total += row[column];
  }
  return total;
}`,
  compilerError: `index.ts(4,5): error TS2365: Operator '+=' cannot be applied to types 'number' and 'T[K]'.`,
  code: `function sumColumn<K extends string, T extends Record<K, number>>(rows: T[], column: K): number {
  let total = 0;
  for (const row of rows) {
    total += row[column];
  }
  return total;
}

const shifts = [
  { nurse: "Ivo", hours: 8, patients: 11 },
  { nurse: "Lena", hours: 6, patients: 9 },
];
console.log(sumColumn(shifts, "hours"), sumColumn(shifts, "patients"));`,
  compilerResult: `No errors.`,
  output: `14 20`,
  note: `Try sumColumn(shifts, "nurse"). The error says that string is not assignable to number for the property nurse, which is about as clear as it gets.`,
  mistakes: [
    `Reaching for an assertion to number inside the body. It would let sumColumn(shifts, "nurse") compile.`,
    `Declaring the constraint as Record<string, number>. Then every property of the row has to be a number.`
  ],
  edgeCases: [
    `The result T[K] stays unresolved in the generic body even if you compare the key with a literal first. Narrowing key does not narrow K.`
  ],
  subsections: [
    {
      heading: `6.1 Typed paths with a fixed number of steps`,
      level: `advanced`,
      paragraphs: [
        `For access two levels down you do not need recursive types. One type parameter per step does it: A extends keyof T, then B extends keyof T[A]. Each constraint refers to the previous lookup, and the editor completes the keys at each step.`,
        `Libraries offer this as a set of overloads for one, two and three keys. It is more to write than a clever string type, but it is fast and the errors are readable.`
      ],
      analogy: `Street, then house number, then floor. Each piece of information only makes sense inside the one before it, and three questions are enough for any address in town.`,
      wrongCode: `function dig<T, A extends keyof T, B extends keyof T[A]>(source: T, first: A, second: B): T[A][B] {
  return source[first][second];
}

const ferry = { captain: { name: "Runa", years: 12 }, capacity: { cars: 40 } };
dig(ferry, "capacity", "years");`,
      compilerError: `index.ts(6,24): error TS2345: Argument of type '"years"' is not assignable to parameter of type '"cars"'.`,
      code: `function dig<T, A extends keyof T, B extends keyof T[A]>(source: T, first: A, second: B): T[A][B] {
  return source[first][second];
}

const ferry = { captain: { name: "Runa", years: 12 }, capacity: { cars: 40 } };

const years: number = dig(ferry, "captain", "years");
console.log(years, dig(ferry, "captain", "name").toLowerCase());
console.log(dig(ferry, "capacity", "cars") / 2);`,
      compilerResult: `No errors.`,
      output: `12 runa
20`,
      note: `No assertion was needed. The compiler can follow source[first][second] step by step, because the return type has the same structure.`
    },
    {
      heading: `6.2 Lookups on unions of objects`,
      level: `advanced`,
      paragraphs: [
        `Index a union of object types and the property is collected from each member. For a discriminated union, Alert["level"] gives all tags, which is a handy source for filters and menus.`,
        `The property must exist in all members. If only some variants have it, the lookup fails, and you have to select the variants first with Extract.`
      ],
      analogy: `Every ticket in the box has a date, so you can sort them by date. Only some have a seat number, and the question "which seat?" has no answer for the rest.`,
      wrongCode: `type Alert =
  | { level: "info"; text: string }
  | { level: "outage"; text: string; since: string };

type OutageStart = Alert["since"];`,
      compilerError: `index.ts(5,26): error TS2339: Property 'since' does not exist on type 'Alert'.`,
      code: `type Alert =
  | { level: "info"; text: string }
  | { level: "outage"; text: string; since: string };

type Level = Alert["level"];
type OutageStart = Extract<Alert, { level: "outage" }>["since"];

const icons: Record<Level, string> = { info: "(i)", outage: "(!)" };
const began: OutageStart = "07:42";
const alerts: Alert[] = [
  { level: "info", text: "Maintenance on Sunday" },
  { level: "outage", text: "Lift 2 is stuck", since: began },
];
for (const alert of alerts) {
  console.log(icons[alert.level], alert.text);
}`,
      compilerResult: `No errors.`,
      output: `(i) Maintenance on Sunday
(!) Lift 2 is stuck`,
      note: `Add a third variant to Alert and the icons object asks for its icon. The lookup is doing the bookkeeping.`
    }
  ]
};
