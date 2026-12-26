import { TypeScriptExercise } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptExercise[] = [
  {
    title: `A contact line for an optional phone number`,
    task: `Define a SignupForm interface with a required email and displayName and an optional phone. Write contactLine(form) that returns "displayName <email>" and appends " tel: " plus the phone only when a phone exists. Test it with one form that has a phone and one that does not.`,
    hint: `Compare form.phone with undefined, or use ?? with an empty string, and avoid the non-null assertion.`,
    solution: `interface SignupForm {
  email: string;
  displayName: string;
  phone?: string;
}

function contactLine(form: SignupForm): string {
  const base = form.displayName + " <" + form.email + ">";
  return form.phone !== undefined ? base + " tel: " + form.phone : base;
}

console.log(contactLine({ email: "ines@example.com", displayName: "Ines", phone: "555-0101" }));
console.log(contactLine({ email: "tom@example.com", displayName: "Tom" }));`,
    expectedOutput: `Ines <ines@example.com> tel: 555-0101
Tom <tom@example.com>`
  },
  {
    title: `Catalogue filter with destructuring defaults`,
    task: `Write listFilter that takes an optional options object with minPrice, maxPrice and inStockOnly, all optional, and returns a one-line description. Use destructuring defaults in the parameter (minPrice 0, maxPrice 1000, inStockOnly true). Show that a minPrice of 0 and an explicit undefined both work, and that false for inStockOnly is respected.`,
    hint: `Put = {} after the pattern so the function can be called with no argument. Defaults only react to undefined.`,
    solution: `interface FilterOptions {
  minPrice?: number;
  maxPrice?: number;
  inStockOnly?: boolean;
}

function listFilter({ minPrice = 0, maxPrice = 1000, inStockOnly = true }: FilterOptions = {}): string {
  return minPrice + "-" + maxPrice + (inStockOnly ? " in stock" : " any stock");
}

console.log(listFilter());
console.log(listFilter({ minPrice: 0, maxPrice: undefined }));
console.log(listFilter({ inStockOnly: false, minPrice: 15 }));`,
    expectedOutput: `0-1000 in stock
0-1000 in stock
15-1000 any stock`
  },
  {
    title: `An immutable game profile class`,
    task: `Create a class PlayerProfile with a readonly id (parameter property), a readonly name and a readonly level. Add withLevel(level) and withName(name) methods that return a new PlayerProfile instead of changing the existing one. Print the original and the changed profiles to show the original did not change.`,
    hint: `Parameter properties and a constructor that takes all three values make the copy methods one-liners.`,
    solution: `class PlayerProfile {
  constructor(readonly id: string, readonly name: string, readonly level: number) {}

  withLevel(level: number): PlayerProfile {
    return new PlayerProfile(this.id, this.name, level);
  }

  withName(name: string): PlayerProfile {
    return new PlayerProfile(this.id, name, this.level);
  }
}

const first = new PlayerProfile("p-1", "Zed", 3);
const second = first.withLevel(4).withName("Zed II");
console.log(first.name, first.level);
console.log(second.name, second.level);`,
    expectedOutput: `Zed 3
Zed II 4`
  },
  {
    title: `Category list with as const and a complete lookup`,
    task: `Declare a CATEGORIES list as const with "books", "games" and "garden". Derive the Category type from it. Create a TAX_RATES object typed Record<Category, number> so the compiler complains if a category is forgotten. Write isCategory(value: string) as a type guard and print the tax for two categories, one of them read from a plain string.`,
    hint: `(typeof CATEGORIES)[number] gives the union. Compare against a readonly string[] version of the list in the guard.`,
    solution: `const CATEGORIES = ["books", "games", "garden"] as const;
type Category = (typeof CATEGORIES)[number];

const TAX_RATES: Record<Category, number> = { books: 0, games: 0.2, garden: 0.1 };

function isCategory(value: string): value is Category {
  return (CATEGORIES as readonly string[]).includes(value);
}

const requested = "games";
if (isCategory(requested)) {
  console.log(requested, TAX_RATES[requested]);
}
console.log(isCategory("toys"), TAX_RATES.garden);`,
    expectedOutput: `games 0.2
false 0.1`
  },
  {
    title: `Validate untrusted settings JSON`,
    task: `Write parseTheme(text: string) that reads a JSON string and returns an object { theme: "light" | "dark"; fontSize: number } with defaults of light and 14. Accept the theme only if it is exactly "light" or "dark", accept fontSize only if it is a finite number between 8 and 40, and ignore everything else. Run it on a good input, a partly bad input and an empty object.`,
    hint: `Parse into a Record of simple types, check each value with typeof, and build the result object yourself. Do not cast the parsed value.`,
    solution: `interface ThemeSettings {
  theme: "light" | "dark";
  fontSize: number;
}

function parseTheme(text: string): ThemeSettings {
  const data: Record<string, string | number | boolean | null | undefined> = JSON.parse(text);
  const result: ThemeSettings = { theme: "light", fontSize: 14 };
  if (data.theme === "light" || data.theme === "dark") result.theme = data.theme;
  if (typeof data.fontSize === "number" && Number.isFinite(data.fontSize) && data.fontSize >= 8 && data.fontSize <= 40) {
    result.fontSize = data.fontSize;
  }
  return result;
}

console.log(parseTheme('{"theme":"dark","fontSize":18}'));
console.log(parseTheme('{"theme":"blue","fontSize":"big"}'));
console.log(parseTheme("{}"));`,
    expectedOutput: `{ theme: 'dark', fontSize: 18 }
{ theme: 'light', fontSize: 14 }
{ theme: 'light', fontSize: 14 }`
  }
];
