import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `1. Adding requirements with &`,
  level: `beginner`,
  paragraphs: [
    `A & B is the type of values that are assignable to A and to B. For object types this means that the value needs the properties of both. You can chain as many parts as you like, and the order is irrelevant for objects.`,
    `The parts may be interfaces, type aliases or object types written on the spot. This makes the operator handy at the edge of a function: take an existing type and add one more property without having to invent a name.`,
    `Inside the compiler an intersection of object types stays a list of parts. The properties are resolved when needed: asked for a property, the checker collects its type from each part that has it. This is why hover texts show Performance & Priced and not a single merged object.`
  ],
  analogy: `A tour guide needs a driving licence according to one rule and a first aid course according to another. Nobody writes a new rule book for guides. Both rules simply apply to the same person.`,
  wrongCode: `interface Performance {
  play: string;
  stage: "main" | "studio";
}
interface Priced {
  cents: number;
}

const evening: Performance & Priced = { play: "The Lighthouse", cents: 2800 };`,
  compilerError: `index.ts(9,7): error TS2322: Type '{ play: string; cents: number; }' is not assignable to type 'Performance & Priced'.
  Property 'stage' is missing in type '{ play: string; cents: number; }' but required in type 'Performance'.`,
  code: `interface Performance {
  play: string;
  stage: "main" | "studio";
}
interface Priced {
  cents: number;
}

function poster(show: Performance & Priced & { sponsor?: string }): string {
  const price = (show.cents / 100).toFixed(2);
  return \`\${show.play} (\${show.stage}) \${price}\${show.sponsor ? ", with " + show.sponsor : ""}\`;
}

console.log(poster({ play: "The Lighthouse", stage: "studio", cents: 2800 }));
console.log(poster({ play: "Echoes", stage: "main", cents: 3500, sponsor: "Harbour Bank" }));`,
  compilerResult: `No errors.`,
  output: `The Lighthouse (studio) 28.00
Echoes (main) 35.00, with Harbour Bank`,
  note: `The message in the wrong version ends with the name of the part that is not satisfied. In long intersections, look there first.`,
  mistakes: [
    `Reading the & as "either". For alternatives you need the vertical bar.`,
    `Expecting the intersection to create or change values. It is a description, and you still have to build an object with all the properties.`
  ],
  edgeCases: [
    `An intersection of types with no property in common is perfectly normal. That is the most frequent case.`
  ],
  subsections: [
    {
      heading: `1.1 Building the value with spread`,
      level: `beginner`,
      paragraphs: [
        `The natural partner of an intersection is object spread. You have an object of type A, some extra properties of type B, and you create a new object from both. TypeScript works out the type of the spread and compares it with the declared result.`,
        `You do not even need to name the type in simple situations. The spread expression already has a merged object type. An annotation is still useful, because it checks that nothing was forgotten.`
      ],
      analogy: `Copying a recipe onto a new card and adding "serves six" at the bottom gives you a new card with everything on it. The old one stays in the box as it was.`,
      wrongCode: `interface Script {
  title: string;
  pages: number;
}
type Annotated = Script & { notes: string[]; reader: string };

function annotate(script: Script, reader: string): Annotated {
  return { ...script, reader };
}`,
      compilerError: `index.ts(8,3): error TS2322: Type '{ reader: string; title: string; pages: number; }' is not assignable to type 'Annotated'.
  Property 'notes' is missing in type '{ reader: string; title: string; pages: number; }' but required in type '{ notes: string[]; reader: string; }'.`,
      code: `interface Script {
  title: string;
  pages: number;
}
type Annotated = Script & { notes: string[]; reader: string };

function annotate(script: Script, reader: string, ...notes: string[]): Annotated {
  return { ...script, reader, notes };
}

const original: Script = { title: "Low Water", pages: 96 };
const copy = annotate(original, "Vera", "cut scene 4");

console.log(copy.title, copy.reader, copy.notes.length);
console.log("notes" in original);`,
      compilerResult: `No errors.`,
      output: `Low Water Vera 1
false`,
      note: `Object.assign(original, extra) has an intersection as its return type, too, but it changes the original. Spread is the safer habit.`
    },
    {
      heading: `1.2 One value, several views`,
      level: `intermediate`,
      paragraphs: [
        `A value with an intersection type can be passed to every function that asks for just one of the parts. Functions stay small, as each names only what it uses. The calling code holds the full object and hands it around.`,
        `This is where the approach pays off. You write functions against small parts, and any combination of the parts will fit.`
      ],
      analogy: `An actor's contract mentions a role, a wardrobe size and a bank account. The tailor asks about the size, the accountant about the account. Neither needs to see the whole contract.`,
      wrongCode: `type Sized = { size: "S" | "M" | "L" };
type Paid = { account: string };

function sew(person: Sized & Paid): string {
  return \`costume in \${person.size}\`;
}

console.log(sew({ size: "M" }));`,
      compilerError: `index.ts(8,17): error TS2345: Argument of type '{ size: "M"; }' is not assignable to parameter of type 'Sized & Paid'.
  Property 'account' is missing in type '{ size: "M"; }' but required in type 'Paid'.`,
      code: `type Sized = { size: "S" | "M" | "L" };
type Paid = { account: string };
type Actor = { name: string } & Sized & Paid;

function sew(person: Sized): string {
  return \`costume in \${person.size}\`;
}
function pay(person: Paid, amount: number): string {
  return \`\${amount} to \${person.account}\`;
}

const lead: Actor = { name: "Tove", size: "M", account: "NO-331" };
console.log(sew(lead));
console.log(pay(lead, 900));
console.log(sew({ size: "L" }));`,
      compilerResult: `No errors.`,
      output: `costume in M
900 to NO-331
costume in L`,
      note: `The wrong version demands an account from someone who only wants a costume. Ask for the smallest part that does the job.`
    }
  ]
};
