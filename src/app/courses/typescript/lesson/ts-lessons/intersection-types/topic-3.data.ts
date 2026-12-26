import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `3. Replacing a property properly`,
  level: `intermediate`,
  paragraphs: [
    `Often you want to change something and not to add it. The API delivers a date as text, and inside the program it should be a Date. An intersection cannot do that by itself, because the old requirement remains in force.`,
    `Remove first, then add: Omit<Raw, "opens"> & { opens: Date }. The Omit part no longer has the property, so there is no conflict. With a small generic alias the intention becomes clear: Replace<Raw, { opens: Date }>.`,
    `The same alias describes what spread does at runtime, and so a function that converts the object can be checked without any assertion.`
  ],
  analogy: `To change the lining of a coat you take the old one out before sewing in the new one. Sewing the new one on top gives you a coat that nobody can put on.`,
  wrongCode: `interface RawSeason {
  name: string;
  opens: string;
}
type Season = RawSeason & { opens: Date };

const season: Season = { name: "Spring", opens: new Date(0) };`,
  compilerError: `index.ts(7,42): error TS2322: Type 'Date' is not assignable to type 'string & Date'.
  Type 'Date' is not assignable to type 'string'.`,
  code: `interface RawSeason {
  name: string;
  opens: string;
}
type Replace<Base, Changes> = Omit<Base, keyof Changes> & Changes;
type Season = Replace<RawSeason, { opens: Date }>;

function load(raw: RawSeason): Season {
  return { ...raw, opens: new Date(raw.opens) };
}

const spring = load({ name: "Spring", opens: "2025-03-20T00:00:00Z" });
console.log(spring.name, spring.opens.getUTCDate(), spring.opens instanceof Date);`,
  compilerResult: `No errors.`,
  output: `Spring 20 true`,
  note: `In the wrong version opens has the type string & Date. It is not reduced to never, yet nobody has such a value.`,
  mistakes: [
    `Forgetting that Omit does not check its keys. A misspelled name removes nothing, and the conflict stays.`,
    `Reaching for as Season to get past the error. The type then lies about what the object contains.`
  ],
  edgeCases: [
    `Omit on a union treats it as one object and keeps just the shared properties. Use a distributive version if the base is a union.`
  ],
  subsections: [
    {
      heading: `3.1 Making selected properties required`,
      level: `beginner`,
      paragraphs: [
        `Some functions need an optional property to be present. With an intersection of the original type and Required<Pick<...>> you express exactly that. The rest of the type remains untouched.`,
        `Packed into an alias with two parameters, it can be used for any type. The constraint keyof T makes sure that you name existing keys.`
      ],
      analogy: `In the registration form for the summer camp the phone number is optional. For the climbing trip it is not. The form stays the same, and the climbing group gets a sticker saying "phone needed".`,
      wrongCode: `interface Member {
  name: string;
  phone?: string;
  email?: string;
}
type WithRequired<T, K extends keyof T> = T & Required<Pick<T, K>>;

const climber: WithRequired<Member, "phone"> = { name: "Sol", email: "sol@example.org" };`,
      compilerError: `index.ts(8,7): error TS2322: Type '{ name: string; email: string; }' is not assignable to type 'WithRequired<Member, "phone">'.
  Property 'phone' is missing in type '{ name: string; email: string; }' but required in type 'Required<Pick<Member, "phone">>'.`,
      code: `interface Member {
  name: string;
  phone?: string;
  email?: string;
}
type WithRequired<T, K extends keyof T> = T & Required<Pick<T, K>>;

function hasPhone(member: Member): member is WithRequired<Member, "phone"> {
  return member.phone !== undefined;
}

const members: Member[] = [{ name: "Sol", phone: "555-0190" }, { name: "Mika" }];
for (const climber of members.filter(hasPhone)) {
  console.log(climber.name, climber.phone.slice(-4));
}`,
      compilerResult: `No errors.`,
      output: `Sol 0190`,
      note: `Combine it with a type predicate, as in the example, and the check and the stricter type travel together.`
    },
    {
      heading: `3.2 Contradictions that wipe out the object`,
      level: `advanced`,
      paragraphs: [
        `If two parts disagree on a literal property, TypeScript reduces the entire intersection to never and not only the property. It does so when the property could serve to tell union members apart, which is the case with literals, null and undefined.`,
        `This has a useful side: in a union, impossible combinations remove themselves. If you intersect a union with { kind: "matinee" }, only the matching members survive.`
      ],
      analogy: `A key that has to be round and square at the same time will not be made. The locksmith takes it off the order list, and the possible keys remain.`,
      wrongCode: `type Matinee = { kind: "matinee"; snack: string };
type Gala = { kind: "gala"; dressCode: string };

const impossible: Matinee & Gala = { kind: "gala", snack: "cake", dressCode: "black tie" };`,
      compilerError: `index.ts(4,38): error TS2322: Type 'string' is not assignable to type 'never'.
index.ts(4,52): error TS2322: Type 'string' is not assignable to type 'never'.
index.ts(4,67): error TS2322: Type 'string' is not assignable to type 'never'.`,
      code: `type Matinee = { kind: "matinee"; snack: string };
type Gala = { kind: "gala"; dressCode: string };
type Preview = { kind: "preview"; feedbackForm: string };
type Showing = Matinee | Gala | Preview;

type OnlyKind<K extends Showing["kind"]> = Showing & { kind: K };

function invite(event: OnlyKind<"gala">): string {
  return \`Please wear \${event.dressCode}\`;
}

console.log(invite({ kind: "gala", dressCode: "black tie" }));`,
      compilerResult: `No errors. The members for matinee and preview contradict kind: "gala" and disappear.`,
      output: `Please wear black tie`,
      note: `Extract<Showing, { kind: "gala" }> gives the same result here and says more clearly what it does.`
    }
  ]
};
