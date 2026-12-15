import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `5. Extending, combining and reshaping object types`,
  paragraphs: [
    `Real applications never have just one flat shape. An admin profile is a basic profile plus permissions; a search result is either a film or a series; an update form is a booking with every field optional. Instead of copying properties from type to type, TypeScript gives you operators that build new object types out of existing ones, so that one fact lives in one place.`,
    `There are four moving parts. extends on an interface adds members to a base shape. The intersection operator & merges two types so the result has the members of both. The union operator | says a value is one of several shapes. And the utility types Pick, Omit and Partial cut an existing shape down or loosen it. Internally an intersection is a type that holds a list of constituents and looks every property up in all of them. A union is a list of alternatives, and the checker only lets you touch what all of them share until you narrow.`,
    `Value-level syntax mirrors the type level. Destructuring pulls properties out of an object, and spread copies them into a new one. Both are plain JavaScript, so what tsc adds is the typing of the result. Keep one rule in your head throughout: types combine by composition, values combine by copying, and the copy is shallow.`
  ],
  analogy: `A uniform shop sells a base shirt, and you can order it with a company logo, or with a name tag, or both. You do not redraw the shirt for each order, you stack decorations on the base. Extending and intersecting object types is the same stacking.`,
  wrongCode: `interface BasicProfile {
  id: string;
  handle: string;
}

interface AdminProfile extends BasicProfile {
  id: number;
  permissions: string[];
}`,
  compilerError: `index.ts(6,11): error TS2430: Interface 'AdminProfile' incorrectly extends interface 'BasicProfile'.
  Types of property 'id' are incompatible.
    Type 'number' is not assignable to type 'string'.`,
  code: `interface BasicProfile {
  id: number;
  handle: string;
}

interface AdminProfile extends BasicProfile {
  permissions: string[];
}

type Audited = { lastLogin: string };
type AuditedAdmin = AdminProfile & Audited;

const root: AuditedAdmin = {
  id: 1,
  handle: "root",
  permissions: ["users", "billing"],
  lastLogin: "2026-12-14",
};
console.log(root.handle, root.permissions.length, root.lastLogin);`,
  compilerResult: `No errors.`,
  output: `root 2 2026-12-14`,
  note: `extends tells you about a conflict at the declaration, which is the earliest place to find out. An intersection with the same conflict stays silent until somebody tries to build a value.`,
  level: `intermediate`,
  mistakes: [
    `Reaching for & when you wanted extends and ending up with a property of type never that no value can satisfy, with the error showing up far from the declaration.`,
    `Spreading in the wrong order. { ...changes, ...member } lets the old values overwrite the new ones, so the update looks like it did nothing.`,
    `Assuming that a spread copy is deep. { ...member } copies the reference to member.address, so mutating the copy's address changes the original too.`,
    `Using Partial for every kind of update form. It makes every field optional, including the ones that must always be present. Combine Pick and Partial when only some fields may change.`
  ],
  edgeCases: [
    `Omit is not distributive. Omit applied to a union returns a single object type with only the keys common to all members, which usually destroys the discriminant. Write a distributive helper or omit before you build the union.`,
    `An interface can extend several bases at once, and it can extend an object type alias, but it cannot extend a union alias because the members would not be statically known.`,
    `An intersection of two primitives, such as string & number, reduces to never. An intersection of two object types with conflicting literal discriminants reduces the entire type to never.`,
    `Performance: deep chains of intersections are re-resolved each time tsc needs them, while interface extends is resolved once per declaration. For public types in big projects, extending is the cheaper choice.`
  ],
  subsections: [
    {
      heading: `5.1 interface extends versus the & operator, and what a conflict does`,
      paragraphs: [
        `When you use extends, the derived interface must stay assignable to its base. If you redeclare a property with an incompatible type, tsc reports TS2430, Interface X incorrectly extends interface Y, and tells you which property disagrees. You may narrow a property in the derived interface, for instance from string to a literal union, because the narrower type is still assignable to the wider one.`,
        `An intersection has no such guard. A & B simply claims that a value is both, and for a property that appears in both, the property type is the intersection of the two property types. If the types are compatible, that gives a narrower type. If they are not, as with string and number, the property becomes never and no value can ever fill it. The error then appears at the place where somebody builds a value, with a message about never that does not mention the conflict. If you see "Type 'x' is not assignable to type 'never'" on a property that should be fine, look for an intersection.`
      ],
      analogy: `Two clubs each hand you a membership card. If both cards list a favourite colour, being a member of both clubs only works if the colour you named agrees. If one club insists on "blue" and the other on "red", there is no way to hold both memberships honestly.`,
      wrongCode: `type Staff = { id: string; fullName: string };
type Volunteer = { id: number; hours: number };
type StaffVolunteer = Staff & Volunteer;

const helper: StaffVolunteer = { id: "s-1", fullName: "Lena Okafor", hours: 12 };`,
      compilerError: `index.ts(5,34): error TS2322: Type 'string' is not assignable to type 'never'.`,
      code: `type Borrower = { id: number; tier: string };
type GoldOnly = { tier: "gold"; perks: string[] };
type GoldBorrower = Borrower & GoldOnly;

const gold: GoldBorrower = { id: 4, tier: "gold", perks: ["priority holds"] };
console.log(gold.tier, gold.perks.length);`,
      compilerResult: `No errors.`,
      output: `gold 1`,
      note: `Hover over GoldBorrower in your editor and you will see that tier is "gold": the intersection of string and "gold" is simply "gold". Compatible properties merge, conflicting ones collapse.`,
      level: `intermediate`
    },
    {
      heading: `5.2 Unions of object types, the common-properties rule and discriminants`,
      paragraphs: [
        `A union of object types means a value is exactly one of the alternatives, and the compiler does not know which. Property access therefore follows the common-properties rule: you may read only the properties that exist in every member. Reading one that exists in some members but not others fails with TS2339, and the message names the member that lacks it. That is the checker protecting you from reading seasons off a film.`,
        `To get at the member-specific properties you have to narrow. The cleanest way is a discriminant property, a field with a literal type that differs between members, such as kind: "film" and kind: "series". Comparing it inside an if narrows the value to the matching member. When no such field exists you can narrow with the in operator: "seasons" in item narrows to the members that declare that property. A full treatment of discriminated unions comes in the module on core concepts; here the point is simply to recognise why the compiler refuses the access.`
      ],
      analogy: `A bakery box might hold a croissant or a loaf, and the lid is closed. You can say that whatever is inside has a price, but you cannot ask how many slices it has until you open the lid and find out which kind of bread it is.`,
      wrongCode: `type Film = { kind: "film"; title: string; runtime: number };
type Series = { kind: "series"; title: string; seasons: number };

function describeTitle(item: Film | Series): string {
  return item.title + ", " + item.seasons + " seasons";
}`,
      compilerError: `index.ts(5,35): error TS2339: Property 'seasons' does not exist on type 'Film | Series'.
  Property 'seasons' does not exist on type 'Film'.`,
      code: `type Film = { kind: "film"; title: string; runtime: number };
type Series = { kind: "series"; title: string; seasons: number };
type Entry = Film | Series;

function label(item: Entry): string {
  if (item.kind === "film") {
    return item.title + " (" + item.runtime + " min)";
  }
  return item.title + " (" + item.seasons + " seasons)";
}

function isSeries(item: Entry): boolean {
  return "seasons" in item;
}

const shelf: Entry[] = [
  { kind: "film", title: "Harbour Lights", runtime: 112 },
  { kind: "series", title: "Night Ferry", seasons: 3 },
];
console.log(shelf.map(label), shelf.map(isSeries));`,
      compilerResult: `No errors.`,
      output: `[ 'Harbour Lights (112 min)', 'Night Ferry (3 seasons)' ] [ false, true ]`,
      note: `Reading item.title above the if works without narrowing because both members declare it. Add a property to only one member and every shared read of that name will start failing.`,
      level: `intermediate`
    },
    {
      heading: `5.3 Pick, Omit and Partial: a first look, and composition over giant types`,
      paragraphs: [
        `The standard library ships helpers that derive new object types from an old one. Pick<T, Keys> keeps only the listed properties. Omit<T, Keys> keeps everything except the listed properties. Partial<T> makes every property optional, which suits an update payload where only the changed fields are sent. We use them here in their simplest form and meet the machinery behind them (mapped types) in the intermediate module.`,
        `They are also an argument for composition. One 40-property User interface that every function accepts invites every function to depend on all 40 fields. Small shapes that describe what a function actually reads, such as a BookingSummary with two fields, keep the code honest and the tests short. The picked keys are checked against keyof T, so a typo or a field that was later removed produces TS2344 on the Pick, not a silent undefined.`
      ],
      analogy: `A hotel's full guest record holds ID scans, payment details and room preferences. The breakfast team only needs the guest name and the number of nights. Handing them a printout with just those two lines is both safer and quicker than giving them the entire file.`,
      wrongCode: `interface Booking {
  id: number;
  guest: string;
  nights: number;
  roomNumber: number;
}

type Contact = Pick<Booking, "guest" | "phone">;`,
      compilerError: `index.ts(8,30): error TS2344: Type '"guest" | "phone"' does not satisfy the constraint 'keyof Booking'.
  Type '"phone"' is not assignable to type 'keyof Booking'.`,
      code: `interface Booking {
  id: number;
  guest: string;
  nights: number;
  roomNumber: number;
}

type BookingSummary = Pick<Booking, "guest" | "nights">;
type NewBooking = Omit<Booking, "id">;
type BookingChanges = Partial<Booking>;

function applyChanges(current: Booking, changes: BookingChanges): Booking {
  return { ...current, ...changes };
}

const base: Booking = { id: 9, guest: "Ines Duarte", nights: 2, roomNumber: 305 };
const draft: NewBooking = { guest: "Tomas Reyes", nights: 1, roomNumber: 118 };
const summary: BookingSummary = applyChanges(base, { nights: 4 });
console.log(summary.guest, summary.nights, Object.keys(draft).length);`,
      compilerResult: `No errors.`,
      output: `Ines Duarte 4 3`,
      note: `Assigning the full Booking returned by applyChanges to a BookingSummary variable is legal because of width subtyping, but the extra fields are still there at runtime. Pick changes the type, not the data.`,
      level: `intermediate`
    },
    {
      heading: `5.4 Destructuring with types, spread results and immutable nested updates`,
      paragraphs: [
        `Destructuring pulls properties out of an object into variables, and the types follow along. The renaming syntax is the one that confuses people: in { fullName: displayName }, the name before the colon is the property being read and the name after it is the new variable, so no type is written there. To annotate a destructured parameter you put the type after the whole pattern. Writing { fullName: string } means "read fullName and call it string", which then fails with TS7031 because the binding has no type.`,
        `Spread builds a new object by copying the own enumerable properties of the sources in order, with later ones winning, and tsc types the result by merging them the same way. For a nested update you must spread at every level you touch, or the copy shares the nested object with the original. Object.assign({}, a, b) does the same copy but returns the intersection type of its arguments, which makes it a bit rougher than spread. Whichever you pick, classes lose their methods when spread, because methods live on the prototype and spread only copies own properties.`
      ],
      analogy: `Photocopying a form copies the writing, but if one box on the form says "see attached sheet" then both copies still point to the same sheet. Changing the attached sheet changes what both forms say. To really change one, you photocopy the attachment too.`,
      wrongCode: `interface Member {
  id: number;
  fullName: string;
  loans: number;
}

function badge({ fullName: string, loans: number }): string {
  return string + " has " + number + " loans";
}`,
      compilerError: `index.ts(7,28): error TS7031: Binding element 'string' implicitly has an 'any' type.
index.ts(7,43): error TS7031: Binding element 'number' implicitly has an 'any' type.`,
      code: `interface Member {
  id: number;
  fullName: string;
  loans: number;
  address: { city: string; postcode: string };
}

function badge({ fullName, loans }: Member): string {
  return fullName + " has " + loans + " loans";
}

function relocate(member: Member, city: string): Member {
  return { ...member, address: { ...member.address, city } };
}

const dana: Member = { id: 7, fullName: "Dana Whitfield", loans: 2, address: { city: "Leeds", postcode: "LS1 4AB" } };
const moved = relocate(dana, "York");
const { fullName: displayName, address: { city: currentCity }, loans = 0 } = moved;
console.log(badge(moved), displayName, currentCity, loans, dana.address.city);`,
      compilerResult: `No errors.`,
      output: `Dana Whitfield has 2 loans Dana Whitfield York 2 Leeds`,
      note: `The default in loans = 0 is legal even though loans is always present. It matters once a property can be missing, which the next lesson covers.`,
      level: `intermediate`
    }
  ]
};
