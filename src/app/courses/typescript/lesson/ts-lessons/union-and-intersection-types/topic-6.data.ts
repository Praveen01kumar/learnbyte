import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `6. Choosing the right combination`,
  level: `advanced`,
  paragraphs: [
    `When you model something, say the sentence out loud. "It is this or that" is a union. "It is this and also that" is an intersection. "It has this, and perhaps that" is an optional property, and no operator at all.`,
    `The costly mistake is a single wide object with many optional properties. It allows combinations that make no sense, such as a cancelled booking with a seat number. A union lists the permitted combinations and nothing else, so the impossible ones cannot be written.`,
    `Intersections are at their best for things that apply across many types: an id, time stamps, a page of results. Keep them to two or three parts. With more, the hover text becomes unreadable, and an interface with extends usually serves better.`
  ],
  analogy: `A menu that lists three set meals keeps the kitchen calm. A sheet with forty boxes to tick will, sooner or later, produce an order for soup without a bowl.`,
  wrongCode: `type Booking =
  | { status: "confirmed"; seat: string }
  | { status: "cancelled"; refund: number };

const odd: Booking = { status: "cancelled", seat: "12F" };`,
  compilerError: `index.ts(5,45): error TS2322: Type '{ status: "cancelled"; seat: string; }' is not assignable to type 'Booking'.
  Object literal may only specify known properties, and 'seat' does not exist in type '{ status: "cancelled"; refund: number; }'.`,
  code: `type Booking = { ref: string } & (
  | { status: "confirmed"; seat: string }
  | { status: "cancelled"; refund: number }
);

function explain(booking: Booking): string {
  const result = booking.status === "confirmed" ? \`seat \${booking.seat}\` : \`refund \${booking.refund}\`;
  return \`\${booking.ref}: \${result}\`;
}

console.log(explain({ ref: "QK2", status: "confirmed", seat: "12F" }));
console.log(explain({ ref: "QK9", status: "cancelled", refund: 80 }));`,
  compilerResult: `No errors.`,
  output: `QK2: seat 12F
QK9: refund 80`,
  note: `Count the states that your type allows and compare with the states that exist. If the type allows more, a union is missing.`,
  mistakes: [
    `Using an intersection for alternatives, because "it can have both sets of fields".`,
    `Building every type from tiny mixins. Six ampersands in a row are harder to read than one interface.`
  ],
  edgeCases: [
    `For the checker, an interface with extends is cheaper than a large intersection, because the result is one flat type that can be cached. You will only notice in big codebases.`
  ],
  subsections: [
    {
      heading: `6.1 Intersection or extends`,
      level: `intermediate`,
      paragraphs: [
        `For two plain object types both give you the same usable type. The difference lies in what you can apply them to and in how they fail. extends works with an object type of known shape and complains about conflicts at once. An intersection works with everything, including unions, type parameters and functions, and defers its complaints.`,
        `So use extends when you design a fixed hierarchy, and & when you combine types that you receive from somewhere else, or when a union is involved.`
      ],
      analogy: `Building an extension onto a house needs a plan and an inspection before the work starts. Putting up a tent next to it does not, and when it rains in, you find out in the night.`,
      wrongCode: `type Payment = { iban: string } | { card: string };

interface Subscription extends Payment {
  months: number;
}`,
      compilerError: `index.ts(3,32): error TS2312: An interface can only extend an object type or intersection of object types with statically known members.`,
      code: `type Payment = { iban: string } | { card: string };
type Subscription = Payment & { months: number };

interface Magazine {
  name: string;
}
interface PrintMagazine extends Magazine {
  pages: number;
}

const weekly: PrintMagazine = { name: "Kite Weekly", pages: 48 };
const subscription: Subscription = { card: "ends 4417", months: 12 };
console.log(\`\${weekly.name}, \${subscription.months} months by \${"card" in subscription ? "card" : "transfer"}\`);`,
      compilerResult: `No errors.`,
      output: `Kite Weekly, 12 months by card`,
      note: `An interface can only extend types whose members are known, so a union is out. The error for it is TS2312.`
    },
    {
      heading: `6.2 From a union to an intersection`,
      level: `advanced`,
      paragraphs: [
        `Occasionally you have a union and need the intersection of its members. A plug-in system is an example: each plug-in adds some properties, you have the union of the additions, and the finished object has all of them.`,
        `There is a known trick with conditional types. Put each member in a parameter position and let the compiler infer one type that fits all positions. As parameters are inputs, it infers the intersection. Treat it as a tool to copy with a comment and not as something to write daily.`
      ],
      analogy: `You collect the wish lists of all guests, each on its own slip. The kitchen needs a single list that satisfies everybody. Turning slips into one list is the step in between.`,
      wrongCode: `type ToIntersection<U> =
  (U extends unknown ? (part: U) => void : never) extends (part: infer I) => void ? I : never;

type Parts = { theme: string } | { locale: string };
const app: ToIntersection<Parts> = { theme: "dark" };`,
      compilerError: `index.ts(5,7): error TS2322: Type '{ theme: string; }' is not assignable to type '{ theme: string; } & { locale: string; }'.
  Property 'locale' is missing in type '{ theme: string; }' but required in type '{ locale: string; }'.`,
      code: `type ToIntersection<U> =
  (U extends unknown ? (part: U) => void : never) extends (part: infer I) => void ? I : never;

function assemble<Part extends object>(...parts: Part[]): ToIntersection<Part> {
  return Object.assign({}, ...parts);
}

type Theme = { theme: string };
type Locale = { locale: string };

const app = assemble<Theme | Locale>({ theme: "dark" }, { locale: "nb-NO" });
console.log(app.theme, app.locale);`,
      compilerResult: `No errors.`,
      output: `dark nb-NO`,
      note: `Object.assign with a spread argument returns any, so the compiler does not check the body of assemble. Test such helpers.`
    }
  ]
};
