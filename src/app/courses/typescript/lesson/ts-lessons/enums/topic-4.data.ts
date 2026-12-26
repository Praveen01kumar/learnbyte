import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `4. Enums in decisions`,
  level: `intermediate`,
  paragraphs: [
    `Enums and switch belong together. When every case returns and the function has a declared return type, the compiler works out whether a member was forgotten. Add a member next month and every incomplete switch turns red. This is probably the best argument for a closed set of values in the first place.`,
    `It works because each member is a type of its own, and the enum type is the union of them. Inside a case the variable is narrowed to that one member. After the last case nothing is left, and the compiler knows the end of the function cannot be reached.`
  ],
  analogy: `A checklist for closing a shop lists every door. Add a door to the building and an honest checklist is visibly incomplete, rather than silently leaving one open.`,
  wrongCode: `enum ParcelStep {
  Packed = "packed",
  Shipped = "shipped",
  Lost = "lost",
}

function message(step: ParcelStep): string {
  switch (step) {
    case ParcelStep.Packed:
      return "Waiting for pickup";
    case ParcelStep.Shipped:
      return "On its way";
  }
}`,
  compilerError: `index.ts(7,37): error TS2366: Function lacks ending return statement and return type does not include 'undefined'.`,
  code: `enum ParcelStep {
  Packed = "packed",
  Shipped = "shipped",
  Lost = "lost",
}

function message(step: ParcelStep): string {
  switch (step) {
    case ParcelStep.Packed:
      return "Waiting for pickup";
    case ParcelStep.Shipped:
      return "On its way";
    case ParcelStep.Lost:
      return "We are looking for it";
  }
}

console.log(message(ParcelStep.Lost));
console.log(message(ParcelStep.Packed));`,
  compilerResult: `No errors.`,
  output: `We are looking for it
Waiting for pickup`,
  note: `Do not add a default branch out of habit. It swallows the new member and the compiler has nothing left to warn you about.`,
  mistakes: [
    `Adding default: return "" to silence the missing return error. The error was the feature.`,
    `Leaving out the return type. The function then infers string | undefined and the forgotten case surfaces somewhere else, if at all.`
  ],
  edgeCases: [
    `The exhaustive check needs strictNullChecks, which strict turns on.`
  ],
  subsections: [
    {
      heading: `4.1 A lookup table instead of a switch`,
      level: `intermediate`,
      paragraphs: [
        `When every branch only returns a value, a table is shorter. Record<Tier, number> demands one entry per member, so it gives the same completeness guarantee as the switch, and it stays readable at ten members.`,
        `Use the member in square brackets as the key. That is a computed property name, and TypeScript follows it.`
      ],
      analogy: `A price list on the wall beats asking the clerk, who then thinks through "if it is a small one, and if it is not". Everything is in one place and a missing price stands out.`,
      wrongCode: `enum Tier {
  Free = "free",
  Team = "team",
  Company = "company",
}

const seatLimit: Record<Tier, number> = {
  [Tier.Free]: 1,
  [Tier.Team]: 25,
};`,
      compilerError: `index.ts(7,7): error TS2741: Property '[Tier.Company]' is missing in type '{ free: number; team: number; }' but required in type 'Record<Tier, number>'.`,
      code: `enum Tier {
  Free = "free",
  Team = "team",
  Company = "company",
}

const seatLimit: Record<Tier, number> = {
  [Tier.Free]: 1,
  [Tier.Team]: 25,
  [Tier.Company]: 500,
};

function canInvite(tier: Tier, used: number): boolean {
  return used < seatLimit[tier];
}

console.log(canInvite(Tier.Team, 24));
console.log(canInvite(Tier.Free, 1));`,
      compilerResult: `No errors.`,
      output: `true
false`,
      note: `Reach for the switch when branches do work, and for the table when they only produce data.`
    },
    {
      heading: `4.2 A member as a tag`,
      level: `advanced`,
      paragraphs: [
        `A single member can be used as a type. Write kind: Payment.Card in an object type and only that member fits. Give several object types a different member in the same property and you have a discriminated union, with the enum as its tag.`,
        `Test the tag and TypeScript knows which of the shapes you hold, including the properties that exist only there. Literal strings work as tags just as well. The enum version earns its place when the same tag is used in many files.`
      ],
      analogy: `A cinema ticket has a coloured strip. See the blue strip and you know there is a seat number printed below, see the yellow one and you know there is a parking code.`,
      wrongCode: `enum Payment {
  Card,
  Transfer,
}

type Receipt =
  | { kind: Payment.Card; lastDigits: string }
  | { kind: Payment.Transfer; reference: string };

function line(receipt: Receipt): string {
  return receipt.lastDigits;
}`,
      compilerError: `index.ts(11,18): error TS2339: Property 'lastDigits' does not exist on type 'Receipt'.
  Property 'lastDigits' does not exist on type '{ kind: Payment.Transfer; reference: string; }'.`,
      code: `enum Payment {
  Card,
  Transfer,
}

type Receipt =
  | { kind: Payment.Card; lastDigits: string }
  | { kind: Payment.Transfer; reference: string };

function line(receipt: Receipt): string {
  if (receipt.kind === Payment.Card) {
    return \`card ending \${receipt.lastDigits}\`;
  }
  return \`transfer \${receipt.reference}\`;
}

console.log(line({ kind: Payment.Card, lastDigits: "4410" }));
console.log(line({ kind: Payment.Transfer, reference: "RF18" }));`,
      compilerResult: `No errors.`,
      output: `card ending 4410
transfer RF18`,
      note: `Destructuring the tag first also works, as long as you do it with const.`
    }
  ]
};
