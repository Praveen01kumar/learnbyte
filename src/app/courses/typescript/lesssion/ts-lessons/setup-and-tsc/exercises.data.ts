import { TypeScriptExercise } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptExercise[] = [
  {
    title: `A typed temperature converter`,
    task: `Write celsiusToFahrenheit with typed parameter and return type, then print 0, 37 and 100 degrees Celsius as lines such as "0 C = 32.0 F" with one decimal place.`,
    hint: `The formula is celsius times 1.8 plus 32. Number.prototype.toFixed gives you the one decimal place.`,
    solution: `function celsiusToFahrenheit(celsius: number): number {
  return celsius * 1.8 + 32;
}

for (const celsius of [0, 37, 100]) {
  console.log(celsius + " C = " + celsiusToFahrenheit(celsius).toFixed(1) + " F");
}`,
    expectedOutput: `0 C = 32.0 F
37 C = 98.6 F
100 C = 212.0 F`
  },
  {
    title: `Fix a target and lib mismatch`,
    task: `A script calls dailyLows.at(-1) and fails to compile with TS2550 when tsconfig.json says "target": "ES2020". Write the corrected tsconfig change as a comment and keep the script itself unchanged, so that it prints the last daily low.`,
    hint: `The message tells you which lib to ask for. You can fix it by raising target or by adding a lib entry.`,
    solution: `// tsconfig.json fix: "target": "ES2022"   (or keep ES2020 and add "lib": ["ES2022", "DOM"])
const dailyLows: number[] = [9.5, 11.2, 8.7];
console.log(dailyLows.at(-1));`,
    expectedOutput: `8.7`
  },
  {
    title: `Handle a missing result under strictNullChecks`,
    task: `Write firstAlert(readings, limit), returning the first reading above the limit or undefined. Call it twice, once with limit 30 and once with limit 40 on [22, 28, 31.5, 35], and print "first alert: 31.5" or "no alert". The compiler must accept it without any assertion.`,
    hint: `Array.prototype.find already returns T | undefined. Check for undefined before you build the message.`,
    solution: `function firstAlert(readings: number[], limit: number): number | undefined {
  return readings.find((value) => value > limit);
}

for (const limit of [30, 40]) {
  const hit = firstAlert([22, 28, 31.5, 35], limit);
  console.log(hit === undefined ? "no alert" : "first alert: " + hit);
}`,
    expectedOutput: `first alert: 31.5
no alert`
  },
  {
    title: `Safe indexing for noUncheckedIndexedAccess`,
    task: `Write middleValue(values: number[]) that returns the element in the middle of the array (index Math.floor(length / 2)), or undefined for an empty array, so that it also compiles when noUncheckedIndexedAccess is on. Print the results for [3, 9, 5] and [].`,
    hint: `Under that flag, values[index] is number | undefined, which is exactly the return type you want. No assertion is needed.`,
    solution: `function middleValue(values: number[]): number | undefined {
  return values[Math.floor(values.length / 2)];
}

console.log(middleValue([3, 9, 5]), middleValue([]));`,
    expectedOutput: `9 undefined`
  },
  {
    title: `Validate text with a typed error path`,
    task: `Write parseCelsius(text) that returns a number, or throws an Error whose message is "bad temperature: <text>" when Number(text) is NaN. Parse "21.5" and "warm", catch the error in a try block and print only error.message, narrowed with instanceof so strict mode is satisfied.`,
    hint: `Under useUnknownInCatchVariables the catch variable is unknown. A check with instanceof Error narrows it.`,
    solution: `function parseCelsius(text: string): number {
  const value = Number(text);
  if (Number.isNaN(value)) {
    throw new Error("bad temperature: " + text);
  }
  return value;
}

for (const text of ["21.5", "warm"]) {
  try {
    console.log(parseCelsius(text));
  } catch (error) {
    if (error instanceof Error) {
      console.log(error.message);
    }
  }
}`,
    expectedOutput: `21.5
bad temperature: warm`
  }
];
