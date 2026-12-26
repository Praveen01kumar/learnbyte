import { TypeScriptMiniProject } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptMiniProject = {
  title: `Lift maintenance log`,
  description: [
    `The controller of a lift sends short telegrams made of numbers: a door state, a trip direction and a set of fault bits. A maintenance company wants a log that a person can read, a machine-readable list of states for its website, and a clear message if the controller sends something unknown.`,
    `Every technique of the lesson has its place here. Safe name lookup with a fallback, splitting flags into names, an exported option list without duplicates, and a string enum with its own index for the building codes. Send a telegram with fault bits 6 to see two names at once.`
  ],
  code: `enum Door {
  Closed = 1,
  Opening = 2,
  Open = 3,
}

enum Trip {
  Down = -1,
  Idle = 0,
  Up = 1,
}

enum FaultBit {
  Overload = 1 << 0,
  Sensor = 1 << 1,
  Motor = 1 << 2,
}

enum Building {
  TownHall = "TH-01",
  Library = "LB-02",
}

type NumericEnum = Record<string, string | number>;

const buildingNames = new Map<string, string>(
  Object.entries(Building).map(([name, code]) => [code, name]),
);

function nameOr(source: NumericEnum, value: number): string {
  const name: string | number | undefined = source[value];
  return typeof name === "string" ? name : \`?\${value}\`;
}

function faultNames(bits: number): string {
  const names = Object.values(FaultBit)
    .filter((bit): bit is FaultBit => typeof bit === "number" && (bits & bit) !== 0)
    .map((bit) => FaultBit[bit]);
  return names.join(", ") || "none";
}

function readTelegram(telegram: string): string {
  const [code = "", door, trip, faults] = telegram.split(" ");
  const where = buildingNames.get(code) ?? \`unknown building \${code}\`;
  return \`\${where}: door \${nameOr(Door, Number(door))}, \` +
    \`trip \${nameOr(Trip, Number(trip))}, faults: \${faultNames(Number(faults))}\`;
}

function optionList(source: NumericEnum): { id: number; name: string }[] {
  return Object.entries(source).flatMap(([name, id]) => (typeof id === "number" ? [{ id, name }] : []));
}

for (const telegram of ["TH-01 1 -1 0", "LB-02 3 0 6", "XX-09 8 1 1"]) {
  console.log(readTelegram(telegram));
}
console.log(JSON.stringify(optionList(Trip)));`,
  compilerResult: `No errors.`,
  output: `TownHall: door Closed, trip Down, faults: none
Library: door Open, trip Idle, faults: Sensor, Motor
unknown building XX-09: door ?8, trip Up, faults: Overload
[{"id":-1,"name":"Down"},{"id":0,"name":"Idle"},{"id":1,"name":"Up"}]`
};
