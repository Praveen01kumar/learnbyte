import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `6. Inference in the opposite direction`,
  level: `advanced`,
  paragraphs: [
    `Candidates from the parameters of a function argument are treated differently. If T is found there, the function consumes a T. For two such places a type is needed that both functions can handle. So the compiler does not look for the most general candidate but for the most specific one.`,
    `This is the counterpart of variance: values that are produced ask for a type wide enough, values that are consumed for one narrow enough. In practice you notice it when registering several handlers, or when a comparison function is written for a base type.`,
    `If evidence of both kinds is available, the produced candidates normally win. The functions are then checked against the result.`
  ],
  analogy: `Two inspectors each look at a delivery. One checks anything that is food, the other only cheese. To keep both busy with the same crate, it has to be a crate of cheese.`,
  wrongCode: `interface Reading {
  at: string;
}
interface HiveReading extends Reading {
  celsius: number;
}

function sharedInput<Input>(first: (input: Input) => string, second: (input: Input) => string) {
  return (input: Input): string => \`\${first(input)} \${second(input)}\`;
}

const line = sharedInput((r: Reading) => r.at, (r: HiveReading) => r.celsius.toFixed(1));
line({ at: "06:00" });`,
  compilerError: `index.ts(13,6): error TS2345: Argument of type '{ at: string; }' is not assignable to parameter of type 'HiveReading'.
  Property 'celsius' is missing in type '{ at: string; }' but required in type 'HiveReading'.`,
  code: `interface Reading {
  at: string;
}
interface HiveReading extends Reading {
  celsius: number;
}

function sharedInput<Input>(first: (input: Input) => string, second: (input: Input) => string) {
  return (input: Input): string => \`\${first(input)} \${second(input)}\`;
}

const line = sharedInput((r: Reading) => r.at, (r: HiveReading) => r.celsius.toFixed(1));
console.log(line({ at: "06:00", celsius: 34.25 }));`,
  compilerResult: `No errors.`,
  output: `06:00 34.3`,
  note: `Input became HiveReading, the narrower of the two. A function for all readings can process a hive reading, but not vice versa.`,
  mistakes: [
    `Expecting an intersection when two handlers want unrelated types. One candidate is chosen and the other handler is reported.`,
    `Annotating handlers more broadly than necessary, then being surprised at what the shared type looks like.`
  ],
  edgeCases: [
    `If an overloaded function is passed as an argument, inference uses its last overload only.`
  ],
  subsections: [
    {
      heading: `6.1 Reading a type back through a mapping`,
      level: `advanced`,
      paragraphs: [
        `The compiler can even invert simple mapped types. If the parameter is { [Key in keyof Values]: Field<Values[Key]> } and you pass an object with fields, it determines Values property by property. From a description of a form it deduces the type of the form's result.`,
        `This is how schema libraries work: you write the description, and the type follows from it. The mapping has to go over keyof T directly, otherwise the compiler does not know which way back to go.`
      ],
      analogy: `From the shadows of the coat hooks on the wall you can tell how many hooks there are and where. For that the sun must shine from the front, not round three corners.`,
      wrongCode: `interface Field<Value> {
  read: (raw: string) => Value;
}

function parseAll<Values>(fields: { [Key in keyof Values]: Field<Values[Key]> }, raw: Record<string, string>): Values {
  const result = {} as Values;
  for (const key in fields) result[key] = fields[key].read(raw[key]);
  return result;
}

const visit = parseAll({ hive: { read: String }, frames: { read: Number } }, { hive: "Linden", frames: "10" });
visit.frames.trim();`,
      compilerError: `index.ts(12,14): error TS2339: Property 'trim' does not exist on type 'number'.`,
      code: `interface Field<Value> {
  read: (raw: string) => Value;
}

function parseAll<Values>(fields: { [Key in keyof Values]: Field<Values[Key]> }, raw: Record<string, string>): Values {
  const result = {} as Values;
  for (const key in fields) result[key] = fields[key].read(raw[key]);
  return result;
}

const visit = parseAll(
  { hive: { read: String }, frames: { read: Number }, calm: { read: (raw) => raw === "yes" } },
  { hive: "Linden", frames: "10", calm: "yes" },
);
console.log(visit.hive.toUpperCase(), visit.frames + 1, visit.calm);`,
      compilerResult: `No errors.`,
      output: `LINDEN 11 true`,
      note: `Keep other parameters away from keyof Values. If raw were a Record<keyof Values, string>, it would supply evidence of its own, which only knows the keys, and every field would end up as unknown.`
    },
    {
      heading: `6.2 A routine for debugging a wrong T`,
      level: `advanced`,
      paragraphs: [
        `When a type parameter turns out unexpectedly, resist the urge to add as. First look at the inferred type in the editor. Then ask three questions in this order. Which arguments mention T? Which of them were evaluated first? Was a literal widened, or was there no candidate at all?`,
        `To verify a suspicion, write the type argument explicitly for a moment. If the call then compiles, inference was the culprit. If the error stays or moves to another argument, a value is wrong, and now you can see which.`
      ],
      analogy: `If the soup tastes odd, you do not add salt at random. You try the stock, then the vegetables, and find out which pot the taste comes from.`,
      wrongCode: `function groupPairs<Key, Item>(pairs: [Key, Item][]): Map<Key, Item[]> {
  const groups = new Map<Key, Item[]>();
  for (const [key, item] of pairs) groups.set(key, [...(groups.get(key) ?? []), item]);
  return groups;
}

const inspections = [["Linden", 10], ["Meadow", 8]];
groupPairs<string, number>(inspections);`,
      compilerError: `index.ts(8,28): error TS2345: Argument of type '(string | number)[][]' is not assignable to parameter of type '[string, number][]'.
  Type '(string | number)[]' is not assignable to type '[string, number]'.
    Target requires 2 element(s) but source may have fewer.`,
      code: `function groupPairs<Key, Item>(pairs: [Key, Item][]): Map<Key, Item[]> {
  const groups = new Map<Key, Item[]>();
  for (const [key, item] of pairs) groups.set(key, [...(groups.get(key) ?? []), item]);
  return groups;
}

const inspections: [string, number][] = [["Linden", 10], ["Meadow", 8], ["Linden", 11]];
const byHive = groupPairs(inspections);

console.log(byHive.get("Linden"));`,
      compilerResult: `No errors.`,
      output: `[ 10, 11 ]`,
      note: `Writing the type arguments showed the real cause: the variable is an array of arrays, not of pairs. The signature was fine all along.`
    }
  ]
};
