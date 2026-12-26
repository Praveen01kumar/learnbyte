import { TypeScriptExercise } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptExercise[] = [
  {
    title: `A label with an optional part`,
    task: `Write shippingLabel(name, street, apartment) where the apartment number is optional. The result is "Name, Street" or "Name, Street, apt 5". An apartment number of 0 must be printed.`,
    hint: `Compare with undefined. A truthiness check would drop the 0.`,
    solution: `function shippingLabel(name: string, street: string, apartment?: number): string {
  const base = \`\${name}, \${street}\`;
  return apartment === undefined ? base : \`\${base}, apt \${apartment}\`;
}

console.log(shippingLabel("Lena", "Oak Row 3"));
console.log(shippingLabel("Lena", "Oak Row 3", 0));`,
    expectedOutput: `Lena, Oak Row 3
Lena, Oak Row 3, apt 0`
  },
  {
    title: `Defaults that build on each other`,
    task: `Write tableOrder(guests, chairs, tables) in which chairs defaults to the number of guests and tables to the number needed at six chairs each. Print the plan for 14 guests, and for 14 guests with 20 chairs.`,
    hint: `Defaults are evaluated from left to right, so tables may use chairs.`,
    solution: `function tableOrder(
  guests: number,
  chairs = guests,
  tables = Math.ceil(chairs / 6),
): string {
  return \`\${guests} guests, \${chairs} chairs, \${tables} tables\`;
}

console.log(tableOrder(14));
console.log(tableOrder(14, 20));`,
    expectedOutput: `14 guests, 14 chairs, 3 tables
14 guests, 20 chairs, 4 tables`
  },
  {
    title: `From flags to options`,
    task: `The function notify(user, true, false, 3) sends an email, no text message, and tries three times. Redesign it with an options object. Email is on by default, the text message is off, and one attempt is made. Print the results for a call without options and for one that turns on text messages.`,
    hint: `Destructure with defaults and finish the parameter with = {}.`,
    solution: `interface NotifyOptions {
  email?: boolean;
  textMessage?: boolean;
  attempts?: number;
}

function notify(
  user: string,
  { email = true, textMessage = false, attempts = 1 }: NotifyOptions = {},
): string {
  const channels = [email && "email", textMessage && "text"].filter(Boolean);
  return \`\${user}: \${channels.join("+")} x\${attempts}\`;
}

console.log(notify("rafa"));
console.log(notify("rafa", { textMessage: true, attempts: 3 }));`,
    expectedOutput: `rafa: email x1
rafa: email+text x3`
  },
  {
    title: `A result that depends on the fallback`,
    task: `Write readSetting(settings, key, fallback) for a Map of strings. Without a fallback it returns string | undefined, with one it returns string. Prove it by calling a string method on the second result without a check.`,
    hint: `Two overload signatures in front of one implementation, whose fallback is optional.`,
    solution: `function readSetting(settings: ReadonlyMap<string, string>, key: string): string | undefined;
function readSetting(settings: ReadonlyMap<string, string>, key: string, fallback: string): string;
function readSetting(
  settings: ReadonlyMap<string, string>,
  key: string,
  fallback?: string,
): string | undefined {
  return settings.get(key) ?? fallback;
}

const settings = new Map([["theme", "dusk"]]);
console.log(readSetting(settings, "theme"));
console.log(readSetting(settings, "font"));
console.log(readSetting(settings, "font", "serif").toUpperCase());`,
    expectedOutput: `dusk
undefined
SERIF`
  }
];
