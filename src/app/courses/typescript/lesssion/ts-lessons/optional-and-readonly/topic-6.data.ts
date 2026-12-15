import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `6. Advanced: exactOptionalPropertyTypes, mapped modifiers, variance and the runtime boundary`,
  level: `advanced`,
  paragraphs: [
    `Everything so far assumed the default meaning of the question mark, and that meaning depends on compiler flags. With strictNullChecks on, which strict implies, an optional property reads as T | undefined. With strictNullChecks off, undefined and null belong to every type, so the question mark only controls whether the key may be omitted, and a read gives you plain T that can still blow up at runtime. Turning the flag off is how legacy code bases end up with TypeError messages that the type checker could have predicted.`,
    `On top of that there is exactOptionalPropertyTypes, added in TypeScript 4.4 and not part of strict. It makes phone?: string mean "absent, or a string", not "absent, undefined or a string". The difference is real at runtime: a missing key and a key holding undefined behave differently under in, Object.keys, JSON.stringify and spread. The flag lets the type system tell them apart, and it also requires strictNullChecks to be on.`,
    `The rest of the topic deals with where these modifiers travel. Homomorphic mapped types like Pick, Omit, Partial, Required and Readonly keep or change the question mark and readonly in predictable ways. Readonly arrays are covariant in a way that is safe, where mutable arrays are covariant in a way that is not. Const type parameters (TypeScript 5.0) infer readonly literal types for generic functions. And since none of it exists at runtime, anything crossing a boundary, such as JSON or a form post, needs a real check.`,
    `If you are adding readonly to an existing code base, go in small steps. Start with new code and with value types such as configuration, money and identifiers. Change function parameters to readonly arrays first, since that widens what callers can pass and breaks nothing. Then mark interface properties readonly one module at a time, and fix the real mutation bugs the compiler reports instead of casting them away. Leave classes with heavy internal mutation alone until last.`
  ],
  analogy: `A food label on a packet says "may contain nuts". That sentence means one thing in a country with strict labelling laws and quite another where labels are only advice. Compiler flags change what the same words on the label are allowed to promise, so always check which rules you are working under.`,
  tsconfig: `{
  "compilerOptions": {
    "target": "ES2022",
    "module": "commonjs",
    "strict": true,
    "strictNullChecks": false
  }
}`,
  code: `interface SignupForm {
  email: string;
  phone?: string;
}

const form: SignupForm = { email: "asha@example.com" };

try {
  console.log(form.phone.length);
} catch (error) {
  console.log((error as Error).message);
}`,
  note: `This block uses strict with strictNullChecks switched off, which is not a recommended setup. It is shown so you can recognise the symptom: the compiler said nothing and the program still crashed.`,
  mistakes: [
    `Turning strictNullChecks off to get a migration "unblocked". Every optional property then stops warning you, and the flag is hard to re-enable later because of the number of errors that appear at once.`,
    `Enabling exactOptionalPropertyTypes in an existing project in one step. Hundreds of places that wrote undefined into optional fields fail at once. Turn it on in a branch and fix them by adding | undefined where undefined is really meant.`,
    `Trusting a type on data that came from outside. JSON.parse, form posts and query strings are never checked by TypeScript, whatever you annotate.`
  ],
  edgeCases: [
    `Optional properties and generics: for T[K] where K is an optional key, the result includes undefined. For a generic function that reads obj[key], you often need NonNullable<T[K]> or a check before using the result.`,
    `The in operator narrows unions by key. In the true branch of "phone" in value you keep the members that declare phone, optional or required. In the false branch the members where phone is optional stay in the union, because a missing key is still possible there, and only the members where it is required are dropped.`,
    `exactOptionalPropertyTypes changes assignability between types: { a?: string | undefined } is no longer assignable to { a?: string }, though the reverse still works (TS2375). Libraries compiled with different flags can disagree on a shared type, so check the flag in published .d.ts files.`
  ],
  subsections: [
    {
      heading: `6.1 exactOptionalPropertyTypes (TypeScript 4.4)`,
      level: `advanced`,
      paragraphs: [
        `With the flag on, an optional property accepts a value of its declared type or no key at all, and nothing else. Writing subtitle: undefined in an object literal fails with TS2375, which explains that the target type is checked with exactOptionalPropertyTypes and suggests adding undefined to the property type. Assigning undefined to an existing optional property is the sibling error, TS2412.`,
        `The way to express "this key may be present with no value" is to say so: summary?: string | undefined. Removing a key is done with delete, which is allowed on optional properties. The result is a type system that mirrors what JSON.stringify and in actually do. The cost is that code which wrote undefined into optional fields, such as form state libraries and spread-heavy reducers, must be reviewed. For a new project it is worth turning on from day one.`
      ],
      analogy: `A restaurant order form with a tick box for "no onions". Leaving the form without that line means the kitchen uses the standard recipe. Writing "onions: (blank)" is a different thing, and a kitchen that cannot tell the two apart will eventually serve the wrong dish.`,
      tsconfig: `{
  "compilerOptions": {
    "target": "ES2022",
    "module": "commonjs",
    "strict": true,
    "exactOptionalPropertyTypes": true
  }
}`,
      wrongCode: `interface FormDraft {
  title: string;
  subtitle?: string;
}

const draft: FormDraft = { title: "Release notes", subtitle: undefined };
draft.subtitle = undefined;`,
      code: `interface FormDraft {
  title: string;
  subtitle?: string;
  summary?: string | undefined;
}

const draft: FormDraft = { title: "Release notes" };
draft.subtitle = "Version 2";
delete draft.subtitle;
draft.summary = undefined;

console.log(draft);
console.log("subtitle" in draft, "summary" in draft);`,
      note: `The flag needs strictNullChecks. Setting exactOptionalPropertyTypes without it is rejected with TS5052, "Option 'exactOptionalPropertyTypes' cannot be specified without specifying option 'strictNullChecks'".`,
      compilerError: `index.ts(6,7): error TS2375: Type '{ title: string; subtitle: undefined; }' is not assignable to type 'FormDraft' with 'exactOptionalPropertyTypes: true'. Consider adding 'undefined' to the types of the target's properties.
  Types of property 'subtitle' are incompatible.
    Type 'undefined' is not assignable to type 'string'.
index.ts(7,1): error TS2412: Type 'undefined' is not assignable to type 'string' with 'exactOptionalPropertyTypes: true'. Consider adding 'undefined' to the type of the target.`,
      compilerResult: `No errors.`,
      output: `{ title: 'Release notes', summary: undefined }
false true`
    },
    {
      heading: `6.2 Missing keys, undefined values and the boundary`,
      level: `advanced`,
      paragraphs: [
        `At runtime there are three different outcomes: the key is missing, the key holds undefined, or the key holds null. JSON can express the first and the last but not the middle one, because JSON.stringify drops keys whose value is undefined, and turns undefined inside an array into null. The in operator, Object.keys, Object.entries and spread all notice the difference as well. Be clear in your own head which of these a given API means, especially for PATCH requests.`,
        `The boundary is where this matters most. JSON.parse returns a value the compiler cannot check, so any annotation you put on it is a claim, not a fact. Write a small function that inspects the parsed data with typeof checks and builds a clean object of your own type. Only copy a property when the check passes, so missing and invalid values both end up missing. For bigger schemas a validation library does the same with less typing, but the principle is identical, and the types you write are only as good as the check that stands behind them.`
      ],
      analogy: `A customs desk. The traveller's declaration form says what they claim to carry, but the officer inspects the bag before letting anything through. Your validator is the officer, and the type is the stamp it applies afterwards.`,
      wrongCode: `interface ProfileSnapshot {
  nickname?: string;
  avatar?: string;
}

const fromJson: ProfileSnapshot = { nickname: "Kai", avatar: null };`,
      code: `interface ProfileSnapshot {
  nickname?: string;
  avatar?: string;
}

function parseSnapshot(text: string): ProfileSnapshot {
  const data: Record<string, string | number | null | undefined> = JSON.parse(text);
  const snapshot: ProfileSnapshot = {};
  if (typeof data.nickname === "string") snapshot.nickname = data.nickname;
  if (typeof data.avatar === "string") snapshot.avatar = data.avatar;
  return snapshot;
}

const parsed = parseSnapshot('{"nickname":"Kai","avatar":null,"level":9}');
console.log(parsed, "avatar" in parsed);
console.log(JSON.stringify({ nickname: undefined, avatar: null, tags: [undefined] }));
console.log(Object.keys({ nickname: undefined }), "nickname" in {});`,
      note: `Declaring the result of JSON.parse with a Record type like the one above is still a claim. The typeof checks are what makes the returned ProfileSnapshot trustworthy.`,
      compilerError: `index.ts(6,54): error TS2322: Type 'null' is not assignable to type 'string | undefined'.`,
      compilerResult: `No errors.`,
      output: `{ nickname: 'Kai' } false
{"avatar":null,"tags":[null]}
[ 'nickname' ] false`
    },
    {
      heading: `6.3 Mapped types keep modifiers: Pick, Omit, Partial, Required, Readonly`,
      level: `advanced`,
      paragraphs: [
        `These utilities are homomorphic mapped types, which means they iterate over keyof T directly and so copy the modifiers from the original. Pick<T, K> keeps readonly and ?. Omit<T, K> is Pick over the remaining keys, so it keeps them as well. Partial<T> adds ? to every key and keeps readonly. Readonly<T> adds readonly and keeps ?. Required<T> removes ? and, notably, also removes undefined from the property type, because the -? modifier strips it.`,
        `Two practical consequences. A Pick of an interface with a readonly id still has a readonly id, so you cannot build a patch type with Pick and then write to its id. And you can build your own versions with the + and - prefixes: -readonly removes the lock, -? removes optionality, +readonly and +? add them. Record is a different animal, it creates its keys from a union and carries no modifiers from anywhere, so it is not a good basis for views of an existing type.`
      ],
      analogy: `Photocopying a form with the "keep original markings" setting on. The red stars and the greyed-out boxes come out on the copy too. Utility types that are homomorphic always use that setting, so the markings survive.`,
      wrongCode: `interface CatalogueEntry {
  readonly sku: string;
  title: string;
  discount?: number;
}

type Preview = Pick<CatalogueEntry, "sku" | "discount">;

const preview: Preview = { sku: "B-1" };
preview.sku = "B-2";`,
      code: `interface CatalogueEntry {
  readonly sku: string;
  title: string;
  discount?: number;
}

type Preview = Pick<CatalogueEntry, "sku" | "discount">;
type Complete = Required<CatalogueEntry>;
type Editable = { -readonly [K in keyof CatalogueEntry]-?: CatalogueEntry[K] };

const preview: Preview = { sku: "B-1" };
const complete: Complete = { sku: "B-1", title: "Atlas of Birds", discount: 10 };
const editable: Editable = { ...complete };
editable.sku = "B-2";

console.log(preview, complete.discount.toFixed(1));
console.log(editable);`,
      note: `Spread creates a mutable object from a readonly source, which is why editable can be built with { ...complete } in this example and then modified.`,
      compilerError: `index.ts(10,9): error TS2540: Cannot assign to 'sku' because it is a read-only property.`,
      compilerResult: `No errors. Complete has discount: number, with no undefined, because -? also strips undefined.`,
      output: `{ sku: 'B-1' } 10.0
{ sku: 'B-2', title: 'Atlas of Birds', discount: 10 }`
    },
    {
      heading: `6.4 Variance, readonly arrays and const type parameters (TypeScript 5.0)`,
      level: `advanced`,
      paragraphs: [
        `Suppose Book extends Product. A readonly Book[] can safely stand in for a readonly Product[], because you can only read from it and every Book is a Product. That is covariance, and it is sound. A mutable Book[] assigned to Product[] looks the same but is not safe: through the Product[] alias you could push a plain product into the array of books. TypeScript allows it anyway, for convenience, so mutable arrays are unsound while readonly arrays are not. This is another reason to type parameters as readonly arrays.`,
        `Const type parameters, added in TypeScript 5.0, bring as const behaviour into generic functions. Writing <const T extends readonly string[]> asks the compiler to infer the argument as if the caller had written as const, so defineTiers(["free", "pro"]) gets the type readonly ["free", "pro"] and not string[]. The constraint must itself be readonly, otherwise a readonly tuple would not satisfy it and the inference falls back to the wide type. You get the literal types without asking every caller to remember a suffix.`
      ],
      analogy: `Lending a library book for reading in the reading room is safe whichever shelf it came from. Letting someone put any magazine into your shelf of books because a magazine is also reading material makes the shelf wrong. Readonly arrays are the reading-room rule.`,
      wrongCode: `interface Product {
  sku: string;
}

interface Book extends Product {
  isbn: string;
}

const books: Book[] = [{ sku: "B-1", isbn: "978-1" }];
const view: readonly Product[] = books;
view.push({ sku: "G-1" });`,
      code: `interface Product {
  sku: string;
}

interface Book extends Product {
  isbn: string;
}

function listSkus(items: readonly Product[]): string[] {
  return items.map((item) => item.sku);
}

function defineTiers<const T extends readonly string[]>(tiers: T): T {
  return tiers;
}

const books: Book[] = [{ sku: "B-1", isbn: "978-1" }, { sku: "B-2", isbn: "978-2" }];
const tiers = defineTiers(["free", "pro", "team"]);
type Tier = (typeof tiers)[number];
const chosen: Tier = "pro";

console.log(listSkus(books));
console.log(tiers, chosen);`,
      note: `Without the const modifier the same call infers string[] and Tier collapses to string. If the version of TypeScript you are using predates 5.0, the call site needs an as const instead.`,
      compilerError: `index.ts(11,6): error TS2339: Property 'push' does not exist on type 'readonly Product[]'.`,
      compilerResult: `No errors. The type of tiers is readonly ["free", "pro", "team"]. Const type parameters need TypeScript 5.0 or newer. Angular 16 supports TypeScript up to 5.1, so they are usable in this site's own code.`,
      output: `[ 'B-1', 'B-2' ]
[ 'free', 'pro', 'team' ] pro`,
      emittedJs: `function listSkus(items) {
    return items.map((item) => item.sku);
}
function defineTiers(tiers) {
    return tiers;
}
const books = [{ sku: "B-1", isbn: "978-1" }, { sku: "B-2", isbn: "978-2" }];
const tiers = defineTiers(["free", "pro", "team"]);
const chosen = "pro";
console.log(listSkus(books));
console.log(tiers, chosen);`
    }
  ],
  compilerResult: `No errors. With strictNullChecks off, form.phone is typed string, so the unsafe read is accepted.`,
  output: `Cannot read properties of undefined (reading 'length')`
};
