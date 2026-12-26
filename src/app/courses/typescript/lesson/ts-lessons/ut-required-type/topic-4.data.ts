import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `4. Validation that earns the complete type`,
  level: `intermediate`,
  paragraphs: [
    `Defaults are one way to fill gaps. The other is to refuse values that have them. A function that checks for the missing parts and then vouches for the result can have Required in its signature, as a type predicate or as an assertion.`,
    `With draft is Required<Draft> as the return type, the caller gets a narrowed value inside the if. The runtime test and the type now travel together, and nobody needs an exclamation mark.`,
    `The compiler does not look inside a predicate to see whether you tested everything. It believes the signature. If the type gains a property and the check is not extended, the promise becomes false in silence, so write the check in a way that notices.`
  ],
  analogy: `A stamp saying "complete" is worth exactly as much as the person holding it. If she stamps after checking two of three pages, everybody after her is misled by the ink.`,
  wrongCode: `interface ClaimDraft {
  policy?: string;
  amount?: number;
}

function pay(claim: Required<ClaimDraft>): string {
  return \`\${claim.amount.toFixed(2)} on \${claim.policy}\`;
}

const incoming: ClaimDraft = { policy: "H-31" };
pay(incoming);`,
  compilerError: `index.ts(11,5): error TS2345: Argument of type 'ClaimDraft' is not assignable to parameter of type 'Required<ClaimDraft>'.
  Types of property 'policy' are incompatible.
    Type 'string | undefined' is not assignable to type 'string'.
      Type 'undefined' is not assignable to type 'string'.`,
  code: `interface ClaimDraft {
  policy?: string;
  amount?: number;
}

function isComplete(draft: ClaimDraft): draft is Required<ClaimDraft> {
  return draft.policy !== undefined && draft.amount !== undefined;
}

function pay(claim: Required<ClaimDraft>): string {
  return \`\${claim.amount.toFixed(2)} on \${claim.policy}\`;
}

const inbox: ClaimDraft[] = [{ policy: "H-31" }, { policy: "H-32", amount: 180 }];
for (const claim of inbox) {
  console.log(isComplete(claim) ? pay(claim) : \`returned: \${JSON.stringify(claim)}\`);
}
console.log(inbox.filter(isComplete).length);`,
  compilerResult: `No errors.`,
  output: `returned: {"policy":"H-31"}
180.00 on H-32
1`,
  note: `The predicate also works as a callback for filter. inbox.filter(isComplete) is typed as an array of complete claims.`,
  mistakes: [
    `Writing pay(claim as Required<ClaimDraft>) because "the form checks it". The next caller may not come from that form.`,
    `Extending the interface without extending the predicate. The compiler has no way of telling you.`
  ],
  edgeCases: [
    `Truthiness is a poor test for completeness. An amount of 0 and an empty comment are present, and a check such as if (draft.amount) rejects them.`
  ],
  subsections: [
    {
      heading: `4.1 A check that lists every field`,
      level: `intermediate`,
      paragraphs: [
        `To stop a predicate from going stale, drive it from a list of fields that the compiler verifies. An object with one entry per property does the trick: give it the type Record<keyof Draft, true>, and a newly added property makes it incomplete.`,
        `The check then loops over the names. It never has to be edited, only the table does, and the compiler tells you when.`
      ],
      analogy: `The flight crew does not walk through the cabin from memory. They hold a printed list, and when a new item of equipment is installed, the list is reprinted.`,
      wrongCode: `interface VisaDraft {
  name?: string;
  country?: string;
  arrival?: string;
}

const visaFields: Record<keyof VisaDraft, true> = { name: true, country: true };`,
      compilerError: `index.ts(7,7): error TS2741: Property 'arrival' is missing in type '{ name: true; country: true; }' but required in type 'Record<keyof VisaDraft, true>'.`,
      code: `interface VisaDraft {
  name?: string;
  country?: string;
  arrival?: string;
}

const visaFields: Record<keyof VisaDraft, true> = { name: true, country: true, arrival: true };

function missing(draft: VisaDraft): string[] {
  const names = Object.keys(visaFields) as (keyof VisaDraft)[];
  return names.filter((name) => draft[name] === undefined);
}

function isReady(draft: VisaDraft): draft is Required<VisaDraft> {
  return missing(draft).length === 0;
}

const draft: VisaDraft = { name: "Ana Reis", country: "PT" };
console.log(isReady(draft), missing(draft));`,
      compilerResult: `No errors.`,
      output: `false [ 'arrival' ]`,
      note: `The assertion after Object.keys is safe here because the table is a private constant with exactly those keys. On an object from outside it would be a guess.`
    },
    {
      heading: `4.2 Throwing instead of branching`,
      level: `advanced`,
      paragraphs: [
        `At the start of a program or a request handler you often want to stop on bad input. An assertion function expresses that. Its return type is asserts value is Required<T>, it throws when something is missing, and after the call the variable has the complete type for the rest of the scope.`,
        `Environment variables are a good fit. Everything there is optional by nature, and a service that starts without its port should say so in the first second.`
      ],
      analogy: `A ferry does not leave and then find out that the engine is missing. The check happens at the quay, and either the ship is fit to sail or it stays.`,
      wrongCode: `interface ServiceEnv {
  PORT?: string;
  REGION?: string;
}

function start(env: ServiceEnv): string {
  return env.REGION.toUpperCase() + ":" + Number(env.PORT);
}`,
      compilerError: `index.ts(7,10): error TS18048: 'env.REGION' is possibly 'undefined'.`,
      code: `interface ServiceEnv {
  PORT?: string;
  REGION?: string;
}

function assertEnv(env: ServiceEnv): asserts env is Required<ServiceEnv> {
  if (env.PORT === undefined) throw new Error("PORT is not set");
  if (env.REGION === undefined) throw new Error("REGION is not set");
}

function start(env: ServiceEnv): string {
  assertEnv(env);
  return \`\${env.REGION.toUpperCase()}:\${Number(env.PORT)}\`;
}

console.log(start({ PORT: "8080", REGION: "eu" }));
try {
  start({ PORT: "8080" });
} catch (error) {
  console.log(error instanceof Error ? error.message : "failed");
}`,
      compilerResult: `No errors.`,
      output: `EU:8080
REGION is not set`,
      note: `Present is not the same as valid. PORT may still be "banana", so parse and check the number as a second step.`
    }
  ]
};
