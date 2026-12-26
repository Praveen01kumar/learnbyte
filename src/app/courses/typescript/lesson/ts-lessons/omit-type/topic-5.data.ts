import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `5. Omit and union types`,
  level: `advanced`,
  paragraphs: [
    `Give Omit a union of object types and it does not go through the members. keyof of a union returns only the keys that all members have, and Pick builds a single object from those. Whatever distinguished the members is lost.`,
    `It gets worse with tagged unions, which rely on that difference. After a plain Omit the tag is still there as a union of strings, but the connection between the tag and its fields is broken, so narrowing stops working.`,
    `The solution is a conditional type in front. Conditional types distribute: written with a bare type parameter, they are applied to each member and the results are joined in a union again.`
  ],
  analogy: `Three recipes are on the table, and you say "without the salt". One assistant takes each card and crosses out salt. Another one makes a single card with what the three have in common, and it says "water".`,
  wrongCode: `type Workout =
  | { id: number; type: "run"; km: number }
  | { id: number; type: "swim"; laps: number };

function log(workout: Omit<Workout, "id">): string {
  return workout.type === "run" ? \`\${workout.km} km\` : "swim";
}`,
  compilerError: `index.ts(6,46): error TS2339: Property 'km' does not exist on type 'Omit<Workout, "id">'.`,
  code: `type Workout =
  | { id: number; type: "run"; km: number }
  | { id: number; type: "swim"; laps: number };

type DistributiveOmit<T, K extends PropertyKey> = T extends unknown ? Omit<T, K> : never;
type NewWorkout = DistributiveOmit<Workout, "id">;

const diary: Workout[] = [];
function log(workout: NewWorkout): string {
  const entry: Workout = { ...workout, id: diary.length + 1 };
  diary.push(entry);
  return entry.type === "run" ? \`\${entry.km} km\` : \`\${entry.laps} laps\`;
}

console.log(log({ type: "run", km: 8 }));
console.log(log({ type: "swim", laps: 40 }));`,
  compilerResult: `No errors. NewWorkout is a union of two object types, each without id, and the tag still narrows.`,
  output: `8 km
40 laps`,
  note: `Whenever Omit is applied to something ending in Event, Action or Message, check first whether that type is a union.`,
  mistakes: [
    `Writing Omit<Action, "timestamp"> for a reducer and then casting inside each branch. The casts are a symptom of the flattened union.`,
    `Expecting Pick to behave differently. It looks at the shared keys in the same way.`
  ],
  edgeCases: [
    `Distribution only happens over a bare type parameter. Writing [T] extends [unknown] in the helper switches it off.`
  ],
  subsections: [
    {
      heading: `5.1 Omitting a whole member of the union`,
      level: `advanced`,
      paragraphs: [
        `Two questions sound alike. "Every workout without its id" is about a property and needs the distributive helper. "Every workout except swims" is about a member and needs Exclude. Mixing them up gives types that compile and mean something else.`
      ],
      analogy: `"Coffee without sugar" changes each cup. "No espresso" removes one line from the menu.`,
      wrongCode: `type Signal =
  | { kind: "start"; at: number }
  | { kind: "stop"; at: number; reason: string };

type NoStops = Omit<Signal, "stop">;
const signal: NoStops = { kind: "stop", at: 4, reason: "rain" };`,
      compilerError: `index.ts(6,48): error TS2322: Type '{ kind: "stop"; at: number; reason: string; }' is not assignable to type 'NoStops'.
  Object literal may only specify known properties, and 'reason' does not exist in type 'NoStops'.`,
      code: `type Signal =
  | { kind: "start"; at: number }
  | { kind: "stop"; at: number; reason: string };

type NoStops = Exclude<Signal, { kind: "stop" }>;

function begin(signal: NoStops): string {
  return \`\${signal.kind} at \${signal.at}\`;
}

const signals: Signal[] = [
  { kind: "start", at: 0 },
  { kind: "stop", at: 4, reason: "rain" },
];
for (const signal of signals) {
  console.log(signal.kind === "stop" ? signal.reason : begin(signal));
}`,
      compilerResult: `No errors.`,
      output: `start at 0
rain`,
      note: `Say the sentence first: "remove a field" or "remove a case". The utility follows from the noun.`
    },
    {
      heading: `5.2 Omitting by value type`,
      level: `advanced`,
      paragraphs: [
        `Omit selects by name. Now and then you want to select by type: everything except the methods, or everything that is not a Date. A mapped type with an as clause can do that, by mapping unwanted keys to never.`,
        `It is handy for turning a class with behaviour into the plain data you store.`
      ],
      analogy: `Clearing out a drawer by rule, "all the batteries go", and not by naming each item.`,
      wrongCode: `type OmitByValue<T, V> = { [K in keyof T as T[K] extends V ? never : K]: T[K] };

interface Lamp {
  room: string;
  watts: number;
  toggle(): void;
}

const saved: OmitByValue<Lamp, () => void> = { room: "attic", watts: 9, toggle() {} };`,
      compilerError: `index.ts(9,73): error TS2322: Type '{ room: string; watts: number; toggle(): void; }' is not assignable to type 'OmitByValue<Lamp, () => void>'.
  Object literal may only specify known properties, and 'toggle' does not exist in type 'OmitByValue<Lamp, () => void>'.`,
      code: `type OmitByValue<T, V> = { [K in keyof T as T[K] extends V ? never : K]: T[K] };

class Lamp {
  constructor(readonly room: string, public watts: number) {}
  toggle(): void {
    this.watts = 0;
  }
}

type LampData = OmitByValue<Lamp, () => void>;

const toData = ({ room, watts }: Lamp): LampData => ({ room, watts });
const lamp = new Lamp("attic", 9);
console.log(JSON.stringify(toData(lamp)));
lamp.toggle();
console.log(toData(lamp).watts);`,
      compilerResult: `No errors.`,
      output: `{"room":"attic","watts":9}
0`,
      note: `Optional properties escape this test: their type includes undefined, so number | undefined does not extend number. Compare with V | undefined when they should be caught too.`
    }
  ]
};
