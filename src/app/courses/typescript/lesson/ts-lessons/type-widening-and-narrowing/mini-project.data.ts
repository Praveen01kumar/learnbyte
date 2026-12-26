import { TypeScriptMiniProject } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptMiniProject = {
  title: `Night train sleeper assignment`,
  description: [
    `Requests for a night train come in as loose objects, some without a berth wish, some with a wish that cannot be met. The code assigns berths and schedules a wake-up call for each passenger. Along the way you meet every effect from this lesson: the annotation that stops "upper" from widening, the early return that narrows, the const that carries the narrowing into a callback, and a loop in firstFree whose assignments the compiler can follow.`,
    `After running it, make three edits and predict the message before you look. Remove the annotation on requests. Turn wake in book into a let and assign to it once more below the callback. In book, replace the return for a full train by a console.log.`
  ],
  code: `type Berth = "upper" | "lower";

interface SleeperRequest {
  name: string;
  wish?: Berth;
  wakeAt?: string;
}

interface Bed {
  number: number;
  berth: Berth;
  guest: string | undefined;
}

const beds: Bed[] = [
  { number: 1, berth: "lower", guest: undefined },
  { number: 2, berth: "upper", guest: undefined },
  { number: 3, berth: "lower", guest: undefined },
];

const wakeUpCalls: (() => string)[] = [];

function firstFree(wish: Berth | undefined): Bed | undefined {
  let fallback: Bed | undefined = undefined;
  for (const bed of beds) {
    if (bed.guest !== undefined) continue;
    if (wish === undefined || bed.berth === wish) return bed;
    fallback ??= bed;
  }
  return fallback;
}

function book(request: SleeperRequest): string {
  const bed = firstFree(request.wish);
  if (bed === undefined) {
    return \`\${request.name}: train is full\`;
  }
  bed.guest = request.name;

  const wake = request.wakeAt;
  if (wake !== undefined) {
    wakeUpCalls.push(() => \`\${wake.padStart(5, "0")} knock at bed \${bed.number}\`);
  }

  const gotWish = request.wish === undefined || request.wish === bed.berth;
  return \`\${request.name}: bed \${bed.number} (\${bed.berth})\${gotWish ? "" : ", not as wished"}\`;
}

const requests: SleeperRequest[] = [
  { name: "Halvard", wish: "upper", wakeAt: "6:30" },
  { name: "Bea", wish: "upper" },
  { name: "Costin", wakeAt: "7:15" },
  { name: "Deniz", wish: "lower" },
];

for (const request of requests) {
  console.log(book(request));
}
for (const call of wakeUpCalls) {
  console.log(call());
}`,
  compilerResult: `No errors.`,
  output: `Halvard: bed 2 (upper)
Bea: bed 1 (lower), not as wished
Costin: bed 3 (lower)
Deniz: train is full
06:30 knock at bed 2
07:15 knock at bed 3`
};
