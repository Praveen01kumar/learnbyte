import { TypeScriptExercise } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptExercise[] = [
  {
    title: `Type a tip calculator`,
    task: `Write tipFor(bill, percent) with typed parameters and a typed return value that rounds to two decimals. Print the tip for a bill of 48.5 at 12 percent.`,
    hint: `toFixed returns a string, so decide whether your function should return a string or convert back with Number().`,
    solution: `function tipFor(bill: number, percent: number): number {
  return Number(((bill * percent) / 100).toFixed(2));
}

console.log(tipFor(48.5, 12));`,
    expectedOutput: `5.82`
  },
  {
    title: `Accept anything with a name`,
    task: `Write badge(holder) that accepts any object with a name string and returns it in capitals between square brackets. Call it with an object that has extra properties and with an instance of a class.`,
    hint: `Describe only the property you read. Structural typing does the rest.`,
    solution: `function badge(holder: { name: string }): string {
  return \`[\${holder.name.toUpperCase()}]\`;
}

class Volunteer {
  constructor(readonly name: string, readonly shift: string) {}
}

const speaker = { name: "Leila", talk: "Tiny compilers" };
console.log(badge(speaker));
console.log(badge(new Volunteer("Marek", "morning")));`,
    expectedOutput: `[LEILA]
[MAREK]`
  },
  {
    title: `Guard the edge`,
    task: `Write readVolume(text) that parses JSON and returns the volume number when the text is an object with a numeric volume from 0 to 100. Return undefined in all other cases, including invalid JSON. Print the result for a good value, a bad value and broken text.`,
    hint: `Give the parsed value the type unknown and wrap JSON.parse in try/catch.`,
    solution: `function readVolume(text: string): number | undefined {
  try {
    const data: unknown = JSON.parse(text);
    if (typeof data === "object" && data !== null && "volume" in data) {
      const volume = data.volume;
      if (typeof volume === "number" && volume >= 0 && volume <= 100) {
        return volume;
      }
    }
  } catch {
    return undefined;
  }
  return undefined;
}

console.log(readVolume('{"volume":35}'));
console.log(readVolume('{"volume":"loud"}'));
console.log(readVolume("{volume"));`,
    expectedOutput: `35
undefined
undefined`
  }
];
