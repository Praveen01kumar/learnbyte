import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `3. Excess property checks, assignability and weak types`,
  paragraphs: [
    `Structural typing says that an object with extra properties still fits a smaller type. Yet if you write an object literal straight into a typed position and add a property the type does not know, tsc complains. Both statements are true, and understanding why is the key to this topic. The complaint is called the excess property check, and it only fires on fresh object literals: literals that are written right where they are assigned, passed or returned.`,
    `Here is how it works inside the checker. When an object literal expression is first typed, it is marked fresh. If a fresh type is assigned to a target type, the compiler first compares the shapes and then also asks whether every property of the literal is known to the target. Once the literal has been stored in a variable, the freshness flag is dropped, which is why the very same object passes later. The check exists for one reason: a literal you write by hand with a property nobody reads is almost always a typo.`,
    `The topic walks through four ideas. Fresh literals and their error messages come first, then the legitimate ways to deal with the check, then weak types (a related check for types where everything is optional), and finally the subtype rules that explain what the compiler really means by "assignable": width, depth and the broad types object and {}. Version note: in TypeScript 5.0.4 the excess property error is reported as TS2322 or TS2345 with an explanation line underneath. Newer releases print the explanation itself as TS2353, so search for both codes.`
  ],
  analogy: `A customs officer opening a suitcase you have just packed in front of them will question every item that is not on the declaration form. The same suitcase, checked in at the airport hours earlier and carried through the gate in a trolley, is never reopened. Freshness is the difference between those two moments.`,
  wrongCode: `type Movie = { title: string; year: number };

const entry: Movie = { title: "Harbour Lights", year: 1994, director: "A. Rao" };`,
  compilerError: `index.ts(3,61): error TS2322: Type '{ title: string; year: number; director: string; }' is not assignable to type 'Movie'.
  Object literal may only specify known properties, and 'director' does not exist in type 'Movie'.`,
  code: `type Movie = { title: string; year: number };

const raw = { title: "Harbour Lights", year: 1994, director: "A. Rao" };
const entry: Movie = raw;

console.log(entry.title, entry.year);
console.log(Object.keys(entry).join(","));`,
  compilerResult: `No errors.`,
  output: `Harbour Lights 1994
title,year,director`,
  note: `This version compiles because raw is not a fresh literal any more. It is a fix for noisy data you do not control, not a pattern to copy for your own literals, since it switches off the typo detection.`,
  level: `intermediate`,
  mistakes: [
    `Silencing the error with a type assertion (as Movie) instead of fixing the type. The assertion tells tsc to stop checking, so the typo survives.`,
    `Adding a very loose index signature to the target type just to make the red line go away. Every future typo on that type is then accepted as well.`,
    `Believing that a property outside the type is removed at runtime. It is not. The object still carries it, and JSON.stringify or Object.keys will still show it.`,
    `Routing literals through a temporary variable "to make it compile" when the real cause is a misspelled name. The variable path hides the typo for optional properties.`
  ],
  edgeCases: [
    `The check applies recursively: a nested object literal with an unknown property is reported against the nested type, and so are literals inside array literals.`,
    `Against a union target the check is looser. A property counts as known if any member of the union declares it, unless the union is discriminated, in which case tsc narrows to the matching member first.`,
    `Spreading does not count as excess: { ...base, extra: 1 } checks extra, but properties that arrive through the spread are not individually checked.`,
    `Generic parameters are not checked this way. If a function is declared as function save<T>(row: T), any literal is fine because T is inferred from whatever you pass.`
  ],
  subsections: [
    {
      heading: `3.1 Fresh object literals and the unknown-property error`,
      paragraphs: [
        `Whenever a literal appears directly as an argument, a return value or the right side of an annotated declaration, tsc runs the excess property check. The message names the offending property and the target type: Object literal may only specify known properties, and 'x' does not exist in type 'Y'. If the unknown name is close to a real one, you also get a suggestion to write the right name.`,
        `It catches more typos than it seems to. Without it, a misspelled field simply never gets read, the code keeps running on stale defaults, and nobody notices. With a function call it takes an extra moment to read the message, because the compiler may list overloads. Here the standard library helps us with a trap: giving your own function the same name as a global one such as confirm or open makes tsc try both signatures. Pick a distinctive name.`
      ],
      analogy: `A receptionist handing out registration forms notices instantly if you wrote "nigths" instead of "nights" in a box. Without that check the form is filed, and the housekeeping team prepares a room for zero nights.`,
      wrongCode: `interface Booking {
  guest: string;
  nights: number;
}

function acceptBooking(booking: Booking): string {
  return booking.guest + " for " + booking.nights + " nights";
}

console.log(acceptBooking({ guest: "Ines Duarte", nigths: 3 }));`,
      compilerError: `index.ts(10,51): error TS2345: Argument of type '{ guest: string; nigths: number; }' is not assignable to parameter of type 'Booking'.
  Object literal may only specify known properties, but 'nigths' does not exist in type 'Booking'. Did you mean to write 'nights'?`,
      code: `interface Booking {
  guest: string;
  nights: number;
}

function acceptBooking(booking: Booking): string {
  return booking.guest + " for " + booking.nights + " nights";
}

console.log(acceptBooking({ guest: "Ines Duarte", nights: 3 }));

const weekend: Booking[] = [
  { guest: "Tomas Reyes", nights: 2 },
  { guest: "Aiko Mori", nights: 1 },
];
console.log(weekend.map(acceptBooking));`,
      compilerResult: `No errors.`,
      output: `Ines Duarte for 3 nights
[ 'Tomas Reyes for 2 nights', 'Aiko Mori for 1 nights' ]`,
      note: `Read the first line of the message for the property name and the last line for the suggestion. In TS 5.0.4 the wrapper code can be TS2322, TS2345 or TS2769, depending on where the literal sits.`,
      level: `intermediate`
    },
    {
      heading: `3.2 Dealing with the check legitimately`,
      paragraphs: [
        `There are four honest responses, and which one fits depends on why the extra property is there. If the property belongs, add it to the type. If the object comes from somewhere else, such as a form or a parsed response, assign it to a variable first, which drops freshness. If the type is deliberately open to extras, give it an index signature with a value type that matches. And if you want to check a literal against a type without widening it, use satisfies, available from TypeScript 4.9.`,
        `The temporary variable is the quick one and also the dangerous one. It is a fine tool for data that arrived from outside your code, and a poor one for a literal you typed yourself, since it also switches off the typo check. The index signature trades strictness for openness on purpose: the type states that any other key must hold a string, and every key you add is still checked against that. Note that satisfies keeps the excess check, because its job is to validate a literal against a type.`
      ],
      analogy: `A mailing label has a fixed set of fields, but a courier may allow a free-text "notes" line for anything else. You can add a field to the label design, put the extra detail on a separate note stapled to the box, or switch to a label with a notes line. What you should not do is write random words wherever there is space.`,
      wrongCode: `type ProfilePatch = { username: string };

function applyPatch(patch: ProfilePatch): string {
  return patch.username;
}

console.log(applyPatch({ username: "mira_reads", theme: "dark" }));`,
      compilerError: `index.ts(7,50): error TS2345: Argument of type '{ username: string; theme: string; }' is not assignable to parameter of type 'ProfilePatch'.
  Object literal may only specify known properties, and 'theme' does not exist in type 'ProfilePatch'.`,
      code: `type ProfilePatch = { username: string };
type LoosePatch = { username: string; [extra: string]: string };

function applyPatch(patch: ProfilePatch): string {
  return patch.username;
}
function countFields(patch: LoosePatch): number {
  return Object.keys(patch).length;
}

const fromForm = { username: "mira_reads", theme: "dark" };
console.log(applyPatch(fromForm));
console.log(countFields({ username: "mira_reads", theme: "dark" }));

const checked = { username: "mira_reads", theme: "dark" } satisfies LoosePatch;
console.log(checked.theme);`,
      compilerResult: `No errors.`,
      output: `mira_reads
2
dark`,
      note: `Pick the cure by asking what the extra property is: a real field (change the type), foreign data (variable), an open-ended bag (index signature) or a mistake (delete it).`,
      level: `intermediate`
    },
    {
      heading: `3.3 Weak types and the TS2559 error`,
      paragraphs: [
        `A weak type is an object type in which every property is optional. Optional properties are the topic of the next lesson, but the rule that guards them belongs here. Normally an empty or unrelated object is assignable to such a type, because there is nothing required to be missing. That would make every object assignable to every weak type, so the compiler adds one rule: the source must share at least one property with a weak target.`,
        `The error is TS2559, Type 'X' has no properties in common with type 'Y'. It is aimed at the classic mistake of handing a configuration object with the wrong keys to a function that has only optional settings. Without it, the call would compile, every setting would silently fall back to its default, and you would wonder why your options do nothing. The check also kicks in for variables, not just fresh literals, which is what makes it useful.`
      ],
      analogy: `Imagine a survey where every question is optional. If somebody hands in a sheet that answers none of the questions on your form, you would want to know that they filled in the wrong survey, not pretend that they answered everything with "skip".`,
      wrongCode: `type NotificationPrefs = { email?: boolean; sms?: boolean };

const incoming = { push: true };
const prefs: NotificationPrefs = incoming;`,
      compilerError: `index.ts(4,7): error TS2559: Type '{ push: boolean; }' has no properties in common with type 'NotificationPrefs'.`,
      code: `type NotificationPrefs = { email?: boolean; sms?: boolean };

const fromForm = { sms: true, push: true };
const prefs: NotificationPrefs = fromForm;

console.log(prefs);`,
      compilerResult: `No errors.`,
      output: `{ sms: true, push: true }`,
      note: `A single overlapping property is enough to pass the check, even if the other properties are unrelated. The rule detects "nothing in common", it does not detect "mostly wrong".`,
      level: `intermediate`
    },
    {
      heading: `3.4 Width, depth and the broad types object and {}`,
      paragraphs: [
        `Assignability is subtyping, and there are two directions in which an object type can be more specific. Width means more properties: a value with extra properties is a subtype of one with fewer, so it fits wherever the smaller shape is expected. Depth means narrower property types: a property of type "gold" fits a slot of type string. The checker applies both rules recursively, property by property, and the error message names the path of the first mismatch, such as card.tier.`,
        `At the very top of the hierarchy sit the broad types. object accepts anything that is not a primitive, which includes arrays and functions. {} accepts anything that is not null or undefined, so strings and numbers are fine. The capitalised Object type behaves like {} and is best avoided. unknown accepts everything but lets you do almost nothing without narrowing, which makes it the right choice for "I do not know yet". The upshot of width subtyping is also a privacy trap: narrowing an object's type does not remove its extra properties at runtime.`
      ],
      analogy: `A driving licence that also lists a motorcycle class still counts as a licence for a car. That is width. A licence reading "valid in Europe" satisfies a rental desk that only asks for "valid somewhere". That is depth. Neither document gets shorter when the desk reads it.`,
      wrongCode: `type Contact = { fullName: string; card: { id: number; tier: string } };

const contact: Contact = { fullName: "Dana Whitfield", card: { id: 4411, tier: "gold" } };
const strictTier: { card: { tier: "gold" | "silver" } } = contact;`,
      compilerError: `index.ts(4,7): error TS2322: Type 'Contact' is not assignable to type '{ card: { tier: "gold" | "silver"; }; }'.
  The types of 'card.tier' are incompatible between these types.
    Type 'string' is not assignable to type '"gold" | "silver"'.`,
      code: `type Contact = { fullName: string; card: { id: number; tier: string } };

const premium = {
  fullName: "Dana Whitfield",
  loanLimit: 20,
  card: { id: 4411, tier: "gold" as const, renewals: 2 },
};

const contact: Contact = premium;
const asObject: object = contact;
const asNonNullish: {} = contact.fullName;

console.log(contact.card.tier, typeof asObject, typeof asNonNullish);
console.log(JSON.stringify(contact));`,
      compilerResult: `No errors.`,
      output: `gold object string
{"fullName":"Dana Whitfield","loanLimit":20,"card":{"id":4411,"tier":"gold","renewals":2}}`,
      note: `JSON.stringify(contact) prints loanLimit and renewals as well, because narrowing the type changes nothing at runtime. Build an explicit public copy before you send an object to a client.`,
      level: `advanced`
    }
  ]
};
