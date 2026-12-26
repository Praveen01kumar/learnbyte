import { TypeScriptExercise } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptExercise[] = [
  {
    title: `Delete the overloads`,
    task: `A colleague wrote greetTeam(name: string): string, greetTeam(name: string, shift: "day" | "night"): string and an implementation. Replace all of it with a single signature that behaves the same, uses "day" when no shift is given, and print both forms.`,
    hint: `Every form returns string, so nothing links the arguments to the result.`,
    solution: `function greetTeam(name: string, shift: "day" | "night" = "day"): string {
  return shift === "day" ? \`Good morning, \${name}\` : \`Good evening, \${name}\`;
}

console.log(greetTeam("Paint shop"));
console.log(greetTeam("Paint shop", "night"));`,
    expectedOutput: `Good morning, Paint shop
Good evening, Paint shop`
  },
  {
    title: `Minutes in, minutes out`,
    task: `Write clock with two overloads: a number of minutes gives a text such as "2:05", and such a text gives the number of minutes. Keep the implementation to a single choice between two helper functions, and print both directions.`,
    hint: `padStart(2, "0") handles the minutes. Split the text at the colon for the way back.`,
    solution: `function toText(minutes: number): string {
  return \`\${Math.floor(minutes / 60)}:\${String(minutes % 60).padStart(2, "0")}\`;
}

function toMinutes(text: string): number {
  const [hours = "0", minutes = "0"] = text.split(":");
  return Number(hours) * 60 + Number(minutes);
}

function clock(minutes: number): string;
function clock(text: string): number;
function clock(value: number | string): string | number {
  return typeof value === "number" ? toText(value) : toMinutes(value);
}

console.log(clock(125));
console.log(clock("2:05") + 5);`,
    expectedOutput: `2:05
130`
  },
  {
    title: `Overloads into a lookup type`,
    task: `Start from three overloads: setting("theme") returns "light" | "dark", setting("fontSize") returns number, setting("beta") returns boolean. Rewrite them as one generic signature based on an interface, and show that the function can now be used in a helper that takes any key.`,
    hint: `Store the values in an object of the interface type. Settings[K] is the return type.`,
    solution: `interface Settings {
  theme: "light" | "dark";
  fontSize: number;
  beta: boolean;
}

const stored: Settings = { theme: "dark", fontSize: 15, beta: false };

function setting<K extends keyof Settings>(name: K): Settings[K] {
  return stored[name];
}

function show(name: keyof Settings): string {
  return \`\${name} = \${setting(name)}\`;
}

console.log(setting("fontSize") + 1);
console.log(show("theme"));
console.log(show("beta"));`,
    expectedOutput: `16
theme = dark
beta = false`
  }
];
