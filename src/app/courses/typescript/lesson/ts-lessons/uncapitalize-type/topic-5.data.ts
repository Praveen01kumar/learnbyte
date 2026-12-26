import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `5. Longer names and dynamic access`,
  level: `advanced`,
  paragraphs: [
    `Everything so far handled one prefix. Real names can carry several facts: OrderLineAdded holds an entity and an action, onSeatReleasedOnce a wrapper on both sides. Template patterns can match text on the left and on the right of a placeholder, and conditional types can call themselves to process a name piece by piece.`,
    `This is the point where you should ask whether it is still worth it. A type that parses text is code. It has bugs, it needs tests, and it runs on each keystroke in the editor. Use it where one clever type removes dozens of handwritten names. For a single occurrence, write the name.`,
    `Suffixes are the easy case, since the fixed text ends the pattern. In \${infer Entity}Created the placeholder takes everything in front of the final Created, and the match fails if more text follows it.`
  ],
  analogy: `You can read the year, the district and the serial number out of a licence plate because the positions have a meaning. Try the same with a nickname and you are making things up.`,
  wrongCode: `type EntityOf<Name extends string> =
  Name extends \`\${infer Entity}\${"Added" | "Removed"}\` ? Uncapitalize<Entity> : never;

const entity: EntityOf<"OrderLineAdded"> = "order";`,
  compilerError: `index.ts(4,7): error TS2322: Type '"order"' is not assignable to type '"orderLine"'.`,
  code: `type EntityOf<Name extends string> =
  Name extends \`\${infer Entity}\${"Added" | "Removed"}\` ? Uncapitalize<Entity> : never;

type DomainEvent = "OrderLineAdded" | "VoucherRemoved" | "OrderLineRemoved";
type Entity = EntityOf<DomainEvent>;

const counters: Record<Entity, number> = { orderLine: 0, voucher: 0 };
const log: DomainEvent[] = ["OrderLineAdded", "OrderLineAdded", "VoucherRemoved", "OrderLineRemoved"];

for (const name of log) {
  const entity = name.replace(/(Added|Removed)$/, "");
  const key = (entity.charAt(0).toLowerCase() + entity.slice(1)) as Entity;
  counters[key] += name.endsWith("Added") ? 1 : -1;
}
console.log(counters);`,
  compilerResult: `No errors.`,
  output: `{ orderLine: 1, voucher: -1 }`,
  note: `Two events share the entity orderLine, and the union contains it once. The Record therefore needs two entries for three events.`,
  mistakes: [
    `Parsing with types what could be stored as data. An object { entity: "orderLine", action: "added" } needs no parser.`,
    `Writing a recursive type without a branch that ends it. The compiler stops with TS2589 when the nesting gets too deep.`
  ],
  edgeCases: [
    `A pattern is evaluated for every member of the union you feed it. With hundreds of names, keep the pattern simple and give the result an alias, so the work is not repeated all over the file.`
  ],
  subsections: [
    {
      heading: `5.1 Splitting PascalCase into words`,
      level: `advanced`,
      paragraphs: [
        `To turn SeatMapViewer into seat-map-viewer you go through the text character by character. A capital that is not the first character starts a new word: put a hyphen in front and lower it. The test for "is a capital" compares the character with its own uncapitalised form.`,
        `An accumulator is not necessary here. Uncapitalize takes care of the first character, and the recursive helper deals with the rest.`
      ],
      analogy: `Reading a long German compound aloud you pause where one word ends and the next begins. Learners do that by looking for parts they recognise. Here the capitals are printed in for you.`,
      wrongCode: `type Hyphenate<S extends string> = S extends \`\${infer Char}\${infer Rest}\`
  ? \`\${Char extends Uncapitalize<Char> ? Char : \`-\${Uncapitalize<Char>}\`}\${Hyphenate<Rest>}\`
  : "";
type Kebab<S extends string> = Hyphenate<Uncapitalize<S>>;

const tag: Kebab<"SeatMapViewer"> = "seat-mapviewer";`,
      compilerError: `index.ts(6,7): error TS2322: Type '"seat-mapviewer"' is not assignable to type '"seat-map-viewer"'.`,
      code: `type Hyphenate<S extends string> = S extends \`\${infer Char}\${infer Rest}\`
  ? \`\${Char extends Uncapitalize<Char> ? Char : \`-\${Uncapitalize<Char>}\`}\${Hyphenate<Rest>}\`
  : "";
type Kebab<S extends string> = Hyphenate<Uncapitalize<S>>;

function kebab<S extends string>(name: S): Kebab<S> {
  const first = name.charAt(0).toLowerCase() + name.slice(1);
  return first.replace(/[A-Z]/g, (letter) => "-" + letter.toLowerCase()) as Kebab<S>;
}

const tag: "seat-map-viewer" = kebab("SeatMapViewer");
const single: "timetable" = kebab("Timetable");
console.log(\`<\${tag}>\`, \`<\${single}>\`);`,
      compilerResult: `No errors.`,
      output: `<seat-map-viewer> <timetable>`,
      note: `For a single character Uncapitalize and Lowercase do the same thing. Use whichever makes the sentence easier to read.`
    },
    {
      heading: `5.2 A proxy that answers to getter names`,
      level: `advanced`,
      paragraphs: [
        `Sometimes the conversion has to go the other way round at runtime: the caller uses getPrice(), the data has price, and no method exists. A Proxy can intercept the property access, take the name apart and return a function. The type describes the getters, the handler performs strip and lower.`,
        `Good for adapters in tests or during a migration. For everyday code a plain object is easier to debug, because nothing in a stack trace tells you that a proxy invented the method.`
      ],
      analogy: `A bilingual shop assistant hears "la farine", walks to the shelf labelled "flour" and brings it. The shelf was never relabelled.`,
      wrongCode: `type Getters<T> = {
  [K in keyof T as \`get\${Capitalize<string & K>}\`]: () => T[K];
};

declare function withGetters<T extends object>(data: T): Getters<T>;
const fare = withGetters({ price: 12.5, zone: "B" });
fare.getprice();`,
      compilerError: `index.ts(7,6): error TS2551: Property 'getprice' does not exist on type 'Getters<{ price: number; zone: string; }>'. Did you mean 'getPrice'?`,
      code: `type Getters<T> = {
  [K in keyof T as \`get\${Capitalize<string & K>}\`]: () => T[K];
};

function withGetters<T extends object>(data: T): Getters<T> {
  const proxy = new Proxy(data, {
    get(target, name) {
      const match = /^get([A-Z].*)$/.exec(String(name));
      if (!match) return undefined;
      const field = match[1].charAt(0).toLowerCase() + match[1].slice(1);
      return () => Reflect.get(target, field);
    },
  });
  return proxy as Getters<T>;
}

const fare = withGetters({ price: 12.5, zone: "B" });
console.log(fare.getPrice() * 2, fare.getZone());`,
      compilerResult: `No errors.`,
      output: `25 B`,
      note: `Fields that start with a capital are unreachable through this proxy, for the reason explained in the topic before: the original case cannot be recovered.`
    }
  ]
};
