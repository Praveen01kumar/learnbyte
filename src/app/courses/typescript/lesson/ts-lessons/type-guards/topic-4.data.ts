import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `4. The in operator`,
  level: `intermediate`,
  paragraphs: [
    `Plain objects have no class to test, yet they often differ by which properties they carry. The expression "key" in value asks JavaScript whether the property exists on the object or its prototype chain, and TypeScript uses it to separate the members of a union.`,
    `In the true branch you keep the members that declare the property, required or optional. In the false branch you keep the members that lack it or have it as optional. If that second half sounds odd, think of an optional property as "may be there": its absence proves nothing.`
  ],
  analogy: `Two forms land on a desk, one for renting a bike and one for buying it. You do not read the title. You look for the box called "return date", since only one of them has it.`,
  wrongCode: `interface Rental {
  bike: string;
  returnDate: string;
}
interface Sale {
  bike: string;
  price: number;
}

function summary(deal: Rental | Sale): string {
  return deal.returnDate ? "rental" : "sale";
}`,
  compilerError: `index.ts(11,15): error TS2339: Property 'returnDate' does not exist on type 'Rental | Sale'.
  Property 'returnDate' does not exist on type 'Sale'.`,
  code: `interface Rental {
  bike: string;
  returnDate: string;
}
interface Sale {
  bike: string;
  price: number;
}

function summary(deal: Rental | Sale): string {
  if ("returnDate" in deal) {
    return \`\${deal.bike} back by \${deal.returnDate}\`;
  }
  return \`\${deal.bike} sold for \${deal.price}\`;
}

console.log(summary({ bike: "Gravel 54", returnDate: "2024-06-02" }));
console.log(summary({ bike: "City 48", price: 390 }));`,
  compilerResult: `No errors.`,
  output: `Gravel 54 back by 2024-06-02
City 48 sold for 390`,
  note: `The left side is a string. Writing returnDate in deal without quotes looks for a variable of that name.`,
  mistakes: [
    `Using in on a value that could be a primitive. The operator throws a TypeError for strings and numbers, and the compiler asks you to rule them out first.`,
    `Expecting in to say something about the value. A property that exists and holds undefined still makes the test true.`
  ],
  edgeCases: [
    `The test includes inherited properties, so "toString" in anyObject is always true. Pick a property that is specific to one member.`
  ],
  subsections: [
    {
      heading: `4.1 Properties the type never mentioned`,
      level: `intermediate`,
      paragraphs: [
        `Before 4.9 the operator could only pick members out of a union. Since then it also works on a value typed object: after "port" in config, the checker adds the property with type unknown. Follow up with typeof and you have a fully checked read without a single assertion.`,
        `This pattern is the hand-written version of what validation libraries do. For one or two fields it is all you need.`
      ],
      analogy: `You find an unlabelled box in the attic. First you check it is a box at all, then whether there is a manual inside, then whether you can read the language it is written in. Each step only makes sense after the one before.`,
      wrongCode: `function readPort(config: object): number {
  return config.port;
}`,
      compilerError: `index.ts(2,17): error TS2339: Property 'port' does not exist on type 'object'.`,
      code: `function readPort(config: unknown): number {
  if (typeof config === "object" && config !== null && "port" in config) {
    if (typeof config.port === "number") {
      return config.port;
    }
  }
  return 8080;
}

console.log(readPort({ port: 3000 }));
console.log(readPort({ port: "3000" }));
console.log(readPort(null));`,
      compilerResult: `No errors.`,
      output: `3000
8080
8080`,
      note: `Never skip the config !== null part. typeof null is "object", and using in on null throws.`
    },
    {
      heading: `4.2 Why a tag beats a property check`,
      level: `intermediate`,
      paragraphs: [
        `The in check has a weak spot: types are open. A Sale object may carry an additional returnDate at runtime, because structural typing allows extra properties on a value passed through a variable. The compiler then sends it down the wrong branch.`,
        `If you design the types yourself, give each one a literal property such as kind and compare that. The comparison cannot be confused by extras, and a switch over the tag is easier to read. The lesson on discriminated unions covers this properly.`
      ],
      analogy: `Guessing a colleague's department from the presence of a lab coat works until the designer borrows one. A badge with the department printed on it always works.`,
      wrongCode: `interface Webinar {
  topic: string;
  link: string;
}
interface Workshop {
  topic: string;
  room: string;
}

function where(session: Webinar | Workshop): string {
  return "link" in session ? "online at " + session.link : "room " + session.room;
}

const hybrid = { topic: "Knots", room: "R4", link: "" };
const workshop: Workshop = hybrid;
console.log(where(workshop));`,
      compilerError: `No compiler error. At runtime:
online at`,
      code: `interface Webinar {
  kind: "webinar";
  link: string;
}
interface Workshop {
  kind: "workshop";
  room: string;
}

function where(session: Webinar | Workshop): string {
  return session.kind === "webinar" ? "online at " + session.link : "room " + session.room;
}

const hybridWorkshop = { kind: "workshop" as const, room: "R4", link: "" };
console.log(where(hybridWorkshop));
console.log(where({ kind: "webinar", link: "meet/knots" }));`,
      compilerResult: `No errors.`,
      output: `room R4
online at meet/knots`,
      note: `Keep in for types you do not control, such as responses from somebody else's API.`
    }
  ]
};
