import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `5. Literal types and unions of primitives: closed sets of allowed values`,
  level: `intermediate`,
  paragraphs: [
    `A literal type is a type that has exactly one value. The text "vip" is a literal type, so are the number 6 and the boolean true. On their own they are curiosities. Joined with the pipe into a union, they describe a closed set of acceptable values, such as "economy" | "standard" | "vip", and the compiler will refuse everything else. For an event ticket desk this replaces a free-text seat class, where a typo creates a ticket nobody can price.`,
    `Inside the checker, string, number and boolean are the wide types, and each literal is a narrower type that fits inside one of them. Literal types are kept where the checker can see the value will not change. A const declaration keeps the literal. A let declaration or an ordinary object property widens it, because someone might assign a different string later. Assignability flows in one direction: "vip" can go into a string, but a plain string cannot go into a "vip" slot. Unions are sets, so a function that accepts a union accepts any member, and the compiler narrows on equality checks, switch statements and typeof.`,
    `The syntax is a type alias, as in type SeatClass = "economy" | "standard" | "vip". Inside a function, a switch over the alias lets you do something clever: in the default branch, assign the variable to a never-typed constant. If you forgot a case, the assignment fails with TS2322, Type is not assignable to type 'never', and the error shows up at the exact line that needs the new case. Literal unions are erased completely at emit time, which makes them cheaper than enums and easy to serialize, at the price of giving no runtime list of the allowed values.`
  ],
  analogy: `A paper booking form with three tick boxes for seat class is a closed set. A form with a blank line that says "write your seat class here" will, sooner or later, collect businness and Vip and the word standard written with a capital S.`,
  wrongCode: `type SeatClass = "economy" | "standard" | "vip";

function seatSurchargeCents(seatClass: SeatClass): number {
  switch (seatClass) {
    case "economy":
      return 0;
    case "standard":
      return 800;
    default: {
      const unhandled: never = seatClass;
      return unhandled;
    }
  }
}`,
  compilerError: `index.ts(10,13): error TS2322: Type 'string' is not assignable to type 'never'.`,
  code: `type SeatClass = "economy" | "standard" | "vip";

function seatSurchargeCents(seatClass: SeatClass): number {
  switch (seatClass) {
    case "economy":
      return 0;
    case "standard":
      return 800;
    case "vip":
      return 2500;
    default: {
      const unhandled: never = seatClass;
      return unhandled;
    }
  }
}

console.log(seatSurchargeCents("vip"), seatSurchargeCents("economy"));`,
  compilerResult: `No errors. In the default branch the compiler has narrowed seatClass to never, so the assignment type-checks only while every member is handled.`,
  output: `2500 0`,
  note: `Add a new seat class to the union and every exhaustive switch in the project lights up red until you handle it. That is the whole point of the never trick.`,
  mistakes: [
    `Typing a parameter as string when only three values make sense. The function then accepts typos and moves the validation into every call site.`,
    `Keeping a let for a literal you want to use as a literal. It widens to string at the declaration, and the later call is rejected.`,
    `Using a default branch that quietly returns a fallback. A new member of the union then gets the fallback without anybody noticing.`
  ],
  edgeCases: [
    `Passing "business" to a SeatClass parameter fails with TS2345, Argument of type '"business"' is not assignable to parameter of type 'SeatClass'. The same literal written inside a variable annotation fails with TS2322 instead.`,
    `Literal unions exist only at compile time. A value that arrives from JSON or a form can be any string, so check it at the boundary, as topic 6 shows.`,
    `Template literal types can multiply: two unions of 300 members each give 90,000 combinations, and a result above 100,000 members stops with TS2590, Expression produces a union type that is too complex to represent. Keep generated unions small, since a huge union slows the editor.`
  ],
  subsections: [
    {
      heading: `5.1 String, number and boolean literal types, and widening`,
      level: `beginner`,
      paragraphs: [
        `Every kind of primitive has literal types. A string literal type is written as the text in quotes, a number literal type is the number, and a boolean literal type is true or false, which means boolean itself is just true | false. When you write const gateOpen = true, the inferred type is the literal true, because a const cannot change. Hover over it in your editor and you will see true, not boolean.`,
        `Widening is what makes this confusing. let evening = "closed" is inferred as string, since the variable can be reassigned and the compiler cannot guess which strings you intend. Passing that variable to a function that wants "open" | "closed" fails with TS2345. There are three ways out: declare the variable with the alias type, use const, or write as const on the initializer. The first is nearly always right, because it documents the intent.`,
        `Number literal types are useful in small closed sets such as dice faces 1 | 2 | 3 | 4 | 5 | 6, or limits like a maximum of 6 tickets per order. They are less useful for large ranges, because TypeScript has no range type. A union of two hundred numbers is possible but not pleasant, and the checker cannot compute arithmetic on them: 3 + 4 is just number.`
      ],
      analogy: `A direction sign at an event gate reads either Entry or Exit, with no third option. A sign that reads Write Here lets people invent their own. A let variable is the second sign, and a const with a literal is the first.`,
      wrongCode: `type GateState = "open" | "closed";

function describeGate(state: GateState): string {
  return \`gate is \${state}\`;
}

let evening = "closed";
console.log(describeGate(evening));`,
      compilerError: `index.ts(8,26): error TS2345: Argument of type 'string' is not assignable to parameter of type 'GateState'.`,
      code: `type GateState = "open" | "closed";

function describeGate(state: GateState): string {
  return \`gate is \${state}\`;
}

const morning = "open";
let evening: GateState = "closed";
evening = "open";

const gateOpen = true;
const maxPerOrder = 6;
console.log(describeGate(morning), describeGate(evening), gateOpen, maxPerOrder);`,
      compilerResult: `No errors. morning has the literal type "open", evening has the alias type, and the two compile in the same call.`,
      output: `gate is open gate is open true 6`,
      note: `Assigning a new value to evening narrows it right away: after evening = "open" the checker already knows the current type is "open", even though the declared type is the whole union.`
    },
    {
      heading: `5.2 Unions as lightweight enums, as const objects and template literal types`,
      level: `intermediate`,
      paragraphs: [
        `A union of string literals does the job of an enum for most programs. It has no emitted code, it prints as plain text in logs and JSON, and it works with any string that arrives from outside after you validate it. The one thing it lacks is a runtime list of the members. When you need the list for a dropdown or for validation, define an object with as const (TypeScript 3.4) and derive the union from it.`,
        `The pattern has three parts: an object of values marked as const, so every property is readonly and keeps its literal type; a typeof of that object, which turns the value into a type; and keyof plus an indexed access, which collect the property types into a union. The emitted JavaScript contains the object and nothing else. The type alias is erased, which the output below makes clear.`,
        `Template literal types, from TypeScript 4.1, take this one step further. The type \`row-\${number}\` describes every string that starts with row- and ends with something number-like, so "row-12" passes and "row-twelve" fails with TS2322. Inside a union, template literals multiply: a pair of unions makes a union of every combination, which is great for typed event names and CSS classes and dangerous when the sets are large.`
      ],
      analogy: `A printed ticket menu at the box office lists the kinds of ticket. The menu is the object, you can read it aloud to the next customer, and the sign above the window that says only these kinds are sold is the type derived from it.`,
      wrongCode: `type RowLabel = \`row-\${number}\`;
const seatRow: RowLabel = "row-twelve";
console.log(seatRow);`,
      compilerError: `index.ts(2,7): error TS2322: Type '"row-twelve"' is not assignable to type '\`row-\${number}\`'.`,
      code: `const TICKET_KINDS = { single: "single", season: "season", group: "group" } as const;
type TicketKind = (typeof TICKET_KINDS)[keyof typeof TICKET_KINDS];
type RowLabel = \`row-\${number}\`;

function basePriceCents(kind: TicketKind): number {
  return kind === TICKET_KINDS.season ? 24000 : kind === TICKET_KINDS.group ? 9000 : 1500;
}

const seatRow: RowLabel = "row-12";
console.log(basePriceCents(TICKET_KINDS.group), basePriceCents("single"), seatRow);
console.log(Object.keys(TICKET_KINDS));`,
      compilerResult: `No errors. TicketKind is "single" | "season" | "group", derived from the object, and no runtime code was written for the two type aliases.`,
      emittedJs: `const TICKET_KINDS = { single: "single", season: "season", group: "group" };
function basePriceCents(kind) {
    return kind === TICKET_KINDS.season ? 24000 : kind === TICKET_KINDS.group ? 9000 : 1500;
}
const seatRow = "row-12";
console.log(basePriceCents(TICKET_KINDS.group), basePriceCents("single"), seatRow);
console.log(Object.keys(TICKET_KINDS));`,
      output: `9000 1500 row-12
[ 'single', 'season', 'group' ]`,
      note: `Prefer the as const object over a TypeScript enum unless you need reverse mapping. The object is ordinary JavaScript that any tool understands.`
    },
    {
      heading: `5.3 typeof narrowing across every primitive`,
      level: `intermediate`,
      paragraphs: [
        `The typeof operator returns one of eight strings: "string", "number", "boolean", "bigint", "symbol", "undefined", "object" and "function". TypeScript knows this list and uses it for narrowing, in an if or in a switch on typeof value. Inside each case the value has the matching primitive type, and string methods, toFixed on numbers and description on symbols all become available.`,
        `There is one trap in that list. typeof null is "object", so a switch that handles all the primitive names still leaves null for the default branch. The compiler follows the same rule and narrows value to null there. The example assigns it to a variable of type null, which would fail if the checker were wrong about this. Handle null with an explicit === null test, and keep the typeof switch for the rest.`,
        `Without narrowing, a union exposes only what every member has in common. Calling .length on a value that might be a number is rejected with TS2339, and the message points at the member that lacks it. This is why unions of primitives pair so well with typeof: write the check once, and the rest of the function is free of casts.`
      ],
      analogy: `The entrance to an event hall sees ticket holders, press passes and staff badges. The guard looks at the badge type first and only then picks the right scanner or the right guest list. Looking at the badge is typeof, and choosing the scanner is the narrowed type.`,
      wrongCode: `type FormValue = string | number | boolean;

function describeValue(value: FormValue): string {
  return \`text of \${value.length} chars\`;
}`,
      compilerError: `index.ts(4,27): error TS2339: Property 'length' does not exist on type 'FormValue'.
  Property 'length' does not exist on type 'number'.`,
      code: `type FieldValue = string | number | boolean | bigint | symbol | null | undefined;

function describeField(value: FieldValue): string {
  switch (typeof value) {
    case "string": return \`text of \${value.length} chars\`;
    case "number": return \`number \${value.toFixed(1)}\`;
    case "boolean": return value ? "yes" : "no";
    case "bigint": return \`big \${value * 2n}\`;
    case "symbol": return \`symbol \${value.description ?? "none"}\`;
    case "undefined": return "missing";
    default: {
      const onlyNull: null = value;
      return String(onlyNull);
    }
  }
}

console.log(describeField("riya"), describeField(3), describeField(true), describeField(5n));
console.log(describeField(Symbol("x")), describeField(undefined), describeField(null));`,
      compilerResult: `No errors. In each case the value is narrowed to exactly one primitive, and in default it is null.`,
      output: `text of 4 chars number 3.0 yes big 10
symbol x missing null`,
      note: `The typeof check for "function" and "object" is relevant to later lessons. For primitives, the first six strings are the ones to learn by heart.`
    },
    {
      heading: `5.4 Object, object, {} and auto-boxing at runtime`,
      level: `advanced`,
      paragraphs: [
        `Three similar-looking types behave very differently. The lowercase object means any non-primitive: arrays, functions and plain objects, and it rejects strings and numbers. The empty type {} accepts any value except null and undefined, which includes primitives. The capital Object, the interface of the global Object, also accepts primitives, since they have toString and friends. In most cases you want none of the three, and a specific shape or a generic constraint will say more.`,
        `Why do primitives fit into object-like types at all? Because of auto-boxing. When you call "ticket".toUpperCase(), the engine wraps the string in a temporary String object, finds the method on String.prototype, calls it, and drops the wrapper. The same happens for (42).toFixed(1). The checker models that: a string value is assignable to the String interface (its apparent type), to Object and to {}, but not to object. Assigning a property onto a primitive, as in word.tag = "x", is rejected at compile time, and in strict-mode JavaScript it throws a TypeError instead of being silently ignored.`,
        `Together these rules explain the earlier warnings about String. When someone writes String in an annotation they are asking for the wrapper interface, which accepts primitive strings but then passes along a type that other functions refuse. A function that takes object is the clearest demonstration: handing it a string is TS2345, because string is not an object type however many methods it borrows.`
      ],
      analogy: `A librarian puts a book on a trolley to carry it to the right shelf, then lifts it off again. The trolley is never part of the book, and nobody files it in the catalogue. Auto-boxing is that trolley: a short-lived carrier that gives a plain value access to methods.`,
      wrongCode: `function isRealObject(value: object): boolean {
  return typeof value === "object";
}

console.log(isRealObject("ticket"));`,
      compilerError: `index.ts(5,26): error TS2345: Argument of type 'string' is not assignable to parameter of type 'object'.`,
      code: `function isRealObject(value: object): boolean {
  return typeof value === "object";
}

const gatePass = { gate: 4 };
const label: Object = "ticket";
const anything: {} = 42;

console.log(isRealObject(gatePass), typeof label, typeof anything);
console.log("ticket".toUpperCase(), (42).toFixed(1), Object("ticket") instanceof String);`,
      compilerResult: `No errors. Both Object and {} accept the primitives, while object accepts only the object literal.`,
      output: `true string number
TICKET 42.0 true`,
      note: `TypeScript 4.8 narrowed what {} means after a null check: unknown narrowed by !== null && !== undefined becomes {}. Knowing the rule helps when you read that type in hover text.`
    }
  ]
};
