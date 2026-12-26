import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `6. What Awaited cannot tell you`,
  level: `intermediate`,
  paragraphs: [
    `Two limits matter in practice. The first is failure. A promise type says nothing about rejection. Promise<Invoice> may reject with a network error, a parsing error or a string, and Awaited<Promise<Invoice>> is Invoice all the same. If callers have to handle particular failures, return them as values, for example as a union with an ok flag.`,
    `The second is outside data. Response.json returns Promise<any>, so everything derived from it is any. Awaited<ReturnType<typeof loadUser>> looks solid and may be a fancy way of writing any. The derived type can never know more than the function did.`,
    `And sometimes you simply do not need the utility. If the resolved type already has a name, use the name. Awaited<Promise<Invoice>> is a detour to Invoice.`
  ],
  analogy: `The label on the parcel says "lamp". It does not say whether the parcel gets lost on the way, and it was written by somebody who never looked inside.`,
  wrongCode: `async function loadProfile(): Promise<{ email: string }> {
  const text = '{"mail":"kim@example.com"}';
  return JSON.parse(text);
}

type Profile = Awaited<ReturnType<typeof loadProfile>>;

const show = (profile: Profile) => profile.email.toLowerCase();
console.log(show(await loadProfile()));`,
  compilerError: `No compiler error. At runtime:
TypeError: Cannot read properties of undefined (reading 'toLowerCase')`,
  code: `type Result<T> = { ok: true; value: T } | { ok: false; problem: string };

async function loadProfile(text: string): Promise<Result<{ email: string }>> {
  try {
    const data: unknown = JSON.parse(text);
    if (typeof data === "object" && data !== null && "email" in data && typeof data.email === "string") {
      return { ok: true, value: { email: data.email } };
    }
    return { ok: false, problem: "no email in the answer" };
  } catch {
    return { ok: false, problem: "not JSON" };
  }
}

type ProfileResult = Awaited<ReturnType<typeof loadProfile>>;

const show = (result: ProfileResult) => (result.ok ? result.value.email : \`failed: \${result.problem}\`);

console.log(show(await loadProfile('{"email":"kim@example.com"}')));
console.log(show(await loadProfile('{"mail":"kim@example.com"}')));
console.log(show(await loadProfile("<html>")));`,
  compilerResult: `No errors.`,
  output: `kim@example.com
failed: no email in the answer
failed: not JSON`,
  note: `Validate where the data arrives and give the function an explicit return type. After that, derived types are worth something.`,
  mistakes: [
    `Reading Awaited as a guarantee that the promise will succeed.`,
    `Deriving a type from a function that returns the result of response.json() unchecked. Hover over it: if it says any, there is no checking.`
  ],
  edgeCases: [
    `Awaited has been part of the library since TypeScript 4.5. A package that must support older compilers needs its own fallback.`
  ],
  subsections: [
    {
      heading: `6.1 Explicit contract or derived type`,
      level: `intermediate`,
      paragraphs: [
        `Think about who should notice a change. With a derived type, changing the function changes the type, and errors show up at the consumers. With an interface as the declared return type, the error shows up inside the function that broke the agreement.`,
        `Within one module the first is convenient. Between modules the second saves time, because the person who made the change sees the error.`
      ],
      analogy: `Among flatmates "whatever is in the fridge" is a fine shopping policy. A restaurant prints a menu, and the kitchen has to follow it.`,
      wrongCode: `interface ParkingInfo {
  freeSpaces: number;
}

async function loadParking(): Promise<ParkingInfo> {
  return { free: 12 };
}`,
      compilerError: `index.ts(6,12): error TS2322: Type '{ free: number; }' is not assignable to type 'ParkingInfo'.
  Object literal may only specify known properties, and 'free' does not exist in type 'ParkingInfo'.`,
      code: `interface ParkingInfo {
  freeSpaces: number;
  updated: string;
}

async function loadParking(garage: string): Promise<ParkingInfo> {
  return { freeSpaces: garage.length * 4, updated: "09:30" };
}

function sign(info: ParkingInfo): string {
  return info.freeSpaces > 0 ? \`\${info.freeSpaces} free (\${info.updated})\` : "FULL";
}

console.log(sign(await loadParking("Station")));`,
      compilerResult: `No errors.`,
      output: `28 free (09:30)`,
      note: `No Awaited anywhere, and none needed. The resolved type has a name, so use it.`
    },
    {
      heading: `6.2 Typing a cache of promises`,
      level: `advanced`,
      paragraphs: [
        `A cache for async results should store the promise, not the value. Two callers asking at the same moment then share one request. The type of the map is Map<string, Promise<T>>, and Awaited helps when T has to come from an existing loader.`,
        `With a generic wrapper around a loader you can preserve the parameters and the result at once.`
      ],
      analogy: `When two colleagues ask for the same archive folder, the archivist goes down once. The second one gets told "already on its way" and waits for the same trip.`,
      wrongCode: `async function fetchRate(currency: string) {
  return { currency, rate: 1.1 };
}

const rates = new Map<string, Awaited<ReturnType<typeof fetchRate>>>();
rates.set("USD", fetchRate("USD"));`,
      compilerError: `index.ts(6,18): error TS2345: Argument of type 'Promise<{ currency: string; rate: number; }>' is not assignable to parameter of type '{ currency: string; rate: number; }'.
  Type 'Promise<{ currency: string; rate: number; }>' is missing the following properties from type '{ currency: string; rate: number; }': currency, rate`,
      code: `let trips = 0;

async function fetchRate(currency: string) {
  trips += 1;
  return { currency, rate: currency === "USD" ? 1.1 : 0.9 };
}

function shareRequests<T>(load: (key: string) => Promise<T>): (key: string) => Promise<T> {
  const running = new Map<string, Promise<T>>();
  return (key) => {
    let request = running.get(key);
    if (request === undefined) {
      request = load(key);
      running.set(key, request);
      request.catch(() => running.delete(key));
    }
    return request;
  };
}

const rate = shareRequests(fetchRate);
const [a, b, c] = await Promise.all([rate("USD"), rate("USD"), rate("GBP")]);
console.log(a.rate, b === a, c.rate, \`trips: \${trips}\`);`,
      compilerResult: `No errors.`,
      output: `1.1 true 0.9 trips: 2`,
      note: `The catch line removes failed requests from the map. Without it one network hiccup would be remembered for as long as the program runs.`
    }
  ]
};
