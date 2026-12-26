import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `2. The matching JavaScript function`,
  level: `intermediate`,
  paragraphs: [
    `Types do not lower letters in a running program, so the second half of the job is a function. It has the same shape as its capitalising cousin: lower the character at index zero and append the remainder. A type parameter keeps the literal, and one assertion inside connects value and type.`,
    `Where do the names come from at runtime? Often from constructor.name, from a field such as __typename in an API response, or from Object.keys. All of these are plain strings for the compiler. If you want an exact result, the source needs a literal type, and for a value from outside that takes a check first.`,
    `Be careful with constructor.name in browser bundles. Minifiers rename classes, and "TicketShop" can become "t" in production. A string that you wrote yourself survives.`
  ],
  analogy: `A translator at a conference needs to hear the sentence before saying it in the other language. Give her an envelope with "something was said" and she cannot begin.`,
  wrongCode: `function uncapitalize(text: string): string {
  return text.charAt(0).toLowerCase() + text.slice(1);
}

const icons = { trainDelay: "clock", trackChange: "arrow" };
console.log(icons[uncapitalize("TrainDelay")]);`,
  compilerError: `index.ts(6,13): error TS7053: Element implicitly has an 'any' type because expression of type 'string' can't be used to index type '{ trainDelay: string; trackChange: string; }'.
  No index signature with a parameter of type 'string' was found on type '{ trainDelay: string; trackChange: string; }'.`,
  code: `function uncapitalize<T extends string>(text: T): Uncapitalize<T> {
  return (text.charAt(0).toLowerCase() + text.slice(1)) as Uncapitalize<T>;
}

const icons = { trainDelay: "clock", trackChange: "arrow" };

const kinds = ["TrainDelay", "TrackChange"] as const;
for (const kind of kinds) {
  console.log(kind, icons[uncapitalize(kind)]);
}`,
  compilerResult: `No errors.`,
  output: `TrainDelay clock
TrackChange arrow`,
  note: `charAt(0) returns an empty string for empty input, whereas text[0].toLowerCase() would throw. The compiler does not warn you about the second form unless noUncheckedIndexedAccess is on.`,
  mistakes: [
    `Returning string from the helper and asserting at the call. The assertion then has to be repeated and is easy to get wrong.`,
    `Depending on constructor.name for keys in code that will be minified.`
  ],
  edgeCases: [
    `For a fixed list of names a constant table is faster to read than a conversion function, and it survives odd names such as iOS.`
  ],
  subsections: [
    {
      heading: `2.1 Type names from an API as keys`,
      level: `intermediate`,
      paragraphs: [
        `GraphQL-style responses label each object with its type name in PascalCase. Your renderers, on the other hand, live in an object with camelCase keys. The union of type names is already part of the data type, so you can derive the renderer keys from it.`,
        `If the server introduces a new type and you add it to the union, the renderers object is incomplete and fails to compile. Exactly what you want.`
      ],
      analogy: `Luggage tags at an airport carry a three-letter code. The belt it goes to has a number. As long as one rule connects the two, nobody has to memorise pairs.`,
      wrongCode: `type Notice =
  | { __typename: "PlatformChange"; platform: number }
  | { __typename: "Cancellation"; reason: string };

const renderers: Record<Uncapitalize<Notice["__typename"]>, string> = {
  platformChange: "blue banner",
};`,
      compilerError: `index.ts(5,7): error TS2741: Property 'cancellation' is missing in type '{ platformChange: string; }' but required in type 'Record<"platformChange" | "cancellation", string>'.`,
      code: `type Notice =
  | { __typename: "PlatformChange"; platform: number }
  | { __typename: "Cancellation"; reason: string };

type Renderers = {
  [N in Notice as Uncapitalize<N["__typename"]>]: (notice: N) => string;
};

const renderers: Renderers = {
  platformChange: (notice) => \`now from platform \${notice.platform}\`,
  cancellation: (notice) => \`cancelled: \${notice.reason}\`,
};

console.log(renderers.platformChange({ __typename: "PlatformChange", platform: 7 }));
console.log(renderers.cancellation({ __typename: "Cancellation", reason: "storm" }));`,
      compilerResult: `No errors.`,
      output: `now from platform 7
cancelled: storm`,
      note: `The mapped type walks over the union members themselves, not over strings. The as clause turns each member into a key, so every renderer receives its own notice type.`
    },
    {
      heading: `2.2 Agreeing on odd input`,
      level: `intermediate`,
      paragraphs: [
        `Two implementations of one rule can disagree. Your type says one thing about "URL", the helper another, and the compiler believes the helper because of the assertion. So whenever the type is more than a plain Uncapitalize, repeat its logic step by step in the function.`,
        `The safest check is a literal annotation in a test. If the annotation compiles and the printed value is the same text, both halves agree for that case.`
      ],
      analogy: `Two clocks in one station are only useful if they show the same time. Which of them is right matters less to a person running for the train.`,
      wrongCode: `type SmartKey<S extends string> = S extends Uppercase<S> ? Lowercase<S> : Uncapitalize<S>;

declare function smartKey<S extends string>(name: S): SmartKey<S>;

const first: "eTA" = smartKey("ETA");`,
      compilerError: `index.ts(5,7): error TS2322: Type '"eta"' is not assignable to type '"eTA"'.`,
      code: `type SmartKey<S extends string> = S extends Uppercase<S> ? Lowercase<S> : Uncapitalize<S>;

function smartKey<S extends string>(name: S): SmartKey<S> {
  const key =
    name === name.toUpperCase()
      ? name.toLowerCase()
      : name.charAt(0).toLowerCase() + name.slice(1);
  return key as SmartKey<S>;
}

const eta: "eta" = smartKey("ETA");
const coach: "coachNumber" = smartKey("CoachNumber");
console.log(eta === "eta", coach === "coachNumber");`,
      compilerResult: `No errors.`,
      output: `true true`,
      note: `Compare the values with === in the test. An annotation alone proves only that the type is right, since the assertion hides what the function returns.`
    }
  ]
};
