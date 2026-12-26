import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `1. Setting a minimum with extends`,
  level: `beginner`,
  paragraphs: [
    `Write extends after the type parameter, followed by a type. T extends { stamp: string } reads as "T is some type that is assignable to an object with a stamp". The word is borrowed from inheritance, but no class is needed. Shape decides, as everywhere in TypeScript.`,
    `The checker uses the constraint in two places. When it checks the body, it looks at the constraint to find out which members a T is sure to have. When it checks a call, it infers T from the arguments first and then tests whether the result satisfies the constraint.`,
    `Between those two uses lies the benefit. The body sees the minimum, the caller keeps the full type. Nothing the caller passed is forgotten, because the function promises to give back a T, not a mere { stamp: string }.`
  ],
  analogy: `A ferry takes any vehicle with wheels and a working handbrake. The crew relies on those two things and nothing else. When you drive off on the other side, you still have your own car with your own radio stations.`,
  wrongCode: `interface Arrival {
  stamp: string;
}

function latestArrival<Item extends Arrival>(items: Item[]): Item | undefined {
  return [...items].sort((a, b) => b.stamp.localeCompare(a.stamp))[0];
}

latestArrival([{ crate: "C-9", weight: 40 }]);`,
  compilerError: `index.ts(9,18): error TS2322: Type '{ crate: string; weight: number; }' is not assignable to type 'Arrival'.
  Object literal may only specify known properties, and 'crate' does not exist in type 'Arrival'.`,
  code: `interface Arrival {
  stamp: string;
}

function latestArrival<Item extends Arrival>(items: Item[]): Item | undefined {
  return [...items].sort((a, b) => b.stamp.localeCompare(a.stamp))[0];
}

const crates = [
  { stamp: "2026-02-11", crate: "C-9", weight: 40 },
  { stamp: "2026-02-14", crate: "C-12", weight: 15 },
];

const newest = latestArrival(crates);
console.log(newest?.crate, newest?.weight);`,
  compilerResult: `No errors. newest has the type of the array elements, with crate and weight included.`,
  output: `C-12 15`,
  note: `If you typed the parameter as Arrival[] instead, the body would look the same, but newest?.crate would be an error.`,
  mistakes: [
    `Reading extends as "is a subclass of". A plain object literal satisfies a constraint just as well.`,
    `Casting inside the body because a member is missing. Add the member to the constraint, and the cast is no longer needed.`
  ],
  edgeCases: [
    `If nothing can be inferred for T, it becomes the constraint itself, not unknown.`
  ],
  subsections: [
    {
      heading: `1.1 Asking for exactly what you use`,
      level: `beginner`,
      paragraphs: [
        `Take the smallest shape that makes the body compile. Domain types tend to have a dozen fields, and a helper constrained by one of them can only be used with that domain. A constraint with one field works for everything that has this field, including types that will be written next year.`,
        `Check your constraint by commenting out members one after another. If the body still compiles, the member was not needed.`
      ],
      analogy: `A lost umbrella needs a tag with a phone number to find its way home. Asking also for the owner's height and shoe size would only mean that fewer umbrellas get tagged.`,
      wrongCode: `interface Employee {
  name: string;
  email: string;
  salary: number;
}

function invite<Person extends Employee>(person: Person): string {
  return \`To: \${person.email}\`;
}

invite({ email: "guest@example.com" });`,
      compilerError: `index.ts(11,8): error TS2345: Argument of type '{ email: string; }' is not assignable to parameter of type 'Employee'.
  Type '{ email: string; }' is missing the following properties from type 'Employee': name, salary`,
      code: `function invite<Person extends { email: string }>(people: Person[], isInvited: (person: Person) => boolean): Person[] {
  const invited = people.filter(isInvited);
  for (const person of invited) console.log(\`To: \${person.email}\`);
  return invited;
}

const speakers = [
  { email: "imke@example.com", topic: "Dikes" },
  { email: "teo@example.com", topic: "Peat" },
];

const chosen = invite(speakers, (speaker) => speaker.topic !== "Peat");
console.log(chosen[0].topic);`,
      compilerResult: `No errors.`,
      output: `To: imke@example.com
Dikes`,
      note: `The callback receives the full Person. That is the reason for a type parameter here: with a plain { email: string }[] the callback could not see topic.`
    },
    {
      heading: `1.2 Constraints that are not objects`,
      level: `beginner`,
      paragraphs: [
        `Any type can stand after extends: string, number, a union of literals, an array type. A primitive constraint has a pleasant side effect. When T extends string and you pass a literal, inference keeps the literal type instead of widening it to string. Return values built from it become more precise.`,
        `A union of literals works like a menu. Callers can pass one or several of the listed values, and T remembers which.`
      ],
      analogy: `A form that says "write your name" accepts any text. A form with three boxes accepts a tick in one of them, and whoever reads it knows which box it was.`,
      wrongCode: `type Wing = "north" | "south" | "garden";

function openWing<Chosen extends Wing>(wing: Chosen): { wing: Chosen; open: true } {
  return { wing, open: true };
}

openWing("cellar");`,
      compilerError: `index.ts(7,10): error TS2345: Argument of type '"cellar"' is not assignable to parameter of type 'Wing'.`,
      code: `type Wing = "north" | "south" | "garden";

function openWing<Chosen extends Wing>(wing: Chosen): { wing: Chosen; open: true } {
  return { wing, open: true };
}

const guides: Record<"garden", string> = { garden: "Yusuf" };
const opened = openWing("garden");

console.log(guides[opened.wing], "guides through the", opened.wing, "wing");`,
      compilerResult: `No errors.`,
      output: `Yusuf guides through the garden wing`,
      note: `opened.wing has the type "garden" and not Wing. Only for that reason can it be used as a key of the smaller guides record.`
    }
  ]
};
