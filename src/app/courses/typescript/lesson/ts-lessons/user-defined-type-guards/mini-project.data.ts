import { TypeScriptMiniProject } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptMiniProject = {
  title: `A guard toolkit for a seed exchange`,
  description: [
    `Members of a seed exchange upload their offers as JSON. You will combine the pieces of this lesson: primitive guards, combinators for lists, optional values and objects, a type derived from the guard, and an assertion function for the place where the program cannot go on without data.`,
    `The guard isOffer is the only description of the format. Add a property to it, for example a harvest year, and the type Offer changes with it. Then feed the function an offer in which the new property is missing and see it end up in the rejected count.`
  ],
  code: `type Guard<T> = (value: unknown) => value is T;
type Shape = Record<string, Guard<unknown>>;
type FromShape<S extends Shape> = { [K in keyof S]: S[K] extends Guard<infer T> ? T : never };
type Guarded<G> = G extends Guard<infer T> ? T : never;

const isText: Guard<string> = (value): value is string => typeof value === "string" && value !== "";
const isAmount: Guard<number> = (value): value is number => Number.isInteger(value) && Number(value) > 0;

function oneOf<const Options extends readonly string[]>(options: Options): Guard<Options[number]> {
  return (value): value is Options[number] => options.some((option) => option === value);
}

function listOf<T>(guard: Guard<T>): Guard<T[]> {
  return (value): value is T[] => Array.isArray(value) && value.every(guard);
}

function maybe<T>(guard: Guard<T>): Guard<T | undefined> {
  return (value): value is T | undefined => value === undefined || guard(value);
}

function objectOf<S extends Shape>(shape: S): Guard<FromShape<S>> {
  return (value): value is FromShape<S> => {
    if (typeof value !== "object" || value === null) return false;
    const record = value as Record<string, unknown>;
    return Object.entries(shape).every(([key, guard]) => guard(record[key]));
  };
}

function assertList(value: unknown, source: string): asserts value is unknown[] {
  if (!Array.isArray(value)) {
    throw new Error(\`\${source} does not contain a list\`);
  }
}

const isOffer = objectOf({
  plant: isText,
  packets: isAmount,
  light: oneOf(["sun", "shade"]),
  wants: listOf(isText),
  note: maybe(isText),
});
type Offer = Guarded<typeof isOffer>;

function describeOffer(offer: Offer): string {
  const wishes = offer.wants.length > 0 ? offer.wants.join(" or ") : "anything";
  return \`\${offer.packets} x \${offer.plant} (\${offer.light}) for \${wishes}\${offer.note ? ", " + offer.note : ""}\`;
}

function importOffers(source: string, json: string): void {
  const data: unknown = JSON.parse(json);
  assertList(data, source);
  const offers = data.filter(isOffer);
  offers.forEach((offer) => console.log(describeOffer(offer)));
  console.log(\`\${source}: \${offers.length} accepted, \${data.length - offers.length} rejected\`);
}

importOffers(
  "april.json",
  \`[{"plant":"chard","packets":3,"light":"sun","wants":["dill","leek"]},
    {"plant":"fern","packets":1,"light":"shade","wants":[],"note":"needs rain water"},
    {"plant":"basil","packets":2,"light":"window","wants":[]},
    {"plant":"kale","packets":0,"light":"sun","wants":[]}]\`
);
try {
  importOffers("may.json", '{"plant":"chard"}');
} catch (error) {
  console.log(error instanceof Error ? error.message : error);
}`,
  compilerResult: `No errors.`,
  output: `3 x chard (sun) for dill or leek
1 x fern (shade) for anything, needs rain water
april.json: 2 accepted, 2 rejected
may.json does not contain a list`
};
