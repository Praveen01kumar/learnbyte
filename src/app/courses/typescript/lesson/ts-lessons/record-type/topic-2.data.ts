import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `2. Tables over a fixed set of keys`,
  level: `beginner`,
  paragraphs: [
    `This is where Record is at its strongest. With a union of literals as the key type, two mistakes become impossible. You cannot leave a key out, because each member becomes a required property. And you cannot add a key that does not belong, because an object literal is checked for unknown properties.`,
    `Compare it with a switch statement that returns a value per case. The table is shorter, it is data rather than control flow, and the check for completeness comes for free. When a new member joins the union, every Record over that union stops compiling until it has a row for it.`,
    `There is a condition attached: the key you look up with must have the union type as well. A plain string from a form or a URL has to be checked before it may be used as a key.`
  ],
  analogy: `A seating plan with one chair for each invited guest. An empty chair stands out before dinner starts, and so does a stranger in a chair that is not on the plan.`,
  wrongCode: `type OrderState = "placed" | "packed" | "shipped";

const stateText: Record<OrderState, string> = {
  placed: "We got your order",
  packed: "In the box",
  shiped: "On its way",
};`,
  compilerError: `index.ts(6,3): error TS2322: Type '{ placed: string; packed: string; shiped: string; }' is not assignable to type 'Record<OrderState, string>'.
  Object literal may only specify known properties, but 'shiped' does not exist in type 'Record<OrderState, string>'. Did you mean to write 'shipped'?`,
  code: `type OrderState = "placed" | "packed" | "shipped";

const stateText: Record<OrderState, string> = {
  placed: "We got your order",
  packed: "In the box",
  shipped: "On its way",
};

function isOrderState(text: string): text is OrderState {
  return Object.hasOwn(stateText, text);
}

function describe(text: string): string {
  return isOrderState(text) ? stateText[text] : \`unknown state "\${text}"\`;
}

console.log(describe("packed"));
console.log(describe("lost"));
console.log(describe("toString"));`,
  compilerResult: `No errors.`,
  output: `In the box
unknown state "lost"
unknown state "toString"`,
  note: `Object.hasOwn is used instead of the in operator for a reason. "toString" in stateText is true, since every ordinary object inherits that method.`,
  mistakes: [
    `Adding a default row such as other to silence the compiler. It hides the next forgotten member too.`,
    `Casting an incoming string with as OrderState and indexing with it. The cast makes the error disappear and leaves the undefined in place.`
  ],
  edgeCases: [
    `Misspelling a key produces a message about the unknown property first. Fix the spelling and the missing one disappears with it.`
  ],
  subsections: [
    {
      heading: `2.1 Growing the union`,
      level: `beginner`,
      paragraphs: [
        `Imagine a team adds a member to a union that is used in five files. With comments and good intentions somebody has to remember those five files. With Records the compiler reads the list out to you.`,
        `So prefer a Record over a chain of if statements for anything of the form "each kind has its own label, colour, limit or handler". The price is a few more braces today.`
      ],
      analogy: `When a new employee starts, the checklist says desk, badge, laptop, email. The checklist remembers, so that the office manager does not have to.`,
      wrongCode: `type Instrument = "violin" | "oboe" | "harp";

const chairs: Record<Instrument, number> = {
  violin: 14,
  oboe: 2,
};`,
      compilerError: `index.ts(3,7): error TS2741: Property 'harp' is missing in type '{ violin: number; oboe: number; }' but required in type 'Record<Instrument, number>'.`,
      code: `type Instrument = "violin" | "oboe" | "harp";

const chairs: Record<Instrument, number> = { violin: 14, oboe: 2, harp: 1 };
const clefs: Record<Instrument, string> = { violin: "treble", oboe: "treble", harp: "grand staff" };

function stagePlan(instruments: Instrument[]): string {
  return instruments.map((name) => \`\${chairs[name]} x \${name} (\${clefs[name]})\`).join(", ");
}

console.log(stagePlan(["harp", "violin"]));`,
      compilerResult: `No errors.`,
      output: `1 x harp (grand staff), 14 x violin (treble)`,
      note: `Two small tables over the same union are often easier to maintain than one big one, as long as they are read in different places.`
    },
    {
      heading: `2.2 Deriving the keys from data`,
      level: `intermediate`,
      paragraphs: [
        `The union does not have to be typed by hand. If you need the list at runtime too, for a dropdown or a loop, start with an array marked as const and derive the union with typeof and an indexed access. One list, two uses.`,
        `An enum can be the key type as well. Then you write the keys in brackets, as in [Priority.High].`
      ],
      analogy: `The guest list is printed once. The doorman uses it to check names, and the kitchen uses the same sheet to count plates.`,
      wrongCode: `const seasons = ["spring", "summer", "autumn", "winter"] as const;
type Season = (typeof seasons)[number];

const sowing: Record<Season, string[]> = {
  spring: ["peas"],
  summer: ["chard"],
  autumn: ["garlic"],
};`,
      compilerError: `index.ts(4,7): error TS2741: Property 'winter' is missing in type '{ spring: string[]; summer: string[]; autumn: string[]; }' but required in type 'Record<"spring" | "summer" | "autumn" | "winter", string[]>'.`,
      code: `const seasons = ["spring", "summer", "autumn", "winter"] as const;
type Season = (typeof seasons)[number];

const sowing: Record<Season, string[]> = {
  spring: ["peas", "radish"],
  summer: ["chard"],
  autumn: ["garlic"],
  winter: [],
};

for (const season of seasons) {
  console.log(\`\${season}: \${sowing[season].join(" and ") || "rest"}\`);
}`,
      compilerResult: `No errors. The loop variable has type Season, so sowing[season] needs no assertion.`,
      output: `spring: peas and radish
summer: chard
autumn: garlic
winter: rest`,
      note: `Looping over the seasons array also fixes the order, which looping over the object's keys would only do by accident.`
    }
  ]
};
