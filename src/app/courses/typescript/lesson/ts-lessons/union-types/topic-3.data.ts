import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `3. null and undefined as members`,
  level: `beginner`,
  paragraphs: [
    `With strictNullChecks, null and undefined are types of their own and belong to no other type. If a value may be missing, you have to say so with a union: string | null, Order | undefined.`,
    `That makes absence visible. A function that returns Order | undefined tells its caller that the search can fail, and the compiler does not accept the result as an Order until this has been handled. A large share of the "cannot read properties of undefined" crashes disappears at this point.`,
    `It is good to agree on one of the two for your own code. Many teams use undefined for "not there", since the language itself does so for missing properties and arguments, and leave null to data from databases and JSON.`
  ],
  analogy: `An empty chair at the table is not a guest called Nobody. You count the guests by looking at who sits there, and you do not pour coffee for the chair.`,
  wrongCode: `interface Trainer {
  name: string;
  phone: string | null;
}

function callText(trainer: Trainer): string {
  return \`Call \${trainer.name}: \${trainer.phone.replaceAll(" ", "")}\`;
}`,
  compilerError: `index.ts(7,35): error TS18047: 'trainer.phone' is possibly 'null'.`,
  code: `interface Trainer {
  name: string;
  phone: string | null;
}

function callText(trainer: Trainer): string {
  const phone = trainer.phone?.replaceAll(" ", "") ?? "no number on file";
  return \`Call \${trainer.name}: \${phone}\`;
}

console.log(callText({ name: "Bao", phone: "555 01 77" }));
console.log(callText({ name: "Elif", phone: null }));`,
  compilerResult: `No errors.`,
  output: `Call Bao: 5550177
Call Elif: no number on file`,
  note: `?. stops at null or undefined and gives you undefined. ?? then replaces it. Together they handle both kinds of absence in one line.`,
  mistakes: [
    `Adding | null to a type just in case. Everyone who uses it now writes a check that is never needed.`,
    `Using "" or -1 for "nothing found". The compiler cannot distinguish them from real values, and sooner or later somebody forgets.`
  ],
  edgeCases: [
    `Without strictNullChecks the union string | null is accepted and simplified to string, and all of this protection is gone.`
  ],
  subsections: [
    {
      heading: `3.1 Results that may not exist`,
      level: `beginner`,
      paragraphs: [
        `Array.find, Map.get and similar lookups return the element type or undefined. The shortest correct reaction depends on the situation: provide a default, return early, or throw.`,
        `What you should not do is pass the undefined on and on. Each function in the chain then gets a wider parameter type. Handle it close to where it appears.`
      ],
      analogy: `If the shop does not have your shoe size, you want to hear it at the counter and not at home, when you open an empty box.`,
      wrongCode: `const lanes = [
  { lane: 1, swimmer: "Kaya" },
  { lane: 4, swimmer: "Leo" },
];

const found = lanes.find((entry) => entry.lane === 3);
console.log(found.swimmer);`,
      compilerError: `index.ts(7,13): error TS18048: 'found' is possibly 'undefined'.`,
      code: `const lanes = [
  { lane: 1, swimmer: "Kaya" },
  { lane: 4, swimmer: "Leo" },
];

function swimmerIn(lane: number): string {
  const found = lanes.find((entry) => entry.lane === lane);
  if (found === undefined) {
    return \`lane \${lane} is empty\`;
  }
  return \`\${found.swimmer} swims in lane \${found.lane}\`;
}

console.log(swimmerIn(4));
console.log(swimmerIn(3));`,
      compilerResult: `No errors.`,
      output: `Leo swims in lane 4
lane 3 is empty`,
      note: `After the early return, found has lost its undefined for the rest of the function.`
    },
    {
      heading: `3.2 Optional or union with undefined`,
      level: `intermediate`,
      paragraphs: [
        `note?: string and note: string | undefined seem to be the same, and for reading they are. For writing they differ. The first lets the caller leave the property out. The second requires it, even if the value is undefined.`,
        `The strict form is useful when forgetting would be a mistake. The caller has to write note: undefined and has thereby made a decision. For parameters the same distinction applies.`
      ],
      analogy: `A form with an optional field accepts a blank. A form that says "allergies, or write none" insists on an answer. The hospital uses the second one for good reason.`,
      wrongCode: `interface Prescription {
  drug: string;
  allergy: string | undefined;
}

const slip: Prescription = { drug: "ibuprofen" };`,
      compilerError: `index.ts(6,7): error TS2741: Property 'allergy' is missing in type '{ drug: string; }' but required in type 'Prescription'.`,
      code: `interface Prescription {
  drug: string;
  allergy: string | undefined;
  repeat?: number;
}

function print(slip: Prescription): string {
  const warning = slip.allergy === undefined ? "no allergies" : \`allergic to \${slip.allergy}\`;
  return \`\${slip.drug} x\${slip.repeat ?? 1}, \${warning}\`;
}

console.log(print({ drug: "ibuprofen", allergy: undefined }));
console.log(print({ drug: "amoxicillin", allergy: "nuts", repeat: 2 }));`,
      compilerResult: `No errors.`,
      output: `ibuprofen x1, no allergies
amoxicillin x2, allergic to nuts`,
      note: `The exactOptionalPropertyTypes option goes one step further and forbids writing undefined to an optional property. It is not part of strict.`
    }
  ]
};
