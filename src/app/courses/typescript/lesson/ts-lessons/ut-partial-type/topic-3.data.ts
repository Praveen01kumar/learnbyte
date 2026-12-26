import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `3. Partial updates to stored records`,
  level: `intermediate`,
  paragraphs: [
    `The classic use is an update function. It takes the current record and an object with the changes, and returns the next version. Partial gives the second parameter exactly the right shape: any subset of the fields, each with its proper type, and no invented ones.`,
    `Return a new object rather than writing into the old one. Callers that still hold the previous version keep a consistent value, and a comparison of before and after stays possible.`,
    `One thing Partial does not do is decide which fields may be changed. It opens all of them, including the ones your business rules consider fixed. The two parts below deal with that.`
  ],
  analogy: `You ring the vet to say that your dog now weighs nine kilos. The assistant changes one line on the card. Nobody asks you to dictate the whole card again.`,
  wrongCode: `interface PatientCard {
  petName: string;
  weightKg: number;
  vaccinated: boolean;
}

function amend(card: PatientCard, change: Partial<PatientCard>): PatientCard {
  return { ...card, ...change };
}

const biscuit: PatientCard = { petName: "Biscuit", weightKg: 8, vaccinated: true };
amend(biscuit, { weight: 9 });`,
  compilerError: `index.ts(12,18): error TS2345: Argument of type '{ weight: number; }' is not assignable to parameter of type 'Partial<PatientCard>'.
  Object literal may only specify known properties, but 'weight' does not exist in type 'Partial<PatientCard>'. Did you mean to write 'weightKg'?`,
  code: `interface PatientCard {
  petName: string;
  weightKg: number;
  vaccinated: boolean;
}

function amend(card: PatientCard, change: Partial<PatientCard>): PatientCard {
  return { ...card, ...change };
}

const biscuit: PatientCard = { petName: "Biscuit", weightKg: 8, vaccinated: true };
const heavier = amend(biscuit, { weightKg: 9 });

console.log(heavier.weightKg, heavier.petName);
console.log(biscuit.weightKg);`,
  compilerResult: `No errors.`,
  output: `9 Biscuit
8`,
  note: `Order decides who wins. { ...change, ...card } compiles just as well and throws every change away.`,
  mistakes: [
    `Swapping the two spreads. The types cannot tell the difference, only a test will.`,
    `Accepting Partial of the whole record from outside, including the id and the created date.`
  ],
  edgeCases: [
    `Object.assign(card, change) mutates the card. Use it only when changing the original object is what you intend.`
  ],
  subsections: [
    {
      heading: `3.1 Requiring the id in a change request`,
      level: `intermediate`,
      paragraphs: [
        `A change that does not say which record it belongs to is useless. You want everything optional except the identifier. Combine two types with an ampersand: Pick keeps the id as it was, and Partial covers the rest. A value must satisfy both halves.`,
        `With this type in place the function needs no runtime test for a missing id. A caller who forgets it finds out in the editor.`
      ],
      analogy: `You can phone a garage and mention only the squeaking brake. They will still ask for the number plate first, because without it the message belongs to no vehicle.`,
      wrongCode: `interface RepairJob {
  plate: string;
  fault: string;
  hours: number;
}

type RepairChange = Pick<RepairJob, "plate"> & Partial<RepairJob>;
const change: RepairChange = { hours: 2 };`,
      compilerError: `index.ts(8,7): error TS2322: Type '{ hours: number; }' is not assignable to type 'RepairChange'.
  Property 'plate' is missing in type '{ hours: number; }' but required in type 'Pick<RepairJob, "plate">'.`,
      code: `interface RepairJob {
  plate: string;
  fault: string;
  hours: number;
}

type RepairChange = Pick<RepairJob, "plate"> & Partial<RepairJob>;

const jobs: RepairJob[] = [{ plate: "KL-77", fault: "brakes", hours: 1 }];

function update(change: RepairChange): string {
  const index = jobs.findIndex((job) => job.plate === change.plate);
  if (index === -1) return \`\${change.plate}: no such job\`;
  const next = { ...jobs[index], ...change };
  jobs[index] = next;
  return \`\${next.plate}: \${next.fault}, \${next.hours}h\`;
}

console.log(update({ plate: "KL-77", hours: 2 }));
console.log(update({ plate: "ZZ-00" }));`,
      compilerResult: `No errors.`,
      output: `KL-77: brakes, 2h
ZZ-00: no such job`,
      note: `It does no harm that plate appears in both halves. In an intersection a property that is required on either side is required.`
    },
    {
      heading: `3.2 Keeping protected fields out of a patch`,
      level: `intermediate`,
      paragraphs: [
        `Some fields must never arrive in an update: ids, balances, audit dates. Remove them before you make the rest optional. Partial<Omit<Account, "balance">> reads from the inside out as "without the balance, everything optional".`,
        `Keep in mind that this is a compile-time fence. An object that came from JSON can carry a balance property no matter what the type says, and a spread will copy it. For untrusted input, pick the allowed fields by name.`
      ],
      analogy: `Hotel guests may ask for another pillow, a later breakfast or a quieter room. The price list is not on that card, so nobody ticks it by accident.`,
      wrongCode: `interface Account {
  owner: string;
  email: string;
  balance: number;
}

type AccountPatch = Partial<Omit<Account, "balance">>;
const patch: AccountPatch = { email: "lena@example.com", balance: 1_000_000 };`,
      compilerError: `index.ts(8,58): error TS2322: Type '{ email: string; balance: number; }' is not assignable to type 'Partial<Omit<Account, "balance">>'.
  Object literal may only specify known properties, and 'balance' does not exist in type 'Partial<Omit<Account, "balance">>'.`,
      code: `interface Account {
  owner: string;
  email: string;
  balance: number;
}

type AccountPatch = Partial<Omit<Account, "balance">>;

function applyPatch(account: Account, patch: AccountPatch): Account {
  return {
    ...account,
    owner: patch.owner ?? account.owner,
    email: patch.email ?? account.email,
  };
}

const sneaky = { email: "lena@example.com", balance: 1_000_000 };
const account: Account = { owner: "Lena", email: "old@example.com", balance: 40 };
console.log(applyPatch(account, sneaky));`,
      compilerResult: `No errors. sneaky is a variable, so the excess property check does not apply. The balance is safe only because applyPatch copies fields by name.`,
      output: `{ owner: 'Lena', email: 'lena@example.com', balance: 40 }`,
      note: `Change the return value to { ...account, ...patch } and run it again. The balance becomes a million, with no compiler error.`
    }
  ]
};
