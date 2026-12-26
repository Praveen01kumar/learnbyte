import { TypeScriptExercise } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptExercise[] = [
  {
    title: `Print any opening hour`,
    task: `Write openingText(hour) for a value typed number | string | null. Numbers become text such as "9:00", strings are trimmed, null becomes "closed". Make sure midnight, 0, prints as "0:00".`,
    hint: `Compare with null first. A truthiness test would close the shop at midnight.`,
    solution: `function openingText(hour: number | string | null): string {
  if (hour === null) {
    return "closed";
  }
  return typeof hour === "number" ? \`\${hour}:00\` : hour.trim();
}

console.log(openingText(9));
console.log(openingText(0));
console.log(openingText(" by appointment "));
console.log(openingText(null));`,
    expectedOutput: `9:00
0:00
by appointment
closed`
  },
  {
    title: `Separate two message formats`,
    task: `An SMS has a phone property, an email has an address and a subject. Write describeMessage for the union without adding a tag, and print one of each.`,
    hint: `The in operator needs a property that only one of the two types has.`,
    solution: `interface Sms {
  phone: string;
}
interface Email {
  address: string;
  subject: string;
}

function describeMessage(message: Sms | Email): string {
  if ("phone" in message) {
    return \`SMS to \${message.phone}\`;
  }
  return \`Mail to \${message.address}: \${message.subject}\`;
}

console.log(describeMessage({ phone: "555-0101" }));
console.log(describeMessage({ address: "desk@example.org", subject: "Keys" }));`,
    expectedOutput: `SMS to 555-0101
Mail to desk@example.org: Keys`
  },
  {
    title: `Clean a list of scores`,
    task: `Given an array typed (number | string | null)[], write a predicate isScore that accepts finite numbers only, use it with filter, and print the highest score.`,
    hint: `Give the function the return type entry is number. typeof NaN is "number", so test with Number.isFinite as well.`,
    solution: `function isScore(entry: number | string | null): entry is number {
  return typeof entry === "number" && Number.isFinite(entry);
}

const sheet: (number | string | null)[] = [71, "absent", null, 88, NaN, 64];
const scores = sheet.filter(isScore);

console.log(scores);
console.log("best", Math.max(...scores));`,
    expectedOutput: `[ 71, 88, 64 ]
best 88`
  },
  {
    title: `Assert a loaded profile`,
    task: `Write assertProfile(data: unknown) that throws unless data is an object with a string property nickname. After calling it, print the nickname in capitals without any further checks. Show the error text for bad input.`,
    hint: `Use asserts data is { nickname: string } and a function declaration.`,
    solution: `function assertProfile(data: unknown): asserts data is { nickname: string } {
  if (typeof data !== "object" || data === null || !("nickname" in data) || typeof data.nickname !== "string") {
    throw new Error("profile needs a nickname");
  }
}

function shout(text: string): string {
  const data: unknown = JSON.parse(text);
  assertProfile(data);
  return data.nickname.toUpperCase();
}

console.log(shout('{"nickname":"kestrel"}'));
try {
  shout('{"nick":"kestrel"}');
} catch (error) {
  console.log(error instanceof Error ? error.message : "failed");
}`,
    expectedOutput: `KESTREL
profile needs a nickname`
  }
];
