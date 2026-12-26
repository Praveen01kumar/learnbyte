import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `6. Text from many languages`,
  level: `advanced`,
  paragraphs: [
    `As soon as real names and emoji enter your data, two assumptions break. One character on the screen is not always one position in the string, and text that looks identical is not always equal.`,
    `JavaScript strings are sequences of 16-bit units. The letters of most languages take one unit, while many emoji take two and combined ones take more. length, slice and at all count units. Iterating with for...of or spreading counts code points, which is closer to what you see, although families and flags still consist of several.`,
    `For what a reader would call a character there is Intl.Segmenter. It is included in the ES2022 lib files and in current Node versions.`
  ],
  analogy: `A choir of twelve may arrive in three cars or in twelve. Counting cars tells you something, only not how many singers there are.`,
  wrongCode: `const nickname = "Zoë 🌻";
const letters: string[] = nickname;`,
  compilerError: `index.ts(2,7): error TS2322: Type 'string' is not assignable to type 'string[]'.`,
  code: `const nickname = "Zoë 🌻";
const family = "👩‍👧";

const segmenter = new Intl.Segmenter("en", { granularity: "grapheme" });
const visible = (text: string): number => [...segmenter.segment(text)].length;

console.log("units     ", nickname.length, family.length);
console.log("codepoints", [...nickname].length, [...family].length);
console.log("visible   ", visible(nickname), visible(family));`,
  compilerResult: `No errors.`,
  output: `units      6 5
codepoints 5 3
visible    5 1`,
  note: `Limits such as "20 characters" should use the same measure in the user interface and in the check on the server. Database columns may count in yet another way.`,
  mistakes: [
    `Reversing a string with split(""), reverse and join. Emoji fall apart into invalid halves. Spread the string instead of splitting it.`,
    `Truncating at a fixed length without looking at what is cut. Half an emoji shows up as a replacement symbol.`
  ],
  edgeCases: [
    `Segmenting is noticeably slower than reading length. Do it for display limits, not in a loop over megabytes of logs.`
  ],
  subsections: [
    {
      heading: `6.1 Equal to the eye, different in memory`,
      level: `advanced`,
      paragraphs: [
        `The letter é can be stored as one code point or as e followed by a combining accent. Both look the same, and === says they differ. Files from different operating systems and copied text are typical sources.`,
        `normalize turns both into the same form. Its parameter is a union of four literals plus a general string overload, and "NFC" is the default. Do it at the entrance, together with trim.`
      ],
      analogy: `Two people sign with the same name, one in a single stroke, the other lifting the pen to add the accent afterwards. On paper you cannot tell, but the graphologist's machine can.`,
      wrongCode: `const onMenu = "caf\\u00e9";
const onReceipt = "cafe\\u0301";
if (onMenu === onReceipt) {
  console.log("same place");
}`,
      compilerError: `index.ts(3,5): error TS2367: This comparison appears to be unintentional because the types '"café"' and '"café"' have no overlap.`,
      code: `const typedName: string = "Andre\\u0301";
const storedName: string = "Andr\\u00e9";

console.log(typedName, storedName, typedName === storedName);
console.log(typedName.length, storedName.length);

const clean = (text: string): string => text.normalize("NFC").trim();
console.log(clean(typedName) === clean(storedName));
console.log(storedName.normalize("NFD").replace(/\\p{Diacritic}/gu, ""));`,
      compilerResult: `No errors.`,
      output: `André André false
6 5
true
Andre`,
      note: `With two literals the compiler can even prove that they never match, as the wrong version shows. Real input has type string, and then nobody warns you. The last line of the example strips accents, which is handy for search indexes and URLs. Do not store names that way. People care about their accents.`
    },
    {
      heading: `6.2 Sorting with localeCompare`,
      level: `intermediate`,
      paragraphs: [
        `Comparing strings with < uses the numeric codes of the characters. Capital letters come before all small ones, and accented letters end up after z. localeCompare follows the rules of a language and returns a negative number, zero or a positive number, just what sort expects.`,
        `Always pass the language. Without it the result depends on the machine. For long lists create one Intl.Collator and use its compare function, since that avoids setting up the rules again for each pair.`
      ],
      analogy: `A phone book sorted by a machine that puts all capital letters first would list "van Dyk" after "Zimmer". No human would find it.`,
      wrongCode: `const guests = ["Örn", "adam", "Zoe"];
guests.sort((a, b) => a < b);`,
      compilerError: `index.ts(2,13): error TS2345: Argument of type '(a: string, b: string) => boolean' is not assignable to parameter of type '(a: string, b: string) => number'.
  Type 'boolean' is not assignable to type 'number'.`,
      code: `const guests = ["Örn", "adam", "Zoe", "Bea"];
console.log([...guests].sort().join(" "));
console.log([...guests].sort((a, b) => a.localeCompare(b, "en-US")).join(" "));

const byNumber = new Intl.Collator("en-US", { numeric: true });
console.log(["room 10", "room 9", "room 1"].sort(byNumber.compare).join(", "));
console.log("résumé".localeCompare("Resume", "en-US", { sensitivity: "base" }));`,
      compilerResult: `No errors.`,
      output: `Bea Zoe adam Örn
adam Bea Örn Zoe
room 1, room 9, room 10
0`,
      note: `sensitivity set to "base" ignores case and accents. That makes localeCompare(...) === 0 a tidy test for "the same word, roughly".`
    }
  ]
};
