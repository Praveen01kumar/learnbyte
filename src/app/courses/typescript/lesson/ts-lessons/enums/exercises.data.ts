import { TypeScriptExercise } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptExercise[] = [
  {
    title: `Traffic light`,
    task: `Declare a string enum Light with Red, Amber and Green, and write next(light) that returns the following light in the cycle red, green, amber, red. Print the three transitions.`,
    hint: `A switch with a declared return type tells you if you forgot one.`,
    solution: `enum Light {
  Red = "red",
  Amber = "amber",
  Green = "green",
}

function next(light: Light): Light {
  switch (light) {
    case Light.Red:
      return Light.Green;
    case Light.Green:
      return Light.Amber;
    case Light.Amber:
      return Light.Red;
  }
}

for (const light of Object.values(Light)) {
  console.log(light, "->", next(light));
}`,
    expectedOutput: `red -> green
amber -> red
green -> amber`
  },
  {
    title: `Label table`,
    task: `Create a numeric enum for the days a museum is open (Friday, Saturday, Sunday) and a Record that maps each day to its opening hours. Print one line per day without writing the days a second time.`,
    hint: `Filter Object.values by typeof entry === "number", with a type predicate so the array gets the enum type.`,
    solution: `enum OpenDay {
  Friday,
  Saturday,
  Sunday,
}

const hours: Record<OpenDay, string> = {
  [OpenDay.Friday]: "12-20",
  [OpenDay.Saturday]: "10-18",
  [OpenDay.Sunday]: "10-16",
};

const days = Object.values(OpenDay).filter((entry): entry is OpenDay => typeof entry === "number");
for (const day of days) {
  console.log(OpenDay[day], hours[day]);
}`,
    expectedOutput: `Friday 12-20
Saturday 10-18
Sunday 10-16`
  },
  {
    title: `A parser for any string enum`,
    task: `Write parseEnum(source, text) that takes a string enum object and a string, and returns the matching member or undefined. The return type must be the enum of the object you pass in. Try it with two different enums.`,
    hint: `Combine the constraint Record<string, string> with T[keyof T], and use find to return the value.`,
    solution: `function parseEnum<T extends Record<string, string>>(source: T, text: string): T[keyof T] | undefined {
  const values = Object.values(source) as T[keyof T][];
  return values.find((value) => value === text);
}

enum Cheese {
  Gouda = "gouda",
  Brie = "brie",
}

enum Bread {
  Rye = "rye",
}

const cheese: Cheese | undefined = parseEnum(Cheese, "brie");
console.log(cheese);
console.log(parseEnum(Bread, "brie"));`,
    expectedOutput: `brie
undefined`
  }
];
