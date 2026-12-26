import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `1. How extends builds on a base interface`,
  level: `beginner`,
  paragraphs: [
    `Write extends and the name of another interface after your own name, and all of its members become members of yours. You then add the new ones in the body. The parent is not modified and does not know that it has children.`,
    `What the compiler does is close to what you would imagine. When it needs the members of the derived interface, it resolves the base first, takes over its members, and puts the locally declared ones on top. Then it runs a check: is the derived type assignable to the base? For purely added members the answer is always yes.`,
    `Remember that this is about types only. There is no prototype chain, no super and no code to inherit. Both interfaces are gone from the JavaScript.`
  ],
  analogy: `A hospital wristband carries name and date of birth. The one for allergy patients carries the same two lines plus a red one. A nurse who reads only the first two lines can work with either.`,
  wrongCode: `interface Visit {
  patient: string;
  day: string;
}
interface LabVisit extends Visit {
  sampleCode: string;
}

const bloodTest: LabVisit = { sampleCode: "BX-19", day: "Monday" };`,
  compilerError: `index.ts(9,7): error TS2741: Property 'patient' is missing in type '{ sampleCode: string; day: string; }' but required in type 'LabVisit'.`,
  code: `interface Visit {
  patient: string;
  day: string;
}
interface LabVisit extends Visit {
  sampleCode: string;
}

const bloodTest: LabVisit = { patient: "R. Osei", day: "Monday", sampleCode: "BX-19" };

function reminder(visit: Visit): string {
  return \`\${visit.patient}, see you on \${visit.day}\`;
}

console.log(reminder(bloodTest));
console.log("tube label:", bloodTest.sampleCode);`,
  compilerResult: `No errors.`,
  output: `R. Osei, see you on Monday
tube label: BX-19`,
  note: `The error says that patient is required in type LabVisit, even though it was declared in Visit. Inherited members count as the child's own, so if you cannot find one in the body, follow the extends clause upward.`,
  mistakes: [
    `Repeating the inherited members in the derived interface "for clarity". They are now two declarations to keep in sync. Your editor shows the full list on hover.`,
    `Expecting default behaviour from the parent. An interface has none to give. If children should share code, you want a class or a plain function.`
  ],
  edgeCases: [
    `Emitted JavaScript contains neither interface, whatever the depth of the hierarchy.`
  ],
  subsections: [
    {
      heading: `1.1 Chains of interfaces`,
      level: `beginner`,
      paragraphs: [
        `A derived interface can be extended again. Members accumulate from the top down, and an object at the bottom has to provide all of them. There is no limit you will ever hit.`,
        `Two or three levels read well when each adds a real concept. The cost of further levels is paid by the reader, who has to open one file after another to learn which properties an object has.`
      ],
      analogy: `Postal rules pile up: every item needs an address, a registered item also needs a signature, an insured registered item also needs a declared value.`,
      wrongCode: `interface Loop extends Knot {
  turns: number;
}
interface Knot extends Loop {
  rope: string;
}`,
      compilerError: `index.ts(1,11): error TS2310: Type 'Loop' recursively references itself as a base type.
index.ts(4,11): error TS2310: Type 'Knot' recursively references itself as a base type.`,
      code: `interface MailItem {
  address: string;
}
interface RegisteredItem extends MailItem {
  signature: "receiver" | "household";
}
interface InsuredItem extends RegisteredItem {
  declaredValue: number;
}

const violin: InsuredItem = {
  address: "Elm Road 5",
  signature: "receiver",
  declaredValue: 2400,
};

const surcharge = violin.declaredValue > 1000 ? "extra form" : "no form";
console.log(Object.keys(violin).join(", "));
console.log(surcharge);`,
      compilerResult: `No errors.`,
      output: `address, signature, declaredValue
extra form`,
      note: `A circle is impossible, and both interfaces in the wrong version are flagged. If you need two types that refer to each other, do it through members, not through extends.`
    },
    {
      heading: `1.2 One-way compatibility`,
      level: `beginner`,
      paragraphs: [
        `Every InsuredItem is a MailItem. The reverse does not hold, because a plain mail item lacks the additional members. So a derived value can go anywhere the base is expected, and a base value has to prove itself before it is treated as the derived type.`,
        `That proof is ordinary narrowing. Test for a member that only the derived interface has, and the compiler follows along inside the branch.`
      ],
      analogy: `Everyone with a truck licence may also drive a car. Showing a car licence at the truck depot gets you a polite refusal.`,
      wrongCode: `interface Employee {
  name: string;
}
interface Forklifter extends Employee {
  licenceNo: string;
}

const newcomer: Employee = { name: "Ilse" };
const driver: Forklifter = newcomer;`,
      compilerError: `index.ts(9,7): error TS2741: Property 'licenceNo' is missing in type 'Employee' but required in type 'Forklifter'.`,
      code: `interface Employee {
  name: string;
}
interface Forklifter extends Employee {
  licenceNo: string;
}

function isForklifter(person: Employee): person is Forklifter {
  return "licenceNo" in person;
}

const shift: Employee[] = [
  { name: "Ilse" },
  { name: "Dario", licenceNo: "FL-88" } as Forklifter,
];

for (const person of shift) {
  console.log(person.name, isForklifter(person) ? person.licenceNo : "warehouse floor only");
}`,
      compilerResult: `No errors.`,
      output: `Ilse warehouse floor only
Dario FL-88`,
      note: `Without the assertion the second literal would be rejected in an Employee array, since licenceNo is an unknown property there. Building the object in a variable of type Forklifter first is the cleaner option in real code.`
    }
  ]
};
