import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `6. Designs that need fewer checks`,
  level: `advanced`,
  paragraphs: [
    `If a codebase is full of null checks, the individual checks are rarely the problem. The types are too loose. Absence was let in at the edge and travels through ten functions, each of which has to ask the same question again.`,
    `Push the question outward. Resolve it once, near the place where the data comes in, and pass on a type that has no undefined in it. A function that needs a customer should take a Customer. Accepting Customer | undefined and returning undefined in that case looks helpful, and forces the next function to do the same.`,
    `Empty values are another way out. A function returning a list should return an empty list when there is nothing, since callers can loop over it without asking. Save undefined for results where "none" is really different from "empty".`
  ],
  analogy: `A kitchen checks the delivery at the back door. If the cooks had to test every tomato again at each station, dinner would be at midnight.`,
  wrongCode: `interface Invoice {
  total: number;
}

function withTax(invoice: Invoice | undefined): number | undefined {
  return invoice && invoice.total * 1.2;
}

function print(invoice: Invoice | undefined): string {
  return withTax(invoice).toFixed(2);
}`,
  compilerError: `index.ts(10,10): error TS2532: Object is possibly 'undefined'.`,
  code: `interface Invoice {
  total: number;
}

function withTax(invoice: Invoice): number {
  return invoice.total * 1.2;
}

function print(invoice: Invoice): string {
  return \`to pay: \${withTax(invoice).toFixed(2)}\`;
}

const inbox = new Map<string, Invoice>([["A-7", { total: 50 }]]);

for (const id of ["A-7", "A-8"]) {
  const invoice = inbox.get(id);
  console.log(invoice === undefined ? \`\${id}: not found\` : print(invoice));
}`,
  compilerResult: `No errors.`,
  output: `to pay: 60.00
A-8: not found`,
  note: `Only the loop asks the question. The two functions below it became shorter and can be tested without a single undefined.`,
  mistakes: [
    `Returning undefined for errors, for empty results and for "not loaded yet" in the same function. Callers cannot tell them apart.`,
    `Making class fields optional because they are set in a later init call. A static factory that returns a complete object is easier on everyone.`
  ],
  edgeCases: [
    `None of this costs anything at runtime. The types are erased, and the checks you keep are the ones the program needed anyway.`
  ],
  subsections: [
    {
      heading: `6.1 Raw input type, clean inner type`,
      level: `intermediate`,
      paragraphs: [
        `Give the untidy version its own type. A form or an API response gets an interface with the optional and nullable fields it really has. One function turns it into the version the rest of the program uses, filling defaults and rejecting what cannot be repaired.`,
        `Two types feel like duplication for about a day. After that you notice that only one function in the project knows about the mess.`
      ],
      analogy: `Recipes assume washed vegetables. Somebody washes them, once, at the sink, and the recipe never mentions soil.`,
      wrongCode: `interface RawEvent {
  title?: string | null;
  seats?: number | null;
}

interface EventPlan {
  title: string;
  seats: number;
}

const raw: RawEvent = { title: "Jazz night" };
const plan: EventPlan = raw;`,
      compilerError: `index.ts(12,7): error TS2322: Type 'RawEvent' is not assignable to type 'EventPlan'.
  Types of property 'title' are incompatible.
    Type 'string | null | undefined' is not assignable to type 'string'.
      Type 'undefined' is not assignable to type 'string'.`,
      code: `interface RawEvent {
  title?: string | null;
  seats?: number | null;
}

interface EventPlan {
  title: string;
  seats: number;
}

function toPlan(raw: RawEvent): EventPlan | undefined {
  const title = raw.title?.trim();
  if (!title) {
    return undefined;
  }
  return { title, seats: raw.seats ?? 40 };
}

const inputs: RawEvent[] = [{ title: " Jazz night " }, { title: null, seats: 5 }, { title: "Quiz", seats: 0 }];
for (const input of inputs) {
  const plan = toPlan(input);
  console.log(plan ? \`\${plan.title}, \${plan.seats} seats\` : "skipped: no title");
}`,
      compilerResult: `No errors.`,
      output: `Jazz night, 40 seats
skipped: no title
Quiz, 0 seats`,
      note: `The truthiness test on title is intended here. An empty title is as useless as a missing one.`
    },
    {
      heading: `6.2 States instead of nullable fields`,
      level: `advanced`,
      paragraphs: [
        `Consider a screen with data, an error and a loading flag. With three nullable fields you have eight combinations, and perhaps three of them make sense. Every render function has to guess about the other five.`,
        `Name the states instead. In each state the fields that exist are simply there, without question marks, and the check you write is about the state and not about null.`
      ],
      analogy: `A traffic light with three separate bulbs could in theory show all of them at once. Drivers prefer a device that is in one state at a time.`,
      wrongCode: `interface Search {
  loading: boolean;
  results?: string[];
  failure?: string;
}

function view(search: Search): string {
  if (search.loading) return "searching";
  if (search.failure) return search.failure;
  return \`\${search.results.length} results\`;
}`,
      compilerError: `index.ts(10,13): error TS18048: 'search.results' is possibly 'undefined'.`,
      code: `type Search =
  | { step: "loading" }
  | { step: "failed"; reason: string }
  | { step: "done"; results: string[] };

function view(search: Search): string {
  switch (search.step) {
    case "loading":
      return "searching";
    case "failed":
      return \`failed: \${search.reason}\`;
    case "done":
      return \`\${search.results.length} results\`;
  }
}

console.log(view({ step: "loading" }));
console.log(view({ step: "failed", reason: "offline" }));
console.log(view({ step: "done", results: [] }));`,
      compilerResult: `No errors.`,
      output: `searching
failed: offline
0 results`,
      note: `The wrong version is a good candidate for ! at first sight. The union shows that the honest answer was a better model.`
    }
  ]
};
