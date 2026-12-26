import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `1. What Capitalize does to a string type`,
  level: `beginner`,
  paragraphs: [
    `Capitalize is one of four string helpers that come with the compiler, next to Uncapitalize, Uppercase and Lowercase. You hand it a string literal type between angle brackets. What comes back is another string literal type, with the first character converted to upper case and every other character left alone.`,
    `Open the declaration in your editor and you will find a surprise. Most utility types are written in ordinary TypeScript that you could have typed yourself. This one says type Capitalize<S extends string> = intrinsic. The word intrinsic means the implementation lives inside the compiler, because there is no way to express "change the case of this character" with mapped or conditional types unless you spell out a table of all letters.`,
    `When the checker meets Capitalize<"brightness">, it takes the text, runs JavaScript's own toUpperCase on the first character, glues the rest behind it and creates the literal type "Brightness". That happens during checking. After erasure nothing remains.`
  ],
  analogy: `A name badge printer that capitalises the first letter changes the badge. It does not change what the person is called at home, and it does not touch the guest list the name was read from.`,
  wrongCode: `type Setting = "brightness";
type Label = Capitalize<Setting>;

const label: Label = "brightness";`,
  compilerError: `index.ts(4,7): error TS2322: Type '"brightness"' is not assignable to type '"Brightness"'.`,
  code: `type Setting = "brightness";
type Label = Capitalize<Setting>;

const setting: Setting = "brightness";
const label: Label = "Brightness";

console.log(setting, "->", label);`,
  compilerResult: `No errors.`,
  output: `brightness -> Brightness`,
  note: `Hover over the alias in your editor to see the computed text. For string helpers that is the fastest way to check what you built.`,
  mistakes: [
    `Expecting Capitalize to change a value. It accepts a type and produces a type, so Capitalize("volume") is not even valid code.`,
    `Passing something that is not a string type, such as number. The type parameter is constrained to string and the compiler refuses.`
  ],
  edgeCases: [
    `Only the first character is touched. Capitalize<"dark mode"> is "Dark mode", not "Dark Mode".`
  ],
  subsections: [
    {
      heading: `1.1 Unions are handled member by member`,
      level: `beginner`,
      paragraphs: [
        `Give Capitalize a union and it works through the members one at a time, then puts the results back together as a union. This is called distribution, and it is the reason the helper is useful at all. You rarely want to change one name. You want to change all of them.`,
        `The number of members stays the same unless two of them end up identical. "tea" | "Tea" goes in as two members and leaves as one.`
      ],
      analogy: `Hand a stack of envelopes to a clerk with a rubber stamp and you get the same stack back, every envelope stamped. You do not have to hand them over one by one.`,
      wrongCode: `type Drink = "espresso" | "latte" | "mocha";
type MenuTitle = Capitalize<Drink>;

const special: MenuTitle = "Flat white";`,
      compilerError: `index.ts(4,7): error TS2322: Type '"Flat white"' is not assignable to type '"Espresso" | "Latte" | "Mocha"'.`,
      code: `type Drink = "espresso" | "latte" | "mocha";
type MenuTitle = Capitalize<Drink>;

const prices: Record<MenuTitle, number> = {
  Espresso: 2.2,
  Latte: 3.4,
  Mocha: 3.8,
};

for (const [title, price] of Object.entries(prices)) {
  console.log(title.padEnd(10) + price.toFixed(2));
}`,
      compilerResult: `No errors.`,
      output: `Espresso  2.20
Latte     3.40
Mocha     3.80`,
      note: `Add a drink to the first union and the prices object stops compiling until it has an entry for the new title. That is the whole benefit in one sentence.`
    },
    {
      heading: `1.2 Text that does not start with a letter`,
      level: `beginner`,
      paragraphs: [
        `What about digits, spaces, underscores or an empty string? None of them have an upper case form, so they come back unchanged. The compiler does not search for the first letter further along. It looks at position zero and nothing else.`,
        `That detail matters when your names carry prefixes. An underscore in front of a private-looking field shields the rest of the word from Capitalize.`
      ],
      analogy: `A rule that says "paint the first house in the street" does not become "paint the second house" because the first plot is empty.`,
      wrongCode: `type FieldTitle = Capitalize<"_draft">;

const title: FieldTitle = "_Draft";`,
      compilerError: `index.ts(3,7): error TS2322: Type '"_Draft"' is not assignable to type '"_draft"'.`,
      code: `type Unchanged = Capitalize<"_draft" | "3d-view" | "">;
type AlreadyUpper = Capitalize<"PDF export">;

const untouched: Unchanged[] = ["_draft", "3d-view", ""];
const exportTitle: AlreadyUpper = "PDF export";

console.log(untouched);
console.log(exportTitle);`,
      compilerResult: `No errors.`,
      output: `[ '_draft', '3d-view', '' ]
PDF export`,
      note: `If a derived name looks wrong, check the first character of the input before anything else. A leading space copied from a spreadsheet is easy to miss.`
    }
  ]
};
