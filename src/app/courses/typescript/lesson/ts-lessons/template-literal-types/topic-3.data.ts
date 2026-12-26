import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `3. Patterns with number, bigint and string holes`,
  level: `intermediate`,
  paragraphs: [
    `A hole of type number, bigint or string cannot be written out as a list. The compiler keeps such a template as a pattern and tests each literal against it when you assign one. You will also see it called a pattern literal type.`,
    `The test for a number hole is short: the text is not empty, and converting it with JavaScript's Number gives something finite. That is more generous than most people assume. "1e3", "-007" and "0x1F" pass. Even a single space passes, because Number(" ") is 0. What fails is text such as "1,5", "1_000" and "Infinity".`,
    `With several holes the fixed text between them decides where to cut, and the first fitting separator is taken. That has an effect worth remembering: a pattern of two numbers with a dot between them also accepts "v1.2.3", since "2.3" is a perfectly good number.`
  ],
  analogy: `The guard at the car park checks that there is something on the plate that looks like a registration. He does not call the office to ask whether the car exists.`,
  wrongCode: `type Release = \`v\${number}.\${number}\`;

const current: Release = "v4.x";
const next: Release = "4.2";`,
  compilerError: `index.ts(3,7): error TS2322: Type '"v4.x"' is not assignable to type '\`v\${number}.\${number}\`'.
index.ts(4,7): error TS2322: Type '"4.2"' is not assignable to type '\`v\${number}.\${number}\`'.`,
  code: `type Release = \`v\${number}.\${number}\`;

const releases: Release[] = ["v4.2", "v4.10", "v1.2.3", "v0x1F.0"];

for (const release of releases) {
  const [major, minor] = release.slice(1).split(".");
  console.log(release, "->", Number(major), Number(minor));
}`,
  compilerResult: `No errors. All four literals match, including the one with three parts and the one with a hexadecimal number.`,
  output: `v4.2 -> 4 2
v4.10 -> 4 10
v1.2.3 -> 1 2
v0x1F.0 -> 31 0`,
  note: `A number hole means "JavaScript can read this as a number". It does not mean "only digits".`,
  mistakes: [
    `Relying on a number hole to keep out negative or fractional amounts. "-3" and "0.5" are numbers.`,
    `Using a string hole and expecting it to demand some text. A string hole also matches the empty string, so "id-" fits a template of id- followed by string.`
  ],
  edgeCases: [
    `A template that consists of nothing but string holes is simplified to string. There is no way to say "at least two characters" with string holes alone.`
  ],
  subsections: [
    {
      heading: `3.1 Whole numbers through bigint`,
      level: `intermediate`,
      paragraphs: [
        `If fractions make no sense, use bigint in the hole. The text must then be a whole number without padding. "5" and "-5" pass. "5.0", "007" and "5n" do not, the last one because the n belongs to the source code notation and is not printed when a bigint becomes text. Hexadecimal text still gets through, as it does with number.`,
        `Your value does not have to be a bigint. The hole only describes spelling. A plain number in your code is fine as long as you tell the compiler that the text is right, because it will not accept a number expression in a bigint hole on its own.`
      ],
      analogy: `A raffle drum contains tickets with whole numbers. You could write 3.5 on a slip of paper, but no ticket like that was ever printed.`,
      wrongCode: `type QueueTicket = \`T\${bigint}\`;

const halfTicket: QueueTicket = "T3.5";
const paddedTicket: QueueTicket = "T007";`,
      compilerError: `index.ts(3,7): error TS2322: Type '"T3.5"' is not assignable to type '\`T\${bigint}\`'.
index.ts(4,7): error TS2322: Type '"T007"' is not assignable to type '\`T\${bigint}\`'.`,
      code: `type QueueTicket = \`T\${bigint}\`;

function issue(previous: QueueTicket): QueueTicket {
  const following = BigInt(previous.slice(1)) + 1n;
  return \`T\${following}\`;
}

let ticket: QueueTicket = "T98";
for (let customer = 0; customer < 3; customer += 1) {
  ticket = issue(ticket);
  console.log(ticket);
}`,
      compilerResult: `No errors.`,
      output: `T99
T100
T101`,
      note: `Refusing "007" can be an advantage: decimal tickets have only one spelling each, so two equal tickets are also equal strings.`
    },
    {
      heading: `3.2 How patterns relate to each other`,
      level: `intermediate`,
      paragraphs: [
        `Patterns take part in assignability like all other types. A narrow pattern fits into a wider one, and every pattern fits into string. The other direction fails. A value with a number in front of kg is certainly text in front of kg, while the reverse is not certain.`,
        `You also profit in comparisons. If you compare a patterned value with a literal that can never match, tsc reports TS2367 and tells you that the types have no overlap. That catches a typo in an if statement, a place where a plain string would stay quiet for years.`
      ],
      analogy: `Every wine bottle fits on the bottle rack. Not everything on the bottle rack is wine, so a waiter who asks for wine wants to see the label.`,
      wrongCode: `type Weight = \`\${number}kg\`;

function isHeavy(weight: Weight): boolean {
  return weight === "20 kilos";
}

const anyLabel: \`\${string}kg\` = "some kg";
const suitcase: Weight = anyLabel;`,
      compilerError: `index.ts(4,10): error TS2367: This comparison appears to be unintentional because the types '\`\${number}kg\`' and '"20 kilos"' have no overlap.
index.ts(8,7): error TS2322: Type '\`\${string}kg\`' is not assignable to type '\`\${number}kg\`'.`,
      code: `type Weight = \`\${number}kg\`;
type Labelled = \`\${string}kg\`;

function printLabel(text: Labelled): string {
  return \`[\${text}]\`;
}

const suitcase: Weight = "18.5kg";
const asLabel: Labelled = suitcase;

console.log(printLabel(suitcase));
console.log(asLabel === suitcase, suitcase === "18.5kg");`,
      compilerResult: `No errors.`,
      output: `[18.5kg]
true true`,
      note: `Accept the widest pattern your function can deal with and return the narrowest one you can guarantee. Callers have the easiest time that way.`
    },
    {
      heading: `3.3 Choosing a variant by a patterned tag`,
      level: `advanced`,
      paragraphs: [
        `Since TypeScript 4.5 a template type can serve as the tag of a discriminated union. Compare the tag with a literal, and the compiler removes the variants whose pattern cannot match. This suits systems where the tag carries data, for example a status with an error number in it.`,
        `The narrowing works with === and with switch. It does not work with startsWith, which returns an ordinary boolean as far as the types are concerned. For that you write a small predicate function.`
      ],
      analogy: `At the airport "Gate changed: B12" and "Boarding" appear on the same display. You sort them by the words at the beginning, without knowing every possible gate.`,
      wrongCode: `type Delivery =
  | { state: "delivered"; signedBy: string }
  | { state: \`delayed:\${number}\`; reason: string };

function describe(delivery: Delivery): string {
  return delivery.state.startsWith("delayed:") ? delivery.reason : "done";
}`,
      compilerError: `index.ts(6,59): error TS2339: Property 'reason' does not exist on type 'Delivery'.
  Property 'reason' does not exist on type '{ state: "delivered"; signedBy: string; }'.`,
      code: `type Delivery =
  | { state: "delivered"; signedBy: string }
  | { state: \`delayed:\${number}\`; reason: string };

function describe(delivery: Delivery): string {
  if (delivery.state === "delivered") {
    return \`signed by \${delivery.signedBy}\`;
  }
  const hours = Number(delivery.state.slice("delayed:".length));
  return \`\${hours} h late, \${delivery.reason}\`;
}

console.log(describe({ state: "delivered", signedBy: "front desk" }));
console.log(describe({ state: "delayed:5", reason: "snow on the pass" }));`,
      compilerResult: `No errors.`,
      output: `signed by front desk
5 h late, snow on the pass`,
      note: `Test the plain tag first and let the pattern be what remains. The code then needs neither a predicate nor an assertion.`
    }
  ]
};
