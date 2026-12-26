import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `4. Awaited in Promise.all and its relatives`,
  level: `intermediate`,
  paragraphs: [
    `The combinators are where Awaited earns its keep in the standard library. The declared result of Promise.all maps over the tuple you pass in and applies Awaited to each position. Give it a promise of a string, a plain number and a promise of a boolean, and you get a promise of [string, number, boolean].`,
    `This is why destructuring the result works so well: each variable has its own precise type, in the order of the input. It also explains why non-promises are allowed in the list.`,
    `race and any return whichever settles or succeeds first, so you get a union of the awaited members. allSettled never rejects and wraps each result in an object with a status, which you must check before the value is accessible.`
  ],
  analogy: `Three friends go for bread, cheese and the newspaper. Waiting for all of them, you know who brings what. Waiting for the first one back, you only know it will be one of the three.`,
  wrongCode: `const wifi = Promise.resolve("guest-net");
const floors = Promise.resolve(4);

const [name, count] = await Promise.all([wifi, floors]);
console.log(name.toUpperCase(), count.toUpperCase());`,
  compilerError: `index.ts(5,39): error TS2339: Property 'toUpperCase' does not exist on type 'number'.`,
  code: `const wifi = Promise.resolve("guest-net");
const floors = Promise.resolve(4);
const lift = true;

const [name, count, hasLift] = await Promise.all([wifi, floors, lift]);
console.log(name.toUpperCase(), count + 1, hasLift);

const firstBack = await Promise.race([floors, wifi]);
console.log(typeof firstBack === "number" ? \`floors: \${firstBack}\` : \`wifi: \${firstBack}\`);`,
  compilerResult: `No errors. name is string, count is number and hasLift is boolean. firstBack is string | number.`,
  output: `GUEST-NET 5 true
floors: 4`,
  note: `Start independent requests before you await them. Two awaits in a row run one after the other, and Promise.all lets them overlap.`,
  mistakes: [
    `Passing an array variable built earlier and expecting a tuple. const list = [wifi, floors] has a union as its element type, so the positions are lost.`,
    `Using Promise.all when one failure should not hide the other results. It rejects with the first failure.`
  ],
  edgeCases: [
    `Type names do not promise order in time. Promise.all keeps the positions of the input, whatever finishes first.`
  ],
  subsections: [
    {
      heading: `4.1 Naming the result of a combined load`,
      level: `intermediate`,
      paragraphs: [
        `A page loader that fetches several things in one go returns an object put together from those results. Rather than declare that object a second time, derive it. Components or templates can then take PageData as a parameter, and adding a fourth request extends the type automatically.`
      ],
      analogy: `The breakfast tray is defined by what the kitchen puts on it. If the kitchen adds juice, the word tray includes juice from then on, without a memo.`,
      wrongCode: `async function loadPage(slug: string) {
  const [heading, likes] = await Promise.all([Promise.resolve(slug), Promise.resolve(31)]);
  return { heading, likes };
}

type PageData = Awaited<ReturnType<typeof loadPage>>;
const preview: PageData = { heading: "Draft" };`,
      compilerError: `index.ts(7,7): error TS2741: Property 'likes' is missing in type '{ heading: string; }' but required in type '{ heading: string; likes: number; }'.`,
      code: `const fetchHeading = async (slug: string) => slug.replaceAll("-", " ");
const fetchLikes = async (slug: string) => slug.length * 3;
const fetchTags = async () => ["travel", "slow"];

async function loadPage(slug: string) {
  const [heading, likes, tags] = await Promise.all([fetchHeading(slug), fetchLikes(slug), fetchTags()]);
  return { heading, likes, tags };
}

type PageData = Awaited<ReturnType<typeof loadPage>>;

function render(page: PageData): string {
  return \`\${page.heading} | \${page.likes} likes | #\${page.tags.join(" #")}\`;
}

console.log(render(await loadPage("night-train")));`,
      compilerResult: `No errors.`,
      output: `night train | 33 likes | #travel #slow`,
      note: `Build the object from destructured names and not from result[0] and result[1]. Inserting a request in the middle then cannot shift anything.`
    },
    {
      heading: `4.2 allSettled and its status objects`,
      level: `intermediate`,
      paragraphs: [
        `Promise.allSettled gives you PromiseSettledResult<Awaited<T>> for each input. That is a union of two shapes, one with status "fulfilled" and a value, one with status "rejected" and a reason. TypeScript will not let you touch value before you have looked at status.`,
        `The reason is typed any, because JavaScript can reject with anything at all. Treat it as unknown and check it.`
      ],
      analogy: `After an exam you get an envelope either way. Inside there is a certificate or an explanation, and you look which one before you frame it.`,
      wrongCode: `const results = await Promise.allSettled([Promise.resolve(3), Promise.reject(new Error("offline"))]);

for (const result of results) {
  console.log(result.value);
}`,
      compilerError: `index.ts(4,22): error TS2339: Property 'value' does not exist on type 'PromiseRejectedResult | PromiseFulfilledResult<number> | PromiseFulfilledResult<never>'.
  Property 'value' does not exist on type 'PromiseRejectedResult'.`,
      code: `async function ping(host: string): Promise<number> {
  if (host.startsWith("old")) throw new Error(\`\${host} is offline\`);
  return host.length;
}

const results = await Promise.allSettled(["mail", "old-files", "web"].map(ping));

const delays: number[] = [];
const problems: string[] = [];
for (const result of results) {
  if (result.status === "fulfilled") {
    delays.push(result.value);
  } else {
    const reason: unknown = result.reason;
    problems.push(reason instanceof Error ? reason.message : "unknown reason");
  }
}
console.log(delays, problems);`,
      compilerResult: `No errors.`,
      output: `[ 4, 3 ] [ 'old-files is offline' ]`,
      note: `Filtering with results.filter((r) => r.status === "fulfilled") does not narrow the array in this compiler version. Use a loop as shown, or give the callback a type predicate.`
    }
  ]
};
