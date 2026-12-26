import { TypeScriptMiniProject } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptMiniProject = {
  title: `Typing a legacy ticket script`,
  description: [
    `A museum has a JavaScript file from years ago. It creates a global function museumTickets with properties and a class for group visits. You are not allowed to change it. The project gives it types and puts one module in front of it.`,
    `The declarations live in a .d.ts file with global names. The module tickets.ts is the only one that touches them. It checks with typeof whether the script has run, converts cents into a readable price, and returns a message when something is missing. index.ts gets its quotes from that module, and its only contact with the legacy code is the line that loads it.`,
    `After running it, make the description wrong on purpose. Declare museumTickets as returning a string and see that the compiler now reports the calculations in tickets.ts, although the script is unchanged. That is the power and the danger of a declaration in one experiment.`
  ],
  code: `// file: legacy/museum.js
globalThis.museumTickets = Object.assign(
  function (kind) {
    const prices = { adult: 1700, child: 600 };
    return prices[kind];
  },
  { edition: "2016-b", discounts: { groupFrom: 10, percent: 15 } },
);
globalThis.GroupVisit = class {
  constructor(size) {
    this.size = size;
    this.guides = Math.ceil(size / 20);
  }
  total(centsEach) {
    return this.size * centsEach;
  }
};
// file: legacy/museum.d.ts
declare function museumTickets(kind: museumTickets.Kind): number;
declare namespace museumTickets {
  type Kind = "adult" | "child";
  const edition: string;
  const discounts: { readonly groupFrom: number; readonly percent: number };
}
declare class GroupVisit {
  constructor(size: number);
  readonly size: number;
  readonly guides: number;
  total(centsEach: number): number;
}
// file: tickets.ts
export type TicketKind = museumTickets.Kind;

const scriptReady = (): boolean =>
  typeof museumTickets === "function" && typeof GroupVisit === "function";

const toEuros = (cents: number): string => (cents / 100).toFixed(2);

export function quote(kind: TicketKind, people: number): string {
  if (!scriptReady()) return "ticket office offline";
  const single = museumTickets(kind);
  const { groupFrom, percent } = museumTickets.discounts;
  if (people < groupFrom) return \`\${people} x \${kind}: \${toEuros(single * people)}\`;

  const visit = new GroupVisit(people);
  const reduced = visit.total(single) * (1 - percent / 100);
  return \`group of \${visit.size}: \${toEuros(reduced)}, guides: \${visit.guides}\`;
}
// file: load-legacy.ts
import "./legacy/museum.js";
// file: index.ts
import { quote, type TicketKind } from "./tickets.js";

console.log(quote("adult", 2));
await import("./load-legacy.js");

const requests: Array<[TicketKind, number]> = [
  ["adult", 2],
  ["child", 3],
  ["adult", 24],
];
for (const [kind, people] of requests) {
  console.log(quote(kind, people));
}`,
  compilerResult: `No errors.`,
  output: `ticket office offline
2 x adult: 34.00
3 x child: 18.00
group of 24: 346.80, guides: 2`
};
