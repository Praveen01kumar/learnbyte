import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `4. Overloads, generics and built-in classes`,
  level: `intermediate`,
  paragraphs: [
    `So far each class had one constructor signature. Overloaded constructors have several, and ConstructorParameters can return only one tuple. Which one? When TypeScript infers from a type with several signatures, it uses the last one in the list. No error, no warning. You just get a tuple that covers a part of the truth.`,
    `For your own classes this is an argument for ordering overloads so that the most general one comes last. For built-in classes you have no influence, and the result also depends on the lib setting, because newer libs add signatures. Hover over the result before you rely on it.`,
    `Class generics have a similar limit. The type parameter has no value at the time of extraction, so it is replaced by its constraint, or by unknown if it has none.`
  ],
  analogy: `Ask three people in a queue for directions and write down only the last answer. It may be correct, but the other two knew shortcuts you will never hear about.`,
  wrongCode: `class Range {
  constructor(max: number);
  constructor(min: number, max: number);
  constructor(readonly first: number, readonly second?: number) {}
}

const upTo: ConstructorParameters<typeof Range> = [10];`,
  compilerError: `index.ts(7,7): error TS2322: Type '[number]' is not assignable to type '[min: number, max: number]'.
  Source has 1 element(s) but target requires 2.`,
  code: `class Range {
  constructor(max: number);
  constructor(min: number, max: number);
  constructor(readonly first: number, readonly second?: number) {}

  toString(): string {
    return this.second === undefined ? \`0..\${this.first}\` : \`\${this.first}..\${this.second}\`;
  }
}

const between: ConstructorParameters<typeof Range> = [5, 10];
console.log(String(new Range(...between)));
console.log(String(new Range(10)));`,
  compilerResult: `No errors. Only the second overload is visible to ConstructorParameters. The implementation signature never counts.`,
  output: `5..10
0..10`,
  note: `new Range(10) is still fine when you call the class directly. The limit concerns only the extracted tuple.`,
  mistakes: [
    `Assuming the tuple is a union of all overloads. It is the last overload and nothing else.`,
    `Copying a tuple type for a built-in class from an article. Another lib setting may produce another result.`
  ],
  edgeCases: [
    `The type of a union of classes is the union of the tuples, since the conditional type distributes over its argument.`
  ],
  subsections: [
    {
      heading: `4.1 Built-in constructors`,
      level: `intermediate`,
      paragraphs: [
        `Most built-in classes work well: URL gives you the address and an optional base, RegExp the pattern and optional flags, Error a message and an options object with cause. For Date, with the libs of this course, you get the variant with a single value, a string, a number or another Date. The variant with year and month is not reachable this way.`,
        `A typical use is a thin wrapper that adds behaviour to a platform class while passing the arguments through.`
      ],
      analogy: `A travel agency books the same trains as the counter at the station. It adds a paper folder and passes everything you say on to the same system.`,
      wrongCode: `const parts: ConstructorParameters<typeof Date> = [2025, 0, 31];`,
      compilerError: `index.ts(1,7): error TS2322: Type '[number, number, number]' is not assignable to type '[value: string | number | Date]'.
  Source has 3 element(s) but target allows only 1.`,
      code: `function openUrl(...args: ConstructorParameters<typeof URL>): string {
  const url = new URL(...args);
  return \`\${url.host} \${url.pathname}\`;
}

type DateArgs = ConstructorParameters<typeof Date>;
const deadline: DateArgs = ["2025-01-31T12:00:00Z"];

console.log(openUrl("/museum/hours", "https://city.example"));
console.log(new Date(...deadline).toISOString());`,
      compilerResult: `No errors.`,
      output: `city.example /museum/hours
2025-01-31T12:00:00.000Z`,
      note: `If you need the year and month version of Date, write the tuple yourself: [year: number, monthIndex: number, day?: number]. Three words of your own beat a type trick.`
    },
    {
      heading: `4.2 Generic classes and instantiation expressions`,
      level: `advanced`,
      paragraphs: [
        `For class Shelf<T> the expression typeof Shelf is the type of a constructor that is still generic. ConstructorParameters cannot ask you what T should be, and T becomes unknown. A tuple with unknown accepts any value in that position, so the check you hoped for is gone.`,
        `Since 4.7 you can fix T first with an instantiation expression in the type: typeof Shelf<number>. It names the constructor with T already set, and the extracted tuple is precise again.`
      ],
      analogy: `A cooking course sends you the shopping list for "a dish". Before you can shop, somebody has to tell you which dish.`,
      wrongCode: `class Shelf<T> {
  constructor(readonly label: string, readonly items: T[]) {}
}

const args: ConstructorParameters<typeof Shelf<number>> = ["sizes", ["S", "M"]];`,
      compilerError: `index.ts(5,70): error TS2322: Type 'string' is not assignable to type 'number'.
index.ts(5,75): error TS2322: Type 'string' is not assignable to type 'number'.`,
      code: `class Shelf<T> {
  constructor(readonly label: string, readonly items: T[]) {}
}

type LooseArgs = ConstructorParameters<typeof Shelf>;
type SizeArgs = ConstructorParameters<typeof Shelf<number>>;

const anything: LooseArgs = ["mixed", ["S", 42, true]];
const sizes: SizeArgs = ["shoes", [38, 41, 44]];

const shelf = new Shelf(...sizes);
console.log(shelf.label, Math.max(...shelf.items));
console.log(new Shelf(...anything).items.length, "unchecked items");`,
      compilerResult: `No errors.`,
      output: `shoes 44
3 unchecked items`,
      note: `If your helper is generic itself, avoid extracting at all. Infer the arguments directly, as shown in the next topic, and T is worked out from the values.`
    }
  ]
};
