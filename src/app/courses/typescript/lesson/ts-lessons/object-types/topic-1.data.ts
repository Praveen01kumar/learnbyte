import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `1. Object type basics: describing the shape of an object`,
  paragraphs: [
    `An object type is a description of what an object looks like: which property names it has and what kind of value lives under each name. You write it between curly braces, right where you would normally write string or number. The compiler then uses that description every time the object is created, passed around or read, so a misspelled property or a wrong value type stops you at the editor instead of at 2 a.m. in production.`,
    `Internally the checker treats an object type as a small table that maps property names to types. When you assign a value to something annotated with that table, it walks the table one entry at a time and asks two questions: does the value have this property, and is the value's type assignable to the entry's type? There is no hidden class, no tag and no runtime marker. The object stays exactly the plain JavaScript object it always was, and that is why the emitted file contains no trace of the annotation.`,
    `The syntax is a list of members separated by semicolons, commas or line breaks (all three are legal, pick one and stay consistent). A member is usually name: type, but it can also be a method, an index signature or a call signature, and we will meet those later in the lesson. Writing the shape inline, as we do in this first topic, is perfect for a one-off value. The moment you write the same shape twice you should give it a name, which is the job of topic 2. Optional properties and readonly are the subject of the next lesson, so they only get a passing mention here.`
  ],
  analogy: `Think of a paper registration form with labelled boxes: Name, Age, Phone. The form does not contain anybody's data, it only says which boxes exist and what you are allowed to write in each. An object type is that blank form, and the object is the filled-in copy.`,
  wrongCode: `const profile: { username: string; followers: number; verified: boolean } = {
  username: "mira_reads",
  followers: "1280",
  verified: false,
};`,
  compilerError: `index.ts(3,3): error TS2322: Type 'string' is not assignable to type 'number'.`,
  code: `const profile: { username: string; followers: number; verified: boolean } = {
  username: "mira_reads",
  followers: 1280,
  verified: false,
};

console.log(profile.username + " has " + profile.followers + " followers");`,
  compilerResult: `No errors.`,
  emittedJs: `const profile = {
    username: "mira_reads",
    followers: 1280,
    verified: false,
};
console.log(profile.username + " has " + profile.followers + " followers");`,
  output: `mira_reads has 1280 followers`,
  note: `The annotation sits after the variable name, never inside the braces of the value. If you ever write a type where a value belongs (for example followers: number inside the literal) you get a confusing error about a type being used as a value.`,
  level: `beginner`,
  mistakes: [
    `Using the type as if it were a value: writing const empty = { username: string } instead of const empty: { username: string } = { username: "x" }. The first one tries to read a type at runtime and fails with TS2693.`,
    `Mixing up the separator and the value: a colon in a type means "has the type", an equals sign in a literal means "has the value". Swapping them gives errors that look unrelated to the real mistake.`,
    `Testing a type at runtime, for example if (typeof profile === "Profile"). Types are erased, so typeof can only answer string, number, object and the other built-in tags.`,
    `Repeating a long inline shape in five function signatures. When one copy gets edited and the others do not, you end up with errors that say two identical-looking types are different.`
  ],
  edgeCases: [
    `Property names that are not valid identifiers need quotes in the type: { "content-type": string; 404: string }. Numeric names are allowed, but they behave like string keys at runtime.`,
    `Inline object types print in full inside error messages. A five-property shape appearing in three nested generics produces error text that is hard to read, which is one more reason to name shapes you reuse.`,
    `The annotation decides the variable's type, not the initial value. Declare a variable as { id: number } and assign { id: 1, extra: true } through another variable, and only id is visible from then on.`
  ],
  subsections: [
    {
      heading: `1.1 Inline annotations and nested object types`,
      paragraphs: [
        `A property inside an object type can itself be an object type, and you can nest as deep as the data goes. Each level has its own braces, and the checker verifies each level separately. That matters for the error location: when a deeply nested value is wrong, tsc points at the exact nested property, not at the start of the whole literal.`,
        `You can also mix in arrays and any other type: amenities: string[] sits happily next to a nested rate object. For data that mirrors a JSON document, such as an API response about hotel rooms, writing the shape inline is a quick way to get started. Once you see the same nested block in two places, pull it out and name it.`
      ],
      analogy: `A hotel booking confirmation prints a section called Rate inside the larger confirmation page. The section has its own small set of fields, a price per night and a currency, and the person at reception checks that section as carefully as the top of the page.`,
      wrongCode: `const suite: {
  roomNumber: number;
  floor: number;
  rate: { nightly: number; currency: string };
  amenities: string[];
} = {
  roomNumber: 412,
  floor: 4,
  rate: { nightly: "189", currency: "EUR" },
  amenities: ["balcony", "kettle", "desk"],
};`,
      compilerError: `index.ts(9,11): error TS2322: Type 'string' is not assignable to type 'number'.`,
      code: `const suite: {
  roomNumber: number;
  floor: number;
  rate: { nightly: number; currency: string };
  amenities: string[];
} = {
  roomNumber: 412,
  floor: 4,
  rate: { nightly: 189, currency: "EUR" },
  amenities: ["balcony", "kettle", "desk"],
};

console.log(suite.roomNumber, suite.rate.currency, suite.amenities.length);`,
      compilerResult: `No errors.`,
      output: `412 EUR 3`,
      note: `Nested errors are reported on the innermost wrong property, so read the line and column in the message instead of assuming the whole object is bad.`,
      level: `beginner`
    },
    {
      heading: `1.2 Methods in object types: method syntax versus function-valued properties`,
      paragraphs: [
        `There are two ways to describe a function that lives on an object. Property syntax says push: (score: number) => void, which reads as a property whose value happens to be a function. Method syntax says push(score: number): void, which reads like a method in a class. At runtime the object looks identical in both cases, but the compiler treats them differently when it compares parameter types.`,
        `With strictFunctionTypes (part of strict) a function-valued property is checked contravariantly, which is the safe direction: a handler may only be assigned if it accepts everything the type promises to send it. Method syntax is deliberately exempt and stays bivariant, so a handler that accepts only part of the range is still allowed. The exception exists because many old patterns, arrays being the famous one, depend on it. In your own types prefer property syntax for callbacks you hand out, and method syntax for the behaviour the object itself owns.`
      ],
      analogy: `Picture a feedback box at a cinema that tells visitors it takes either a star count or a short written remark. Property syntax checks the person emptying the box is ready for both. Method syntax only checks that they are ready for something, and trusts the staff to be careful.`,
      wrongCode: `interface RatingSink {
  push: (score: number | string) => void;
}

const numericOnly = (score: number) => console.log(score.toFixed(1));
const sink: RatingSink = { push: numericOnly };
sink.push("4.5");`,
      compilerError: `index.ts(6,28): error TS2322: Type '(score: number) => void' is not assignable to type '(score: string | number) => void'.
  Types of parameters 'score' and 'score' are incompatible.
    Type 'string | number' is not assignable to type 'number'.
      Type 'string' is not assignable to type 'number'.`,
      code: `interface RatingSink {
  push: (score: number | string) => void;
  summary(): string;
}

let total = 0;
let votes = 0;
const sink: RatingSink = {
  push: (score) => {
    total += Number(score);
    votes += 1;
  },
  summary() {
    return votes + " ratings, average " + (total / votes).toFixed(2);
  },
};

sink.push(4);
sink.push("3.5");
console.log(sink.summary());`,
      compilerResult: `No errors.`,
      output: `2 ratings, average 3.75`,
      note: `Rewrite push in the wrong example with method syntax and the numericOnly handler is accepted, then crashes at runtime with "score.toFixed is not a function". Bivariance is a hole you opt into by choosing method syntax.`,
      level: `beginner`
    },
    {
      heading: `1.3 Reading and writing properties: TS2339, typos, adding and deleting`,
      paragraphs: [
        `Once an object has a type, every property access is checked against it. Read a name that is not in the type and tsc stops with TS2339, Property 'x' does not exist on type. If the name is close to a real one, as in a one-letter typo, the message becomes TS2551 and adds a "Did you mean" hint. Without the checker, JavaScript would quietly return undefined for both and the bug would surface three functions later.`,
        `The same rule applies to writing. Assigning to a property that the type does not list is an error, which surprises people coming from plain JavaScript where you can bolt a property onto any object whenever you like. Deleting is restricted too: under strictNullChecks you may only delete a property that is allowed to be missing, otherwise you get TS2790. The type says the property is always there, so removing it would make the type a lie.`,
        `If you really do need an object that grows over time, say so in the type. A dictionary type (topic 4) allows arbitrary keys, and optional properties (next lesson) allow a property to come and go.`
      ],
      analogy: `Imagine a library card catalogue with fixed columns. If you ask the clerk for the "authr" column, they tell you it does not exist and suggest "author". Writing a brand new column into a printed card, or tearing out the title column, is not something the card layout allows.`,
      wrongCode: `const account = { username: "mira_reads", followers: 3 };
console.log(account.folowers);
account.avatarUrl = "mira.png";
delete account.username;`,
      compilerError: `index.ts(2,21): error TS2551: Property 'folowers' does not exist on type '{ username: string; followers: number; }'. Did you mean 'followers'?
index.ts(3,9): error TS2339: Property 'avatarUrl' does not exist on type '{ username: string; followers: number; }'.
index.ts(4,8): error TS2790: The operand of a 'delete' operator must be optional.`,
      code: `const account: { username: string; followers: number; avatarUrl: string } = {
  username: "mira_reads",
  followers: 3,
  avatarUrl: "",
};

account.avatarUrl = "mira.png";
account.followers += 1;
console.log(account.username, account.followers, account.avatarUrl);`,
      compilerResult: `No errors.`,
      output: `mira_reads 4 mira.png`,
      note: `At runtime the wrong version does not crash: it prints undefined and carries on. The compiler is the only thing standing between a typo and silent bad data.`,
      level: `beginner`
    },
    {
      heading: `1.4 Structural typing: shapes, missing properties and property order`,
      paragraphs: [
        `TypeScript compares objects by their shape, not by the name of the type or the place they were created. If a value has every property the target type asks for, with compatible types, it fits. That is called structural typing, and it is the reason a plain object literal can be handed to a function expecting an interface it has never heard of.`,
        `The flip side is the missing-property error. When something is missing, tsc prints TS2741 for a single missing property and TS2739 when several are missing, listing the names. Property order never matters to the type system, so { pages, title } and { title, pages } are the same shape. At runtime the order is real and visible when you print the object, which is why the example below shows two different-looking logs for two values that the compiler considers interchangeable.`,
        `Keys built with a computed property name also take part in all this. If the key expression has a literal type, as a const string does, the compiler records a named property. If the key is just a string, you get an index signature instead (topic 4).`
      ],
      analogy: `A bus pass reader does not care who issued the card or which side of the wallet it came from. It checks that the strip has a valid number and an expiry date. Any card with the right data on it works, regardless of the printed logo.`,
      wrongCode: `type BookRecord = { title: string; pages: number };

const draft = { title: "Salt Roads" };
const record: BookRecord = draft;`,
      compilerError: `index.ts(4,7): error TS2741: Property 'pages' is missing in type '{ title: string; }' but required in type 'BookRecord'.`,
      code: `type BookRecord = { title: string; pages: number };

const fromScanner = { pages: 310, title: "Salt Roads" };
const scanned: BookRecord = fromScanner;

const field = "title";
const labelled = { [field]: "Salt Roads", pages: 310 };
const labelledRecord: BookRecord = labelled;

console.log(scanned, labelledRecord);`,
      compilerResult: `No errors.`,
      emittedJs: `const fromScanner = { pages: 310, title: "Salt Roads" };
const scanned = fromScanner;
const field = "title";
const labelled = { [field]: "Salt Roads", pages: 310 };
const labelledRecord = labelled;
console.log(scanned, labelledRecord);`,
      output: `{ pages: 310, title: 'Salt Roads' } { title: 'Salt Roads', pages: 310 }`,
      note: `For several missing properties the message becomes TS2739: Type '{}' is missing the following properties from type 'BookRecord': title, pages. Same cause, different code, so search for both when you debug.`,
      level: `beginner`
    }
  ]
};
