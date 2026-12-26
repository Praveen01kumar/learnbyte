import { TypeScriptExercise } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptExercise[] = [
  {
    title: `Name the right operator`,
    task: `Model a parcel that always has a weight, and in addition is either insured for an amount or carries the note "at your own risk". Write label(parcel) and print one of each.`,
    hint: `Shared part & (one | other). The note can be a literal type.`,
    solution: `type Parcel = { weightKg: number } & (
  | { insuredFor: number }
  | { note: "at your own risk" }
);

function label(parcel: Parcel): string {
  const cover = "insuredFor" in parcel ? \`insured for \${parcel.insuredFor}\` : parcel.note;
  return \`\${parcel.weightKg} kg, \${cover}\`;
}

console.log(label({ weightKg: 2, insuredFor: 100 }));
console.log(label({ weightKg: 5, note: "at your own risk" }));`,
    expectedOutput: `2 kg, insured for 100
5 kg, at your own risk`
  },
  {
    title: `Common days`,
    task: `Two music teachers work on different days. Define a union of weekdays for each, form the type of the days on which both are present, and write a function that filters a list of weekdays down to those days.`,
    hint: `The intersection of two literal unions contains the common members. Use a predicate for the filter.`,
    solution: `type Weekday = "mon" | "tue" | "wed" | "thu" | "fri";
type PianoDays = "mon" | "wed" | "fri";
type CelloDays = "tue" | "wed" | "fri";
type Together = PianoDays & CelloDays;

const together: readonly Together[] = ["wed", "fri"];

function isTogether(day: Weekday): day is Together {
  return together.some((entry) => entry === day);
}

const week: Weekday[] = ["mon", "tue", "wed", "thu", "fri"];
console.log(week.filter(isTogether));`,
    expectedOutput: `[ 'wed', 'fri' ]`
  },
  {
    title: `Add time stamps to anything`,
    task: `Write a generic function withTimes(value, created) that returns T & { created: string; updated: string }. Use the same text for both. Call it with two different object types and read both an original and an added property.`,
    hint: `Constrain T to object, and build the result with a spread.`,
    solution: `type Times = { created: string; updated: string };

function withTimes<T extends object>(value: T, created: string): T & Times {
  return { ...value, created, updated: created };
}

const song = withTimes({ title: "Low Clouds", seconds: 201 }, "2025-02-01");
const user = withTimes({ nick: "wren" }, "2025-02-03");
console.log(song.title, song.updated);
console.log(user.nick, user.created);`,
    expectedOutput: `Low Clouds 2025-02-01
wren 2025-02-03`
  },
  {
    title: `Fix a broken intersection`,
    task: `The type Sensor = { id: number; unit: string } has to be combined with { id: string; online: boolean }, and the new id should win. Write a type for it that can be created, together with a function connect(sensor) that performs the conversion.`,
    hint: `Remove the old id with Omit first, then intersect.`,
    solution: `type Sensor = { id: number; unit: string };
type Connected = Omit<Sensor, "id"> & { id: string; online: boolean };

function connect(sensor: Sensor): Connected {
  return { ...sensor, id: \`sensor/\${sensor.id}\`, online: true };
}

const probe = connect({ id: 8, unit: "bar" });
console.log(probe.id, probe.unit, probe.online);`,
    expectedOutput: `sensor/8 bar true`
  }
];
