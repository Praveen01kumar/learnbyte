import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `4. Case-insensitive header lookups`,
  level: `intermediate`,
  paragraphs: [
    `HTTP header names are case-insensitive by definition, and Node gives you incoming headers with lower case names. Code that reads headers["Content-Type"] compiles in a loosely typed project and finds nothing. The remedy is to store one spelling, lower case, and convert at the door.`,
    `For the type of the lookup function you have a choice. Accept Lowercase<string> and force callers to write lower case names. Or accept any casing of the known names and convert inside. The first is stricter and simpler. The second is friendlier when the function is called from many places.`,
    `The friendly version uses a trick worth remembering: infer what the caller typed as T, then check Lowercase<T> against the known names. If it matches, the parameter type is T itself. If not, the parameter type becomes the set of known names, and the call no longer compiles.`
  ],
  analogy: `A receptionist who asks for your surname understands MILLER, Miller and miller. What she looks up in the register is one spelling, and you never see which.`,
  wrongCode: `interface KnownHeaders {
  "content-type": string;
  "content-length": string;
}

const received: KnownHeaders = { "content-type": "text/csv", "content-length": "912" };
console.log(received["Content-Type"]);`,
  compilerError: `index.ts(7,22): error TS2551: Property 'Content-Type' does not exist on type 'KnownHeaders'. Did you mean 'content-type'?`,
  code: `interface KnownHeaders {
  "content-type": string;
  "content-length": string;
}

type AnyCase<T extends string, Allowed extends string> = Lowercase<T> extends Allowed ? T : Allowed;

function header<T extends string>(
  headers: KnownHeaders,
  name: AnyCase<T, keyof KnownHeaders>,
): string {
  return headers[name.toLowerCase() as keyof KnownHeaders];
}

const received: KnownHeaders = { "content-type": "text/csv", "content-length": "912" };
console.log(header(received, "Content-Type"));
console.log(header(received, "CONTENT-LENGTH"));`,
  compilerResult: `No errors.`,
  output: `text/csv
912`,
  note: `Real programs can often use the built-in Headers class, whose get method ignores case for you. It returns string | null and knows nothing about which names exist, so the typed version still has its uses.`,
  mistakes: [
    `Keeping two spellings in the object as a precaution. Sooner or later only one of them is updated.`,
    `Comparing names with === after converting only one of the two sides.`
  ],
  edgeCases: [
    `Lower-casing a name on each lookup allocates a short string. For millions of lookups a second, convert the name once and pass the normalised form around.`
  ],
  subsections: [
    {
      heading: `4.1 A map that normalises its own keys`,
      level: `intermediate`,
      paragraphs: [
        `Wrapping a Map in a small class puts the conversion in one spot. The public methods accept any string, the private map has Lowercase<string> as its key type, and the compiler guards the inside: if you forget the conversion in a new method, the private map rejects the raw key.`,
        `This protects you from yourself more than from your callers. They cannot see the internal type at all.`
      ],
      analogy: `A pharmacist may be told the name of a medicine in any handwriting. Behind the counter each drawer has one printed label, and nobody opens a drawer based on a scribble.`,
      wrongCode: `class TagIndex {
  private readonly counts = new Map<Lowercase<string>, number>();

  add(tag: string): void {
    this.counts.set(tag, (this.counts.get(tag) ?? 0) + 1);
  }
}`,
      compilerError: `index.ts(5,21): error TS2345: Argument of type 'string' is not assignable to parameter of type 'Lowercase<string>'.
index.ts(5,43): error TS2345: Argument of type 'string' is not assignable to parameter of type 'Lowercase<string>'.`,
      code: `class TagIndex {
  private readonly counts = new Map<Lowercase<string>, number>();

  add(tag: string): this {
    const key = TagIndex.normalise(tag);
    this.counts.set(key, (this.counts.get(key) ?? 0) + 1);
    return this;
  }

  count(tag: string): number {
    return this.counts.get(TagIndex.normalise(tag)) ?? 0;
  }

  private static normalise(tag: string): Lowercase<string> {
    return tag.trim().toLowerCase() as Lowercase<string>;
  }
}

const index = new TagIndex().add("Baking").add("BAKING ").add("bread");
console.log(index.count("baking"), index.count("Bread"), index.count("cakes"));`,
      compilerResult: `No errors.`,
      output: `2 1 0`,
      note: `The normalise step also trims. The type says nothing about spaces, so a comment or a test has to cover that part.`
    },
    {
      heading: `4.2 When two keys fold into one`,
      level: `advanced`,
      paragraphs: [
        `Converting keys can lose data. An object may legally hold both ID and id, and after lower-casing only one of them remains. In the mapped type the property gets the union of both value types. At runtime the last entry wins, without a word.`,
        `If the source is under your control, forbid such objects. If not, detect the collision while converting and decide what to do. Throwing is usually better than picking one at random.`
      ],
      analogy: `Two filing cabinets are merged into one. Most folders fit. Then you find two different folders both called "taxes", and shoving them together would ruin both.`,
      wrongCode: `type LowerKeys<T> = { [K in keyof T as Lowercase<string & K>]: T[K] };

const merged: LowerKeys<{ ID: number; id: string }> = { id: 7 };
const next: number = merged.id + 1;`,
      compilerError: `index.ts(4,22): error TS2365: Operator '+' cannot be applied to types 'string | number' and 'number'.`,
      code: `function foldKeys(source: Record<string, string>): Record<Lowercase<string>, string> {
  const result: Record<Lowercase<string>, string> = {};
  for (const [name, value] of Object.entries(source)) {
    const key = name.toLowerCase() as Lowercase<string>;
    if (Object.hasOwn(result, key)) {
      throw new Error(\`"\${name}" collides with another key\`);
    }
    result[key] = value;
  }
  return result;
}

console.log(foldKeys({ Accept: "text/html", HOST: "shop.test" }));
try {
  foldKeys({ Cookie: "a=1", cookie: "b=2" });
} catch (error) {
  console.log(error instanceof Error ? error.message : "failed");
}`,
      compilerResult: `No errors.`,
      output: `{ accept: 'text/html', host: 'shop.test' }
"cookie" collides with another key`,
      note: `For HTTP headers a repeated name can be legitimate, and the values may have to be combined. Know the rules of your data before you choose between throwing and merging.`
    }
  ]
};
