import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `5. Deriving types from the union`,
  level: `advanced`,
  paragraphs: [
    `Once the union exists, it contains a lot of information. Union["kind"] gives all tags. Extract<Union, { kind: "x" }> gives one variant. With these two, you can write tables, creators and handlers that keep up with every change of the union.`,
    `The most useful structure is a table with a handler for each tag. A mapped type over the tags describes it: for each K a function that takes precisely the variant K. Leave one out and the compiler names the missing key.`,
    `The alternative is to go in the opposite direction. Write a small map from tag to data and derive the union from the map. With many variants of the same form this is less to type, and generic functions work better with it.`
  ],
  analogy: `A school prints a timetable for each class from the master plan. If a class is added to the plan, a timetable is added. Nobody copies by hand.`,
  wrongCode: `type Delivery =
  | { by: "van"; plate: string }
  | { by: "bike"; rider: string }
  | { by: "post"; tracking: string };
type Handlers = { [K in Delivery["by"]]: (delivery: Extract<Delivery, { by: K }>) => string };

const describe: Handlers = {
  van: (delivery) => \`van \${delivery.plate}\`,
  bike: (delivery) => \`rider \${delivery.rider}\`,
};`,
  compilerError: `index.ts(7,7): error TS2741: Property 'post' is missing in type '{ van: (delivery: { by: "van"; plate: string; }) => string; bike: (delivery: { by: "bike"; rider: string; }) => string; }' but required in type 'Handlers'.`,
  code: `type Delivery =
  | { by: "van"; plate: string }
  | { by: "bike"; rider: string }
  | { by: "post"; tracking: string };
type DeliveryBy<K extends Delivery["by"]> = Extract<Delivery, { by: K }>;
type Handlers = { [K in Delivery["by"]]: (delivery: DeliveryBy<K>) => string };

const describe: Handlers = {
  van: (delivery) => \`van \${delivery.plate}\`,
  bike: (delivery) => \`rider \${delivery.rider}\`,
  post: (delivery) => \`parcel \${delivery.tracking.slice(-4)}\`,
};

console.log(describe.van({ by: "van", plate: "KL 20 881" }));
console.log(describe.post({ by: "post", tracking: "RR10024471" }));`,
  compilerResult: `No errors.`,
  output: `van KL 20 881
parcel 4471`,
  note: `The parameters of the handlers need no annotation. The mapped type tells each one which variant it will get.`,
  mistakes: [
    `Typing the table as Record<string, (delivery: Delivery) => string>. No key is missing any more, and no handler knows its variant.`,
    `Using Extract with a tag that does not exist. The result is never and there is no error at that line.`
  ],
  edgeCases: [
    `Extract also matches variants whose tag is a union of several values only if the whole tag type fits. A variant with status 500 | 503 is not extracted by { status: 500 }.`
  ],
  subsections: [
    {
      heading: `5.1 Calling the right handler`,
      level: `advanced`,
      paragraphs: [
        `You have the table and a value of the union type, and you write handlers[job.type](job.data). TypeScript rejects it. It sees a union of functions and a union of data, and it does not know that they belong together.`,
        `Make the relationship visible with a type parameter. Build the union from a map, write the dispatch function generically over the tag K, and both the handler and the data refer to the same K. This form of checking arrived in TypeScript 4.6.`
      ],
      analogy: `A box of keys and a row of doors, both numbered. "Some key fits some door" is no help. "Key n fits door n" is the sentence that gets you in.`,
      wrongCode: `type Jobs = { wash: { litres: number }; dry: { minutes: number } };
type Job = { [K in keyof Jobs]: { type: K; data: Jobs[K] } }[keyof Jobs];

const handlers: { [K in keyof Jobs]: (data: Jobs[K]) => string } = {
  wash: (data) => \`\${data.litres} l\`,
  dry: (data) => \`\${data.minutes} min\`,
};
const run = (job: Job): string => handlers[job.type](job.data);`,
      compilerError: `index.ts(8,54): error TS2345: Argument of type '{ litres: number; } | { minutes: number; }' is not assignable to parameter of type '{ litres: number; } & { minutes: number; }'.
  Type '{ litres: number; }' is not assignable to type '{ litres: number; } & { minutes: number; }'.
    Property 'minutes' is missing in type '{ litres: number; }' but required in type '{ minutes: number; }'.`,
      code: `type Jobs = { wash: { litres: number }; dry: { minutes: number }; spin: { rpm: number } };
type Job<K extends keyof Jobs = keyof Jobs> = { [P in K]: { type: P; data: Jobs[P] } }[K];

const handlers: { [K in keyof Jobs]: (data: Jobs[K]) => string } = {
  wash: (data) => \`fill \${data.litres} l\`,
  dry: (data) => \`heat for \${data.minutes} min\`,
  spin: (data) => \`turn at \${data.rpm}\`,
};

function run<K extends keyof Jobs>(job: Job<K>): string {
  const handle = handlers[job.type];
  return handle(job.data);
}

const programme: Job[] = [
  { type: "wash", data: { litres: 9 } },
  { type: "spin", data: { rpm: 1200 } },
  { type: "dry", data: { minutes: 40 } },
];
console.log(programme.map((job) => run(job)).join(" > "));`,
      compilerResult: `No errors.`,
      output: `fill 9 l > turn at 1200 > heat for 40 min`,
      note: `For four or five variants a switch is simpler and easier to explain. Consider the table when handlers are registered from different modules.`
    },
    {
      heading: `5.2 One result type for the whole project`,
      level: `intermediate`,
      paragraphs: [
        `The most widely used discriminated union is the result: success with a value, or failure with an error. Make it generic in both, and functions can announce their failures in the signature. An exception does not do that.`,
        `Give the error a tagged union, too. The caller then knows each kind of failure and can react differently, without comparing message texts.`
      ],
      analogy: `A good courier brings the parcel or a card. On the card there is a cross next to "nobody at home", "address unknown" or "refused". You know at once what to do next.`,
      wrongCode: `type Result<T, E> = { ok: true; value: T } | { ok: false; error: E };

function half(amount: number): Result<number, "odd"> {
  return amount % 2 === 0 ? { ok: true, value: amount / 2 } : { ok: false, error: "odd" };
}

console.log(half(9).value);`,
      compilerError: `index.ts(7,21): error TS2339: Property 'value' does not exist on type 'Result<number, "odd">'.
  Property 'value' does not exist on type '{ ok: false; error: "odd"; }'.`,
      code: `type Result<T, E> = { ok: true; value: T } | { ok: false; error: E };
type BookingError = { code: "full"; nextFree: string } | { code: "closed" };

function reserve(day: string): Result<number, BookingError> {
  if (day === "sun") return { ok: false, error: { code: "closed" } };
  if (day === "sat") return { ok: false, error: { code: "full", nextFree: "tue" } };
  return { ok: true, value: 17 };
}

for (const day of ["mon", "sat", "sun"]) {
  const result = reserve(day);
  if (result.ok) {
    console.log(day, "place", result.value);
  } else {
    const { error } = result;
    console.log(day, error.code === "full" ? \`full, try \${error.nextFree}\` : "closed");
  }
}`,
      compilerResult: `No errors.`,
      output: `mon place 17
sat full, try tue
sun closed`,
      note: `Use results for failures that are part of normal business. Programming mistakes should still throw.`
    }
  ]
};
