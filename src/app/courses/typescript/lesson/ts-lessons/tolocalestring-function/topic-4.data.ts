import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `4. Dates and time zones`,
  level: `intermediate`,
  paragraphs: [
    `Date has its own toLocaleString with options of type Intl.DateTimeFormatOptions, plus the shorter relatives toLocaleDateString and toLocaleTimeString. The locale picks order, names and separators. The time zone picks which day and hour you see at all.`,
    `A Date object stores one instant, counted in milliseconds from a fixed starting point. It has no time zone of its own. Formatting has to choose one, and by default it takes the zone of the machine. A server in UTC and a browser in Tokyo will print different calendar days for the same instant, both correctly.`,
    `So the rule for dates is stricter than for numbers. Pass the locale and pass timeZone, every time the output is not meant for the local user of that very device.`
  ],
  analogy: `A live broadcast starts at one moment for the whole planet. The programme guide in Lisbon says evening, the one in Tokyo says tomorrow morning.`,
  wrongCode: `const checkIn = new Date(Date.UTC(2024, 4, 17, 21, 30));
checkIn.toLocaleString("en-US", { timezone: "Asia/Tokyo" });`,
  compilerError: `index.ts(2,35): error TS2769: No overload matches this call.
  Overload 1 of 3, '(locales?: LocalesArgument, options?: DateTimeFormatOptions | undefined): string', gave the following error.
    Argument of type '{ timezone: string; }' is not assignable to parameter of type 'DateTimeFormatOptions'.
      Object literal may only specify known properties, but 'timezone' does not exist in type 'DateTimeFormatOptions'. Did you mean to write 'timeZone'?
  Overload 2 of 3, '(locales?: string | string[] | undefined, options?: DateTimeFormatOptions | undefined): string', gave the following error.
    Argument of type '{ timezone: string; }' is not assignable to parameter of type 'DateTimeFormatOptions'.
      Object literal may only specify known properties, but 'timezone' does not exist in type 'DateTimeFormatOptions'. Did you mean to write 'timeZone'?`,
  code: `const checkIn = new Date(Date.UTC(2024, 4, 17, 21, 30));

for (const timeZone of ["UTC", "Europe/Lisbon", "Asia/Tokyo"]) {
  const text = checkIn.toLocaleString("en-GB", {
    timeZone,
    dateStyle: "medium",
    timeStyle: "short",
  });
  console.log(timeZone.padEnd(14), text);
}`,
  compilerResult: `No errors.`,
  output: `UTC            17 May 2024, 21:30
Europe/Lisbon  17 May 2024, 22:30
Asia/Tokyo     18 May 2024, 06:30`,
  note: `The compile error above comes from a lowercase z. In plain JavaScript the unknown key would be ignored and you would see your own time zone, which looks right on your own machine.`,
  mistakes: [
    `Storing formatted dates. Store toISOString() output or a timestamp and format on display.`,
    `Adding hours by hand to "convert" to another zone. That breaks twice a year when daylight saving time changes.`
  ],
  edgeCases: [
    `The time zone name is typed as string. An unknown name such as "Mars/Base" compiles and throws a RangeError.`
  ],
  subsections: [
    {
      heading: `4.1 Styles or single fields, not both`,
      level: `beginner`,
      paragraphs: [
        `There are two ways to describe a date. dateStyle and timeStyle pick a ready-made layout: full, long, medium or short. Or you name fields one at a time with weekday, day, month and year, and the locale arranges them.`,
        `Mixing the two groups is not allowed. The type permits it, because all keys are optional members of one interface, and the engine then throws a TypeError.`
      ],
      analogy: `At the bakery you order the set breakfast or you pick single items. Ordering the set and also asking to swap one roll inside it gets you a firm no.`,
      wrongCode: `const opening = new Date(Date.UTC(2024, 8, 6));
console.log(opening.toLocaleString("en-US", { timeZone: "UTC", dateStyle: "long", weekday: "long" }));`,
      compilerError: `No compiler error. At runtime:
TypeError: Can't set option weekday when dateStyle is used`,
      code: `const opening = new Date(Date.UTC(2024, 8, 6));

const invitation = opening.toLocaleDateString("en-US", {
  timeZone: "UTC",
  weekday: "long",
  day: "numeric",
  month: "long",
});

console.log(invitation);
console.log(opening.toLocaleDateString("en-US", { timeZone: "UTC", dateStyle: "short" }));
console.log(opening.toLocaleDateString("de-DE", { timeZone: "UTC", dateStyle: "long" }));`,
      compilerResult: `No errors.`,
      output: `Friday, September 6
9/6/24
6. September 2024`,
      note: `dateStyle and timeStyle are declared in the ES2020 library file. With an older lib setting the compiler reports them as unknown.`
    },
    {
      heading: `4.2 Invalid dates`,
      level: `intermediate`,
      paragraphs: [
        `A Date made from unreadable text is still a Date as far as TypeScript is concerned. Its type says nothing about whether the inner timestamp is a number or NaN. Formatting one with toLocaleString gives the text Invalid Date, without an exception.`,
        `Test getTime() with Number.isNaN right after parsing, and return undefined or throw. From then on the rest of the program may trust the value.`
      ],
      analogy: `A calendar page with a coffee stain over the date is still a calendar page. You only find out that it is useless when you try to read it.`,
      code: `function parseDay(text: string): Date | undefined {
  const day = new Date(text);
  return Number.isNaN(day.getTime()) ? undefined : day;
}

function dayText(text: string): string {
  const day = parseDay(text);
  return day?.toLocaleDateString("en-GB", { timeZone: "UTC", dateStyle: "medium" }) ?? "unknown day";
}

console.log(dayText("2024-11-03"));
console.log(dayText("sometime in May"));
console.log(new Date("sometime in May").toLocaleDateString("en-GB"));`,
      compilerResult: `No errors.`,
      output: `3 Nov 2024
unknown day
Invalid Date`,
      note: `Date-only text such as 2024-11-03 is read as midnight UTC. Format it with timeZone "UTC" as well, or readers west of London will see the day before.`
    }
  ]
};
