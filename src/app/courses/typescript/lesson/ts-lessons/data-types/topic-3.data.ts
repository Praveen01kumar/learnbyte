import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `3. Types for a fixed list of values`,
  level: `beginner`,
  paragraphs: [
    `A good part of real data comes from a short list: order states, user roles, log levels, sizes. string accepts all of them, and a few million wrong values as well. TypeScript offers two better tools, a union of literals and an enum.`,
    `The union is the lighter one. It is written with the values themselves, it disappears at compile time, and data from JSON fits without conversion as soon as you have checked it. An enum adds a name for the group and for each member, and it creates a real object in your program.`,
    `New code tends to use unions. Enums are common in Angular and NestJs projects, and they are fine there. What matters is that a project picks one style and that nobody types the raw word in thirty places without a check.`
  ],
  analogy: `A traffic light has three colours. A system that lets you paint it "greenish" is not flexible, it is broken.`,
  wrongCode: `type SpiceLevel = "mild" | "medium" | "hot";

function order(dish: string, spice: SpiceLevel): string {
  return \`\${dish}, \${spice}\`;
}

order("Dal", "extra hot");`,
  compilerError: `index.ts(7,14): error TS2345: Argument of type '"extra hot"' is not assignable to parameter of type 'SpiceLevel'.`,
  code: `const spiceLevels = ["mild", "medium", "hot"] as const;
type SpiceLevel = (typeof spiceLevels)[number];

function order(dish: string, spice: SpiceLevel): string {
  const chillies = spiceLevels.indexOf(spice) + 1;
  return \`\${dish} \${"*".repeat(chillies)}\`;
}

console.log(order("Dal", "mild"));
console.log(order("Vindaloo", "hot"));
console.log("menu shows:", spiceLevels.join(" / "));`,
  compilerResult: `No errors.`,
  output: `Dal *
Vindaloo ***
menu shows: mild / medium / hot`,
  note: `Deriving the union from an array gives you both views from one source: a type for the compiler and a list you can loop over for a select box.`,
  mistakes: [
    `Mixing spellings such as "in-progress" and "in_progress" in different files. Define the union once and import it.`,
    `Creating a boolean for each state. isPaid, isShipped and isCancelled allow eight combinations, and most of them make no sense.`
  ],
  edgeCases: [
    `For numbers, a union such as 1 | 2 | 3 works just as well. TypeScript does not have a built-in type for a range like 1 to 100.`
  ],
  subsections: [
    {
      heading: `3.1 What an enum adds`,
      level: `intermediate`,
      paragraphs: [
        `An enum declares a named set of constants. Because it survives compilation, you can pass the enum object around and list its members. A string enum keeps the values readable in logs and databases, which numeric enums do not.`,
        `The price is a stricter boundary. A plain string with the right content is not accepted where a string enum is expected. You have to write the member's name. Some teams like that discipline, others find it tiresome with JSON data.`
      ],
      analogy: `A hotel could let guests say "the room with the view". It prints numbers on the doors instead, and reception insists on the number, however well you describe the view.`,
      wrongCode: `enum Bin {
  Paper = "paper",
  Glass = "glass",
}

const target: Bin = "glass";`,
      compilerError: `index.ts(6,7): error TS2322: Type '"glass"' is not assignable to type 'Bin'.`,
      code: `enum Bin {
  Paper = "paper",
  Glass = "glass",
}

function collectionDay(bin: Bin): string {
  return bin === Bin.Paper ? "Tuesday" : "Friday";
}

console.log(Bin.Glass, "->", collectionDay(Bin.Glass));
console.log("all bins:", Object.values(Bin).join(", "));`,
      compilerResult: `No errors.`,
      emittedJs: `var Bin;
(function (Bin) {
    Bin["Paper"] = "paper";
    Bin["Glass"] = "glass";
})(Bin || (Bin = {}));
function collectionDay(bin) {
    return bin === Bin.Paper ? "Tuesday" : "Friday";
}
console.log(Bin.Glass, "->", collectionDay(Bin.Glass));
console.log("all bins:", Object.values(Bin).join(", "));`,
      output: `glass -> Friday
all bins: paper, glass`,
      note: `Compare this with the emitted code of a union, which is nothing at all. If you ship to browsers and count bytes, that may decide it.`
    },
    {
      heading: `3.2 Boolean or a named state`,
      level: `intermediate`,
      paragraphs: [
        `A boolean is the smallest list of all, and it is right for a true yes or no. It starts to hurt with the third state. A delivery is not simply delivered or not. It may be on its way, or returned.`,
        `Two booleans are worse than one union, because they can contradict each other. If you replace them with one property that names the state, the impossible combinations cannot be written down any more. That idea leads to discriminated unions, a lesson worth your time later.`
      ],
      analogy: `A lamp is on or off. A washing machine is idle, washing, spinning or done. Try to describe the machine with two light switches and somebody will open the door too early.`,
      wrongCode: `type LoanState = "requested" | "active" | "returned";

interface ToolLoan {
  tool: string;
  state: LoanState;
}

const loan: ToolLoan = { tool: "Drill", state: "active", isReturned: true };`,
      compilerError: `index.ts(8,58): error TS2322: Type '{ tool: string; state: "active"; isReturned: boolean; }' is not assignable to type 'ToolLoan'.
  Object literal may only specify known properties, and 'isReturned' does not exist in type 'ToolLoan'.`,
      code: `type LoanState = "requested" | "active" | "returned";

interface ToolLoan {
  tool: string;
  state: LoanState;
}

const nextState: Record<LoanState, LoanState> = {
  requested: "active",
  active: "returned",
  returned: "returned",
};

let loan: ToolLoan = { tool: "Drill", state: "requested" };
for (let step = 0; step < 3; step++) {
  console.log(\`\${loan.tool}: \${loan.state}\`);
  loan = { ...loan, state: nextState[loan.state] };
}`,
      compilerResult: `No errors.`,
      output: `Drill: requested
Drill: active
Drill: returned`,
      note: `In function calls the same applies: sendInvoice(order, true, false) tells a reader nothing. A union or an options object does.`
    }
  ]
};
