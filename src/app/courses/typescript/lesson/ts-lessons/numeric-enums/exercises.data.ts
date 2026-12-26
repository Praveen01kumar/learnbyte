import { TypeScriptExercise } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptExercise[] = [
  {
    title: `Predict the numbers`,
    task: `Declare an enum Rung with the members Ground, First = 3, Second, Third = 3 and Top. Write your prediction for all five values on paper, then print them and say which names share a value.`,
    hint: `Look only at the member directly above each name.`,
    solution: `enum Rung {
  Ground,
  First = 3,
  Second,
  Third = 3,
  Top,
}

console.log(Rung.Ground, Rung.First, Rung.Second, Rung.Third, Rung.Top);`,
    expectedOutput: `0 3 4 3 4`
  },
  {
    title: `Step up and down`,
    task: `Create an enum Volume with Mute, Quiet, Normal and Loud. Write louder(v) and quieter(v) that never leave the range. Print the name after three calls to louder starting from Quiet.`,
    hint: `Math.min and Math.max return number, which you may return as Volume.`,
    solution: `enum Volume {
  Mute,
  Quiet,
  Normal,
  Loud,
}

const louder = (volume: Volume): Volume => Math.min(volume + 1, Volume.Loud);
const quieter = (volume: Volume): Volume => Math.max(volume - 1, Volume.Mute);

let volume: Volume = Volume.Quiet;
for (let press = 0; press < 3; press++) {
  volume = louder(volume);
}
console.log(Volume[volume]);
console.log(Volume[quieter(Volume.Mute)]);`,
    expectedOutput: `Loud
Mute`
  },
  {
    title: `Opening days as flags`,
    task: `Store the days a bakery is open in one number, with flags for Monday to Wednesday and a named combination AllDays. Write isOpen(days, day) and closeOn(days, day). Start with AllDays, close on Tuesday, and print the result for every day.`,
    hint: `Removing a flag is days & ~day.`,
    solution: `enum BakeryDay {
  Monday = 1 << 0,
  Tuesday = 1 << 1,
  Wednesday = 1 << 2,
  AllDays = Monday | Tuesday | Wednesday,
}

const isOpen = (days: BakeryDay, day: BakeryDay): boolean => (days & day) === day;
const closeOn = (days: BakeryDay, day: BakeryDay): BakeryDay => days & ~day;

const openDays = closeOn(BakeryDay.AllDays, BakeryDay.Tuesday);
for (const day of [BakeryDay.Monday, BakeryDay.Tuesday, BakeryDay.Wednesday]) {
  console.log(BakeryDay[day], isOpen(openDays, day) ? "open" : "closed");
}
console.log(openDays);`,
    expectedOutput: `Monday open
Tuesday closed
Wednesday open
5`
  }
];
