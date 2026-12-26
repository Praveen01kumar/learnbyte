import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `4. Modelling a state machine`,
  level: `intermediate`,
  paragraphs: [
    `Things that change over time go through states: an order is placed, paid, sent. Each state knows something that the others do not. A sent order has a tracking number, a placed one does not. A discriminated union holds one variant per state, with exactly the data that exists at that moment.`,
    `Start with a list of states in plain language and ask of each: what do I know now? The answers are the properties. If you catch yourself writing "optional" or "null until", then the property probably belongs to a later state only.`,
    `The benefit shows up at the place of use. If the state is "sent", tracking is there. No exclamation mark, no check, no apology in a comment.`
  ],
  analogy: `A letter lies on the desk, in the letter box, or in the recipient's hand. Asking for the time of delivery makes sense in only one of these situations, and for the others the question itself is wrong.`,
  diagram: `draft --submit--> submitted --approve--> approved --pay--> paid
                      |
                      +------reject----> rejected --edit--> draft`,
  wrongCode: `type Claim =
  | { state: "submitted"; euro: number }
  | { state: "approved"; euro: number; approvedBy: string }
  | { state: "rejected"; euro: number; reason: string };

const claim: Claim = { state: "submitted", euro: 48, approvedBy: "Lund" };`,
  compilerError: `index.ts(6,54): error TS2322: Type '{ state: "submitted"; euro: number; approvedBy: string; }' is not assignable to type 'Claim'.
  Object literal may only specify known properties, and 'approvedBy' does not exist in type '{ state: "submitted"; euro: number; }'.`,
  code: `type Claim =
  | { state: "draft"; euro: number }
  | { state: "submitted"; euro: number; submittedOn: string }
  | { state: "approved"; euro: number; approvedBy: string }
  | { state: "rejected"; euro: number; reason: string };

function headline(claim: Claim): string {
  switch (claim.state) {
    case "draft":
      return \`\${claim.euro} euro, not sent yet\`;
    case "submitted":
      return \`\${claim.euro} euro, waiting since \${claim.submittedOn}\`;
    case "approved":
      return \`\${claim.euro} euro, approved by \${claim.approvedBy}\`;
    case "rejected":
      return \`\${claim.euro} euro, rejected: \${claim.reason}\`;
  }
}

console.log(headline({ state: "submitted", euro: 48, submittedOn: "3 March" }));
console.log(headline({ state: "rejected", euro: 310, reason: "no receipt" }));`,
  compilerResult: `No errors.`,
  output: `48 euro, waiting since 3 March
310 euro, rejected: no receipt`,
  note: `Properties that all the states share, like euro here, can move into a base type that you intersect with the union.`,
  mistakes: [
    `Adding isApproved: boolean beside state: "approved". Two sources for one fact will disagree one day.`,
    `Collecting all the properties of all states in one interface and making them optional.`
  ],
  edgeCases: [
    `You can go too far. Ten states with one property each are harder to follow than three states with a sub-status.`
  ],
  subsections: [
    {
      heading: `4.1 Transitions as functions`,
      level: `intermediate`,
      paragraphs: [
        `A function that changes the state should accept only the states from which the change is allowed. Its parameter is a single variant, or a union of a few, and its return type is the target variant. An invalid transition is then a type error at the call.`,
        `In the program you usually hold the whole union. The caller therefore checks the state once, and the check provides the proof that the function asks for.`
      ],
      analogy: `You can only get off a train that has stopped. The door knows that: while the train is moving, the button does nothing.`,
      wrongCode: `type Draft = { state: "draft"; euro: number };
type Submitted = { state: "submitted"; euro: number };
type Approved = { state: "approved"; euro: number; approvedBy: string };

function approve(claim: Submitted, approvedBy: string): Approved {
  return { state: "approved", euro: claim.euro, approvedBy };
}

const fresh: Draft = { state: "draft", euro: 75 };
approve(fresh, "Lund");`,
      compilerError: `index.ts(10,9): error TS2345: Argument of type 'Draft' is not assignable to parameter of type 'Submitted'.
  Types of property 'state' are incompatible.
    Type '"draft"' is not assignable to type '"submitted"'.`,
      code: `type Draft = { state: "draft"; euro: number };
type Submitted = { state: "submitted"; euro: number };
type Approved = { state: "approved"; euro: number; approvedBy: string };
type Claim = Draft | Submitted | Approved;

const submit = (claim: Draft): Submitted => ({ ...claim, state: "submitted" });
const approve = (claim: Submitted, approvedBy: string): Approved => ({ ...claim, state: "approved", approvedBy });

function handleClick(claim: Claim): Claim {
  if (claim.state === "draft") return submit(claim);
  if (claim.state === "submitted") return approve(claim, "Lund");
  return claim;
}

let claim: Claim = { state: "draft", euro: 75 };
for (let click = 0; click < 3; click++) {
  claim = handleClick(claim);
  console.log(claim.state);
}`,
      compilerResult: `No errors.`,
      output: `submitted
approved
approved`,
      note: `Return new objects and do not change the tag of an existing one. claim.state = "approved" would be a value without approvedBy.`
    },
    {
      heading: `4.2 A reducer with states and events`,
      level: `advanced`,
      paragraphs: [
        `In larger flows two unions meet: the current state and the event that has just happened. A reducer takes both and returns the next state. All the rules are then in one function without side effects, and you can test it with a few lines.`,
        `Switch on the state first and check the event inside, or the other way round. Events that make no sense in the current state return the state unchanged. Write that down deliberately, so the reader sees that it was considered.`
      ],
      analogy: `In a board game the same card has different effects, depending on the field you are on. The rule book has a page for each field and lists the cards that count there.`,
      wrongCode: `type State = { at: "locked" } | { at: "open"; openedBy: string };
type Event = { type: "code"; person: string } | { type: "close" };

function next(state: State, event: Event): State {
  if (state.at === "locked" && event.type === "code") {
    return { at: "open" };
  }
  return state;
}`,
      compilerError: `index.ts(6,5): error TS2322: Type '{ at: "open"; }' is not assignable to type 'State'.
  Property 'openedBy' is missing in type '{ at: "open"; }' but required in type '{ at: "open"; openedBy: string; }'.`,
      code: `type State =
  | { at: "locked"; failures: number }
  | { at: "open"; openedBy: string }
  | { at: "blocked" };
type Event = { type: "code"; person: string; correct: boolean } | { type: "close" };

function next(state: State, event: Event): State {
  switch (state.at) {
    case "locked": {
      if (event.type !== "code") return state;
      if (event.correct) return { at: "open", openedBy: event.person };
      return state.failures === 2 ? { at: "blocked" } : { at: "locked", failures: state.failures + 1 };
    }
    case "open":
      return event.type === "close" ? { at: "locked", failures: 0 } : state;
    case "blocked":
      return state;
  }
}

const wrong: Event = { type: "code", person: "guest", correct: false };
const right: Event = { type: "code", person: "Marit", correct: true };
const start: State = { at: "locked", failures: 0 };

console.log([right].reduce(next, start));
console.log([wrong, right, { type: "close" } as const].reduce(next, start));
console.log([wrong, wrong, wrong, right].reduce(next, start));`,
      compilerResult: `No errors.`,
      output: `{ at: 'open', openedBy: 'Marit' }
{ at: 'locked', failures: 0 }
{ at: 'blocked' }`,
      note: `The return type State does the work here. It rejects the open state without openedBy in the wrong version.`
    }
  ]
};
