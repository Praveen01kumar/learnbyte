import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `1. null and undefined as separate types`,
  level: `beginner`,
  paragraphs: [
    `Turn the flag on and two new types take part in every comparison. The type undefined has one value, undefined. The type null has one value, null. Neither is a member of string, number, or your own interfaces. A variable of type string holds a string, full stop.`,
    `If a value may be absent, you say so with a union: string | undefined, or Room | null. The compiler then treats it as it would treat any union. Before you use something that only the string member supports, you have to rule out the other member. There is no special null machinery behind this. It is ordinary union narrowing applied to two very common members.`,
    `An optional property or parameter, written with a question mark, adds undefined to its type for you. That is why hovering over nickname?: string in the editor shows string | undefined.`
  ],
  analogy: `A pigeonhole at a hotel desk is labelled "letters". Without the flag, you learn it is empty when your fingers touch wood. With it, the label reads "letters, or nothing", so you look before you reach.`,
  wrongCode: `interface Patient {
  petName: string;
  chipNumber: string | null;
}

const rex: Patient = { petName: "Rex", chipNumber: null };
console.log(rex.chipNumber.slice(0, 3));`,
  compilerError: `index.ts(7,13): error TS18047: 'rex.chipNumber' is possibly 'null'.`,
  code: `interface Patient {
  petName: string;
  chipNumber: string | null;
}

function chipPrefix(patient: Patient): string {
  if (patient.chipNumber === null) {
    return \`\${patient.petName} has no chip\`;
  }
  return \`\${patient.petName}: \${patient.chipNumber.slice(0, 3)}\`;
}

console.log(chipPrefix({ petName: "Rex", chipNumber: null }));
console.log(chipPrefix({ petName: "Mia", chipNumber: "276098" }));`,
  compilerResult: `No errors.`,
  output: `Rex has no chip
Mia: 276`,
  note: `The declared type does not change inside the if. What changes is the type the checker assigns to that expression at that point in the code.`,
  mistakes: [
    `Declaring a field as string and storing null in it with an assertion. Every reader of the field now believes something false.`,
    `Adding | undefined to a type because one test fails to compile. Ask first whether the value can really be absent there.`
  ],
  edgeCases: [
    `void, null and undefined are three different types. undefined is assignable to void, null is not.`
  ],
  subsections: [
    {
      heading: `1.1 Declared type and current type`,
      level: `beginner`,
      paragraphs: [
        `A variable has the type you declared, and it also has a narrower type at each line, based on what was assigned or tested last. Assign a string to a string | undefined variable and the next line may use string methods without a check. The checker saw the assignment.`,
        `After a branch, the possibilities are joined again. If one path assigned a value and the other did not, you are back to the union.`
      ],
      analogy: `A whiteboard says "meeting room: free or taken". You watched Ola walk in a second ago, so for you it is taken, whatever the options on the board are.`,
      wrongCode: `function announce(delayed: boolean): string {
  let track: string | undefined;
  if (!delayed) {
    track = "4B";
  }
  return track.toLowerCase();
}`,
      compilerError: `index.ts(6,10): error TS18048: 'track' is possibly 'undefined'.`,
      code: `function announce(delayed: boolean): string {
  let track: string | undefined;
  if (!delayed) {
    track = "4B";
    console.log("track known:", track.toLowerCase());
  }
  return track === undefined ? "wait in the hall" : \`go to \${track}\`;
}

console.log(announce(false));
console.log(announce(true));`,
      compilerResult: `No errors.`,
      output: `track known: 4b
go to 4B
wait in the hall`,
      note: `In the first branch no test is needed. The assignment itself is the evidence.`
    },
    {
      heading: `1.2 Choosing between null and undefined`,
      level: `intermediate`,
      paragraphs: [
        `JavaScript gives you two ways to say nothing, and TypeScript takes both seriously: null does not fit undefined and the reverse is also refused. A codebase that mixes them needs double checks everywhere.`,
        `A workable rule is to let undefined mean "not provided", since the language itself produces it for missing arguments, properties and lookups. Keep null for the places where you store a deliberate "nothing" that has to survive JSON, because JSON.stringify drops undefined properties and keeps null ones.`
      ],
      analogy: `A blank line on a form may mean the person skipped the question. A line with a dash through it means they read it and have nothing to declare.`,
      wrongCode: `function findLocker(name: string): number | undefined {
  return name === "Yusuf" ? 12 : null;
}`,
      compilerError: `index.ts(2,3): error TS2322: Type '12 | null' is not assignable to type 'number | undefined'.
  Type 'null' is not assignable to type 'number | undefined'.`,
      code: `interface Membership {
  name: string;
  endedOn: string | null;
  note?: string;
}

const active: Membership = { name: "Yusuf", endedOn: null };
const annotated: Membership = { name: "Greta", endedOn: null, note: undefined };

console.log(JSON.stringify(active));
console.log(JSON.stringify(annotated));`,
      compilerResult: `No errors.`,
      output: `{"name":"Yusuf","endedOn":null}
{"name":"Greta","endedOn":null}`,
      note: `DOM methods such as querySelector return null, array and Map lookups return undefined. You cannot avoid meeting both, only avoid producing both.`
    }
  ]
};
