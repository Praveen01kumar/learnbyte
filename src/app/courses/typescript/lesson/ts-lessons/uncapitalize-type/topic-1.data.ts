import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `1. What Uncapitalize changes`,
  level: `beginner`,
  paragraphs: [
    `Give it a string literal type and you receive the same text with the first character in lower case. The other characters keep their case. "DelayMinutes" turns into "delayMinutes", which is exactly the difference between a PascalCase name and a camelCase one.`,
    `Like its three relatives it is an intrinsic: lib.es5.d.ts contains only a signature, and the conversion is done inside the compiler with JavaScript's toLowerCase on the first character. A union is converted member by member. If the first character has no lower case form, or is lower case already, nothing changes.`,
    `You will meet PascalCase text mostly as names of classes, types and components, while keys and variables are camelCase by convention. Uncapitalize is the bridge between those two conventions.`
  ],
  analogy: `When a word moves from the start of a sentence to the middle, you write it with a small letter. It is still the same word, and nobody rewrites the rest of it.`,
  wrongCode: `type ScreenName = "Timetable" | "TicketShop" | "Help";
type RouteKey = Uncapitalize<ScreenName>;

const start: RouteKey = "ticketshop";`,
  compilerError: `index.ts(4,7): error TS2820: Type '"ticketshop"' is not assignable to type '"timetable" | "ticketShop" | "help"'. Did you mean '"ticketShop"'?`,
  code: `type ScreenName = "Timetable" | "TicketShop" | "Help";
type RouteKey = Uncapitalize<ScreenName>;

const paths: Record<RouteKey, string> = {
  timetable: "/",
  ticketShop: "/buy",
  help: "/help",
};

for (const [key, path] of Object.entries(paths)) {
  console.log(\`\${key} -> \${path}\`);
}`,
  compilerResult: `No errors.`,
  output: `timetable -> /
ticketShop -> /buy
help -> /help`,
  note: `The S in ticketShop stays a capital. If you wanted ticketshop, you were looking for Lowercase.`,
  mistakes: [
    `Using Lowercase to turn a class name into a variable name. It flattens the capitals in the middle as well.`,
    `Thinking that Uncapitalize undoes Capitalize in all cases. It lowers the first letter whether or not that letter was small before.`
  ],
  edgeCases: [
    `Applying it twice changes nothing more, because after the first pass the first character is already in lower case.`
  ],
  subsections: [
    {
      heading: `1.1 Acronyms look odd`,
      level: `beginner`,
      paragraphs: [
        `What does Uncapitalize<"URL"> give? Not "url". Only the U is lowered, so you get "uRL". The same happens to "PDFExport" and "ISBN". The compiler has no idea that these letters belong together.`,
        `There are two ways out. Write acronyms as words in your own code, PdfExport and Isbn, and the problem never appears. Or add a small conditional type that treats text in all capitals differently.`
      ],
      analogy: `Someone told to "make the first letter small" on a sign that says EXIT will produce eXIT. They followed the instruction to the letter.`,
      wrongCode: `type Key = Uncapitalize<"ISBN">;

const key: Key = "isbn";`,
      compilerError: `index.ts(3,7): error TS2322: Type '"isbn"' is not assignable to type '"iSBN"'.`,
      code: `type SmartKey<S extends string> = S extends Uppercase<S> ? Lowercase<S> : Uncapitalize<S>;

const plain: Uncapitalize<"ISBN"> = "iSBN";
const smart: SmartKey<"ISBN"> = "isbn";
const normal: SmartKey<"PageCount"> = "pageCount";
const mixed: SmartKey<"PDFExport"> = "pDFExport";

console.log(plain, smart, normal, mixed);`,
      compilerResult: `No errors.`,
      output: `iSBN isbn pageCount pDFExport`,
      note: `SmartKey rescues pure acronyms only. For PDFExport you would need a rule about where the acronym ends, and at that point renaming to PdfExport is cheaper.`
    },
    {
      heading: `1.2 Uncapitalize<string> as a rule for names`,
      level: `intermediate`,
      paragraphs: [
        `Without a literal to work on, Uncapitalize<string> stays as it is and describes all strings whose first character is unchanged by lowering. That needs TypeScript 4.8 or newer. It is a light way to demand camelCase-style keys in a plugin system or a translation file.`,
        `A light way, not a strict one. The pattern checks one character. "snake_case" and "with space" both pass.`
      ],
      analogy: `The host asks guests to take off their shoes at the door. That says nothing about what they do in the living room.`,
      wrongCode: `type SettingKey = Uncapitalize<string>;

function define(key: SettingKey, value: string): string {
  return \`\${key}=\${value}\`;
}

define("FontSize", "14px");`,
      compilerError: `index.ts(7,8): error TS2345: Argument of type 'string' is not assignable to parameter of type 'Uncapitalize<string>'.`,
      code: `type SettingKey = Uncapitalize<string>;

function define(key: SettingKey, value: string): string {
  return \`\${key}=\${value}\`;
}

console.log(define("fontSize", "14px"));
console.log(define("line_height", "1.5"));`,
      compilerResult: `No errors.`,
      output: `fontSize=14px
line_height=1.5`,
      note: `Do not use such a pattern as your only guard for names that end up in SQL or in a shell command. It is about style, not safety.`
    }
  ]
};
