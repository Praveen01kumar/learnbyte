import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `2. What you can read and what you must supply`,
  level: `beginner`,
  paragraphs: [
    `Every type is used from two sides. Someone creates a value, and someone else reads from it. Union and intersection move the work from one side to the other, and it is worth having a clear picture of this before looking at larger examples.`,
    `On a union you may read only what every member has. If the members disagree on the type of a shared property, you get the union of those types. On an intersection you may read everything that any part has. If the parts describe the same property differently, you get the intersection of the types.`,
    `The compiler computes these property types on demand. When you write a dot after a value, it looks up the name in each member and combines the results with the same operator that joined the types.`
  ],
  analogy: `You are told that a visitor speaks Danish or Dutch: you can only count on what both languages share. You are told that a visitor speaks Danish and Dutch: use whichever you like.`,
  wrongCode: `interface Film {
  title: string;
  minutes: number;
}
interface Concert {
  title: string;
  band: string;
}

function poster(event: Film | Concert): string {
  return \`\${event.title}, \${event.minutes} min\`;
}`,
  compilerError: `index.ts(11,35): error TS2339: Property 'minutes' does not exist on type 'Film | Concert'.
  Property 'minutes' does not exist on type 'Concert'.`,
  code: `interface Film {
  title: string;
  minutes: number;
}
interface Concert {
  title: string;
  band: string;
}

function headline(event: Film | Concert): string {
  return event.title.toUpperCase();
}
function concertFilm(event: Film & Concert): string {
  return \`\${event.title}: \${event.band} on screen, \${event.minutes} min\`;
}

const live = { title: "Night in Bergen", minutes: 95, band: "Fjellrev" };
console.log(headline(live));
console.log(concertFilm(live));`,
  compilerResult: `No errors.`,
  output: `NIGHT IN BERGEN
Night in Bergen: Fjellrev on screen, 95 min`,
  note: `The same object fits both functions. An intersection value is always accepted where the union is expected, but not the other way round.`,
  mistakes: [
    `Turning a union into an intersection because the dot then offers more properties. The error moves to the callers, who cannot supply both.`,
    `Making all properties optional in one interface to avoid the union. You lose the information about which properties belong together.`
  ],
  edgeCases: [
    `Reading a property that exists in some members only is error TS2339 on a union, even if the property would have been undefined at runtime.`
  ],
  subsections: [
    {
      heading: `2.1 Shared properties with different types`,
      level: `beginner`,
      paragraphs: [
        `Suppose two members both have a property code, once as a number and once as a string. On the union, code is string | number. You can read it straight away and have to narrow it before doing anything specific.`,
        `On an intersection the same situation would ask for a value that is a string and a number. No such value exists, so the property becomes never.`
      ],
      analogy: `Two shops quote a delivery day, one as "Tuesday" and the other as "in 3 days". From "one of the two shops" you get one of two notations. A note that must be both notations at once cannot be written.`,
      wrongCode: `interface Paper {
  code: number;
}
interface Online {
  code: string;
}

const both: Paper & Online = { code: 12 };`,
      compilerError: `index.ts(8,32): error TS2322: Type 'number' is not assignable to type 'never'.`,
      code: `interface Paper {
  code: number;
}
interface Online {
  code: string;
}

function normalise(order: Paper | Online): string {
  const code = order.code;
  return typeof code === "number" ? \`P\${code}\` : code.toUpperCase();
}

console.log(normalise({ code: 12 }));
console.log(normalise({ code: "w-7" }));`,
      compilerResult: `No errors.`,
      output: `P12
W-7`,
      note: `If you meet type never on a property of an intersection, look for the same name in two of its parts.`
    },
    {
      heading: `2.2 Assigning in both directions`,
      level: `intermediate`,
      paragraphs: [
        `Knowing which way a value may flow answers many error messages. A may be used where A | B is wanted. A & B may be used where A is wanted. Read as sets: a small set fits into a larger one, never the reverse.`,
        `The chain is A & B, then A, then A | B. Each step to the right forgets something. To go left you need evidence, either a check or a new object with the missing parts.`
      ],
      analogy: `A square of chocolate is part of the bar and the bar is part of the box. You can promise "something from the box" and hand over the square. If someone was promised the square, giving them the box to search is not the same.`,
      wrongCode: `interface Signed {
  signature: string;
}
interface Dated {
  year: number;
}

declare const contract: Signed | Dated;
const signed: Signed = contract;`,
      compilerError: `index.ts(9,7): error TS2322: Type 'Signed | Dated' is not assignable to type 'Signed'.
  Property 'signature' is missing in type 'Dated' but required in type 'Signed'.`,
      code: `interface Signed {
  signature: string;
}
interface Dated {
  year: number;
}

const contract: Signed & Dated = { signature: "M. Oduya", year: 2021 };
const signed: Signed = contract;

function show(paper: Signed | Dated): string {
  return "signature" in paper ? paper.signature : \`from \${paper.year}\`;
}
console.log(show(contract), "/", show({ year: 1998 }));
console.log(Object.keys(signed));`,
      compilerResult: `No errors.`,
      output: `M. Oduya / from 1998
[ 'signature', 'year' ]`,
      note: `signed still has a year at runtime, as the second line of output proves. Assigning to a wider type hides properties from the compiler, it does not delete them.`
    }
  ]
};
