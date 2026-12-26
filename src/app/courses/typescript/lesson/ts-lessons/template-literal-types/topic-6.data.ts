import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `6. Runtime checks that agree with the type`,
  level: `advanced`,
  paragraphs: [
    `Every string in the examples so far was typed into the source. Strings from a form, a file or a URL have the type string, and no pattern in the world changes that. You need a function that looks at the text and, if it fits, tells the compiler so. A type predicate does both.`,
    `The compiler does not compare the regular expression with the type. If they disagree, nobody tells you. So choose the pairing deliberately: the runtime check should be at least as strict as the type. Stricter is fine and common, because a number hole would accept a blank or a hexadecimal value that you do not want from a user.`,
    `Never test only the prefix and then claim the full pattern. This is the usual way for "grind-abc" to end up in a place that expects a number.`
  ],
  analogy: `The sign says "Children under 1.20 m ride free". It is the bar next to the turnstile that does the measuring. If somebody mounts the bar at 1.40 m, the sign does not notice.`,
  wrongCode: `type Dimensions = \`\${number}x\${number}\`;

const typed: string = "60x40";
const crate: Dimensions = typed;`,
  compilerError: `index.ts(4,7): error TS2322: Type 'string' is not assignable to type '\`\${number}x\${number}\`'.`,
  code: `type Dimensions = \`\${number}x\${number}\`;

function isDimensions(text: string): text is Dimensions {
  return /^\\d+(\\.\\d+)?x\\d+(\\.\\d+)?$/.test(text);
}

function area(size: Dimensions): number {
  const [width, height] = size.split("x").map(Number);
  return width * height;
}

for (const input of ["60x40", "12.5x4", "60 x 40", "0x1F"]) {
  console.log(input, isDimensions(input) ? area(input) : "rejected");
}`,
  compilerResult: `No errors.`,
  output: `60x40 2400
12.5x4 50
60 x 40 rejected
0x1F rejected`,
  note: `"0x1F" is refused here because the expression wants digits right after the x. A check built on Number and split alone would also have to deal with the blanks in "60 x 40", which Number quietly ignores.`,
  mistakes: [
    `Writing the predicate as text.includes("x"). It returns true for "box", and from there the type is a lie.`,
    `Asserting with as at the point of input. An assertion is not a check, it only moves the crash to a later line.`
  ],
  edgeCases: [
    `A regular expression test on short strings is cheap. Validate once where the text enters and pass the narrowed type on, instead of testing again in each function.`
  ],
  subsections: [
    {
      heading: `6.1 One list for the type and the check`,
      level: `intermediate`,
      paragraphs: [
        `When the parts come from a fixed set, write the set once as a constant array. The type is derived from it with typeof, and the check loops over the same array. A new entry then changes both, and they cannot drift apart.`,
        `This is worth more than a clever regular expression. The next person adds a word to a list and does not even have to know that there is a template type behind it.`
      ],
      analogy: `A club keeps one member list. The doorman reads from it and the newsletter is printed from it. Two lists would be different by the second month.`,
      wrongCode: `const rooms = ["cellar", "attic"] as const;
const sensors = ["damp", "heat"] as const;
type SensorId = \`\${(typeof rooms)[number]}.\${(typeof sensors)[number]}\`;

const alarmOn: SensorId = "attic.smoke";`,
      compilerError: `index.ts(5,7): error TS2322: Type '"attic.smoke"' is not assignable to type '"cellar.damp" | "cellar.heat" | "attic.damp" | "attic.heat"'.`,
      code: `const rooms = ["cellar", "attic"] as const;
const sensors = ["damp", "heat"] as const;
type SensorId = \`\${(typeof rooms)[number]}.\${(typeof sensors)[number]}\`;

const sensorIds: ReadonlySet<string> = new Set(
  rooms.flatMap((room) => sensors.map((sensor): SensorId => \`\${room}.\${sensor}\`)),
);

function isSensorId(text: string): text is SensorId {
  return sensorIds.has(text);
}

const alarmOn: SensorId = "attic.heat";
console.log(sensorIds.size, isSensorId(alarmOn));
console.log(isSensorId("attic.smoke"), isSensorId("attic.damp"));`,
      compilerResult: `No errors.`,
      output: `4 true
false true`,
      note: `The Set is typed with string on purpose. A Set of SensorId would refuse to look up an unchecked string, and looking it up is the whole point.`
    },
    {
      heading: `6.2 An exact type or a loose one`,
      level: `advanced`,
      paragraphs: [
        `For a clock time you have a choice. Two number holes with a colon are quick to write and let "99:99" through. Building the hours and minutes from digits gives a union of 1,440 strings in which "24:00" does not exist. Both compile. The exact one costs the compiler more and produces long messages, the loose one leaves more to the runtime check.`,
        `Ask who writes the strings. If colleagues type them as literals into source code, exactness pays, because the check happens in their editor. If the text comes from users, the runtime check has to do the job in any case, and a simple pattern or a brand is enough. And if your code immediately cuts the string into numbers again, an object with hour and minute is the better model from the start.`
      ],
      analogy: `A paper calendar with every day printed on it is good for the kitchen wall. For "sometime in the next hundred years" you would rather have a blank line and somebody who can read dates.`,
      wrongCode: `type Digit = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;
type Hour = \`\${0 | 1}\${Digit}\` | \`2\${0 | 1 | 2 | 3}\`;
type ClockTime = \`\${Hour}:\${0 | 1 | 2 | 3 | 4 | 5}\${Digit}\`;

const lastBus: ClockTime = "24:10";`,
      compilerError: `index.ts(5,7): error TS2820: Type '"24:10"' is not assignable to type '"00:00" | "00:01" | "00:02" | "00:03" | "00:04" | "00:05" | "00:06" | "00:07" | "00:08" | "00:09" | "00:10" | "00:11" | "00:12" | "00:13" | "00:14" | "00:15" | "00:16" | "00:17" | ... 1421 more ... | "23:59"'. Did you mean '"02:10"'?`,
      code: `type Digit = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;
type Hour = \`\${0 | 1}\${Digit}\` | \`2\${0 | 1 | 2 | 3}\`;
type ClockTime = \`\${Hour}:\${0 | 1 | 2 | 3 | 4 | 5}\${Digit}\`;

function minutesSinceMidnight(time: ClockTime): number {
  const [hours, minutes] = time.split(":").map(Number);
  return hours * 60 + minutes;
}

const opening: ClockTime = "08:30";
const closing: ClockTime = "17:15";
console.log(minutesSinceMidnight(closing) - minutesSinceMidnight(opening), "minutes open");`,
      compilerResult: `No errors.`,
      output: `525 minutes open`,
      note: `Notice "Did you mean" in the error. With an exact union the compiler can suggest a neighbour, with a pattern it can only say no.`
    }
  ]
};
