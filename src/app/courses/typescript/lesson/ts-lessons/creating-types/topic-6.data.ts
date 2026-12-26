import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `6. Testing types and knowing when to stop`,
  level: `advanced`,
  paragraphs: [
    `A helper type is code, and code without tests breaks quietly. The good news is that the compiler is the test runner. Write an assignment that must work, and one that must fail under a @ts-expect-error comment. If the second one ever starts compiling, the comment itself becomes an error.`,
    `For exact results there is a type called Equal that compares two types and returns true or false. Its definition looks odd, because it compares two generic functions and makes the compiler decide whether their conditions are identical. Copy it once, use it in the test file, and do not try to improve it.`,
    `And know when to stop. If a helper needs more than about five lines, if only its author can change it, or if errors run over half a screen, repeat the three fields by hand. Types serve the people who read them.`
  ],
  analogy: `Before a bridge is opened, someone drives a loaded lorry over it and somebody else checks that the barrier stops one that is too heavy. Both tests are part of the same afternoon.`,
  wrongCode: `type StrictOmit<T, K extends keyof T> = Omit<T, K>;

interface Seat {
  row: number;
  taken: boolean;
}

// @ts-expect-error unknown keys must be rejected
type Works = StrictOmit<Seat, "taken">;`,
  compilerError: `index.ts(8,1): error TS2578: Unused '@ts-expect-error' directive.`,
  code: `type Equal<A, B> = (<T>() => T extends A ? 1 : 2) extends (<T>() => T extends B ? 1 : 2) ? true : false;
type StrictOmit<T, K extends keyof T> = Omit<T, K>;

interface Seat {
  row: number;
  taken: boolean;
}

const removesTheKey: Equal<keyof StrictOmit<Seat, "taken">, "row"> = true;

// @ts-expect-error unknown keys must be rejected
type Rejected = StrictOmit<Seat, "takn">;

console.log("type tests passed:", removesTheKey);`,
  compilerResult: `No errors.`,
  output: `type tests passed: true`,
  note: `In the wrong version the line under the comment is fine, so the compiler reports the unused @ts-expect-error. That is how the test tells you it no longer tests anything.`,
  mistakes: [
    `Testing only that good input is accepted. A type that has collapsed into any accepts everything.`,
    `Using @ts-ignore in tests. It stays silent when the error disappears.`
  ],
  edgeCases: [
    `Equal is strict about structure. An intersection and the flat object with the same members count as different, so apply Prettify before comparing.`
  ],
  subsections: [
    {
      heading: `6.1 Comparing with Equal`,
      level: `advanced`,
      paragraphs: [
        `Assignability is a one-way question, and equality is what you want in a test. A type with too many properties is assignable to the expected one, and a simple assignment would not notice. Equal notices.`,
        `Because the result is the literal type true or false, you check it by assigning true. When the types differ, the error is that true is not assignable to false. Not a poem, but it points to the right line.`
      ],
      analogy: `A key that opens the door is good enough to get in. The locksmith who cuts a copy puts both keys on top of each other and holds them against the light.`,
      wrongCode: `type Equal<A, B> = (<T>() => T extends A ? 1 : 2) extends (<T>() => T extends B ? 1 : 2) ? true : false;

const same: Equal<{ a: 1 } & { b: 2 }, { a: 1; b: 2 }> = true;`,
      compilerError: `index.ts(3,7): error TS2322: Type 'true' is not assignable to type 'false'.`,
      code: `type Equal<A, B> = (<T>() => T extends A ? 1 : 2) extends (<T>() => T extends B ? 1 : 2) ? true : false;
type Prettify<T> = { [K in keyof T]: T[K] } & {};
type PartialBy<T, K extends keyof T> = Prettify<Omit<T, K> & Partial<Pick<T, K>>>;

interface Kettle {
  litres: number;
  whistle: boolean;
}

const checks: [
  Equal<PartialBy<Kettle, "whistle">, { litres: number; whistle?: boolean }>,
  Equal<PartialBy<Kettle, never>, Kettle>,
  Equal<Prettify<{ a: 1 } & { b: 2 }>, { a: 1; b: 2 }>,
] = [true, true, true];

console.log(checks.every(Boolean));`,
      compilerResult: `No errors.`,
      output: `true`,
      note: `Put such checks next to the helper file and include it in the normal type check of the build. No test framework is involved.`
    },
    {
      heading: `6.2 When repeating is better`,
      level: `intermediate`,
      paragraphs: [
        `Derived types say "this follows that". If you catch yourself fighting the consequence, for example because the export format must not change although the entity does, write the type down. Three repeated fields with a mapping function are not a failure of design.`,
        `Another sign is a helper used once. A generic with one caller is only a detour.`
      ],
      analogy: `You can define your holiday as "last year's trip, except the hotel, the city and the weather". Or you write down where you are going.`,
      wrongCode: `interface Member {
  id: number;
  joined: Date;
  level: "basic" | "gold";
}

interface ExportRow {
  member: string;
  since: string;
}

const row: ExportRow = { member: 7, since: new Date(0) };`,
      compilerError: `index.ts(12,26): error TS2322: Type 'number' is not assignable to type 'string'.
index.ts(12,37): error TS2322: Type 'Date' is not assignable to type 'string'.`,
      code: `interface Member {
  id: number;
  joined: Date;
  level: "basic" | "gold";
}

interface ExportRow {
  member: string;
  since: string;
}

const toRow = ({ id, joined }: Member): ExportRow => ({
  member: \`M\${String(id).padStart(4, "0")}\`,
  since: joined.toISOString().slice(0, 10),
});

console.log(toRow({ id: 7, joined: new Date("2021-11-05T00:00:00Z"), level: "gold" }));`,
      compilerResult: `No errors.`,
      output: `{ member: 'M0007', since: '2021-11-05' }`,
      note: `ExportRow has no connection to Member on purpose. The only place that knows both is toRow.`
    }
  ]
};
