import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `5. Functions that accept derived names`,
  level: `advanced`,
  paragraphs: [
    `Consider an API where the caller subscribes with the handler name, or passes the plain event name and expects the right payload in the callback. Both are generic functions with a type parameter constrained to the known events. The parameter is inferred from the string argument, and the rest of the signature is computed from it.`,
    `Inference works through a template too. If a parameter has the type on\${Capitalize<K>}, that is a computed position, and TypeScript is reluctant to run Capitalize backwards. A more dependable design infers the plain event name and computes the handler name from it, or keeps a mapped handler type and indexes into that.`
  ],
  analogy: `Ask a cloakroom attendant for "coat 27" and you get your coat. Describe a number painted on the back of the ticket in mirror writing, and somebody has to do extra work to understand you.`,
  wrongCode: `interface DoorEvents {
  opened: { by: string };
  jammed: { floor: number };
}

declare function listen<K extends keyof DoorEvents>(
  event: K,
  handler: (payload: DoorEvents[K]) => void,
): void;

listen("jammed", (payload) => console.log(payload.by));`,
  compilerError: `index.ts(11,51): error TS2339: Property 'by' does not exist on type '{ floor: number; }'.`,
  code: `interface DoorEvents {
  opened: { by: string };
  jammed: { floor: number };
}

type DoorHandlers = {
  [K in keyof DoorEvents as \`on\${Capitalize<K>}\`]?: (payload: DoorEvents[K]) => void;
};

function dispatch<K extends keyof DoorEvents>(
  handlers: DoorHandlers,
  event: K,
  payload: DoorEvents[K],
): boolean {
  const name = \`on\${event.charAt(0).toUpperCase()}\${event.slice(1)}\`;
  const table = handlers as Record<string, ((payload: DoorEvents[K]) => void) | undefined>;
  const handler = table[name];
  handler?.(payload);
  return handler !== undefined;
}

const lobby: DoorHandlers = { onJammed: ({ floor }) => console.log("stuck on floor", floor) };
console.log(dispatch(lobby, "jammed", { floor: 3 }));
console.log(dispatch(lobby, "opened", { by: "Ravi" }));`,
  compilerResult: `No errors.`,
  output: `stuck on floor 3
true
false`,
  note: `The assertion on handlers forgets which payload belongs to which name. The signature of dispatch still protects callers, so the loose part is confined to three lines.`,
  mistakes: [
    `Typing the handler parameter as (payload: unknown) => void because the generic version looked long. Callers then have to cast in every callback.`,
    `Making a function generic in both the event and the payload. Two independent parameters no longer have to match each other.`
  ],
  edgeCases: [
    `Large generated unions slow the editor. If autocomplete becomes sluggish, reduce the number of combined names before you blame the machine.`
  ],
  subsections: [
    {
      heading: `5.1 From snake_case to camelCase`,
      level: `advanced`,
      paragraphs: [
        `Database columns often arrive as created_at while your code wants createdAt. A recursive conditional type can convert the names: split at the first underscore with infer, keep the head, capitalise the converted tail. The recursion ends when no underscore is left.`,
        `You then remap the keys of a row type with it. As always the values need a real conversion at runtime, and both halves must agree on odd cases such as a double or trailing underscore.`
      ],
      analogy: `Closing up a paragraph for a road sign, you remove the gaps and give each later word a capital so that people can still see where it begins.`,
      wrongCode: `type Camel<S extends string> = S extends \`\${infer Head}_\${infer Tail}\`
  ? \`\${Head}\${Capitalize<Camel<Tail>>}\`
  : S;

const column: Camel<"last_login_at"> = "lastLoginat";`,
      compilerError: `index.ts(5,7): error TS2322: Type '"lastLoginat"' is not assignable to type '"lastLoginAt"'.`,
      code: `type Camel<S extends string> = S extends \`\${infer Head}_\${infer Tail}\`
  ? \`\${Head}\${Capitalize<Camel<Tail>>}\`
  : S;
type CamelRow<T> = { [K in keyof T as Camel<string & K>]: T[K] };

function camelRow<T extends object>(row: T): CamelRow<T> {
  const entries = Object.entries(row).map(([key, value]) => [
    key.replace(/_([^_]*)/g, (_match, word: string) => word.charAt(0).toUpperCase() + word.slice(1)),
    value,
  ]);
  return Object.fromEntries(entries) as CamelRow<T>;
}

const member = camelRow({ member_id: 81, last_login_at: "2024-03-09", active: true });
console.log(member.memberId, member.lastLoginAt, member.active);`,
      compilerResult: `No errors.`,
      output: `81 2024-03-09 true`,
      note: `Recursion over a short name is cheap. Running it over hundreds of tables with fifty columns each is where you start to notice compile time.`
    },
    {
      heading: `5.2 Inside a generic function the result is deferred`,
      level: `advanced`,
      paragraphs: [
        `While T is still a type parameter, Capitalize<T> cannot be computed. The checker keeps it as an unfinished expression and compares it only in simple ways. So even returning the string "Lamp" from a function that promises Capitalize<T> is an error, and so is returning a plain string.`,
        `This is not a flaw you can configure away. The function has to work for every T, and the compiler has no proof about yours. Either assert in one place, as the helper earlier did, or drop the generic and use a concrete union, for which everything is computed on the spot.`
      ],
      analogy: `A cheque with the amount left blank cannot be compared with a bill. Once someone fills in the figure, the comparison takes a second.`,
      wrongCode: `function heading<T extends string>(text: T): Capitalize<T> {
  return text.charAt(0).toUpperCase() + text.slice(1);
}`,
      compilerError: `index.ts(2,3): error TS2322: Type 'string' is not assignable to type 'Capitalize<T>'.`,
      code: `type Section = "news" | "sport" | "opinion";

const headings: { [K in Section]: Capitalize<K> } = {
  news: "News",
  sport: "Sport",
  opinion: "Opinion",
};

function heading<K extends Section>(section: K): { [P in Section]: Capitalize<P> }[K] {
  return headings[section];
}

const front = heading("sport");
console.log(front, front.length);`,
      compilerResult: `No errors.`,
      output: `Sport 5`,
      note: `A lookup table needs no assertion at all, and the compiler verifies each entry. For a handful of fixed names it beats the clever helper.`
    }
  ]
};
