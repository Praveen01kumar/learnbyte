import { TypeScriptExercise } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptExercise[] = [
  {
    title: `Price of a ticket`,
    task: `Define a union Ticket with the kinds "single" (price), "group" (price per person and number of people) and "free" (reason). Write cost(ticket) that returns the amount and print one of each kind.`,
    hint: `Use a switch on kind. For the free ticket the amount is 0.`,
    solution: `type Ticket =
  | { kind: "single"; price: number }
  | { kind: "group"; perPerson: number; people: number }
  | { kind: "free"; reason: string };

function cost(ticket: Ticket): number {
  switch (ticket.kind) {
    case "single":
      return ticket.price;
    case "group":
      return ticket.perPerson * ticket.people;
    case "free":
      return 0;
  }
}

console.log(cost({ kind: "single", price: 12 }));
console.log(cost({ kind: "group", perPerson: 9, people: 6 }));
console.log(cost({ kind: "free", reason: "birthday" }));`,
    expectedOutput: `12
54
0`
  },
  {
    title: `Replace the boolean soup`,
    task: `A component has the type { loading: boolean; items?: string[]; error?: string }. Design a discriminated union for the states idle, loading, ready and failed, and write view(state) that returns one line of text per state. An empty list should have its own text.`,
    hint: `The empty list is not a separate state here. Check the length inside "ready".`,
    solution: `type ListState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "ready"; items: string[] }
  | { status: "failed"; message: string };

function view(state: ListState): string {
  switch (state.status) {
    case "idle":
      return "Press search to start";
    case "loading":
      return "Searching";
    case "ready":
      return state.items.length === 0 ? "No matches" : state.items.join(", ");
    case "failed":
      return \`Problem: \${state.message}\`;
  }
}

console.log(view({ status: "loading" }));
console.log(view({ status: "ready", items: [] }));
console.log(view({ status: "ready", items: ["bell", "basket"] }));
console.log(view({ status: "failed", message: "offline" }));`,
    expectedOutput: `Searching
No matches
bell, basket
Problem: offline`
  },
  {
    title: `A lamp with three levels`,
    task: `Model a lamp with the states off, on (with level 1 to 3) and broken. The events are press and hit. Pressing switches on at level 1, raises the level, and after level 3 switches off. Hitting breaks it for good. Write the reducer and run a list of events through it.`,
    hint: `Use the literal type 1 | 2 | 3 for the level. A small conditional expression gives you the next one without an assertion.`,
    solution: `type Lamp = { is: "off" } | { is: "on"; level: 1 | 2 | 3 } | { is: "broken" };
type LampEvent = { type: "press" } | { type: "hit" };

function step(lamp: Lamp, event: LampEvent): Lamp {
  if (lamp.is === "broken" || event.type === "hit") {
    return { is: "broken" };
  }
  if (lamp.is === "off") {
    return { is: "on", level: 1 };
  }
  return lamp.level === 3 ? { is: "off" } : { is: "on", level: lamp.level === 1 ? 2 : 3 };
}

const press: LampEvent = { type: "press" };
const start: Lamp = { is: "off" };
console.log([press, press].reduce(step, start));
console.log([press, press, press, press].reduce(step, start));
console.log([press, { type: "hit" } as const, press].reduce(step, start));`,
    expectedOutput: `{ is: 'on', level: 2 }
{ is: 'off' }
{ is: 'broken' }`
  },
  {
    title: `Creators from a map`,
    task: `Start with interface Messages { greet: { name: string }; bill: { cents: number } }. Derive the union Message with the properties type and data, and write a generic function message(type, data) that accepts only matching pairs. Print the text for each message with a switch.`,
    hint: `Message<K> as a mapped type that is indexed with K. The creator returns { type, data }.`,
    solution: `interface Messages {
  greet: { name: string };
  bill: { cents: number };
}
type Message = { [K in keyof Messages]: { type: K; data: Messages[K] } }[keyof Messages];

function message<K extends keyof Messages>(type: K, data: Messages[K]): { type: K; data: Messages[K] } {
  return { type, data };
}

function toText({ type, data }: Message): string {
  switch (type) {
    case "greet":
      return \`Hello \${data.name}\`;
    case "bill":
      return \`Please pay \${(data.cents / 100).toFixed(2)}\`;
  }
}

console.log(toText(message("greet", { name: "Yara" })));
console.log(toText(message("bill", { cents: 1950 })));`,
    expectedOutput: `Hello Yara
Please pay 19.50`
  }
];
