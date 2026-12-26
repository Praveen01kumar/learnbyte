import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `6. Deep required, option tables and generics`,
  level: `advanced`,
  paragraphs: [
    `Three situations go beyond a plain wrapper. Nested configuration needs the marker stripped at every level. A table of handlers should cover every option, including the optional ones. And generic code has to say Required<T> without knowing what T is.`,
    `The recursive version is a mapped type that calls itself. As with every deep helper, it must stop at types that are objects technically but values in spirit, such as dates and functions. Put those in a conditional type at the front.`,
    `Use the deep version where a tree of settings has been fully resolved, typically once at start-up. For data that travels through the program it is often better to define the complete type as the main one and derive the looser input from it.`
  ],
  analogy: `A building passes its final inspection only when each floor passes, and each floor only when each room does. The inspector does not, however, open the sealed electricity meter to count its screws.`,
  wrongCode: `type DeepRequired<T> = T extends Date | ((...args: never[]) => unknown)
  ? T
  : { [K in keyof T]-?: DeepRequired<T[K]> };

interface ShopSettings {
  currency?: string;
  mail?: { sender?: string; signature?: string };
}

const live: DeepRequired<ShopSettings> = { currency: "EUR", mail: { sender: "shop@example.com" } };`,
  compilerError: `index.ts(10,61): error TS2741: Property 'signature' is missing in type '{ sender: string; }' but required in type '{ sender: string; signature: string; }'.`,
  code: `type DeepRequired<T> = T extends Date | ((...args: never[]) => unknown)
  ? T
  : { [K in keyof T]-?: DeepRequired<T[K]> };

interface ShopSettings {
  currency?: string;
  mail?: { sender?: string; signature?: string };
  opensOn?: Date;
}

function resolveShop(input: ShopSettings): DeepRequired<ShopSettings> {
  return {
    currency: input.currency ?? "EUR",
    mail: {
      sender: input.mail?.sender ?? "shop@example.com",
      signature: input.mail?.signature ?? "The shop team",
    },
    opensOn: input.opensOn ?? new Date("2025-09-01T00:00:00Z"),
  };
}

const shop = resolveShop({ mail: { signature: "Rosa" } });
console.log(shop.currency, shop.mail.sender, shop.mail.signature);
console.log(shop.opensOn.getUTCFullYear());`,
  compilerResult: `No errors.`,
  output: `EUR shop@example.com Rosa
2025`,
  note: `TypeScript has no built-in deep version. Keep yours in one shared file so that two modules do not end up with different stop lists.`,
  mistakes: [
    `Applying a deep helper to a type that contains class instances with private members. The mapped copy has no private members, and the real instances and the copy are no longer interchangeable.`,
    `Reaching for DeepRequired when only one nested section matters. Wrap that section by name instead.`
  ],
  edgeCases: [
    `Recursive helpers do work on every type they touch. On large generated API types you may notice it as a sluggish editor.`
  ],
  subsections: [
    {
      heading: `6.1 A handler for every option`,
      level: `advanced`,
      paragraphs: [
        `Suppose you print help text, or apply each setting with its own function. The table must have an entry for each option, and a new option should not be forgotten. With the original type as a guide, the optional ones may be left out and nobody notices.`,
        `A mapped type with -? makes every entry compulsory while the options themselves remain optional for callers. If the values are simple strings, satisfies Required<...> or Record does the same job.`
      ],
      analogy: `A phrase book has a translation for each phrase, including those most travellers never use. An empty line in the book is a printing error, even though skipping the phrase on holiday is fine.`,
      wrongCode: `interface MapView {
  zoom?: number;
  layer?: "satellite" | "streets";
}

type Appliers = { [K in keyof MapView]-?: (value: NonNullable<MapView[K]>) => string };

const appliers: Appliers = {
  zoom: (value) => \`zoom to \${value.toFixed(1)}\`,
};`,
      compilerError: `index.ts(8,7): error TS2741: Property 'layer' is missing in type '{ zoom: (value: number) => string; }' but required in type 'Appliers'.`,
      code: `interface MapView {
  zoom?: number;
  layer?: "satellite" | "streets";
}

type Appliers = { [K in keyof MapView]-?: (value: NonNullable<MapView[K]>) => string };

const appliers: Appliers = {
  zoom: (value) => \`zoom to \${value.toFixed(1)}\`,
  layer: (value) => \`show \${value}\`,
};

const examples = { zoom: 12, layer: "streets" } satisfies Required<MapView>;

console.log(appliers.zoom(examples.zoom));
console.log(appliers.layer(examples.layer));`,
      compilerResult: `No errors.`,
      output: `zoom to 12.0
show streets`,
      note: `The parameters are typed from the option they belong to. value is a number in the first function and a union of two literals in the second, with no annotation in sight.`
    },
    {
      heading: `6.2 Required<T> with an unknown T`,
      level: `advanced`,
      paragraphs: [
        `In a generic function the two directions behave as you would hope. A Required<T> can be used as a T, since complete values satisfy looser types. A T cannot be used as Required<T>, whatever T may turn out to be.`,
        `Merging complete defaults with a T is accepted as Required<T>. That is convenient, and it trusts the caller: an explicit undefined in the input still gets through at runtime. A typed reader that checks the value avoids the leap.`
      ],
      analogy: `A full set of keys can stand in wherever "some keys" were requested. Offer "some keys" to a caretaker who needs the full set, and he will count them first.`,
      wrongCode: `function finalize<T extends object>(input: T): Required<T> {
  return input;
}`,
      compilerError: `index.ts(2,3): error TS2322: Type 'T' is not assignable to type 'Required<T>'.
  Type 'object' is not assignable to type 'Required<T>'.`,
      code: `function withDefaults<T extends object>(defaults: Required<T>, input: T): Required<T> {
  return { ...defaults, ...input };
}

function need<T, K extends keyof T>(source: T, key: K): Required<T>[K] {
  const value = source[key];
  if (value === undefined) throw new Error(\`\${String(key)} is required\`);
  return value;
}

interface Alarm {
  hour: number;
  tone?: string;
}

const alarm: Alarm = { hour: 6 };
console.log(withDefaults<Alarm>({ hour: 7, tone: "bell" }, alarm));
console.log(need(alarm, "hour"));
try {
  need(alarm, "tone");
} catch (error) {
  console.log(error instanceof Error ? error.message : "failed");
}`,
      compilerResult: `No errors.`,
      output: `{ hour: 6, tone: 'bell' }
6
tone is required`,
      note: `need is handy at the edge of a system for one or two fields. For a whole object, a validator that reports every gap at once is kinder to the user.`
    }
  ]
};
