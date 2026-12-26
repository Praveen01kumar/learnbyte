import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `1. Lowercase and Uppercase on literal types`,
  level: `beginner`,
  paragraphs: [
    `Both helpers take a type that extends string and return a string type. For a literal, the compiler runs the conversion on the text and creates a new literal. That is all they do, and it happens while checking. No call to toLowerCase appears in the emitted JavaScript.`,
    `In lib.es5.d.ts the two are declared with the keyword intrinsic on the right-hand side. You will not find an implementation there, because the type language has no operation for changing letters. The compiler has a small built-in function that calls JavaScript's toLowerCase or toUpperCase on the literal text.`,
    `Where would you use this? Whenever the same set of names is written in two styles. Log levels are lower case in a config file and upper case in the output. Currency codes are upper case in the standard and often lower case in a URL.`
  ],
  analogy: `A label maker with a caps-lock button prints the same words either way. Pressing the button changes how the label looks and nothing about the jar it goes on.`,
  wrongCode: `type LogLevel = "info" | "warn" | "fatal";
type LogTag = Uppercase<LogLevel>;

const tag: LogTag = "Warn";`,
  compilerError: `index.ts(4,7): error TS2820: Type '"Warn"' is not assignable to type '"INFO" | "WARN" | "FATAL"'. Did you mean '"WARN"'?`,
  code: `type LogLevel = "info" | "warn" | "fatal";
type LogTag = Uppercase<LogLevel>;

const tags: Record<LogLevel, LogTag> = {
  info: "INFO",
  warn: "WARN",
  fatal: "FATAL",
};

function line(level: LogLevel, message: string): string {
  return \`[\${tags[level]}] \${message}\`;
}

console.log(line("info", "cache warmed"));
console.log(line("fatal", "disk full"));`,
  compilerResult: `No errors.`,
  output: `[INFO] cache warmed
[FATAL] disk full`,
  note: `The Record above checks that every level has a tag, but it would accept fatal: "INFO". If each key must have its own counterpart, use the mapped type { [L in LogLevel]: Uppercase<L> }.`,
  mistakes: [
    `Confusing Lowercase<T> with lowercase string methods. One is a type and lives between angle brackets, the other is a method call on a value.`,
    `Using Lowercase when only the first letter should change. Lowercase<"dueDate"> is "duedate", which is a different name.`
  ],
  edgeCases: [
    `Digits, hyphens and other characters without case pass through untouched, so Lowercase<"X-Request-ID"> is "x-request-id".`
  ],
  subsections: [
    {
      heading: `1.1 Several spellings become one`,
      level: `beginner`,
      paragraphs: [
        `Feed a union to Lowercase and each member is converted separately. Members that differ only in case turn into the same literal, and a union never contains the same member twice. Three spellings go in, one comes out.`,
        `This makes Lowercase a good tool for cleaning up a messy list of accepted values that has grown over the years.`
      ],
      analogy: `Sort a drawer of odd gloves by size only and the pile labelled "medium" holds the red ones, the blue ones and the ones with holes.`,
      wrongCode: `type LegacyStatus = "Paid" | "PAID" | "paid" | "Refunded" | "REFUNDED";
type Status = Lowercase<LegacyStatus>;

const current: Status = "Paid";`,
      compilerError: `index.ts(4,7): error TS2820: Type '"Paid"' is not assignable to type '"paid" | "refunded"'. Did you mean '"paid"'?`,
      code: `type LegacyStatus = "Paid" | "PAID" | "paid" | "Refunded" | "REFUNDED";
type Status = Lowercase<LegacyStatus>;

const labels: Record<Status, string> = {
  paid: "Payment received",
  refunded: "Money returned",
};

const rowsFromExport: LegacyStatus[] = ["PAID", "Refunded", "paid"];
for (const raw of rowsFromExport) {
  const status = raw.toLowerCase() as Status;
  console.log(raw.padEnd(9), labels[status]);
}`,
      compilerResult: `No errors.`,
      output: `PAID      Payment received
Refunded  Money returned
paid      Payment received`,
      note: `Five members collapse to two, so the labels table needs only two entries. The assertion is safe here because raw is already limited to the legacy spellings.`
    },
    {
      heading: `1.2 Characters that change length or language`,
      level: `intermediate`,
      paragraphs: [
        `Upper-casing is not always one letter for one letter. The German ß becomes SS, so the result has one character more. The compiler uses the same JavaScript conversion as your program, and therefore Uppercase<"straße"> is "STRASSE" as well.`,
        `Locale rules are another matter. The type level knows nothing about locales. At runtime toLocaleLowerCase can apply Turkish rules, where a capital I becomes a dotless ı, and then the value no longer matches the type. For identifiers, always use the plain methods.`
      ],
      analogy: `Two typists copy the same sign. One knows only the general alphabet, the other follows the habits of a particular country, and on one letter they disagree.`,
      wrongCode: `type StreetSign = Uppercase<"straße">;

const sign: StreetSign = "STRAßE";`,
      compilerError: `index.ts(3,7): error TS2322: Type '"STRAßE"' is not assignable to type '"STRASSE"'.`,
      code: `type StreetSign = Uppercase<"straße">;

const sign: StreetSign = "STRASSE";
console.log(sign, sign.toLowerCase() === "straße");

const column = "TITLE";
console.log(column.toLowerCase(), column.toLowerCase() === "title");
console.log(column.toLocaleLowerCase("tr"), column.toLocaleLowerCase("tr") === "title");`,
      compilerResult: `No errors.`,
      output: `STRASSE false
title true
tıtle false`,
      note: `Upper then lower does not always bring you back to the start. Never store the converted form if you still need the original text for display.`
    }
  ]
};
