import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `3. Generic shapes made of alternatives`,
  level: `intermediate`,
  paragraphs: [
    `Some frames do not always look the same. A value from the network is loading, there, or failed, and only in one of these states does it have data. An interface with optional members, data?, error?, isLoading, allows combinations that never occur, and forces every reader to guess which they have.`,
    `A generic union lists the valid states and gives each one exactly the members it has. The type parameter appears only where there is content. A common literal field tells the states apart, and after checking it the compiler knows which members exist.`,
    `You define the union once. For the campsite's weather, the bookings and the price list, the frame is the same, only the data differs.`
  ],
  analogy: `A parcel locker shows red, yellow or green. There is only something inside at green. A display that shows "green, but empty, and perhaps broken" would help nobody.`,
  wrongCode: `type Loadable<Data> =
  | { status: "waiting" }
  | { status: "ready"; data: Data }
  | { status: "failed"; reason: string };

const weather: Loadable<{ celsius: number }> = { status: "ready", reason: "none" };`,
  compilerError: `index.ts(6,67): error TS2322: Type '{ status: "ready"; reason: string; }' is not assignable to type 'Loadable<{ celsius: number; }>'.
  Object literal may only specify known properties, and 'reason' does not exist in type '{ status: "ready"; data: { celsius: number; }; }'.`,
  code: `type Loadable<Data> =
  | { status: "waiting" }
  | { status: "ready"; data: Data }
  | { status: "failed"; reason: string };

function headline<Data>(state: Loadable<Data>, show: (data: Data) => string): string {
  switch (state.status) {
    case "waiting":
      return "one moment...";
    case "ready":
      return show(state.data);
    case "failed":
      return \`no data: \${state.reason}\`;
  }
}

const weather: Loadable<{ celsius: number }> = { status: "ready", data: { celsius: 19 } };
const prices: Loadable<number[]> = { status: "failed", reason: "price list locked" };

console.log(headline(weather, ({ celsius }) => \`\${celsius} degrees at the lake\`));
console.log(headline<number[]>(prices, (list) => \`\${list.length} prices\`));`,
  compilerResult: `No errors.`,
  output: `19 degrees at the lake
no data: price list locked`,
  note: `headline has no default branch. If a fourth state is added, TypeScript reports that the function no longer returns a string in every case.`,
  mistakes: [
    `Holding on to data?: Data next to a status field. The compiler then cannot derive from the status whether data is there.`,
    `Repeating the union with small deviations for each kind of data, instead of parameterising it.`
  ],
  edgeCases: [
    `After const prices: Loadable<number[]> = { status: "failed", ... } the compiler narrows prices to the failed state, which contains no Data to infer from. That is why the second call names number[]. Values returned from a function do not have this problem.`,
    `null as content is allowed: Loadable<Pitch | null> distinguishes "loaded, and there is none" from "not loaded yet".`
  ],
  subsections: [
    {
      heading: `3.1 Combining two states into one`,
      level: `intermediate`,
      paragraphs: [
        `Screens often need two values. As long as one of them is missing, nothing can be shown. A function that merges two such states into a state with a pair saves the nested checks.`,
        `The type of the result says precisely what is inside: a tuple of both contents. The order of the checks determines which message wins if both fail.`
      ],
      analogy: `You can only leave when both hikers are ready. If one has a blister and the other is still packing, the trip is off, and for that you need not wait for the packing.`,
      wrongCode: `type Loadable<Data> = { status: "waiting" } | { status: "ready"; data: Data } | { status: "failed"; reason: string };

function both<A, B>(first: Loadable<A>, second: Loadable<B>): Loadable<[A, B]> {
  if (first.status === "failed") return first;
  if (second.status === "failed") return second;
  return { status: "ready", data: [first.data, second.data] };
}`,
      compilerError: `index.ts(6,42): error TS2339: Property 'data' does not exist on type '{ status: "waiting"; } | { status: "ready"; data: A; }'.
  Property 'data' does not exist on type '{ status: "waiting"; }'.
index.ts(6,55): error TS2339: Property 'data' does not exist on type '{ status: "waiting"; } | { status: "ready"; data: B; }'.
  Property 'data' does not exist on type '{ status: "waiting"; }'.`,
      code: `type Loadable<Data> = { status: "waiting" } | { status: "ready"; data: Data } | { status: "failed"; reason: string };

function both<A, B>(first: Loadable<A>, second: Loadable<B>): Loadable<[A, B]> {
  if (first.status === "failed") return first;
  if (second.status === "failed") return second;
  if (first.status === "waiting" || second.status === "waiting") return { status: "waiting" };
  return { status: "ready", data: [first.data, second.data] };
}

const tide = both<string, number>({ status: "ready", data: "low" }, { status: "ready", data: 14 });
const stuck = both<string, number>({ status: "waiting" }, { status: "failed", reason: "sensor lost" });

console.log(tide.status === "ready" ? \`\${tide.data[0]} tide at \${tide.data[1]}:00\` : tide.status);
console.log(stuck.status === "failed" ? stuck.reason : stuck.status);`,
      compilerResult: `No errors.`,
      output: `low tide at 14:00
sensor lost`,
      note: `first can be returned unchanged when it has failed. This state does not contain a Data, so it fits every Loadable.`
    },
    {
      heading: `3.2 Members that depend on the argument`,
      level: `advanced`,
      paragraphs: [
        `A conditional type in the frame can add or remove members depending on the content. An audit entry for a change could, for example, have an old and a new value, one for a creation only a new one.`,
        `Use this sparingly. The type looks clever at the declaration, but inside a generic function the compiler cannot evaluate the condition as long as the argument is open. If the variants can be listed, a union is easier for all involved.`
      ],
      analogy: `The packing list for the canoe tour has a line "life jacket size" for people. For the dog it does not say "size: none". The line is simply missing.`,
      wrongCode: `type Extra<Options> = [Options] extends [never] ? {} : { options: Options };
type Activity<Options = never> = { title: string } & Extra<Options>;

const quiz: Activity = { title: "Pub quiz" };
const canoe: Activity<{ seats: number }> = { title: "Canoe tour" };`,
      compilerError: `index.ts(5,7): error TS2322: Type '{ title: string; }' is not assignable to type 'Activity<{ seats: number; }>'.
  Property 'options' is missing in type '{ title: string; }' but required in type '{ options: { seats: number; }; }'.`,
      code: `type Extra<Options> = [Options] extends [never] ? {} : { options: Options };
type Activity<Options = never> = { title: string } & Extra<Options>;

const quiz: Activity = { title: "Pub quiz" };
const canoe: Activity<{ seats: number }> = { title: "Canoe tour", options: { seats: 3 } };

console.log(Object.keys(quiz));
console.log(\`\${canoe.title}, \${canoe.options.seats} seats\`);`,
      compilerResult: `No errors.`,
      output: `[ 'title' ]
Canoe tour, 3 seats`,
      note: `The square brackets around Options and never are necessary. Without them the condition would be distributed over the empty union, and the result would be never.`
    }
  ]
};
