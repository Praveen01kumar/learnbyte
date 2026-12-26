import { TypeScriptExercise } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptExercise[] = [
  {
    title: `Population with separators`,
    task: `Write populationText(people) that returns the number with English separators followed by the word people. Print it for 5,367,580 and 940.`,
    hint: `One call with the locale en-US is enough, no options needed.`,
    solution: `function populationText(people: number): string {
  return \`\${people.toLocaleString("en-US")} people\`;
}

console.log(populationText(5367580));
console.log(populationText(940));`,
    expectedOutput: `5,367,580 people
940 people`
  },
  {
    title: `Show a price change`,
    task: `Write changeText(before, after) that returns the relative change in percent with one decimal and always a sign, except for no change. Test it with 80 to 92, 80 to 78 and 80 to 80.`,
    hint: `Look at signDisplay with the value exceptZero, together with the percent style.`,
    solution: `function changeText(before: number, after: number): string {
  return ((after - before) / before).toLocaleString("en-US", {
    style: "percent",
    maximumFractionDigits: 1,
    signDisplay: "exceptZero",
  });
}

console.log(changeText(80, 92), changeText(80, 78), changeText(80, 80));`,
    expectedOutput: `+15% -2.5% 0%`
  },
  {
    title: `World clock for a call`,
    task: `Given an instant and a record of city names to time zones, print one line per city with weekday and time in 24-hour format.`,
    hint: `Use weekday: "short", hour and minute as "2-digit", and the en-GB locale.`,
    solution: `const offices: Record<string, string> = {
  Denver: "America/Denver",
  Nairobi: "Africa/Nairobi",
  Sydney: "Australia/Sydney",
};

function clockLines(instant: Date, zones: Record<string, string>): string[] {
  return Object.entries(zones).map(([city, timeZone]) => {
    const time = instant.toLocaleString("en-GB", {
      timeZone, weekday: "short", hour: "2-digit", minute: "2-digit",
    });
    return \`\${city}: \${time}\`;
  });
}

console.log(clockLines(new Date(Date.UTC(2024, 6, 9, 22, 15)), offices).join("\\n"));`,
    expectedOutput: `Denver: Tue 16:15
Nairobi: Wed 01:15
Sydney: Wed 08:15`
  },
  {
    title: `Read a localised number back`,
    task: `Write parseLocal(text, locale) that turns text such as 1.234,5 into a number. Find out the decimal and group separators with formatToParts instead of hard coding them. Return undefined for text that is not a number.`,
    hint: `Format a sample like 12345.6 and look for the parts called group and decimal.`,
    solution: `function parseLocal(text: string, locale: string): number | undefined {
  const parts = new Intl.NumberFormat(locale).formatToParts(12345.6);
  const group = parts.find((part) => part.type === "group")?.value ?? ",";
  const decimal = parts.find((part) => part.type === "decimal")?.value ?? ".";
  const normalised = text.trim().split(group).join("").replace(decimal, ".");
  const value = Number(normalised);
  return normalised === "" || Number.isNaN(value) ? undefined : value;
}

console.log(parseLocal("1.234,5", "de-DE"));
console.log(parseLocal("1,234.5", "en-US"));
console.log(parseLocal("viel", "de-DE"));`,
    expectedOutput: `1234.5
1234.5
undefined`
  }
];
