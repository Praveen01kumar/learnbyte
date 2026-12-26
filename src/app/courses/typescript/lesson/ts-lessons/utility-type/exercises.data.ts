import { TypeScriptExercise } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptExercise[] = [
  {
    title: `Derive three views of a recipe`,
    task: `Start from a Recipe with id, title, minutes and an optional source. Derive a type for creating one (no id), a type for editing one (no id, all optional) and a type for a list entry (title and minutes, readonly). Print one value of each.`,
    hint: `Two of the three need Omit first. The third is a Pick inside another utility.`,
    solution: `interface Recipe {
  id: number;
  title: string;
  minutes: number;
  source?: string;
}

type RecipeInput = Omit<Recipe, "id">;
type RecipeEdit = Partial<RecipeInput>;
type RecipeEntry = Readonly<Pick<Recipe, "title" | "minutes">>;

const input: RecipeInput = { title: "Lentil soup", minutes: 35 };
const edit: RecipeEdit = { minutes: 40 };
const entry: RecipeEntry = { title: input.title, minutes: edit.minutes ?? input.minutes };
console.log(input, edit, entry);`,
    expectedOutput: `{ title: 'Lentil soup', minutes: 35 } { minutes: 40 } { title: 'Lentil soup', minutes: 40 }`
  },
  {
    title: `A price table without gaps`,
    task: `Given the sizes small, medium and large and the promotion-only size sample, create a price table in cents that covers every size except sample. Write priceOf(size) that returns the price as text and does not accept sample.`,
    hint: `Take the member out of the union first and use the result twice, as key type and as parameter type.`,
    solution: `type Size = "sample" | "small" | "medium" | "large";
type SellableSize = Exclude<Size, "sample">;

const cents: Record<SellableSize, number> = { small: 250, medium: 320, large: 390 };

function priceOf(size: SellableSize): string {
  return (cents[size] / 100).toFixed(2);
}

console.log(priceOf("small"), priceOf("large"));`,
    expectedOutput: `2.50 3.90`
  },
  {
    title: `Wrap an async loader`,
    task: `You get an async function loadStation(code) that returns an object. Without writing the object's shape by hand, declare its type and write describe(station). Also write loadAll that takes a list of argument tuples for loadStation and returns the loaded stations.`,
    hint: `Parameters gives you the tuple, Awaited around ReturnType gives you the object.`,
    solution: `async function loadStation(code: string, platforms: number) {
  return { code, platforms, open: platforms > 0 };
}

type Station = Awaited<ReturnType<typeof loadStation>>;
type StationArgs = Parameters<typeof loadStation>;

function describe(station: Station): string {
  return \`\${station.code}: \${station.open ? station.platforms + " platforms" : "closed"}\`;
}

function loadAll(requests: StationArgs[]): Promise<Station[]> {
  return Promise.all(requests.map((args) => loadStation(...args)));
}

const stations = await loadAll([["KGX", 11], ["OLD", 0]]);
stations.forEach((station) => console.log(describe(station)));`,
    expectedOutput: `KGX: 11 platforms
OLD: closed`
  },
  {
    title: `Remove a field from every member`,
    task: `Define a union of two notification types that both have an internal traceId. Create a type without traceId that keeps the other fields of each member, and a function that prints both kinds.`,
    hint: `Plain Omit collapses the union. Use a conditional type so that each member is handled on its own.`,
    solution: `type Notice =
  | { channel: "sms"; traceId: string; phone: string }
  | { channel: "mail"; traceId: string; subject: string };

type Untraced<T> = T extends unknown ? Omit<T, "traceId"> : never;

function show(notice: Untraced<Notice>): string {
  return notice.channel === "sms" ? \`sms to \${notice.phone}\` : \`mail "\${notice.subject}"\`;
}

console.log(show({ channel: "sms", phone: "555-0142" }));
console.log(show({ channel: "mail", subject: "Your order" }));`,
    expectedOutput: `sms to 555-0142
mail "Your order"`
  }
];
