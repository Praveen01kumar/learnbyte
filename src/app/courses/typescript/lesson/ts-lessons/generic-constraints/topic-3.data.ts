import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `3. Linking a key to its object`,
  level: `intermediate`,
  paragraphs: [
    `Constraints may refer to other type parameters in the same list. The classic case is K extends keyof T: T is some object type, K is one of its property names. The type T[K] then gives you the type of precisely that property.`,
    `Why two parameters? With key: keyof T alone, the function would know that some key was passed, but not which. The return type T[keyof T] would be the union of all property types. By capturing the key in K, you preserve the information that it was "year", and the result is number and not string | number | boolean.`,
    `The compiler infers T from the object and K from the key. K gets a literal type because the constraint consists of string literals.`
  ],
  analogy: `At a museum cloakroom with numbered hooks, "something from one of the hooks" may be a coat, a bag or a tripod. "What hangs on hook 12" is one thing.`,
  wrongCode: `function column<Row, Key extends keyof Row>(rows: Row[], key: Key): Row[Key][] {
  return rows.map((row) => row[key]);
}

const paintings = [{ title: "Low Water", year: 1911, onLoan: true }];
const years: string[] = column(paintings, "year");`,
  compilerError: `index.ts(6,7): error TS2322: Type 'number[]' is not assignable to type 'string[]'.
  Type 'number' is not assignable to type 'string'.`,
  code: `function column<Row, Key extends keyof Row>(rows: Row[], key: Key): Row[Key][] {
  return rows.map((row) => row[key]);
}

const paintings = [
  { title: "Low Water", year: 1911, onLoan: true },
  { title: "Woman with Kite", year: 1934, onLoan: false },
];

console.log(Math.min(...column(paintings, "year")));
console.log(column(paintings, "title").map((title) => title.length));`,
  compilerResult: `No errors.`,
  output: `1911
[ 9, 15 ]`,
  note: `The name Key is only a convention. What counts is that the parameter appears both in the argument and in Row[Key].`,
  mistakes: [
    `Typing the key as string. TypeScript then refuses row[key] under strict, since an arbitrary string is no key of the row.`,
    `Calling with Object.keys(row) elements. That function returns string[], on purpose, because objects may have more keys than their type says.`
  ],
  edgeCases: [
    `For arrays and strings keyof includes number and method names, not only what you think of as data.`
  ],
  subsections: [
    {
      heading: `3.1 Writing through a key`,
      level: `intermediate`,
      paragraphs: [
        `The link also works in the other direction. A setter with value: Row[Key] accepts only a value that fits the chosen property. Name the key "year", and the third argument has to be a number.`,
        `Return a changed copy instead of altering the argument when the data is shared. The computed property in an object literal needs no cast in this pattern, as long as the return type is Row.`
      ],
      analogy: `A form with labelled fields is typed in this sense. In the field "date of birth" you cannot write your hobby, even though both are "something on the form".`,
      wrongCode: `function withField<Row, Key extends keyof Row>(row: Row, key: Key, value: Row[Key]): Row {
  return { ...row, [key]: value };
}

const sculpture = { title: "Knot", heightCm: 180, outdoor: false };
withField(sculpture, "heightCm", "tall");`,
      compilerError: `index.ts(6,34): error TS2345: Argument of type 'string' is not assignable to parameter of type 'number'.`,
      code: `function withField<Row, Key extends keyof Row>(row: Row, key: Key, value: Row[Key]): Row {
  return { ...row, [key]: value };
}

const sculpture = { title: "Knot", heightCm: 180, outdoor: false };
const moved = withField(withField(sculpture, "outdoor", true), "title", "Knot II");

console.log(moved);
console.log(sculpture.outdoor);`,
      compilerResult: `No errors.`,
      output: `{ title: 'Knot II', heightCm: 180, outdoor: true }
false`,
      note: `If the key variable has a union type such as "title" | "outdoor", the value may be any of the matching types, so a wrong combination can slip through. With literal keys at the call site this does not occur.`
    },
    {
      heading: `3.2 Only keys with a certain kind of value`,
      level: `advanced`,
      paragraphs: [
        `A sum over a column makes sense only if the column has numbers. Plain keyof lets every key through. You can turn the constraint around: say what the key is, and demand that the rows have a number under it. Rows are then readonly Record<Key, number>[], and the body can add without a cast.`,
        `The alternative filters the keys with a mapped type. It gives nicer autocomplete because only numeric keys are offered, but the body no longer knows that row[key] is a number. Choose according to who should have it easier.`
      ],
      analogy: `You can hand someone the whole key ring and say "only the brass ones". Or you say "bring me a door with a brass lock, and the matching key". Both lead to the same room.`,
      wrongCode: `function totalOf<Key extends PropertyKey>(rows: readonly Record<Key, number>[], key: Key): number {
  return rows.reduce((sum, row) => sum + row[key], 0);
}

const visitors = [{ day: "Sat", adults: 310 }, { day: "Sun", adults: 280 }];
totalOf(visitors, "day");`,
      compilerError: `index.ts(6,9): error TS2345: Argument of type '{ day: string; adults: number; }[]' is not assignable to parameter of type 'readonly Record<"day", number>[]'.
  Type '{ day: string; adults: number; }' is not assignable to type 'Record<"day", number>'.
    Types of property 'day' are incompatible.
      Type 'string' is not assignable to type 'number'.`,
      code: `function totalOf<Key extends PropertyKey>(rows: readonly Record<Key, number>[], key: Key): number {
  return rows.reduce((sum, row) => sum + row[key], 0);
}

type NumericKey<Row> = { [Key in keyof Row]: Row[Key] extends number ? Key : never }[keyof Row];

const visitors = [
  { day: "Sat", adults: 310, children: 95 },
  { day: "Sun", adults: 280, children: 140 },
];

const columns: NumericKey<(typeof visitors)[number]>[] = ["adults", "children"];
for (const name of columns) console.log(name, totalOf(visitors, name));`,
      compilerResult: `No errors.`,
      output: `adults 590
children 235`,
      note: `Keep the rows in a variable. With an array literal directly in the call, the excess property check complains about the additional columns.`
    }
  ]
};
