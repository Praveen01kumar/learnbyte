import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `2. Why a plain string is refused`,
  level: `beginner`,
  paragraphs: [
    `Assign the text "vip" to a variable whose enum has a member with exactly that value, and the compiler says no. It looks petty. The value would be right, after all.`,
    `The reason lies in what the type promises. A variable of type GuestTier says that the value came from GuestTier. If raw text were accepted, the spelling would spread through the code, and changing the value in the enum would break places the compiler considers fine. By insisting on the member, TypeScript makes sure every use points back to the declaration.`,
    `Traffic the other way is free. A member can go wherever a string is wanted, since it is one.`
  ],
  analogy: `A gym accepts only its own membership card at the gate. A sheet of paper with the right number written on it may be truthful, but next year the numbers change and only the cards get replaced.`,
  wrongCode: `enum GuestTier {
  Regular = "regular",
  Vip = "vip",
}

function tableFor(tier: GuestTier): string {
  return tier === GuestTier.Vip ? "window" : "main room";
}

console.log(tableFor("vip"));`,
  compilerError: `index.ts(10,22): error TS2345: Argument of type '"vip"' is not assignable to parameter of type 'GuestTier'.`,
  code: `enum GuestTier {
  Regular = "regular",
  Vip = "vip",
}

function tableFor(tier: GuestTier): string {
  return tier === GuestTier.Vip ? "window" : "main room";
}

const tag: string = GuestTier.Vip;
console.log(tableFor(GuestTier.Vip));
console.log(\`tag printed on the bill: \${tag}\`);`,
  compilerResult: `No errors.`,
  output: `window
tag printed on the bill: vip`,
  note: `Test files feel this rule most. Import the enum there as well. A test that uses raw text keeps passing after the value has changed everywhere else.`,
  mistakes: [
    `Sprinkling "vip" as GuestTier over the code to get rid of the error. It brings back exactly the loose strings the enum was meant to replace.`,
    `Typing a parameter as string "to be flexible" although only enum members make sense.`
  ],
  edgeCases: [
    `The rule applies to arrays too. [GuestTier.Vip].includes("vip") is an error, although the comparison would be true at runtime.`
  ],
  subsections: [
    {
      heading: `2.1 Letting callers pass the text`,
      level: `intermediate`,
      paragraphs: [
        `Sometimes the strict rule really is in the way, for instance in a public function used by people who do not want to import your enum. A template literal type turns the enum into the union of its values. Put the enum name into a template string, in a type position as in the code below, and for Paint you get "matt" | "gloss".`,
        `A parameter of that type accepts raw text and members alike, because a member is assignable to its own literal. Only the exact values pass, so typos are still caught. The opposite direction is closed: a value of the union type is not a member until you check or assert it.`
      ],
      analogy: `The kitchen takes orders by dish number or by dish name, provided the name is on the menu. Guests choose what suits them, and nobody can order a dish that does not exist.`,
      wrongCode: `enum Paint {
  Matt = "matt",
  Gloss = "gloss",
}

function order(finish: \`\${Paint}\`): string {
  return \`one tin of \${finish}\`;
}

console.log(order("glossy"));`,
      compilerError: `index.ts(10,19): error TS2345: Argument of type '"glossy"' is not assignable to parameter of type '"matt" | "gloss"'.`,
      code: `enum Paint {
  Matt = "matt",
  Gloss = "gloss",
}

function order(finish: \`\${Paint}\`): string {
  return \`one tin of \${finish}\`;
}

console.log(order("gloss"));
console.log(order(Paint.Matt));`,
      compilerResult: `No errors.`,
      output: `one tin of gloss
one tin of matt`,
      note: `If you find yourself doing this for every function, a union of literals from the start would have been simpler.`
    },
    {
      heading: `2.2 Two enums with the same text`,
      level: `intermediate`,
      paragraphs: [
        `Imagine two modules, each with an enum that contains the value "pending". The text is equal, the types are not. TypeScript refuses to pass a member of one where the other is expected.`,
        `That is the desired behaviour when the concepts differ. A pending payment is not a pending delivery. If they are in fact the same concept, there should be one enum, and the duplicate is what needs fixing. And when they are related but separate, write a conversion that shows which member corresponds to which.`
      ],
      analogy: `Two hotels both have a room called "Garden Suite". Your key for one does not open the other, no matter how loudly you read out the name on the tag.`,
      wrongCode: `enum VetVisit {
  Pending = "pending",
  Done = "done",
}

enum Invoice {
  Pending = "pending",
  Paid = "paid",
}

const visit: VetVisit = Invoice.Pending;`,
      compilerError: `index.ts(11,7): error TS2322: Type 'Invoice.Pending' is not assignable to type 'VetVisit'.`,
      code: `enum VetVisit {
  Pending = "pending",
  Done = "done",
}

enum Invoice {
  Pending = "pending",
  Paid = "paid",
}

const visitAfterPayment: Record<Invoice, VetVisit> = {
  [Invoice.Pending]: VetVisit.Pending,
  [Invoice.Paid]: VetVisit.Done,
};

console.log(visitAfterPayment[Invoice.Paid]);
console.log(visitAfterPayment[Invoice.Pending]);`,
      compilerResult: `No errors.`,
      output: `done
pending`,
      note: `The same thing happens with two copies of one package in node_modules. An error saying that a type is not assignable to a type with the same name is worth a look at your lock file.`
    }
  ]
};
