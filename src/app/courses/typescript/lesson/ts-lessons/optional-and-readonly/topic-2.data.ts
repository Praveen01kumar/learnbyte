import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `2. Optional parameters, tuple elements and destructuring defaults`,
  level: `intermediate`,
  paragraphs: [
    `Properties are not the only place where "might not be there" shows up. Function parameters, tuple slots and destructured variables all have the same need, and each one has its own spelling. A parameter becomes optional with a question mark, a tuple element becomes optional with a question mark after the element type, and a destructured variable gets a fallback with an equals sign. Learn these three and you can read most option-handling code written in TypeScript.`,
    `Under the hood the compiler treats an optional parameter as a parameter whose type is T | undefined and whose argument may be omitted by the caller. A default value does the same job from the other side: inside the function the type is plain T, because the default has already filled the gap, while callers still see the parameter as optional. That difference, optional from outside but definite on the inside, is why defaults are usually nicer than a bare question mark.`,
    `The one fact that trips people up is the trigger. Defaults fire only when the incoming value is undefined. Not null, not 0, not an empty string, not false. Keep that sentence in mind and the rest of the topic is detail.`
  ],
  analogy: `Ordering a coffee, you may or may not say how much milk you want. If you say nothing the barista uses the house amount. If you say "no milk" you got a different answer from silence, and the barista must not treat the two the same way.`,
  wrongCode: `function formatPrice(amount: number, currency?: string): string {
  return (currency ?? "USD") + " " + amount.toFixed(2);
}

console.log(formatPrice());`,
  code: `function formatPrice(amount: number, currency?: string): string {
  return (currency ?? "USD") + " " + amount.toFixed(2);
}

console.log(formatPrice(19.5));
console.log(formatPrice(19.5, "EUR"));
console.log(formatPrice(19.5, undefined));`,
  note: `Passing undefined explicitly is the same as leaving the argument out. That is handy when you want to skip a middle parameter and still supply a later one.`,
  mistakes: [
    `Writing a required parameter after an optional one. TS1016 stops you, because a caller could never reach the later parameter without passing something for the earlier one.`,
    `Using || for a fallback when 0, an empty string or false are valid values. A price of 0 or a page size of 0 gets silently replaced.`,
    `Forgetting that a destructuring default does nothing for null. The null flows straight through.`
  ],
  edgeCases: [
    `A parameter with a default does not have to be last. function pageUrl(base = "/catalogue", page: number) is legal, but callers must write pageUrl(undefined, 2) to use the default, which is awkward. Put defaulted parameters last, or switch to one options object.`,
    `Default expressions run on every call, at call time. If the default is an object or array literal, each call gets a fresh one, so (items = []) is safe in JavaScript, unlike in some other languages.`
  ],
  subsections: [
    {
      heading: `2.1 A question mark or a default value`,
      level: `beginner`,
      paragraphs: [
        `The two forms look interchangeable at the call site, and they are, but they read differently inside the function. With express?: boolean you must handle a boolean | undefined yourself. With express = false the compiler infers boolean, the function body never sees undefined, and the signature a caller sees is still (weightKg: number, express?: boolean).`,
        `You can also combine a default with an explicit annotation, express: boolean = false, though the annotation is redundant when the default already tells TypeScript the type. Use the annotation when the default is narrower than you want, for example a literal "light" default for a theme: "light" | "dark" parameter.`,
        `One rule is checked by the compiler for you. Required parameters cannot follow optional ones, and the error is TS1016, "A required parameter cannot follow an optional parameter". Defaulted parameters are exempt, but see the edge case above before relying on that.`
      ],
      analogy: `A courier form with a tick box for express delivery. If the box is blank the clerk has to remember what a blank means. If the printed form says "standard unless ticked", the clerk always has a definite answer to work with.`,
      wrongCode: `function labelProduct(title: string, badge?: string, price: number): string {
  return title + " " + (badge ?? "") + price;
}`,
      code: `function shippingCost(weightKg: number, express?: boolean): number {
  const base = weightKg * 2;
  return express ? base * 2 : base;
}

function shippingCostWithDefault(weightKg: number, express = false): number {
  const base = weightKg * 2;
  return express ? base * 2 : base;
}

console.log(shippingCost(3));
console.log(shippingCost(3, true));
console.log(shippingCostWithDefault(3));
console.log(shippingCostWithDefault(3, undefined));`,
      note: `The type of a defaulted parameter inside the body is the type of the default widened: express = false gives boolean, but theme = "light" gives string, not "light" | "dark". Annotate it when you want the union.`,
      compilerError: `index.ts(1,54): error TS1016: A required parameter cannot follow an optional parameter.`,
      compilerResult: `No errors.`,
      output: `6
12
6
6`
    },
    {
      heading: `2.2 Optional tuple elements and destructuring with defaults`,
      level: `intermediate`,
      paragraphs: [
        `A tuple is a fixed-shape array, and its trailing elements can be optional: [min: number, max: number, currency?: string] accepts two or three entries. The length property of that tuple is typed 2 | 3, which is a nice detail because it lets the compiler narrow on length. Optional elements must come last, and a tuple cannot have a required element after an optional one.`,
        `Destructuring is where defaults become comfortable. In an array pattern, [min, max, currency = "USD"] fills the third variable only if the element is undefined. In an object pattern you can also rename while you pull a property out and give it a default in the same breath: { sortBy: order = "title" } reads the property sortBy, calls the local variable order, and falls back to "title". The whole parameter can have a default as well (= {}) so that calling the function with no argument at all still works.`
      ],
      analogy: `Unpacking a gift basket with a printed card that says "chocolates, tea, and optionally a candle". You always take out the first two items. For the third you check the basket; if there is no candle you put a small spare one from the cupboard on the table instead.`,
      wrongCode: `type PriceRange = [min: number, max: number, currency?: string];

const tooShort: PriceRange = [5];`,
      code: `type PriceRange = [min: number, max: number, currency?: string];

function describeRange([min, max, currency = "USD"]: PriceRange): string {
  return currency + " " + min + "-" + max;
}

interface ListingOptions {
  sortBy?: "price" | "title";
  perPage?: number;
}

function listProducts({ sortBy: order = "title", perPage: size = 10 }: ListingOptions = {}): string {
  return order + " / " + size;
}

console.log(describeRange([5, 20]));
console.log(describeRange([5, 20, "GBP"]));
console.log(listProducts());
console.log(listProducts({ sortBy: "price" }));`,
      note: `In { sortBy: order = "title" } the name before the colon is the property and the name after it is your new variable. The type annotation goes after the whole pattern, not next to order.`,
      compilerError: `index.ts(3,7): error TS2322: Type '[number]' is not assignable to type 'PriceRange'.
  Source has 1 element(s) but target requires 2.`,
      compilerResult: `No errors.`,
      output: `USD 5-20
GBP 5-20
title / 10
price / 10`
    },
    {
      heading: `2.3 Not provided, undefined and null`,
      level: `intermediate`,
      paragraphs: [
        `Three different situations hide behind "no value". The caller can leave the key out, write it with undefined, or write it with null. For a default value, the first two are identical and the third is different: null is a real value, so a destructuring default will not replace it. If your option type allows null, the code after the destructuring sees number | null and has to deal with it.`,
        `Zero deserves its own warning. The operator || treats 0, "" and false as missing, so port || 8080 turns a deliberate port 0 into 8080. The nullish operator ?? only replaces null and undefined. When you pick a fallback operator, ask which values are legitimate answers, and use ?? unless you have a reason not to.`,
        `By default TypeScript is strict about null. If an option is declared port?: number, then passing null is an error, which is usually what you want. Only add | null when your data really has it, for instance when it comes from a database column or JSON.`
      ],
      analogy: `A thermostat dial. Leaving it alone means "use the house schedule". Setting it to 0 degrees is a deliberate choice, and so is switching it to "off". The schedule should only take over when nobody touched the dial, not when somebody turned it to the lowest setting.`,
      wrongCode: `interface StrictOptions {
  port?: number;
}

const options: StrictOptions = { port: null };`,
      code: `interface ServerOptions {
  port?: number | null;
  host?: string;
}

function listen({ port = 8080, host = "localhost" }: ServerOptions): string {
  return host + ":" + String(port);
}

function listenNullish(options: ServerOptions): string {
  const port = options.port ?? 8080;
  return (options.host ?? "localhost") + ":" + port;
}

console.log(listen({}));
console.log(listen({ port: undefined }));
console.log(listen({ port: null }));
console.log(listen({ port: 0 }));
console.log(listenNullish({ port: null }));
console.log(listenNullish({ port: 0 }));`,
      note: `Inside listen the variable port has type number | null, because the default only removes undefined. The compiler is telling you the truth about what the destructuring does.`,
      compilerError: `index.ts(5,34): error TS2322: Type 'null' is not assignable to type 'number | undefined'.`,
      compilerResult: `No errors.`,
      output: `localhost:8080
localhost:8080
localhost:null
localhost:0
localhost:8080
localhost:0`
    },
    {
      heading: `2.4 Merging defaults with spread, and the undefined trap`,
      level: `advanced`,
      paragraphs: [
        `The classic pattern for options is to keep a full defaults object and spread the caller's partial object on top: { ...defaults, ...overrides }. Partial<AppConfig> is the standard type for the overrides, it makes every property optional. The result is a complete AppConfig, and the compiler agrees.`,
        `Here is the trap. Spread copies own properties, including the ones whose value is undefined. If the overrides object is { retries: undefined }, the merged object ends up with retries: undefined, wiping out your default of 3, yet the compiler still types the result as having retries: number. TypeScript models an optional property in a spread as "T or absent", and it does not model "present but undefined" unless you enable exactOptionalPropertyTypes.`,
        `You hit this in real code when a form library hands you an object with empty fields set to undefined, or when you build an overrides object conditionally: { retries: userRetries } where userRetries may be undefined. The cure is to strip undefined values before merging, or to merge key by key with ??. A tiny helper that filters entries is enough, and then the result really is what the type says.`
      ],
      analogy: `You are renting out a furnished flat with a standard inventory list. A tenant hands you a note with changes. If one line on the note says "sofa: (blank)", you have to decide whether that means "keep the standard sofa" or "remove the sofa". Copying the note over the inventory without asking removes the sofa.`,
      wrongCode: `interface AppConfig {
  theme: "light" | "dark";
  retries: number;
  pageSize: number;
}

function finalize(overrides: Partial<AppConfig>): AppConfig {
  return overrides;
}`,
      code: `interface AppConfig {
  theme: "light" | "dark";
  retries: number;
  pageSize: number;
}

const defaults: AppConfig = { theme: "light", retries: 3, pageSize: 20 };

function dropUndefined<T extends object>(source: T): Partial<T> {
  const entries = Object.entries(source).filter(([, value]) => value !== undefined);
  return Object.fromEntries(entries) as Partial<T>;
}

function mergeNaive(overrides: Partial<AppConfig>): AppConfig {
  return { ...defaults, ...overrides };
}

function mergeSafe(overrides: Partial<AppConfig>): AppConfig {
  return { ...defaults, ...dropUndefined(overrides) };
}

const fromForm: Partial<AppConfig> = { theme: "dark", retries: undefined };
console.log(mergeNaive(fromForm));
console.log(mergeSafe(fromForm));`,
      note: `Partial, Required and the -? modifier are covered in detail in topic 6. For now remember: Partial makes everything optional, Required makes everything present, and neither one inspects your runtime values.`,
      compilerError: `index.ts(8,3): error TS2322: Type 'Partial<AppConfig>' is not assignable to type 'AppConfig'.
  Types of property 'theme' are incompatible.
    Type '"light" | "dark" | undefined' is not assignable to type '"light" | "dark"'.
      Type 'undefined' is not assignable to type '"light" | "dark"'.`,
      compilerResult: `No errors.`,
      output: `{ theme: 'dark', retries: undefined, pageSize: 20 }
{ theme: 'dark', retries: 3, pageSize: 20 }`
    }
  ],
  compilerError: `index.ts(5,13): error TS2554: Expected 1-2 arguments, but got 0.`,
  compilerResult: `No errors. The signature is shown as formatPrice(amount: number, currency?: string): string.`,
  output: `USD 19.50
EUR 19.50
USD 19.50`
};
